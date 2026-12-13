import Foundation
import SceneKit
import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

#if os(iOS)

// MARK: - UIColor Hex Helper

extension UIColor {
    convenience init(hex: UInt32, alpha: CGFloat = 1.0) {
        let r = CGFloat((hex >> 16) & 0xFF) / 255.0
        let g = CGFloat((hex >> 8) & 0xFF) / 255.0
        let b = CGFloat(hex & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b, alpha: alpha)
    }
}

// MARK: - Procedural 60 FPS Baked Sky / Water Textures (Zero heavy per-pixel FBM!)

private enum ProceduralSkyFactory {
    static func makeSkyGradient(for tod: TimeOfDayMode) -> UIImage {
        let size = CGSize(width: 64, height: 256)
        let renderer = UIGraphicsImageRenderer(size: size)
        return renderer.image { ctx in
            let cg = ctx.cgContext
            let colors: [CGColor]
            switch tod {
            case .golden:
                colors = [
                    UIColor(hex: 0x130D2B).cgColor,
                    UIColor(hex: 0x4E234E).cgColor,
                    UIColor(hex: 0xB8563E).cgColor,
                    UIColor(hex: 0xF5B96B).cgColor,
                    UIColor(hex: 0x1A1829).cgColor
                ]
            case .sunset:
                colors = [
                    UIColor(hex: 0x1B0C2E).cgColor,
                    UIColor(hex: 0x7A1E5A).cgColor,
                    UIColor(hex: 0xE14F6A).cgColor,
                    UIColor(hex: 0xFFAB6E).cgColor,
                    UIColor(hex: 0x1C1024).cgColor
                ]
            case .midnight:
                colors = [
                    UIColor(hex: 0x050714).cgColor,
                    UIColor(hex: 0x0C1433).cgColor,
                    UIColor(hex: 0x1D2856).cgColor,
                    UIColor(hex: 0x3A2E66).cgColor,
                    UIColor(hex: 0x070A16).cgColor
                ]
            case .noon:
                colors = [
                    UIColor(hex: 0x1A5FB4).cgColor,
                    UIColor(hex: 0x4EA1E0).cgColor,
                    UIColor(hex: 0x9CD5F4).cgColor,
                    UIColor(hex: 0xFDE9C4).cgColor,
                    UIColor(hex: 0x1C4B6E).cgColor
                ]
            }
            let locs: [CGFloat] = [0.0, 0.30, 0.48, 0.56, 1.0]
            if let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: colors as CFArray, locations: locs) {
                cg.drawLinearGradient(grad, start: .zero, end: CGPoint(x: 0, y: size.height), options: [])
            }
        }
    }

    static func makeBadgeImage(title: String, subtitle: String, accentHex: UInt32) -> UIImage {
        let size = CGSize(width: 280, height: 74)
        let renderer = UIGraphicsImageRenderer(size: size)
        return renderer.image { ctx in
            let rect = CGRect(origin: .zero, size: size).insetBy(dx: 3, dy: 3)
            let path = UIBezierPath(roundedRect: rect, cornerRadius: 16)
            UIColor(red: 0.05, green: 0.04, blue: 0.09, alpha: 0.86).setFill()
            path.fill()
            UIColor(hex: accentHex, alpha: 0.9).setStroke()
            path.lineWidth = 3
            path.stroke()

            let tAttr: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 22, weight: .black),
                .foregroundColor: UIColor.white
            ]
            let sAttr: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 13, weight: .bold),
                .foregroundColor: UIColor(hex: accentHex)
            ]
            let tSize = title.size(withAttributes: tAttr)
            title.draw(at: CGPoint(x: (size.width - tSize.width) / 2, y: 12), withAttributes: tAttr)
            let sSize = subtitle.size(withAttributes: sAttr)
            subtitle.draw(at: CGPoint(x: (size.width - sSize.width) / 2, y: 42), withAttributes: sAttr)
        }
    }

    static func makeSignImage(title: String, subtitle: String, bgHex: UInt32, borderHex: UInt32) -> UIImage {
        let size = CGSize(width: 512, height: 128)
        let renderer = UIGraphicsImageRenderer(size: size)
        return renderer.image { _ in
            let rect = CGRect(origin: .zero, size: size)
            UIColor(hex: bgHex).setFill()
            UIRectFill(rect)
            let border = UIBezierPath(rect: rect.insetBy(dx: 6, dy: 6))
            UIColor(hex: borderHex).setStroke()
            border.lineWidth = 6
            border.stroke()

            let tAttr: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 42, weight: .heavy),
                .foregroundColor: UIColor(hex: borderHex)
            ]
            let sAttr: [NSAttributedString.Key: Any] = [
                .font: UIFont.monospacedSystemFont(ofSize: 18, weight: .semibold),
                .foregroundColor: UIColor.white.withAlphaComponent(0.9)
            ]
            let ts = title.size(withAttributes: tAttr)
            title.draw(at: CGPoint(x: (size.width - ts.width) / 2, y: 24), withAttributes: tAttr)
            let ss = subtitle.size(withAttributes: sAttr)
            subtitle.draw(at: CGPoint(x: (size.width - ss.width) / 2, y: 80), withAttributes: sAttr)
        }
    }
}

// MARK: - Drivable Supercar Handle

private final class CarEntity {
    let name: String
    let node: SCNNode
    let flameLeft: SCNNode
    let flameRight: SCNNode
    var yaw: Float
    var speed: Float = 0

    init(name: String, node: SCNNode, flameLeft: SCNNode, flameRight: SCNNode, yaw: Float) {
        self.name = name
        self.node = node
        self.flameLeft = flameLeft
        self.flameRight = flameRight
        self.yaw = yaw
    }
}

// MARK: - Native Metal 60 FPS SceneKit World Controller

public final class CitySceneController: NSObject, SCNSceneRendererDelegate {
    public let scene = SCNScene()
    public weak var scnView: SCNView?
    private weak var store: GameStore?

    // Input (written by main-thread touch controls, read inside Metal display-link update)
    private let inputLock = NSLock()
    private var stickX: Float = 0
    private var stickY: Float = 0
    private var boostHeld: Bool = false
    private var camYaw: Float = Float.pi
    private var camPitch: Float = 0.28
    private var isTitleMode: Bool = true
    private var inputBlocked: Bool = false

    // World lights & dynamic nodes
    private let sunLightNode = SCNNode()
    private let ambientLightNode = SCNNode()
    private let cameraNode = SCNNode()
    private let playerNode = SCNNode()
    private let playerBodyNode = SCNNode()
    private let playerWeaponSlot = SCNNode()
    private let companionNode = SCNNode()
    private var ownerNode: SCNNode?
    private var ownerBeamNode: SCNNode?
    private var anikaNode: SCNNode?
    private var anikaRingNode: SCNNode?
    private var npcNodes: [NpcID: SCNNode] = [:]
    private var cars: [CarEntity] = []
    private var raceRingNodes: [SCNNode] = []
    private var fountainParticles: SCNNode?
    private var oceanMat: SCNMaterial?

    // Simulation state
    private var lastUpdateTime: TimeInterval = 0
    private var elapsed: Double = 0
    private var playerPos = SCNVector3(0, 0, 20)
    private var playerYaw: Float = Float.pi
    private var companionPos = SCNVector3(1.8, 0, 21.5)
    private var camCurrent = SCNVector3(0, 8, 30)
    private var drivingCarIndex: Int? = nil
    private var nitro: Float = 100
    private var nitroWasActive: Bool = false
    private var cellNodes: [(node: SCNNode, center: SCNVector3)] = []
    private let streamRadius: Float = 155
    private var isFakeDead: Bool = false

    // THE OWNER state
    private var ownerPresent: Bool = true
    private var ownerVanishing: Bool = false
    private var ownerVanishTimer: Float = 0

    // Anika chase AI state
    private var anikaHome = SCNVector3(-12.5, 0, 24.5)
    private var anikaPos = SCNVector3(-12.5, 0, 24.5)
    private var anikaChasing: Bool = false
    private var anikaCooldown: Float = 14.0
    private var anikaLineIdx: Int = 0
    private var anikaLineTimer: Float = 0

    // 12-Gate Street Race state
    private var raceActive: Bool = false
    private var raceNextGate: Int = 0
    private var raceTimer: Double = 0

    // Performance / FPS / Thermal auto-scaler
    private var fpsFrames: Int = 0
    private var fpsAccum: Double = 0
    private var measuredFPS: Int = 60
    private var telemetryAccum: Double = 0
    private var scaleCheckAccum: Double = 0
    private var currentScale: CGFloat = 1.0
    private var graphics = GraphicsConfig()

    // Simple AABB building colliders (minX, maxX, minZ, maxZ)
    private let colliders: [(Float, Float, Float, Float)] = [
        (-10, 10, -52, -35),   // Battle Tower
        (-36, -21, -16, 4),    // La Boutique
        (21, 37, -15, 6),      // El Dorado Casino
        (-34, -20, -39, -27),  // Lord Context Vice Mart
        (-7, 7, -88, -68),     // North Meridian Obelisk
        (-84, -72, -90, -78),  // West Meridian high-rise (-78, -84)
        (72, 84, -90, -78),    // East Meridian high-rise (78, -84)
        (-31.5, -20.5, -93.5, -82.5), // North Terrace west tower
        (22.5, 33.5, -93.5, -82.5),   // North Terrace east tower
        (-87, -77, 61, 71),    // West Harbor Loop tower
        (77, 87, 61, 71),      // East Harbor Loop tower
        (-3.5, 3.5, 94.8, 99.2), // Harbor Loop Lighthouse
        (-101, -91, -57, -47), // North-west Meridian slab
        (-88.5, -79.5, -34.5, -25.5), // West Meridian slab (Neon Outskirts sign tower)
        (91, 101, -57, -47),   // North-east Meridian slab
        (79.5, 88.5, -32.5, -23.5),   // East Meridian slab (Aurelia Extension sign tower)
        (-102.5, -93.5, 25.5, 34.5),  // West Harbor far slab
        (93.5, 102.5, 25.5, 34.5),    // East Harbor far slab
        (-34, -26, 72, 80),    // Harbor west approach block
        (26, 34, 72, 80),      // Harbor east approach block
        (-70, -62, -6, 2),     // Neon Outskirts mid-ring slab
        (62, 70, -6, 2),       // Aurelia Extension mid-ring slab
        (-47, -37, -50, -40),  // Original west flank tower
        (37, 47, -50, -40),    // Original east flank tower
        (24.5, 35.5, -43.5, -32.5), // Original north-east tower
        (-50.5, -41.5, 9.5, 18.5),  // Original south-west flank tower
        (41.5, 50.5, 11.5, 20.5),   // Original south-east flank tower
        (-88.5, -75.5, -22.5, -9.5), // Gilded Vice Row west tower
        (75.5, 88.5, -22.5, -9.5),  // Gilded Vice Row east tower
        (-7.6, -4.9, 46.2, 48.8),   // South welcome-gate pillar west
        (4.9, 7.6, 46.2, 48.8),     // South welcome-gate pillar east
        (-3.7, -1.5, -397.6, -394.4), // VICE DIMENSION portal pillar west
        (1.5, 3.7, -397.6, -394.4),   // VICE DIMENSION portal pillar east
        (242, 254, -187.5, -176.5),   // PIRATE'S COVE hold
        (-265, -251, -159, -145),     // SENIOR'S VILLA estate
        (165.9, 170.1, 210.9, 213.1), // ANIKA SPEEDWAY EXT pillar west
        (189.9, 194.1, 210.9, 213.1), // ANIKA SPEEDWAY EXT pillar east
        (-198.9, -193.1, 229.4, 234.6),// GONE FISHING shack
        (291.5, 304.5, 56, 68),       // THE BLACK MARKET main
        (305, 311, 67, 73),           // THE BLACK MARKET annex
        (-325.5, -310.5, -24.5, -11.5),// VICE MINE 7 pit
        // ── Open-source CC0 props (v6.3)
        (250.0, 256.0, -196.5, -185.5),// Pirate's Cove Sail_ship
        (240.7, 243.3, -177.4, -170.6),// Pirate's Cove Viking_boat
        (177.4, 178.6, 209.9, 211.1),  // Anika Ext. construction barrier
        (-193.1, -188.9, 221.4, 228.6),// Gone Fishing survival tent
        (307.4, 312.6, 71.4, 74.6),    // Black Market cargo container
        (312.4, 317.6, 76.4, 81.6),    // Black Market smokestack
        (-326.8, -317.2, -25.1, -18.9),// Vice Mine 7 factory A
        (-314.8, -305.2, -16.1, -9.9), // Vice Mine 7 factory B
        (-58.1, -41.9, 323.1, 328.9),  // Outskirts mid-rise A
        (-65.9, -58.1, 327.4, 334.6),  // Outskirts mid-rise B
        (301.75, 303.25, 54.0, 57.0),  // Black Market sedan-sports
        (329.1, 334.9, 25.1, 30.9),    // Skyline skyscraper A
        (345.1, 350.9, 57.1, 62.9),    // Skyline skyscraper B
        (331.4, 336.6, 49.2, 54.8),    // Skyline skyscraper C
        (349.4, 354.6, 23.1, 28.9),    // Skyline skyscraper D
        (317.4, 322.6, 35.2, 40.8),    // Skyline skyscraper E
        (-5.95, -4.05, -392.95, -391.05), // Vice Dimension teleporter A
        (4.05, 5.95, -392.95, -391.05)    // Vice Dimension teleporter B
    ]

    public init(store: GameStore) {
        self.store = store
        super.init()
        buildWorld()
        wireStoreHooks()
    }

    private func wireStoreHooks() {
        Task { @MainActor [weak self] in
            guard let self, let store = self.store else { return }
            store.onSceneSyncOutfit = { [weak self] outfit, weapon in
                self?.rebuildPlayerAvatar(outfit: outfit, weapon: weapon)
            }
            store.onSceneSyncCompanion = { [weak self] speciesID, stage in
                self?.rebuildCompanion(speciesID: speciesID, stage: stage)
            }
            store.onSceneApplyGraphics = { [weak self] cfg in
                self?.applyGraphics(cfg)
            }
            store.onSceneStartAnikaChase = { [weak self] teleportNear in
                self?.startAnikaChase(teleportNear: teleportNear)
            }
            store.onSceneSetFakeDead = { [weak self] dead in
                self?.isFakeDead = dead
            }
            store.onSceneSummonOwner = { [weak self] in
                self?.summonOwner()
            }
            store.onSceneVanishOwner = { [weak self] in
                self?.vanishOwner()
            }
            store.onSceneStartRace = { [weak self] in
                self?.startRace()
            }
            store.onSceneSummonCar = { [weak self] in
                self?.toggleOrSummonVehicle()
            }
        }
    }

    // MARK: - Public Controls (Touch UI)

    public func setVirtualStick(x: Float, y: Float, boost: Bool) {
        inputLock.lock()
        stickX = max(-1, min(1, x))
        stickY = max(-1, min(1, y))
        boostHeld = boost
        inputLock.unlock()
    }

    public func rotateCamera(deltaYaw: Float, deltaPitch: Float) {
        inputLock.lock()
        camYaw -= deltaYaw
        camPitch = max(0.14, min(0.85, camPitch + deltaPitch))
        inputLock.unlock()
    }

    public func setMode(isTitle: Bool, blocked: Bool) {
        inputLock.lock()
        isTitleMode = isTitle
        inputBlocked = blocked
        inputLock.unlock()
        playerNode.isHidden = isTitle || drivingCarIndex != nil
        companionNode.isHidden = isTitle || drivingCarIndex != nil
    }

    public func toggleOrSummonVehicle() {
        if let idx = drivingCarIndex {
            let car = cars[idx]
            car.speed = 0
            car.flameLeft.isHidden = true
            car.flameRight.isHidden = true
            let exitX = car.node.position.x + cos(car.yaw) * 2.8
            let exitZ = car.node.position.z - sin(car.yaw) * 2.8
            playerPos = clampedPosition(x: exitX, z: exitZ)
            playerYaw = car.yaw
            drivingCarIndex = nil
            playerNode.isHidden = false
            companionNode.isHidden = false
            return
        }
        // Enter closest car within 8m, or teleport car #0 curbside!
        var bestIdx = 0
        var bestDist: Float = 999
        for (i, c) in cars.enumerated() {
            let d = hypot(c.node.position.x - playerPos.x, c.node.position.z - playerPos.z)
            if d < bestDist {
                bestDist = d
                bestIdx = i
            }
        }
        if bestDist > 10 {
            let sp = clampedPosition(x: playerPos.x + 2.8, z: playerPos.z)
            cars[0].node.position = SCNVector3(sp.x, 0, sp.z)
            cars[0].yaw = playerYaw
            bestIdx = 0
        }
        drivingCarIndex = bestIdx
        playerNode.isHidden = true
        companionNode.isHidden = true
        Task { @MainActor in SoundManager.shared.playEngineIgnite() }
    }

    public func startRace() {
        if drivingCarIndex == nil { toggleOrSummonVehicle() }
        if let idx = drivingCarIndex {
            cars[idx].node.position = SCNVector3(0, 0, 20)
            cars[idx].yaw = 0
            cars[idx].speed = 0
        }
        raceActive = true
        raceNextGate = 0
        raceTimer = 0
        updateRaceRingVisibility()
    }

    public func startAnikaChase(teleportNear: Bool) {
        if teleportNear {
            anikaPos = SCNVector3(playerPos.x - 10.5, 0, playerPos.z + 6.5)
            anikaNode?.position = anikaPos
        }
        anikaChasing = true
        anikaCooldown = 0
        anikaLineIdx = 0
        anikaLineTimer = 2.4
        let line = CanonicalData.anikaChaseLines[0]
        Task { @MainActor [weak self] in
            self?.store?.handleAnikaChaseStarted(line: line)
        }
    }

    public func summonOwner() {
        ownerPresent = true
        ownerVanishing = false
        ownerVanishTimer = 0
        ownerNode?.isHidden = false
        ownerNode?.opacity = 1.0
        ownerNode?.scale = SCNVector3(1, 1, 1)
        ownerBeamNode?.isHidden = false
        ownerBeamNode?.opacity = 1.0
    }

    public func vanishOwner() {
        guard ownerPresent && !ownerVanishing else { return }
        ownerVanishing = true
        ownerVanishTimer = 0
        // Spawn 24K golden spark dissolve burst!
        if let owner = ownerNode {
            let ps = SCNParticleSystem()
            ps.birthRate = 240
            ps.emissionDuration = 0.75
            ps.loops = false
            ps.particleLifeSpan = 1.15
            ps.particleSize = 0.14
            ps.particleColor = UIColor(hex: 0xFFD86B)
            ps.particleVelocity = 4.2
            ps.emittingDirection = SCNVector3(0, 1, 0)
            ps.spreadingAngle = 48
            ps.blendMode = .additive
            #if canImport(UIKit)
            if let explosion = OpenSourceUIAssets.image(named: "regularExplosion04", subdirectory: "explosion") {
                ps.particleImage = explosion
                ps.particleColor = UIColor(hex: 0xFFD86B, alpha: 0.95)
            }
            #endif
            owner.addParticleSystem(ps)
        }
    }

    public func applyGraphics(_ cfg: GraphicsConfig) {
        graphics = cfg
        let sky = ProceduralSkyFactory.makeSkyGradient(for: cfg.timeOfDay)
        scene.background.contents = sky
        scene.lightingEnvironment.contents = sky
        scene.lightingEnvironment.intensity = cfg.timeOfDay == .midnight ? 0.55 : 0.90

        switch cfg.timeOfDay {
        case .golden:
            sunLightNode.light?.color = UIColor(hex: 0xFFC27A)
            sunLightNode.light?.intensity = 1250
            ambientLightNode.light?.color = UIColor(hex: 0x4A3052)
            ambientLightNode.light?.intensity = 420
            scene.fogColor = UIColor(hex: 0x331D38)
        case .sunset:
            sunLightNode.light?.color = UIColor(hex: 0xFF8A7A)
            sunLightNode.light?.intensity = 1150
            ambientLightNode.light?.color = UIColor(hex: 0x4D1E42)
            ambientLightNode.light?.intensity = 400
            scene.fogColor = UIColor(hex: 0x3A1732)
        case .midnight:
            sunLightNode.light?.color = UIColor(hex: 0x7BA4FF)
            sunLightNode.light?.intensity = 720
            ambientLightNode.light?.color = UIColor(hex: 0x151B38)
            ambientLightNode.light?.intensity = 340
            scene.fogColor = UIColor(hex: 0x0B1024)
        case .noon:
            sunLightNode.light?.color = UIColor(hex: 0xFFF2D6)
            sunLightNode.light?.intensity = 1400
            ambientLightNode.light?.color = UIColor(hex: 0x6E95BA)
            ambientLightNode.light?.intensity = 480
            scene.fogColor = UIColor(hex: 0x5A8AB0)
        }

        let wantShadow = cfg.shadowsEnabled && cfg.preset != .turbo60
        sunLightNode.light?.castsShadow = wantShadow
        sunLightNode.light?.shadowMapSize = cfg.preset == .ultraMetal
            ? CGSize(width: 2048, height: 2048)
            : CGSize(width: 1536, height: 1536)
        sunLightNode.light?.shadowSampleCount = cfg.preset == .ultraMetal ? 4 : 2
        fountainParticles?.isHidden = !cfg.particlesEnabled

        DispatchQueue.main.async { [weak self] in
            guard let self, let view = self.scnView else { return }
            view.preferredFramesPerSecond = cfg.targetFPS
            view.antialiasingMode = cfg.preset == .turbo60 ? .none : (cfg.preset == .ultraMetal ? .multisampling4X : .multisampling2X)
            let native = UIScreen.main.scale
            let presetCap: CGFloat = cfg.preset == .turbo60 ? 1.25 : (cfg.preset == .balanced ? 1.75 : min(native, 2.5))
            view.contentScaleFactor = max(1.0, min(native, presetCap) * self.currentScale)
        }
    }

    // MARK: - Build Flattened Low-Draw-Call City of Gold (Locked 60 FPS on Metal!)

    private func pbrMat(hex: UInt32, metalness: CGFloat = 0.08, roughness: CGFloat = 0.65, emission: UInt32? = nil) -> SCNMaterial {
        let m = SCNMaterial()
        m.lightingModel = .physicallyBased
        m.diffuse.contents = UIColor(hex: hex)
        m.metalness.contents = metalness
        m.roughness.contents = roughness
        if let em = emission {
            m.emission.contents = UIColor(hex: em)
        }
        return m
    }

    private func buildWorld() {
        scene.fogStartDistance = 120
        scene.fogEndDistance = 520
        scene.fogDensityExponent = 1.05

        // Camera
        let cam = SCNCamera()
        cam.fieldOfView = 54
        cam.zNear = 0.3
        cam.zFar = 520
        cam.wantsHDR = true
        cam.exposureOffset = -0.10
        cam.bloomIntensity = 0.26
        cam.bloomThreshold = 1.25
        cam.bloomBlurRadius = 6.0
        cameraNode.camera = cam
        cameraNode.position = camCurrent
        scene.rootNode.addChildNode(cameraNode)

        // Single directional golden-hour key light + hemisphere ambient (optimal mobile GPU budget!)
        let sun = SCNLight()
        sun.type = .directional
        sun.castsShadow = true
        sun.shadowMode = .forward
        sun.shadowRadius = 2.4
        sun.shadowBias = 0.002
        sun.orthographicScale = 118
        sun.zNear = 10
        sun.zFar = 280
        sun.shadowMapSize = CGSize(width: 2048, height: 2048)
        sun.shadowColor = UIColor(red: 0.06, green: 0.04, blue: 0.12, alpha: 0.48)
        sunLightNode.light = sun
        sunLightNode.position = SCNVector3(-72, 74, -96)
        sunLightNode.look(at: SCNVector3(0, 0, -6))
        scene.rootNode.addChildNode(sunLightNode)

        let amb = SCNLight()
        amb.type = .ambient
        ambientLightNode.light = amb
        scene.rootNode.addChildNode(ambientLightNode)

        // Cool fill light from the ocean side — adds depth on Metal without a second shadow pass
        let fill = SCNLight()
        fill.type = .directional
        fill.castsShadow = false
        fill.color = UIColor(hex: 0x8FB4FF)
        fill.intensity = 230
        let fillNode = SCNNode()
        fillNode.light = fill
        fillNode.position = SCNVector3(58, 40, 74)
        fillNode.look(at: SCNVector3(0, 0, -6))
        scene.rootNode.addChildNode(fillNode)

        // Glowing Sunset Sun Disc
        let sunDisc = SCNNode(geometry: SCNSphere(radius: 14))
        let sunMat = SCNMaterial()
        sunMat.lightingModel = .constant
        sunMat.diffuse.contents = UIColor(hex: 0xFFDF96)
        sunDisc.geometry?.materials = [sunMat]
        sunDisc.position = SCNVector3(-152, 58, -348)
        scene.rootNode.addChildNode(sunDisc)

        // Animated Coastal Ocean (lightweight 2-term Metal surface shader modifier — almost 0 GPU cost!)
        let oceanGeo = SCNPlane(width: 1080, height: 1080)
        oceanGeo.firstMaterial = pbrMat(hex: 0x0C354A, metalness: 0.28, roughness: 0.18, emission: 0x062A3E)
        oceanGeo.firstMaterial?.shaderModifiers = [
            .surface: """
            vec2 wp = _surface.position.xz * 0.15;
            float w = sin(wp.x * 2.2 + u_time * 1.4) * cos(wp.y * 1.9 - u_time * 1.1) * 0.06;
            _surface.normal = normalize(_surface.normal + vec3(w, 0.0, -w * 0.8));
            """
        ]
        oceanMat = oceanGeo.firstMaterial
        let oceanNode = SCNNode(geometry: oceanGeo)
        oceanNode.eulerAngles.x = -.pi / 2
        oceanNode.position = SCNVector3(0, -1.1, 0)
        scene.rootNode.addChildNode(oceanNode)

        // Shared luxury PBR materials
        let asphaltMat = pbrMat(hex: 0x1E1C28, metalness: 0.12, roughness: 0.28)
        let marbleMat = pbrMat(hex: 0x8F816B, metalness: 0.06, roughness: 0.42)
        let darkMarbleMat = pbrMat(hex: 0x1A1624, metalness: 0.14, roughness: 0.36)
        let goldMat = pbrMat(hex: 0xC9982E, metalness: 0.88, roughness: 0.24)
        let glowGoldMat = pbrMat(hex: 0xFFD86B, metalness: 0.2, roughness: 0.2, emission: 0xC78814)
        let trunkMat = pbrMat(hex: 0x523B2A, metalness: 0.0, roughness: 0.92)
        let frondMat = pbrMat(hex: 0x1D5436, metalness: 0.04, roughness: 0.65)
        let glassBlueMat = pbrMat(hex: 0x1D3557, metalness: 0.72, roughness: 0.14, emission: 0x10203A)

        // Batch ALL static geometry into one flattened group (huge draw-call win for 60 FPS!)
        let staticCity = SCNNode()

        // Island deck + glossy boulevard asphalt + South Marina Boardwalk
        let island = SCNNode(geometry: SCNBox(width: 224, height: 2.2, length: 224, chamferRadius: 0))
        island.geometry?.materials = [darkMarbleMat]
        island.position = SCNVector3(0, -1.1, -4)
        staticCity.addChildNode(island)

        let road = SCNNode(geometry: SCNBox(width: 220, height: 0.08, length: 220, chamferRadius: 0))
        road.geometry?.materials = [asphaltMat]
        road.position = SCNVector3(0, 0.0, -4)
        staticCity.addChildNode(road)

        let boardwalk = SCNNode(geometry: SCNBox(width: 108, height: 0.2, length: 14, chamferRadius: 0))
        boardwalk.geometry?.materials = [marbleMat]
        boardwalk.position = SCNVector3(0, 0.08, 42)
        staticCity.addChildNode(boardwalk)

        // Brass seawall rail + posts
        let rail = SCNNode(geometry: SCNBox(width: 108, height: 0.14, length: 0.3, chamferRadius: 0))
        rail.geometry?.materials = [goldMat]
        rail.position = SCNVector3(0, 1.1, 48.5)
        staticCity.addChildNode(rail)
        for x in stride(from: -50, through: 50, by: 10) {
            let post = SCNNode(geometry: SCNBox(width: 0.35, height: 1.0, length: 0.35, chamferRadius: 0))
            post.geometry?.materials = [marbleMat]
            post.position = SCNVector3(Float(x), 0.6, 48.5)
            staticCity.addChildNode(post)
        }

        // OUTER HARBOR LOOP promenade — the doubled world's southern edge (2x map, 4x area)
        let outerBoardwalk = SCNNode(geometry: SCNBox(width: 216, height: 0.2, length: 15, chamferRadius: 0))
        outerBoardwalk.geometry?.materials = [marbleMat]
        outerBoardwalk.position = SCNVector3(0, 0.08, 97)
        staticCity.addChildNode(outerBoardwalk)
        let outerRail = SCNNode(geometry: SCNBox(width: 216, height: 0.14, length: 0.3, chamferRadius: 0))
        outerRail.geometry?.materials = [goldMat]
        outerRail.position = SCNVector3(0, 1.1, 103.5)
        staticCity.addChildNode(outerRail)
        for x in stride(from: -102, through: 102, by: 12) {
            let post = SCNNode(geometry: SCNBox(width: 0.35, height: 1.0, length: 0.35, chamferRadius: 0))
            post.geometry?.materials = [marbleMat]
            post.position = SCNVector3(Float(x), 0.6, 103.5)
            staticCity.addChildNode(post)
        }
        // Twin harbour breakwaters poking into the sunset ocean
        for sign in [-1, 1] as [Int] {
            let breakwater = SCNNode(geometry: SCNBox(width: 30, height: 1.6, length: 6, chamferRadius: 0))
            breakwater.geometry?.materials = [darkMarbleMat]
            breakwater.position = SCNVector3(Float(sign) * 118, -0.2, 111)
            staticCity.addChildNode(breakwater)
            let beacon = SCNNode(geometry: SCNSphere(radius: 0.7))
            let beaconMat = SCNMaterial()
            beaconMat.lightingModel = .constant
            beaconMat.diffuse.contents = UIColor(hex: sign < 0 ? 0x2DD4BF : 0xFB923C)
            beacon.geometry?.materials = [beaconMat]
            beacon.position = SCNVector3(Float(sign) * 118, 1.6, 111)
            staticCity.addChildNode(beacon)
        }

        // Golden boulevard center dashes
        for z in stride(from: -28, through: 32, by: 6) where abs(z) > 10 {
            let dash = SCNNode(geometry: SCNBox(width: 0.32, height: 0.02, length: 2.8, chamferRadius: 0))
            dash.geometry?.materials = [glowGoldMat]
            dash.position = SCNVector3(0, 0.05, Float(z))
            staticCity.addChildNode(dash)
        }
        for x in stride(from: -44, through: 44, by: 6) where abs(x) > 8 {
            let dash = SCNNode(geometry: SCNBox(width: 2.8, height: 0.02, length: 0.32, chamferRadius: 0))
            dash.geometry?.materials = [glowGoldMat]
            dash.position = SCNVector3(Float(x), 0.05, 19)
            staticCity.addChildNode(dash)
        }
        for x in stride(from: -105, through: 105, by: 8) where abs(x) > 10 {
            let dash = SCNNode(geometry: SCNBox(width: 2.6, height: 0.02, length: 0.3, chamferRadius: 0))
            dash.geometry?.materials = [glowGoldMat]
            dash.position = SCNVector3(Float(x), 0.05, -99)
            staticCity.addChildNode(dash)
        }
        for z in stride(from: -104, through: 100, by: 8) where abs(z + 4) > 12 {
            for side in [-1, 1] as [Int] {
                let dash = SCNNode(geometry: SCNBox(width: 0.3, height: 0.02, length: 2.6, chamferRadius: 0))
                dash.geometry?.materials = [glowGoldMat]
                dash.position = SCNVector3(Float(side) * 103, 0.05, Float(z))
                staticCity.addChildNode(dash)
            }
        }

        // Central Golden Sun Fountain Plaza
        let plaza = SCNNode(geometry: SCNCylinder(radius: 9.5, height: 0.16))
        plaza.geometry?.materials = [marbleMat]
        plaza.position = SCNVector3(0, 0.08, 0)
        staticCity.addChildNode(plaza)

        let basin = SCNNode(geometry: SCNCylinder(radius: 3.8, height: 0.9))
        basin.geometry?.materials = [goldMat]
        basin.position = SCNVector3(0, 0.45, 0)
        staticCity.addChildNode(basin)

        let fWater = SCNNode(geometry: SCNCylinder(radius: 3.3, height: 0.96))
        fWater.geometry?.materials = [pbrMat(hex: 0x38E8FF, metalness: 0.2, roughness: 0.1, emission: 0x0C4A6E)]
        fWater.position = SCNVector3(0, 0.46, 0)
        staticCity.addChildNode(fWater)

        let fSpire = SCNNode(geometry: SCNCylinder(radius: 0.55, height: 3.2))
        fSpire.geometry?.materials = [goldMat]
        fSpire.position = SCNVector3(0, 1.8, 0)
        staticCity.addChildNode(fSpire)

        // THE BATTLE TOWER (iconic stepped golden skyscraper with glowing brass crown rings!)
        let tBase = SCNNode(geometry: SCNBox(width: 18, height: 20, length: 16, chamferRadius: 0.4))
        tBase.geometry?.materials = [darkMarbleMat]
        tBase.position = SCNVector3(0, 10, -43)
        staticCity.addChildNode(tBase)

        let tMid = SCNNode(geometry: SCNBox(width: 13.5, height: 34, length: 12.5, chamferRadius: 0.4))
        tMid.geometry?.materials = [glassBlueMat]
        tMid.position = SCNVector3(0, 36, -43)
        staticCity.addChildNode(tMid)

        let tTop = SCNNode(geometry: SCNBox(width: 9, height: 22, length: 9, chamferRadius: 0.3))
        tTop.geometry?.materials = [goldMat]
        tTop.position = SCNVector3(0, 63, -43)
        staticCity.addChildNode(tTop)

        let tSpire = SCNNode(geometry: SCNCone(topRadius: 0.1, bottomRadius: 1.4, height: 18))
        tSpire.geometry?.materials = [glowGoldMat]
        tSpire.position = SCNVector3(0, 82, -43)
        staticCity.addChildNode(tSpire)

        for hy in [20, 32, 44, 56, 70] {
            let ring = SCNNode(geometry: SCNTorus(ringRadius: CGFloat(10.5 - Double(hy) * 0.08), pipeRadius: 0.42))
            ring.geometry?.materials = [glowGoldMat]
            ring.position = SCNVector3(0, Float(hy), -43)
            staticCity.addChildNode(ring)
        }

        // LA BOUTIQUE (West Couture Salon — Radiance)
        let bout = SCNNode(geometry: SCNBox(width: 14, height: 11, length: 18, chamferRadius: 0.3))
        bout.geometry?.materials = [pbrMat(hex: 0x3B1D36, metalness: 0.15, roughness: 0.45)]
        bout.position = SCNVector3(-28.5, 5.5, -6)
        staticCity.addChildNode(bout)
        let boutTrim = SCNNode(geometry: SCNBox(width: 14.6, height: 0.7, length: 18.6, chamferRadius: 0))
        boutTrim.geometry?.materials = [pbrMat(hex: 0xF472B6, emission: 0x9D174D)]
        boutTrim.position = SCNVector3(-28.5, 11.2, -6)
        staticCity.addChildNode(boutTrim)

        // EL DORADO GRAND CASINO (East VIP Floor — Gentleman Fabian)
        let cas = SCNNode(geometry: SCNBox(width: 15, height: 13, length: 19, chamferRadius: 0.3))
        cas.geometry?.materials = [pbrMat(hex: 0x2B0F1A, metalness: 0.25, roughness: 0.38)]
        cas.position = SCNVector3(29, 6.5, -4.5)
        staticCity.addChildNode(cas)
        let casTrim = SCNNode(geometry: SCNBox(width: 15.6, height: 0.8, length: 19.6, chamferRadius: 0))
        casTrim.geometry?.materials = [glowGoldMat]
        casTrim.position = SCNVector3(29, 13.2, -4.5)
        staticCity.addChildNode(casTrim)

        // LORD CONTEXT (L)'S VICE MART & ANCIENT ARMORY (NW Bio-Dome)
        let mart = SCNNode(geometry: SCNBox(width: 13, height: 9, length: 12, chamferRadius: 0.3))
        mart.geometry?.materials = [pbrMat(hex: 0x0B2921, metalness: 0.2, roughness: 0.4)]
        mart.position = SCNVector3(-27, 4.5, -33)
        staticCity.addChildNode(mart)
        let dome = SCNNode(geometry: SCNSphere(radius: 5.5))
        dome.geometry?.materials = [pbrMat(hex: 0x34D399, metalness: 0.3, roughness: 0.15, emission: 0x065F46)]
        dome.position = SCNVector3(-27, 9.0, -33)
        staticCity.addChildNode(dome)

        // Background Golden-Hour Skyline Towers
        let skyline: [(Float, Float, Float, Float)] = [
            (-42, -45, 36, 10), (42, -45, 42, 10), (30, -38, 30, 11),
            (-46, 14, 24, 9), (46, 16, 28, 9),
            // WEST MERIDIAN TERRACES (NW quadrant)
            (-78, -84, 46, 12), (-96, -52, 38, 10), (-84, -30, 30, 9),
            // NORTH MERIDIAN TERRACES (north approach)
            (-26, -88, 40, 11), (28, -88, 40, 11),
            // EAST MERIDIAN TERRACES (NE quadrant)
            (78, -84, 50, 12), (96, -52, 36, 10), (84, -28, 32, 9),
            // WEST HARBOR LOOP (SW quadrant)
            (-82, 66, 26, 10), (-98, 30, 22, 9),
            // EAST HARBOR LOOP (SE quadrant)
            (82, 66, 26, 10), (98, 30, 22, 9),
            // HARBOR LOOP approach blocks
            (-30, 76, 18, 8), (30, 76, 18, 8),
            // NEON OUTSKIRTS / AURELIA EXTENSION mid-ring slabs
            (-66, -2, 20, 8), (66, -2, 20, 8)
        ]
        for (sx, sz, sh, sw) in skyline {
            let b = SCNNode(geometry: SCNBox(width: CGFloat(sw), height: CGFloat(sh), length: CGFloat(sw), chamferRadius: 0.2))
            b.geometry?.materials = [glassBlueMat]
            b.position = SCNVector3(sx, sh / 2, sz)
            staticCity.addChildNode(b)
            let cap = SCNNode(geometry: SCNBox(width: CGFloat(sw + 0.5), height: 0.7, length: CGFloat(sw + 0.5), chamferRadius: 0))
            cap.geometry?.materials = [glowGoldMat]
            cap.position = SCNVector3(sx, sh + 0.3, sz)
            staticCity.addChildNode(cap)
        }

        // NORTH MERIDIAN OBELISK — glowing spire anchoring the doubled world's north quarter
        let obBase = SCNNode(geometry: SCNBox(width: 11, height: 3.5, length: 11, chamferRadius: 0.3))
        obBase.geometry?.materials = [darkMarbleMat]
        obBase.position = SCNVector3(0, 1.75, -78)
        staticCity.addChildNode(obBase)
        let obMid = SCNNode(geometry: SCNBox(width: 7, height: 6.5, length: 7, chamferRadius: 0.3))
        obMid.geometry?.materials = [glassBlueMat]
        obMid.position = SCNVector3(0, 6.75, -78)
        staticCity.addChildNode(obMid)
        let obCone = SCNNode(geometry: SCNCone(topRadius: 0.15, bottomRadius: 2.6, height: 21))
        obCone.geometry?.materials = [glowGoldMat]
        obCone.position = SCNVector3(0, 20.5, -78)
        staticCity.addChildNode(obCone)
        for hy in [11, 15] {
            let ring = SCNNode(geometry: SCNTorus(ringRadius: 4.6, pipeRadius: 0.3))
            ring.geometry?.materials = [glowGoldMat]
            ring.position = SCNVector3(0, Float(hy), -78)
            staticCity.addChildNode(ring)
        }

        // HARBOR LOOP LIGHTHOUSE — sentinel on the southern promenade
        let lhTower = SCNNode(geometry: SCNCylinder(radius: 2.15, height: 14.5))
        lhTower.geometry?.materials = [pbrMat(hex: 0xE8E2D0, metalness: 0.05, roughness: 0.55)]
        lhTower.position = SCNVector3(0, 7.25, 97)
        staticCity.addChildNode(lhTower)
        let lhBand = SCNNode(geometry: SCNCylinder(radius: 2.25, height: 2.1))
        lhBand.geometry?.materials = [pbrMat(hex: 0xBE123C, metalness: 0.2, roughness: 0.4, emission: 0x4C0519)]
        lhBand.position = SCNVector3(0, 9.4, 97)
        staticCity.addChildNode(lhBand)
        let lhLamp = SCNNode(geometry: SCNSphere(radius: 1.5))
        let lhLampMat = SCNMaterial()
        lhLampMat.lightingModel = .constant
        lhLampMat.diffuse.contents = UIColor(hex: 0xFFE9A8)
        lhLamp.geometry?.materials = [lhLampMat]
        lhLamp.position = SCNVector3(0, 15.6, 97)
        staticCity.addChildNode(lhLamp)
        let lhCap = SCNNode(geometry: SCNCone(topRadius: 0.1, bottomRadius: 1.6, height: 2.4))
        lhCap.geometry?.materials = [goldMat]
        lhCap.position = SCNVector3(0, 17.4, 97)
        staticCity.addChildNode(lhCap)

        // 14 Coastal Palm Trees (merged into flattened staticCity!)
        let palmCoords: [(Float, Float)] = [
            (-18, 37), (-7, 37), (7, 37), (18, 37), (-34, 37), (34, 37),
            (-16, 11), (16, 11), (-16, -2), (16, -2), (-16, -18), (16, -18),
            (-13, -30), (13, -30),
            // OUTER HARBOR LOOP promenade (doubled south edge)
            (-88, 88), (-66, 88), (-44, 88), (-22, 88), (0, 88), (22, 88),
            (44, 88), (66, 88), (88, 88),
            // Meridian Terraces approach palms (doubled north edge)
            (-60, -96), (-36, -96), (36, -96), (60, -96),
            // Mid-ring corner sentries
            (-92, -60), (92, -60), (-92, 58), (92, 58)
        ]
        for (px, pz) in palmCoords {
            let trunk = SCNNode(geometry: SCNCylinder(radius: 0.24, height: 8.6))
            trunk.geometry?.materials = [trunkMat]
            trunk.position = SCNVector3(px, 4.3, pz)
            staticCity.addChildNode(trunk)
            for f in 0..<6 {
                let ang = Float(f) * (.pi / 3.0)
                let blade = SCNNode(geometry: SCNBox(width: 0.65, height: 0.1, length: 3.4, chamferRadius: 0.05))
                blade.geometry?.materials = [frondMat]
                blade.position = SCNVector3(px + sin(ang) * 1.4, 8.6, pz + cos(ang) * 1.4)
                blade.eulerAngles = SCNVector3(0.32, ang, 0)
                staticCity.addChildNode(blade)
            }
        }

        // Streetlamps
        for (lx, lz) in [(-52, -52), (52, -52), (-52, 28), (52, 28), (-100, -20), (100, -20), (-56, -110 + 14), (56, -110 + 14)] as [(Float, Float)] {
            let pole = SCNNode(geometry: SCNCylinder(radius: 0.1, height: 5.0))
            pole.geometry?.materials = [goldMat]
            pole.position = SCNVector3(lx, 2.5, lz)
            staticCity.addChildNode(pole)
            let bulb = SCNNode(geometry: SCNSphere(radius: 0.34))
            bulb.geometry?.materials = [glowGoldMat]
            bulb.position = SCNVector3(lx, 5.15, lz)
            staticCity.addChildNode(bulb)
        }
        for (lx, lz) in [(-14, 24), (14, 24), (-14, 4), (14, 4), (-14, -14), (14, -14)] as [(Float, Float)] {
            let pole = SCNNode(geometry: SCNCylinder(radius: 0.1, height: 5.0))
            pole.geometry?.materials = [goldMat]
            pole.position = SCNVector3(lx, 2.5, lz)
            staticCity.addChildNode(pole)
            let bulb = SCNNode(geometry: SCNSphere(radius: 0.34))
            bulb.geometry?.materials = [glowGoldMat]
            bulb.position = SCNVector3(lx, 5.15, lz)
            staticCity.addChildNode(bulb)
        }

        // GTA III-STYLE CELL STREAMING: partition the static city into a 7x7 grid
        // (32u cells). Every cell is flattened separately and submitted only while the
        // player is near it — far districts cost ZERO Metal draw calls. Ground slabs,
        // boardwalks, rails and breakwaters span multiple cells, so they live on an
        // always-visible base layer. Fog absorbs the boundary so nothing visibly pops.
        let cellSize: Float = 32
        let worldMinX: Float = -112
        let worldMinZ: Float = -116
        let baseLayer = SCNNode()
        var cellBuckets: [Int: SCNNode] = [:]
        for child in staticCity.childNodes {
            let (bmin, bmax) = child.boundingBox
            let spanX = bmax.x - bmin.x
            let spanZ = bmax.z - bmin.z
            if max(spanX, spanZ) > cellSize * 0.9 {
                baseLayer.addChildNode(child) // mega-slab: spans cells, always drawn
                continue
            }
            let gx = max(0, min(6, Int(floor((child.position.x - worldMinX) / cellSize))))
            let gz = max(0, min(6, Int(floor((child.position.z - worldMinZ) / cellSize))))
            let key = gz * 7 + gx
            let bucket: SCNNode
            if let existing = cellBuckets[key] {
                bucket = existing
            } else {
                bucket = SCNNode()
                cellBuckets[key] = bucket
            }
            bucket.addChildNode(child)
        }
        if !baseLayer.childNodes.isEmpty {
            scene.rootNode.addChildNode(baseLayer.flattenedClone())
        }
        for (key, bucket) in cellBuckets {
            let cell = bucket.flattenedClone()
            let gx = key % 7
            let gz = key / 7
            let cx = worldMinX + (Float(gx) + 0.5) * cellSize
            let cz = worldMinZ + (Float(gz) + 0.5) * cellSize
            scene.rootNode.addChildNode(cell)
            cellNodes.append((node: cell, center: SCNVector3(cx, 0, cz)))
        }

        // Crisp illuminated building signage
        addSign("BATTLE TOWER", "10 FLOORS · SENIOR (L) & THE OWNER", bg: 0x160F24, border: 0xFFD86B, pos: SCNVector3(0, 14, -34.7), rotY: 0, w: 12, h: 3)
        addSign("LA BOUTIQUE", "RADIANCE · 5 CANON T-SHIRTS", bg: 0x2E0F24, border: 0xF472B6, pos: SCNVector3(-21.2, 8.6, -6), rotY: .pi / 2, w: 10, h: 2.5)
        addSign("EL DORADO CASINO", "GENTLEMAN FABIAN · VIP FLOOR", bg: 0x2B0C14, border: 0xFFD86B, pos: SCNVector3(21.2, 9.6, -4.5), rotY: -.pi / 2, w: 11, h: 2.7)
        addSign("VICE MART & ARMORY", "LORD CONTEXT (L) · 1TB RAM SWORD", bg: 0x06211A, border: 0x34D399, pos: SCNVector3(-27, 7.2, -26.7), rotY: 0, w: 9.5, h: 2.4)
        addSign("MERIDIAN TERRACES", "NORTH CANYON · OBELISK ROW", bg: 0x0E1A2E, border: 0x38BDF8, pos: SCNVector3(0, 8.4, -74.4), rotY: 0, w: 6.4, h: 1.7)
        addSign("HARBOR LOOP", "SOUTH PROMENADE · PIER 1", bg: 0x0A2626, border: 0x2DD4BF, pos: SCNVector3(0, 5.6, 94.55), rotY: .pi, w: 4.6, h: 1.3)
        addSign("NEON OUTSKIRTS", "WEST RING · EXIT 9", bg: 0x220E22, border: 0xE879F9, pos: SCNVector3(-79.4, 16.5, -30), rotY: .pi / 2, w: 8, h: 2.0)
        addSign("AURELIA EXTENSION", "EAST RING · MILE 4", bg: 0x241206, border: 0xFB923C, pos: SCNVector3(79.4, 16.5, -28), rotY: -.pi / 2, w: 8, h: 2.0)

        // Fountain Spray Particles (low birth rate = buttery smooth 60 FPS)
        let fNode = SCNNode()
        fNode.position = SCNVector3(0, 3.3, 0)
        let fpsys = SCNParticleSystem()
        fpsys.birthRate = 28
        fpsys.particleLifeSpan = 1.2
        fpsys.particleSize = 0.14
        fpsys.particleColor = UIColor(hex: 0x7DD3FC, alpha: 0.7)
        fpsys.particleVelocity = 2.6
        fpsys.emittingDirection = SCNVector3(0, 1, 0)
        fpsys.spreadingAngle = 35
        fpsys.acceleration = SCNVector3(0, -4.8, 0)
        fNode.addParticleSystem(fpsys)
        scene.rootNode.addChildNode(fNode)
        fountainParticles = fNode

        // 3 Drivable Luxury Supercars
        spawnSupercar(name: "Car's 24K V12", bodyHex: 0xD4AF37, trimHex: 0x111827, x: 7.5, z: 22, yaw: -.pi / 2)
        spawnSupercar(name: "El Dorado Crimson GT", bodyHex: 0xBE123C, trimHex: 0xFFD86B, x: 16, z: 12, yaw: 0)
        spawnSupercar(name: "Marina Emerald Spyder", bodyHex: 0x059669, trimHex: 0xE2E8F0, x: -16, z: 14, yaw: .pi)
        spawnSupercar(name: "Meridian Phantom S", bodyHex: 0x38BDF8, trimHex: 0x0B1220, x: -78, z: -62, yaw: .pi / 4)

        // 12 Glowing Race Checkpoint Rings (hidden until race starts)
        for cp in CanonicalData.raceCheckpoints {
            let torus = SCNTorus(ringRadius: 4.2, pipeRadius: 0.24)
            torus.materials = [pbrMat(hex: 0xFFD86B, emission: 0xF59E0B)]
            let rn = SCNNode(geometry: torus)
            rn.eulerAngles.x = .pi / 2
            rn.position = SCNVector3(cp.x, 3.6, cp.z)
            rn.isHidden = true
            scene.rootNode.addChildNode(rn)
            raceRingNodes.append(rn)
        }

        // All 7 User-Given 3D NPCs (ZERO invented characters!)
        for npc in CanonicalData.npcs {
            let node = makeCharacterNode(primaryHex: npc.outfitPrimaryHex, trimHex: npc.outfitTrimHex, isOwner: npc.id == .theOwner)
            node.position = SCNVector3(npc.worldX, 0, npc.worldZ)
            node.eulerAngles.y = npc.rotationY

            let badgePlane = SCNPlane(width: 2.5, height: 0.66)
            badgePlane.firstMaterial?.diffuse.contents = ProceduralSkyFactory.makeBadgeImage(
                title: npc.name,
                subtitle: npc.id == .anika ? "YELLS AKSHAJ!!" : (npc.id == .theOwner ? "VOICE RECORDING" : npc.role.components(separatedBy: " · ").first ?? npc.role),
                accentHex: npc.accentHex
            )
            badgePlane.firstMaterial?.lightingModel = .constant
            let badge = SCNNode(geometry: badgePlane)
            badge.position = SCNVector3(0, 2.65, 0)
            badge.constraints = [SCNBillboardConstraint()]
            node.addChildNode(badge)

            if npc.id == .theOwner {
                // Volumetric 24K golden sky beam around THE OWNER!
                let beamGeo = SCNCylinder(radius: 1.15, height: 22)
                let bm = SCNMaterial()
                bm.lightingModel = .constant
                bm.diffuse.contents = UIColor(hex: 0xFFD86B, alpha: 0.16)
                bm.isDoubleSided = true
                bm.writesToDepthBuffer = false
                bm.blendMode = .add
                beamGeo.materials = [bm]
                let beam = SCNNode(geometry: beamGeo)
                beam.position = SCNVector3(npc.worldX, 11, npc.worldZ)
                scene.rootNode.addChildNode(beam)
                ownerBeamNode = beam
                ownerNode = node
            } else if npc.id == .anika {
                // Pulsing magenta alert ring around Anika!
                let ringGeo = SCNTorus(ringRadius: 1.5, pipeRadius: 0.08)
                ringGeo.materials = [pbrMat(hex: 0xEC4899, emission: 0xDB2777)]
                let rNode = SCNNode(geometry: ringGeo)
                rNode.position = SCNVector3(0, 0.1, 0)
                node.addChildNode(rNode)
                anikaRingNode = rNode
                anikaNode = node
                anikaHome = SCNVector3(npc.worldX, 0, npc.worldZ)
                anikaPos = anikaHome
            }

            scene.rootNode.addChildNode(node)
            npcNodes[npc.id] = node
        }

        // ————— GILDED VICE ROW — the blocky new district (Roblox mall energy, gold-rush spirit)
        addBlockyTower(hex: 0xEC4899, name: "GILDED VICE ROW", sub: "WEST GATE — CITY OF GOLD", x: -82, z: -16, w: 11, h: 30, d: 11)
        addBlockyTower(hex: 0x38E8FF, name: "GILDED VICE ROW", sub: "EAST GATE — CITY OF GOLD", x: 82, z: -16, w: 11, h: 30, d: 11)
        addGatewayArch(name: "CITY OF GOLD", sub: "YOU ARE CORDIALLY WELCOME", x: 0, z: 47.5)
        addBillboard(title: "ANIKA SPEEDWAY", sub: "OPEN 24/7 — SHOES OPTIONAL", x: -58, z: 28, rotY: 0.6, bg: 0xEC4899, border: 0x111827)
        addBillboard(title: "EL DORADO GRANDE", sub: "THE GOLDEN ONE AWAITS", x: 58, z: 28, rotY: -0.6, bg: 0xB45309, border: 0xFFE69A)
        addBillboard(title: "GILDED VICE ROW", sub: "NEXT GLORIOUS EXIT", x: -22, z: 53.5, rotY: 0.15, bg: 0x111827, border: 0xF4CF6A)
        addBillboard(title: "CITY OF GOLD", sub: "EST. THE FIRST ROLL", x: 22, z: 53.5, rotY: -0.15, bg: 0x1E1B4B, border: 0xF4CF6A)

        // ——— Roblox-style ambient crowd for the promenade (cosmetic wanderers, no combat)
        spawnCrowd()

        // ————— THE GOLDEN PLAINS — seeded procedural continent (Minecraft-scale) beyond the seawall
        buildGoldenPlains()
        buildPlainsPortal()
        buildPlainsClouds()

        // ————— PUBG-style loot districts + drops + wilderness folk
        buildPOIZones()
        spawnPlainsCrowd()
        spawnPlainsGuards()
        placeOpenSourceProps()

        // Player & Companion nodes
        playerNode.addChildNode(playerBodyNode)
        playerBodyNode.addChildNode(playerWeaponSlot)
        playerNode.position = playerPos
        scene.rootNode.addChildNode(playerNode)
        rebuildPlayerAvatar(outfit: .starter, weapon: nil)

        companionNode.position = companionPos
        scene.rootNode.addChildNode(companionNode)
        rebuildCompanion(speciesID: .taybel, stage: 1)

        applyGraphics(graphics)
    }

    private func addSign(_ title: String, _ sub: String, bg: UInt32, border: UInt32, pos: SCNVector3, rotY: Float, w: CGFloat, h: CGFloat) {
        let p = SCNPlane(width: w, height: h)
        p.firstMaterial?.diffuse.contents = ProceduralSkyFactory.makeSignImage(title: title, subtitle: sub, bgHex: bg, borderHex: border)
        p.firstMaterial?.lightingModel = .constant
        let n = SCNNode(geometry: p)
        n.position = pos
        n.eulerAngles.y = rotY
        scene.rootNode.addChildNode(n)
    }

    private func addBlockyTower(hex: UInt32, name: String, sub: String, x: Float, z: Float, w: CGFloat, h: CGFloat, d: CGFloat) {
        let tower = SCNNode(geometry: SCNBox(width: w, height: h, length: d, chamferRadius: 0.35))
        tower.geometry?.materials = [pbrMat(hex: hex, metalness: 0.12, roughness: 0.42)]
        tower.position = SCNVector3(x, Float(h) / 2, z)
        tower.castsShadow = true
        scene.rootNode.addChildNode(tower)
        // Neon crown slab on the roof
        let slab = SCNNode(geometry: SCNBox(width: w + 1.4, height: 1.1, length: d + 1.4, chamferRadius: 0.18))
        slab.geometry?.materials = [pbrMat(hex: 0x111827, emission: 0xF59E0B, roughness: 0.35)]
        slab.position = SCNVector3(x, Float(h) + 0.55, z)
        scene.rootNode.addChildNode(slab)
        // Giant sign facing downtown (+Z)
        addSign(name, sub, bg: 0x111827, border: hex, pos: SCNVector3(x, Float(h) * 0.66, z + Float(d) / 2 + 0.09), rotY: 0, w: CGFloat(w) * 0.88, h: 4.4)
    }

    private func addGatewayArch(name: String, sub: String, x: Float, z: Float) {
        for px in [x - 6.25, x + 6.25] {
            let pillar = SCNNode(geometry: SCNBox(width: 2.1, height: 7.6, length: 2.1, chamferRadius: 0.16))
            pillar.geometry?.materials = [pbrMat(hex: 0xF4CF6A, metalness: 0.85, roughness: 0.22, emission: 0x442C00)]
            pillar.position = SCNVector3(px, 3.8, z)
            pillar.castsShadow = true
            scene.rootNode.addChildNode(pillar)
        }
        let beam = SCNNode(geometry: SCNBox(width: 15.4, height: 1.7, length: 1.35, chamferRadius: 0.12))
        beam.geometry?.materials = [pbrMat(hex: 0xB8860B, metalness: 0.8, roughness: 0.3, emission: 0x2A1A00)]
        beam.position = SCNVector3(x, 8.4, z)
        scene.rootNode.addChildNode(beam)
        // Front & back faces of the welcome gate
        addSign(name, sub, bg: 0x111827, border: 0xF4CF6A, pos: SCNVector3(x, 8.4, z + 0.72), rotY: 0, w: 13.2, h: 1.45)
        addSign(name, sub, bg: 0x111827, border: 0xF4CF6A, pos: SCNVector3(x, 8.4, z - 0.72), rotY: .pi, w: 13.2, h: 1.45)
    }

    private func addBillboard(title: String, sub: String, x: Float, z: Float, rotY: Float, bg: UInt32, border: UInt32) {
        let pole = SCNNode(geometry: SCNBox(width: 0.55, height: 6.4, length: 0.55, chamferRadius: 0.08))
        pole.geometry?.materials = [pbrMat(hex: 0x334155, roughness: 0.6)]
        pole.position = SCNVector3(x, 3.2, z)
        scene.rootNode.addChildNode(pole)
        addSign(title, sub, bg: bg, border: border, pos: SCNVector3(x, 7.9, z), rotY: rotY, w: 7.4, h: 3.1)
    }

    private struct CrowdWalker {
        var node: SCNNode
        var leftArm: SCNNode
        var rightArm: SCNNode
        var leftLeg: SCNNode
        var rightLeg: SCNNode
        var x: Float
        var z: Float
        var tx: Float
        var tz: Float
        var speed: Float
        var phase: Float
        var stuck: Float
    }
    private var crowd: [CrowdWalker] = []

    private static let crowdSpots: [(Float, Float)] = [
        (0, -28), (-14, -30), (14, -30), (28, -20), (-28, -21),
        (34, 14), (-34, 14), (24, 34), (-24, 34), (0, 22),
        (52, 4), (-52, 4), (20, -58), (-20, -58), (66, -36), (-66, -36)
    ]

    private func spawnCrowd() {
        let palettes: [BlockyAvatar.Palette] = [.classic, .crimson, .teal, .cityGold, .guest]
        for i in 0..<14 {
            let spot = Self.crowdSpots[i % Self.crowdSpots.count]
            let target = Self.crowdSpots[(i * 5 + 3) % Self.crowdSpots.count]
            let handle = BlockyAvatar.makeHandle(palette: palettes[i % palettes.count])
            handle.root.position = SCNVector3(spot.0, 0, spot.1)
            handle.root.eulerAngles.y = Float.random(in: 0...(2.0 * .pi))
            scene.rootNode.addChildNode(handle.root)
            crowd.append(CrowdWalker(node: handle.root,
                                     leftArm: handle.leftArm,
                                     rightArm: handle.rightArm,
                                     leftLeg: handle.leftLeg,
                                     rightLeg: handle.rightLeg,
                                     x: spot.0, z: spot.1,
                                     tx: target.0, tz: target.1,
                                     speed: Float.random(in: 1.15...1.85),
                                     phase: Float.random(in: 0...6.28),
                                     stuck: 0))
        }
    }

    private func updateCrowd(_ fdt: Float) {
        if crowd.isEmpty { return }
        for i in crowd.indices {
            var c = crowd[i]
            var dx = c.tx - c.x
            var dz = c.tz - c.z
            let dist = (dx * dx + dz * dz).squareRoot()
            if dist < 0.7 {
                let t = Self.crowdSpots[Int.random(in: 0..<Self.crowdSpots.count)]
                c.tx = t.0
                c.tz = t.1
                crowd[i] = c
                continue
            }
            let inv = 1.0 / dist
            dx *= inv
            dz *= inv
            let step = c.speed * fdt
            let nx0 = c.x + dx * step
            let nz0 = c.z + dz * step
            let clamped = clampedPosition(x: nx0, z: nz0)
            if clamped.x != nx0 || clamped.z != nz0 { c.stuck += fdt } else { c.stuck = 0 }
            if c.stuck > 1.0 {
                let t = Self.crowdSpots[Int.random(in: 0..<Self.crowdSpots.count)]
                c.tx = t.0
                c.tz = t.1
                c.stuck = 0
            }
            c.x = clamped.x
            c.z = clamped.z
            c.phase += step * 2.9
            let swing = sin(c.phase * 2.0) * 0.62
            c.node.position = SCNVector3(c.x, Float(sin(c.phase * 4.0) * 0.03), c.z)
            c.node.eulerAngles.y = Float(atan2(Double(dx), Double(dz)))
            c.leftLeg.eulerAngles.x = swing
            c.rightLeg.eulerAngles.x = -swing
            c.leftArm.eulerAngles.x = -swing * 0.8
            c.rightArm.eulerAngles.x = swing * 0.8
            crowd[i] = c
        }
    }

    // MARK: - The Golden Plains (seeded procedural Minecraft-scale continent)

    private struct SplitMix64 {
        var state: UInt64
        init(seed: UInt64) { state = seed }
        mutating func next() -> UInt64 {
            state = state &+ 0x9E3779B97F4A7C15
            var z = state
            z = (z ^ (z >> 30)) &* 0xBF58476D1CE4E5B9
            z = (z ^ (z >> 27)) &* 0x94D049BB133111EB
            return z ^ (z >> 31)
        }
        mutating func unit() -> Float { Float(next() >> 11) / Float(UInt64(1) << 53) }
        mutating func range(_ a: Float, _ b: Float) -> Float { a + unit() * (b - a) }
        mutating func chance(_ p: Float) -> Bool { unit() < p }
    }

    private static func hashChunk(_ cx: Int, _ cz: Int) -> UInt64 {
        var h: UInt64 = 0x9E3779B97F4A7C15
        h ^= UInt64(truncatingIfNeeded: Int64(cx) &* Int64(0xC2B2AE3D27D4EB4F))
        h = (h ^ (h >> 29)) &* 0x165667B19E3779F9
        h ^= UInt64(truncatingIfNeeded: Int64(cz) &* Int64(0x85EBCA6B))
        h = (h ^ (h >> 32)) &* 0x27D4EB2F165667C5
        return h ^ (h >> 29)
    }

    private struct GoldenPlainsChunk {
        let node: SCNNode
        let x: Float
        let z: Float
    }

    private var plainsChunks: [GoldenPlainsChunk] = []
    private var plainsClouds: [SCNNode] = []
    private var wildsTick: Double = 0
    private let plainsCloudSpeed: Float = 1.35
    private var plainsCrowd: [CrowdWalker] = []
    private var supplyPlane: SCNNode? = nil
    private var supplyRouteFrom = SCNVector3(0, 0, 0)
    private var supplyRouteTo = SCNVector3(0, 0, 0)
    private var supplyDropPoint: SCNVector3? = nil
    private var supplyCrate: SCNNode? = nil
    private var supplyBeam: SCNNode? = nil
    private var supplyCrateVelY: Float = 0
    private var supplyNextDropAt: Double = 25

    /// Chunky 24×24 grass-pixel noise — stretched across the continent, it reads as Minecraft savanna.
    private static func makeGrassImage() -> UIImage {
        let size = 96
        return UIGraphicsImageRenderer(size: CGSize(width: size, height: size)).image { ctx in
            var rng = SplitMix64(seed: 0x6A55)
            let palette: [UIColor] = [
                UIColor(hex: 0x3F6212), UIColor(hex: 0x3F6212),
                UIColor(hex: 0x4D7C0F), UIColor(hex: 0x4D7C0F),
                UIColor(hex: 0x65A30D),
                UIColor(hex: 0xA16207), // dry golden fleck
            ]
            let cell = size / 24
            for gy in 0..<24 {
                for gx in 0..<24 {
                    palette[Int(rng.next() % UInt64(palette.count))].setFill()
                    ctx.fill(CGRect(x: gx * cell, y: gy * cell, width: cell, height: cell))
                }
            }
        }
    }

    private func buildGoldenPlains() {
        // One great continent slab beneath the whole map — outside the island it IS the world.
        let grassMat = SCNMaterial()
        grassMat.lightingModel = .physicallyBased
        grassMat.diffuse.contents = Self.makeGrassImage()
        grassMat.roughness.contents = 0.92
        grassMat.metalness.contents = 0.0
        let ground = SCNNode(geometry: SCNBox(width: 960, height: 0.2, length: 960, chamferRadius: 0))
        ground.geometry?.materials = [grassMat]
        ground.position = SCNVector3(0, -0.105, 0)
        scene.rootNode.addChildNode(ground)

        // Shared geometry & materials — memory stays flat no matter how many chunks reference them
        let trunkGeo = SCNCylinder(radius: 0.42, height: 3.4)
        let leafGeoA = SCNBox(width: 2.6, height: 2.0, length: 2.6, chamferRadius: 0.15)
        let leafGeoB = SCNBox(width: 1.7, height: 1.4, length: 1.7, chamferRadius: 0.12)
        let stoneGeo = SCNBox(width: 1.4, height: 1.4, length: 1.4, chamferRadius: 0.1)
        let mesaGeo = SCNBox(width: 6.5, height: 5.0, length: 6.5, chamferRadius: 0.3)
        let pondGeo = SCNCylinder(radius: 3.4, height: 0.06)
        let poppyGeo = SCNBox(width: 0.22, height: 0.22, length: 0.22, chamferRadius: 0.03)

        let trunkMat = pbrMat(hex: 0x4A3222, roughness: 0.95)
        let leafMat = pbrMat(hex: 0x2F5233, roughness: 0.8)
        let leafMat2 = pbrMat(hex: 0x3E6B35, roughness: 0.8)
        let stoneMat = pbrMat(hex: 0x6B7280, roughness: 0.9)
        let mesaMat = pbrMat(hex: 0x78716C, roughness: 0.88)
        let pondMat = pbrMat(hex: 0x1D4ED8, metalness: 0.1, roughness: 0.18, emission: 0x1E3A8A)
        let poppyMat = pbrMat(hex: 0xEF4444, emission: 0x991B1B, roughness: 0.5)
        let poppyGold = pbrMat(hex: 0xFDE047, emission: 0xA16207, roughness: 0.5)

        let chunk: Float = 24
        let minCell = -19  // ±448 on a 24u grid
        let maxCell = 18
        for gx in minCell...maxCell {
            for gz in minCell...maxCell {
                let cx = Float(gx) * chunk + chunk / 2
                let cz = Float(gz) * chunk + chunk / 2
                if abs(cx) < 116 && abs(cz) < 116 { continue } // the City of Gold core stays untouched
                var rng = SplitMix64(seed: Self.hashChunk(gx, gz))
                let root = SCNNode()
                root.position = SCNVector3(cx, 0, cz)

                // Blocky savanna trees
                if rng.chance(0.45) {
                    let trees = 1 + Int(rng.range(0, 3))
                    for _ in 0..<trees {
                        let tx = rng.range(-9, 9), tz = rng.range(-9, 9)
                        let t = SCNNode(geometry: trunkGeo)
                        t.geometry?.materials = [trunkMat]
                        t.position = SCNVector3(tx, 1.7, tz)
                        root.addChildNode(t)
                        let leafA = SCNNode(geometry: leafGeoA)
                        leafA.geometry?.materials = [rng.chance(0.5) ? leafMat : leafMat2]
                        leafA.position = SCNVector3(tx, 4.15, tz)
                        root.addChildNode(leafA)
                        let leafB = SCNNode(geometry: leafGeoB)
                        leafB.geometry?.materials = [rng.chance(0.5) ? leafMat2 : leafMat]
                        leafB.position = SCNVector3(tx, 5.6, tz)
                        root.addChildNode(leafB)
                    }
                }
                // Voxel boulders
                if rng.chance(0.30) {
                    let rocks = 1 + Int(rng.range(0, 2))
                    for _ in 0..<rocks {
                        let rock = SCNNode(geometry: stoneGeo)
                        rock.geometry?.materials = [stoneMat]
                        rock.position = SCNVector3(rng.range(-8, 8), 0.7, rng.range(-8, 8))
                        rock.eulerAngles.y = rng.range(0, 3.14)
                        let rs = SCNVector3(rng.range(0.6, 1.8), rng.range(0.6, 2.4), rng.range(0.6, 1.8))
                        rock.scale = rs
                        root.addChildNode(rock)
                    }
                }
                // Pond stillwater
                if rng.chance(0.14) {
                    let pond = SCNNode(geometry: pondGeo)
                    pond.geometry?.materials = [pondMat]
                    pond.position = SCNVector3(rng.range(-5, 5), 0.03, rng.range(-5, 5))
                    root.addChildNode(pond)
                }
                // Poppy patches
                if rng.chance(0.30) {
                    for _ in 0..<4 {
                        let poppy = SCNNode(geometry: poppyGeo)
                        poppy.geometry?.materials = [rng.chance(0.6) ? poppyMat : poppyGold]
                        poppy.position = SCNVector3(rng.range(-10, 10), 0.32, rng.range(-10, 10))
                        root.addChildNode(poppy)
                    }
                }
                // Mesas — the skyline silhouettes far from the tower
                if rng.chance(0.20) {
                    var my: Float = 0
                    var size: Float = 1.0
                    let tiers = 2 + Int(rng.range(0, 2))
                    for _ in 0..<tiers {
                        let tier = SCNNode(geometry: mesaGeo)
                        tier.geometry?.materials = [mesaMat]
                        let th = 5.0 * size
                        tier.position = SCNVector3(rng.range(-3, 3), my + th / 2, rng.range(-3, 3))
                        tier.scale = SCNVector3(size, size, size)
                        root.addChildNode(tier)
                        my += th * 0.78
                        size *= 0.66
                    }
                }
                scene.rootNode.addChildNode(root)
                plainsChunks.append(GoldenPlainsChunk(node: root, x: cx, z: cz))
            }
        }
    }

    /// The fixed landmark at the far north edge — pure ceremonial portal-poking.
    private func buildPlainsPortal() {
        let portal = SCNNode()
        portal.position = SCNVector3(0, 0, -396)
        let obsidian = pbrMat(hex: 0x14101F, metalness: 0.1, roughness: 0.35, emission: 0x7C3AED)
        for px in [Float(-2.6), Float(2.6)] {
            let pillar = SCNNode(geometry: SCNBox(width: 1.5, height: 6.4, length: 1.5, chamferRadius: 0.2))
            pillar.geometry?.materials = [obsidian]
            pillar.position = SCNVector3(px, 3.2, 0)
            portal.addChildNode(pillar)
        }
        let lintel = SCNNode(geometry: SCNBox(width: 6.7, height: 1.3, length: 1.5, chamferRadius: 0.2))
        lintel.geometry?.materials = [obsidian]
        lintel.position = SCNVector3(0, 6.9, 0)
        portal.addChildNode(lintel)
        let innerMat = SCNMaterial()
        innerMat.lightingModel = .constant
        innerMat.diffuse.contents = UIColor(red: 0.10, green: 0.0, blue: 0.22, alpha: 1)
        let inner = SCNNode(geometry: SCNPlane(width: 3.8, height: 5.6))
        inner.geometry?.materials = [innerMat]
        inner.position = SCNVector3(0, 3.35, 0)
        portal.addChildNode(inner)
        scene.rootNode.addChildNode(portal)
        addSign("THE VICE DIMENSION", "LICENSED VICES ONLY — DO NOT ENTER", bg: 0x14101F, border: 0x7C3AED, pos: SCNVector3(0, 2.0, -393.1), rotY: 0, w: 6.6, h: 1.5)
    }

    /// Sixteen slab clouds drifting east, wrapping forever — the blocky sky stays stocked.
    private func buildPlainsClouds() {
        var rng = SplitMix64(seed: 0xC10D5EED)
        let cloudMat = SCNMaterial()
        cloudMat.lightingModel = .constant
        cloudMat.diffuse.contents = UIColor(white: 1.0, alpha: 0.85)
        cloudMat.transparency = 0.82
        for _ in 0..<16 {
            let w = rng.range(10, 24)
            let d = rng.range(5, 9)
            let cloud = SCNNode(geometry: SCNBox(width: CGFloat(w), height: 2.4, length: CGFloat(d), chamferRadius: 1.1))
            cloud.geometry?.materials = [cloudMat]
            cloud.position = SCNVector3(rng.range(-300, 300), rng.range(46, 62), rng.range(-300, 300))
            scene.rootNode.addChildNode(cloud)
            plainsClouds.append(cloud)
        }
    }

    private func updateGoldenPlains(_ fdt: Float) {
        wildsTick += Double(fdt)
        if wildsTick >= 0.5 {
            wildsTick = 0
            let rr: Float = 185
            let px = playerPos.x
            let pz = playerPos.z
            for chunk in plainsChunks {
                let dx = chunk.x - px
                let dz = chunk.z - pz
                chunk.node.isHidden = (dx * dx + dz * dz) > rr * rr
            }
        }
        for cloud in plainsClouds {
            cloud.position.x += plainsCloudSpeed * fdt
            if cloud.position.x > 340 { cloud.position.x = -340 }
        }
    }

    // MARK: - PUBG-Style: POI loot districts, supply drops, wilderness folk

    private static let plainsSpots: [(Float, Float)] = [
        (248, -174), (236, -190), (180, 204), (192, 220), (-258, -146),
        (-246, -160), (-188, 222), (-176, 236), (298, 56), (288, 74),
        (-318, -12), (-306, -28), (118, -318), (128, -336), (-58, 320), (-46, 334)
    ]

    private func spawnPlainsCrowd() {
        let palettes: [BlockyAvatar.Palette] = [.classic, .crimson, .teal, .cityGold, .guest]
        for i in 0..<10 {
            let spot = Self.plainsSpots[i * 3 % Self.plainsSpots.count]
            let target = Self.plainsSpots[(i * 7 + 5) % Self.plainsSpots.count]
            let handle = BlockyAvatar.makeHandle(palette: palettes[i % palettes.count])
            handle.root.position = SCNVector3(spot.0, 0, spot.1)
            handle.root.eulerAngles.y = Float.random(in: 0...(2.0 * .pi))
            scene.rootNode.addChildNode(handle.root)
            plainsCrowd.append(CrowdWalker(node: handle.root,
                                           leftArm: handle.leftArm,
                                           rightArm: handle.rightArm,
                                           leftLeg: handle.leftLeg,
                                           rightLeg: handle.rightLeg,
                                           x: spot.0, z: spot.1,
                                           tx: target.0, tz: target.1,
                                           speed: Float.random(in: 1.5...2.3),
                                           phase: Float.random(in: 0...6.28),
                                           stuck: 0))
        }
    }

    private func updatePlainsCrowd(_ fdt: Float) {
        if plainsCrowd.isEmpty { return }
        for i in plainsCrowd.indices {
            var c = plainsCrowd[i]
            var dx = c.tx - c.x
            var dz = c.tz - c.z
            let dist = (dx * dx + dz * dz).squareRoot()
            if dist < 0.7 {
                let t = Self.plainsSpots[Int.random(in: 0..<Self.plainsSpots.count)]
                c.tx = t.0
                c.tz = t.1
                plainsCrowd[i] = c
                continue
            }
            let inv = 1.0 / dist
            dx *= inv
            dz *= inv
            let step = c.speed * fdt
            let nx0 = c.x + dx * step
            let nz0 = c.z + dz * step
            let clamped = clampedPosition(x: nx0, z: nz0)
            if clamped.x != nx0 || clamped.z != nz0 { c.stuck += fdt } else { c.stuck = 0 }
            if c.stuck > 1.0 {
                let t = Self.plainsSpots[Int.random(in: 0..<Self.plainsSpots.count)]
                c.tx = t.0
                c.tz = t.1
                c.stuck = 0
            }
            c.x = clamped.x
            c.z = clamped.z
            c.phase += step * 2.9
            let swing = sin(c.phase * 2.0) * 0.62
            c.node.position = SCNVector3(c.x, Float(sin(c.phase * 4.0) * 0.03), c.z)
            c.node.eulerAngles.y = Float(atan2(Double(dx), Double(dz)))
            c.leftLeg.eulerAngles.x = swing
            c.rightLeg.eulerAngles.x = -swing
            c.leftArm.eulerAngles.x = -swing * 0.8
            c.rightArm.eulerAngles.x = swing * 0.8
            plainsCrowd[i] = c
        }
    }

    /// Two silent guard pairs posted at the hottest districts (unnamed, cosmetic — the 7 canon NPCs stay untouched).
    private func spawnPlainsGuards() {
        let posts: [(Float, Float, Float, UInt32)] = [ // x, z, facingYaw, torsoHex
            (291.5, 49.5, 0.3, 0x2A1B3D), (304.5, 74.5, 3.4, 0x2A1B3D),
            (-265.5, -142.0, 0.6, 0xF4CF6A), (-250.5, -162.0, 2.6, 0xF4CF6A),
        ]
        for (px, pz, yaw, hex) in posts {
            let handle = BlockyAvatar.makeHandle(palette: BlockyAvatar.Palette(skinHex: 0xF5CD30, torsoHex: hex, pantsHex: 0x241A38, trimHex: 0x111827))
            handle.root.position = SCNVector3(px, 0, pz)
            handle.root.eulerAngles.y = yaw
            scene.rootNode.addChildNode(handle.root)
        }
    }

    private func poiBox(x: Float, z: Float, w: CGFloat, h: CGFloat, d: CGFloat, hex: UInt32, emission: UInt32? = nil, yBase: Float = 0) {
        let node = SCNNode(geometry: SCNBox(width: w, height: h, length: d, chamferRadius: 0.22))
        node.geometry?.materials = [pbrMat(hex: hex, metalness: 0.08, roughness: 0.6, emission: emission)]
        node.position = SCNVector3(x, yBase + Float(h) / 2, z)
        node.castsShadow = true
        scene.rootNode.addChildNode(node)
    }

    private func poiRoof(x: Float, z: Float, w: CGFloat, d: CGFloat, y: Float, hex: UInt32) {
        let node = SCNNode(geometry: SCNBox(width: w + 1.1, height: 1.5, length: d + 1.1, chamferRadius: 0.08))
        node.geometry?.materials = [pbrMat(hex: hex, roughness: 0.7)]
        node.position = SCNVector3(x, y + 0.75, z)
        scene.rootNode.addChildNode(node)
    }

    private func addAmberCrate(x: Float, z: Float) {
        let crate = SCNNode(geometry: SCNBox(width: 1.3, height: 1.0, length: 1.3, chamferRadius: 0.1))
        crate.geometry?.materials = [pbrMat(hex: 0xB45309, metalness: 0.45, roughness: 0.35, emission: 0x2A1503)]
        crate.position = SCNVector3(x, 0.5, z)
        let trim = SCNNode(geometry: SCNBox(width: 1.36, height: 0.24, length: 1.36, chamferRadius: 0.05))
        trim.geometry?.materials = [pbrMat(hex: 0xF4CF6A, metalness: 0.85, roughness: 0.2, emission: 0x332401)]
        trim.position = SCNVector3(0, 0.16, 0)
        crate.addChildNode(trim)
        scene.rootNode.addChildNode(crate)
    }

    /// Eight named drop districts scattered across the plains — buildings, signs, amber crates, colliders.
    private func buildPOIZones() {
        // 1) PIRATE'S COVE — bleached hoard at the eastern shoals
        poiBox(x: 248, z: -182, w: 12, h: 8, d: 10, hex: 0xD8B06A)
        poiRoof(x: 248, z: -182, w: 12, d: 10, y: 8, hex: 0x5B3A1E)
        poiBox(x: 255.5, z: -175.5, w: 3.2, h: 2.2, d: 3.0, hex: 0x8B5A2B)
        addSign("PIRATE'S COVE", "FREE ₽ FOR THE BOLD", bg: 0x5B3A1E, border: 0xFDE68A, pos: SCNVector3(248, 7.0, -176.9), rotY: 0, w: 9.4, h: 1.8)
        addAmberCrate(x: 250.5, z: -173.5)

        // 2) SENIOR'S VILLA — gold estate, his radiance resides here
        poiBox(x: -258, z: -152, w: 14, h: 12, d: 14, hex: 0xF4CF6A, emission: 0x241A02)
        poiRoof(x: -258, z: -152, w: 14, d: 14, y: 12, hex: 0xB45309)
        poiBox(x: -250, z: -146, w: 2.4, h: 1.6, d: 8, hex: 0x2F5233)
        poiBox(x: -266, z: -146, w: 2.4, h: 1.6, d: 8, hex: 0x2F5233)
        addSign("SENIOR'S VILLA", "HIS RADIANCE RESIDES HERE", bg: 0x111827, border: 0xF4CF6A, pos: SCNVector3(-258, 8.2, -144.9), rotY: 0, w: 9.6, h: 1.8)
        addAmberCrate(x: -253.5, z: -143.5)

        // 3) ANIKA SPEEDWAY EXT. — drag gate on the eastern road out
        poiBox(x: 168, z: 212, w: 2.2, h: 9, d: 2.2, hex: 0xEF4444, emission: 0x450A0A)
        poiBox(x: 192, z: 212, w: 2.2, h: 9, d: 2.2, hex: 0xEF4444, emission: 0x450A0A)
        let gateBeam = SCNNode(geometry: SCNBox(width: 26.5, height: 1.5, length: 1.6, chamferRadius: 0.1))
        gateBeam.geometry?.materials = [pbrMat(hex: 0x111827, metalness: 0.7, roughness: 0.4, emission: 0xF59E0B)]
        gateBeam.position = SCNVector3(180, 9.6, 212)
        scene.rootNode.addChildNode(gateBeam)
        addSign("ANIKA SPEEDWAY EXT.", "STRAIGHT SHOT TO THE CHASE", bg: 0xEF4444, border: 0x111827, pos: SCNVector3(180, 9.6, 213.0), rotY: 0, w: 10.4, h: 1.4)
        addAmberCrate(x: 180, z: 204.5)

        // 4) GONE FISHING — the quiet shack nobody talks about
        poiBox(x: -188, z: 228, w: 16, h: 0.9, d: 6, hex: 0x8B5A2B)
        poiBox(x: -196, z: 232, w: 5.5, h: 4, d: 5, hex: 0x6B4226)
        poiRoof(x: -196, z: 232, w: 5.5, d: 5, y: 4, hex: 0x3F2A14)
        addSign("GONE FISHING", "NO CONTEXT, ONLY CATCH", bg: 0x1E3A5F, border: 0xFDE68A, pos: SCNVector3(-196, 3.4, 234.7), rotY: 0, w: 8.2, h: 1.6)
        addAmberCrate(x: -183.5, z: 226.5)

        // 5) THE BLACK MARKET — no questions, only vices
        poiBox(x: 298, z: 62, w: 13, h: 7, d: 12, hex: 0x2A1B3D, emission: 0x0F0518)
        poiBox(x: 308, z: 70, w: 6, h: 5, d: 6, hex: 0x1E1B4B, emission: 0x7C3AED)
        poiBox(x: 292, z: 58, w: 4, h: 2.4, d: 4, hex: 0x7C3AED, emission: 0x3B0764)
        addSign("THE BLACK MARKET", "NO QUESTIONS, ONLY VICES", bg: 0x1E1B4B, border: 0xA78BFA, pos: SCNVector3(298, 5.4, 68.3), rotY: 0, w: 10.6, h: 1.8)
        addAmberCrate(x: 302.5, z: 55.5)

        // 6) VICE MINE 7 — stacked stone, questionable ore
        poiBox(x: -318, z: -18, w: 14, h: 5, d: 12, hex: 0x6B7280)
        poiBox(x: -318, z: -18, w: 9, h: 4.5, d: 8, hex: 0x6B7280, yBase: 5)
        poiBox(x: -318, z: -18, w: 4.5, h: 4, d: 4, hex: 0x78716C, yBase: 9.5)
        poiBox(x: -312.5, z: -10.5, w: 2.2, h: 1.6, d: 3.4, hex: 0x334155)
        addSign("VICE MINE 7", "PAIN ORE, PURE", bg: 0x1F2937, border: 0xFDE68A, pos: SCNVector3(-318, 5.2, -11.9), rotY: 0, w: 8.6, h: 1.7)
        addAmberCrate(x: -311.5, z: -14.5)

        // 7) POPPY FIELDS — do not sneeze
        for (px, pz, ps) in [(112.0, -322.0, 1.0), (118.0, -330.0, 1.4), (124.0, -318.0, 0.9), (130.0, -330.0, 1.2), (109.0, -335.0, 1.1), (127.0, -340.0, 1.3)] as [(Float, Float, Float)] {
            let pop = SCNNode(geometry: SCNBox(width: CGFloat(0.9 * ps), height: CGFloat(1.6 * ps), length: CGFloat(0.9 * ps), chamferRadius: 0.1))
            pop.geometry?.materials = [pbrMat(hex: 0xEF4444, emission: 0x7F1D1D, roughness: 0.5)]
            pop.position = SCNVector3(px, Float(0.8 * ps), pz)
            scene.rootNode.addChildNode(pop)
        }
        let pole = SCNNode(geometry: SCNCylinder(radius: 0.14, height: 4.4))
        pole.geometry?.materials = [pbrMat(hex: 0x4A3222, roughness: 0.9)]
        pole.position = SCNVector3(122, 2.2, -326)
        scene.rootNode.addChildNode(pole)
        addSign("POPPY FIELDS", "DO NOT SNEEZE", bg: 0x7F1D1D, border: 0xFDE68A, pos: SCNVector3(122, 5.6, -326), rotY: 0, w: 7.2, h: 1.6)
        addAmberCrate(x: 114.5, z: -314.5)

        // 8) CITY OF GOLD OUTSKIRTS — population: you
        poiBox(x: -66, z: 318, w: 5.5, h: 3.6, d: 5, hex: 0xE5E0D0)
        poiRoof(x: -66, z: 318, w: 5.5, d: 5, y: 3.6, hex: 0x7C2D12)
        poiBox(x: -52, z: 322, w: 5, h: 3.2, d: 4.6, hex: 0xD8B06A)
        poiRoof(x: -52, z: 322, w: 5, d: 4.6, y: 3.2, hex: 0x5B3A1E)
        poiBox(x: -62, z: 334, w: 4.6, h: 3.4, d: 4.2, hex: 0xC9D6DF)
        poiRoof(x: -62, z: 334, w: 4.6, d: 4.2, y: 3.4, hex: 0x334155)
        poiBox(x: -46, z: 331, w: 5.2, h: 3.8, d: 5, hex: 0xE5E0D0)
        poiRoof(x: -46, z: 331, w: 5.2, d: 5, y: 3.8, hex: 0x7C2D12)
        addSign("CITY OF GOLD", "OUTSKIRTS — POPULATION: YOU", bg: 0x111827, border: 0xF4CF6A, pos: SCNVector3(-56, 6.4, 316.5), rotY: 0, w: 9.8, h: 1.8)
        addAmberCrate(x: -44.5, z: 324.5)
    }

    // ————— Supply drops: the plane, the parachute, the beam, the ₽

    private func spawnSupplyPlane() {
        guard supplyPlane == nil, supplyCrate == nil else { return }
        var rng = SplitMix64(seed: UInt64(truncatingIfNeeded: Int64(elapsed * 1000.0)) &+ 0xBADC0FFEE)
        let drop = SCNVector3(rng.range(-380, 380), 0, rng.range(-380, 380))
        if abs(drop.x) < 175 && abs(drop.z) < 175 { return } // stay out of the downtown airspace
        supplyDropPoint = drop
        let ang = rng.range(0, 6.28)
        let dx = cos(ang) * 470, dz = sin(ang) * 470
        supplyRouteFrom = SCNVector3(drop.x - dx, 46, drop.z - dz)
        supplyRouteTo = SCNVector3(drop.x + dx, 46, drop.z + dz)

        let plane = SCNNode()
        let dark = pbrMat(hex: 0x15151D, metalness: 0.35, roughness: 0.5)
        let goldStripe = pbrMat(hex: 0xF4CF6A, metalness: 0.85, roughness: 0.22, emission: 0x2A1E00)
        let fuselage = SCNNode(geometry: SCNBox(width: 2.6, height: 1.9, length: 11.5, chamferRadius: 0.35))
        fuselage.geometry?.materials = [dark]
        plane.addChildNode(fuselage)
        let nose = SCNNode(geometry: SCNBox(width: 2.1, height: 1.5, length: 2.4, chamferRadius: 0.3))
        nose.geometry?.materials = [dark]
        nose.position = SCNVector3(0, -0.1, 6.7)
        plane.addChildNode(nose)
        let wing = SCNNode(geometry: SCNBox(width: 13.5, height: 0.35, length: 3.4, chamferRadius: 0.08))
        wing.geometry?.materials = [dark]
        wing.position = SCNVector3(0, 0.72, 0.4)
        plane.addChildNode(wing)
        let stripe = SCNNode(geometry: SCNBox(width: 2.7, height: 0.4, length: 10.6, chamferRadius: 0.05))
        stripe.geometry?.materials = [goldStripe]
        stripe.position = SCNVector3(0, 0.35, 0)
        plane.addChildNode(stripe)
        let tailV = SCNNode(geometry: SCNBox(width: 0.3, height: 2.3, length: 1.7, chamferRadius: 0.05))
        tailV.geometry?.materials = [dark]
        tailV.position = SCNVector3(0, 1.3, -5.2)
        plane.addChildNode(tailV)
        let tailH = SCNNode(geometry: SCNBox(width: 4.6, height: 0.3, length: 1.6, chamferRadius: 0.05))
        tailH.geometry?.materials = [dark]
        tailH.position = SCNVector3(0, 0.5, -5.3)
        plane.addChildNode(tailH)
        let beacon = SCNNode(geometry: SCNBox(width: 0.5, height: 0.28, length: 0.5, chamferRadius: 0.04))
        beacon.geometry?.materials = [pbrMat(hex: 0xEF4444, emission: 0xDC2626)]
        beacon.name = "supplyBeacon"
        beacon.position = SCNVector3(0, 1.05, 0.4)
        plane.addChildNode(beacon)
        plane.position = supplyRouteFrom
        plane.eulerAngles.y = Float(atan2(Double(dx), Double(dz)))
        scene.rootNode.addChildNode(plane)
        supplyPlane = plane
    }

    private func releaseSupplyCrate(at pos: SCNVector3) {
        let crate = SCNNode()
        let body = SCNNode(geometry: SCNBox(width: 1.5, height: 1.2, length: 1.5, chamferRadius: 0.12))
        body.geometry?.materials = [pbrMat(hex: 0xB45309, metalness: 0.4, roughness: 0.35, emission: 0x2A1503)]
        crate.addChildNode(body)
        let trim = SCNNode(geometry: SCNBox(width: 1.56, height: 0.26, length: 1.56, chamferRadius: 0.05))
        trim.geometry?.materials = [pbrMat(hex: 0xF4CF6A, metalness: 0.85, roughness: 0.2, emission: 0x332401)]
        trim.position = SCNVector3(0, 0.12, 0)
        crate.addChildNode(trim)
        // The parachute — every drop wears one
        let canopy = SCNNode(geometry: SCNCone(radius: 1.9, height: 0.9))
        let canopyMat = SCNMaterial()
        canopyMat.lightingModel = .constant
        canopyMat.diffuse.contents = UIColor(white: 0.95, alpha: 0.92)
        canopy.geometry?.materials = [canopyMat]
        canopy.position = SCNVector3(0, 2.15, 0)
        canopy.name = "canopy"
        crate.addChildNode(canopy)
        crate.position = pos
        scene.rootNode.addChildNode(crate)
        supplyCrate = crate
        supplyCrateVelY = 0
    }

    private func updateSupplyDrops(_ fdt: Float) {
        if isTitleMode { return }
        // Schedule the next run
        if supplyPlane == nil && supplyCrate == nil && elapsed >= supplyNextDropAt {
            spawnSupplyPlane()
        }
        // The plane crosses the sky
        if let plane = supplyPlane {
            let dir = SCNVector3(supplyRouteTo.x - supplyRouteFrom.x, 0, supplyRouteTo.z - supplyRouteFrom.z)
            let len = (dir.x * dir.x + dir.z * dir.z).squareRoot()
            if len > 0.001 {
                let nx = dir.x / len
                let nz = dir.z / len
                plane.position.x += nx * 46 * fdt
                plane.position.z += nz * 46 * fdt
            }
            if let beacon = plane.childNode(withName: "supplyBeacon", recursively: false) {
                beacon.isHidden = Int(elapsed * 2.4) % 2 == 0
            }
            if let drop = supplyDropPoint {
                let dx = plane.position.x - drop.x
                let dz = plane.position.z - drop.z
                if dx * dx + dz * dz < 36 {
                    releaseSupplyCrate(at: SCNVector3(drop.x, plane.position.y, drop.z))
                    supplyDropPoint = nil
                }
            }
            let ddx = plane.position.x - supplyRouteTo.x
            let ddz = plane.position.z - supplyRouteTo.z
            if ddx * ddx + ddz * ddz < 144 {
                plane.removeFromParentNode()
                supplyPlane = nil
                supplyNextDropAt = elapsed + Double.random(in: 70...110)
            }
        }
        // The crate falls, lands, beams, gets jacked for ₽
        if let crate = supplyCrate {
            if crate.position.y > 0.34 {
                supplyCrateVelY -= 14 * fdt
                supplyCrateVelY = max(supplyCrateVelY, -21)
                crate.position.y = max(0.34, crate.position.y + supplyCrateVelY * fdt)
                crate.eulerAngles.y += 1.5 * fdt
                if crate.position.y <= 0.34 {
                    crate.childNode(withName: "canopy", recursively: false)?.removeFromParentNode()
                    crate.eulerAngles.y = 0
                    let beam = SCNNode(geometry: SCNCylinder(radius: 0.75, height: 24))
                    let bm = SCNMaterial()
                    bm.lightingModel = .constant
                    bm.diffuse.contents = UIColor(hex: 0xFDE68A, alpha: 0.30)
                    bm.blendMode = .add
                    bm.writesToDepthBuffer = false
                    beam.geometry?.materials = [bm]
                    beam.position = SCNVector3(crate.position.x, 12.2, crate.position.z)
                    scene.rootNode.addChildNode(beam)
                    supplyBeam = beam
                }
            } else {
                if let beam = supplyBeam {
                    let s = 1.0 + Float(sin(elapsed * 3.1)) * 0.22
                    beam.scale = SCNVector3(s, 1, s)
                }
                let dx = playerPos.x - crate.position.x
                let dz = playerPos.z - crate.position.z
                if dx * dx + dz * dz < 3.6 * 3.6 {
                    crate.removeFromParentNode()
                    supplyCrate = nil
                    supplyBeam?.removeFromParentNode()
                    supplyBeam = nil
                    store?.adjustPokedollars(50_000)
                    SoundManager.shared.playJackpot()
                    store?.showToast("🪂 SUPPLY DROP SECURED! +" + PokeCurrency.format(50_000))
                    supplyNextDropAt = elapsed + Double.random(in: 75...120)
                }
            }
        }
    }

    /// CC0 open-source props (Kenney + Quaternius) from the scripted GLB→OBJ pipeline.
    /// Purely additive dressing for the named districts & plains — city core untouched.
    private func placeOpenSourceProps() {
        for p in OpenSourceAssets.placements {
            guard let node = OpenSourceAssets.makeNode(kit: p.kit, model: p.model) else { continue }
            node.position = SCNVector3(p.x, 0, p.z)
            node.eulerAngles.y = p.yaw
            node.scale = SCNVector3(p.scale, p.scale, p.scale)
            node.castsShadow = true
            scene.rootNode.addChildNode(node)
        }
    }

    private func spawnSupercar(name: String, bodyHex: UInt32, trimHex: UInt32, x: Float, z: Float, yaw: Float) {
        let g = SCNNode()
        g.position = SCNVector3(x, 0, z)
        g.eulerAngles.y = yaw

        let chassis = SCNNode(geometry: SCNBox(width: 2.05, height: 0.62, length: 4.4, chamferRadius: 0.16))
        chassis.geometry?.materials = [pbrMat(hex: bodyHex, metalness: 0.85, roughness: 0.18)]
        chassis.position = SCNVector3(0, 0.56, 0)
        g.addChildNode(chassis)

        let cabin = SCNNode(geometry: SCNBox(width: 1.65, height: 0.48, length: 2.0, chamferRadius: 0.18))
        cabin.geometry?.materials = [pbrMat(hex: 0x0F172A, metalness: 0.6, roughness: 0.12)]
        cabin.position = SCNVector3(0, 1.02, -0.15)
        g.addChildNode(cabin)

        let spoiler = SCNNode(geometry: SCNBox(width: 2.0, height: 0.08, length: 0.35, chamferRadius: 0.02))
        spoiler.geometry?.materials = [pbrMat(hex: trimHex, metalness: 0.7, roughness: 0.25)]
        spoiler.position = SCNVector3(0, 1.08, -1.95)
        g.addChildNode(spoiler)

        let wheelGeo = SCNCylinder(radius: 0.34, height: 0.26)
        wheelGeo.materials = [pbrMat(hex: 0x111116, metalness: 0.2, roughness: 0.85)]
        for (wx, wz) in [(-1.0, 1.3), (1.0, 1.3), (-1.0, -1.3), (1.0, -1.3)] as [(Float, Float)] {
            let w = SCNNode(geometry: wheelGeo)
            w.eulerAngles.z = .pi / 2
            w.position = SCNVector3(wx, 0.34, wz)
            g.addChildNode(w)
        }

        // Nitro flame cones
        let flameMat = pbrMat(hex: 0x38E8FF, emission: 0xFB923C)
        let fl = SCNNode(geometry: SCNCone(topRadius: 0.02, bottomRadius: 0.16, height: 0.95))
        fl.geometry?.materials = [flameMat]
        fl.eulerAngles.x = -.pi / 2
        fl.position = SCNVector3(-0.48, 0.44, -2.55)
        fl.isHidden = true
        let fr = fl.clone()
        fr.position.x = 0.48
        g.addChildNode(fl)
        g.addChildNode(fr)

        scene.rootNode.addChildNode(g)
        cars.append(CarEntity(name: name, node: g, flameLeft: fl, flameRight: fr, yaw: yaw))
    }

    private func makeCharacterNode(primaryHex: UInt32, trimHex: UInt32, isOwner: Bool) -> SCNNode {
        // Roblox-style blocky noob — box head, 2×2 studs, big smile (recreated in code, no external assets)
        let palette = BlockyAvatar.Palette(skinHex: isOwner ? 0xFFE5A3 : 0xF5CD30,
                                           torsoHex: primaryHex,
                                           pantsHex: isOwner ? 0x241A38 : 0x00A651,
                                           trimHex: trimHex)
        return BlockyAvatar.makeHandle(palette: palette, isOwner: isOwner).root
    }

    public func rebuildPlayerAvatar(outfit: PlayerOutfit, weapon: WeaponID?) {
        playerBodyNode.childNodes.forEach { if $0 !== playerWeaponSlot { $0.removeFromParentNode() } }
        playerWeaponSlot.childNodes.forEach { $0.removeFromParentNode() }

        let topHex = CanonicalData.wardrobeItems.first { $0.id == outfit.topID }?.colorHex ?? 0x1E293B
        let accHex = CanonicalData.wardrobeItems.first { $0.id == outfit.accessoryID }?.colorHex ?? 0xEAB308
        let body = makeCharacterNode(primaryHex: topHex, trimHex: accHex, isOwner: false)
        playerBodyNode.addChildNode(body)

        if outfit.headwearID == "head-crown" {
            let crown = SCNNode(geometry: SCNTorus(ringRadius: 0.28, pipeRadius: 0.055))
            crown.geometry?.materials = [pbrMat(hex: 0xFFD86B, metalness: 0.9, roughness: 0.18, emission: 0xB45309)]
            crown.position = SCNVector3(0, 2.2, 0)
            playerBodyNode.addChildNode(crown)
        } else if outfit.headwearID == "head-visor" {
            let visor = SCNNode(geometry: SCNBox(width: 0.52, height: 0.14, length: 0.18, chamferRadius: 0.04))
            visor.geometry?.materials = [pbrMat(hex: 0x38BDF8, metalness: 0.8, roughness: 0.1, emission: 0x0284C7)]
            visor.position = SCNVector3(0, 1.88, 0.22)
            playerBodyNode.addChildNode(visor)
        }
        if outfit.accessoryID == "acc-halo" {
            let halo = SCNNode(geometry: SCNTorus(ringRadius: 0.58, pipeRadius: 0.04))
            halo.geometry?.materials = [pbrMat(hex: 0xFDE047, emission: 0xCA8A04)]
            halo.eulerAngles.x = .pi / 2
            halo.position = SCNVector3(0, 1.45, -0.34)
            playerBodyNode.addChildNode(halo)
        }

        // Attach 3D equipped weapon mesh (Ancient Sword / Greatsword / Shards stand out!)
        if let wid = weapon {
            let goldGlow = pbrMat(hex: 0xFFD86B, metalness: 0.92, roughness: 0.16, emission: 0xD97706)
            switch wid {
            case .ancientSword:
                let blade = SCNNode(geometry: SCNBox(width: 0.12, height: 1.45, length: 0.06, chamferRadius: 0.02))
                blade.geometry?.materials = [goldGlow]
                blade.position = SCNVector3(0.48, 1.4, 0.25)
                blade.eulerAngles.x = 0.55
                playerWeaponSlot.addChildNode(blade)
            case .ancientGreatsword:
                let blade = SCNNode(geometry: SCNBox(width: 0.24, height: 2.05, length: 0.09, chamferRadius: 0.03))
                blade.geometry?.materials = [goldGlow]
                blade.position = SCNVector3(0.55, 1.55, 0.22)
                blade.eulerAngles.x = 0.42
                playerWeaponSlot.addChildNode(blade)
            case .ancientShards:
                for i in 0..<4 {
                    let a = Float(i) * (.pi / 2)
                    let sh = SCNNode(geometry: SCNPyramid(width: 0.18, height: 0.42, length: 0.18))
                    sh.geometry?.materials = [goldGlow]
                    sh.position = SCNVector3(cos(a) * 0.72, 1.5 + Float(i % 2) * 0.22, sin(a) * 0.72)
                    playerWeaponSlot.addChildNode(sh)
                }
            default:
                let w = SCNNode(geometry: SCNBox(width: 0.09, height: 0.9, length: 0.06, chamferRadius: 0.02))
                w.geometry?.materials = [pbrMat(hex: 0xCBD5E1, metalness: 0.85, roughness: 0.25)]
                w.position = SCNVector3(0.45, 1.15, 0.22)
                w.eulerAngles.x = 0.6
                playerWeaponSlot.addChildNode(w)
            }
        }
    }

    public func rebuildCompanion(speciesID: FakemonID, stage: Int) {
        companionNode.childNodes.forEach { $0.removeFromParentNode() }
        let sp = CanonicalData.species(speciesID)
        let pMat = pbrMat(hex: sp.primaryHex, metalness: 0.22, roughness: 0.38)
        let aMat = pbrMat(hex: sp.accentHex, metalness: 0.45, roughness: 0.25, emission: stage >= 2 ? sp.accentHex : nil)
        let root = SCNNode()
        let scale: Float = stage == 3 ? 1.32 : (stage == 2 ? 1.15 : 1.0)
        root.scale = SCNVector3(scale, scale, scale)

        switch sp.silhouette {
        case .table:
            let top = SCNNode(geometry: SCNBox(width: 1.1, height: 0.14, length: 0.78, chamferRadius: 0.04))
            top.geometry?.materials = [pMat]
            top.position = SCNVector3(0, 0.65, 0)
            root.addChildNode(top)
            for (lx, lz) in [(-0.45, -0.3), (0.45, -0.3), (-0.45, 0.3), (0.45, 0.3)] as [(Float, Float)] {
                let leg = SCNNode(geometry: SCNBox(width: 0.1, height: 0.6, length: 0.1, chamferRadius: 0.02))
                leg.geometry?.materials = [pMat]
                leg.position = SCNVector3(lx, 0.3, lz)
                root.addChildNode(leg)
            }
        case .bean: // Among Us
            let bean = SCNNode(geometry: SCNCapsule(capRadius: 0.36, height: 1.0))
            bean.geometry?.materials = [pMat]
            bean.position = SCNVector3(0, 0.56, 0)
            root.addChildNode(bean)
            let visor = SCNNode(geometry: SCNBox(width: 0.46, height: 0.22, length: 0.2, chamferRadius: 0.08))
            visor.geometry?.materials = [aMat]
            visor.position = SCNVector3(0, 0.72, 0.28)
            root.addChildNode(visor)
        case .dragon, .rider:
            let body = SCNNode(geometry: SCNCapsule(capRadius: 0.32, height: 1.15))
            body.geometry?.materials = [pMat]
            body.position = SCNVector3(0, 0.78, 0)
            root.addChildNode(body)
            for side: Float in [-1, 1] {
                let wing = SCNNode(geometry: SCNBox(width: 0.85, height: 0.06, length: 0.52, chamferRadius: 0.02))
                wing.geometry?.materials = [aMat]
                wing.position = SCNVector3(side * 0.58, 0.92, -0.05)
                wing.eulerAngles.z = side * 0.35
                root.addChildNode(wing)
            }
        case .chair: // Videochairaquazaex
            let seat = SCNNode(geometry: SCNBox(width: 0.78, height: 0.14, length: 0.72, chamferRadius: 0.05))
            seat.geometry?.materials = [pMat]
            seat.position = SCNVector3(0, 0.55, 0)
            let back = SCNNode(geometry: SCNBox(width: 0.74, height: 1.1, length: 0.14, chamferRadius: 0.06))
            back.geometry?.materials = [aMat]
            back.position = SCNVector3(0, 1.05, -0.3)
            root.addChildNode(seat)
            root.addChildNode(back)
        default:
            let core = SCNNode(geometry: SCNSphere(radius: 0.44))
            core.geometry?.materials = [pMat]
            core.position = SCNVector3(0, 0.62, 0)
            let crest = SCNNode(geometry: SCNCone(topRadius: 0.02, bottomRadius: 0.24, height: 0.45))
            crest.geometry?.materials = [aMat]
            crest.position = SCNVector3(0, 1.14, 0)
            root.addChildNode(core)
            root.addChildNode(crest)
        }

        if stage >= 2 {
            let aura = SCNNode(geometry: SCNTorus(ringRadius: 0.62, pipeRadius: 0.035))
            aura.geometry?.materials = [aMat]
            aura.position = SCNVector3(0, 0.14, 0)
            root.addChildNode(aura)
        }
        companionNode.addChildNode(root)
    }

    private func clampedPosition(x: Float, z: Float) -> SCNVector3 {
        var nx = max(-448, min(448, x))
        var nz = max(-448, min(448, z))
        for (minX, maxX, minZ, maxZ) in colliders {
            if nx > minX && nx < maxX && nz > minZ && nz < maxZ {
                let dLeft = abs(nx - minX)
                let dRight = abs(maxX - nx)
                let dTop = abs(nz - minZ)
                let dBot = abs(maxZ - nz)
                let m = min(min(dLeft, dRight), min(dTop, dBot))
                if m == dLeft { nx = minX }
                else if m == dRight { nx = maxX }
                else if m == dTop { nz = minZ }
                else { nz = maxZ }
            }
        }
        return SCNVector3(nx, 0, nz)
    }

    private func updateRaceRingVisibility() {
        for (i, n) in raceRingNodes.enumerated() {
            n.isHidden = !(raceActive && (i == raceNextGate || i == raceNextGate + 1))
            n.scale = (i == raceNextGate) ? SCNVector3(1.12, 1.12, 1.12) : SCNVector3(0.75, 0.75, 0.75)
        }
    }

    // MARK: - Metal Frame Loop (SCNSceneRendererDelegate)

    public func renderer(_ renderer: SCNSceneRenderer, updateAtTime time: TimeInterval) {
        if lastUpdateTime == 0 { lastUpdateTime = time; return }
        let dt = min(0.05, max(0.001, time - lastUpdateTime))
        lastUpdateTime = time
        elapsed += dt
        let fdt = Float(dt)

        // Stream cells in/out with distance (squared distances, zero allocs)
        if !cellNodes.isEmpty {
            let rr = streamRadius * streamRadius
            for cell in cellNodes {
                let dx = cell.center.x - playerPos.x
                let dz = cell.center.z - playerPos.z
                cell.node.isHidden = (dx * dx + dz * dz) > rr
            }
        }

        updateCrowd(fdt)
        updatePlainsCrowd(fdt)
        updateGoldenPlains(fdt)
        updateSupplyDrops(fdt)

        // FPS measurement
        fpsFrames += 1
        fpsAccum += dt
        if fpsAccum >= 0.5 {
            measuredFPS = max(1, Int((Double(fpsFrames) / fpsAccum).rounded()))
            fpsFrames = 0
            fpsAccum = 0
        }

        // Thermal & rolling FPS auto-scaler (guarantees smooth 60 FPS even on hot/older iPhones!)
        scaleCheckAccum += dt
        if graphics.autoThermalScale && scaleCheckAccum >= 2.0 {
            scaleCheckAccum = 0
            let thermal = ProcessInfo.processInfo.thermalState
            var target = currentScale
            if thermal == .serious || thermal == .critical || measuredFPS < 46 {
                target = max(0.65, currentScale - 0.12)
            } else if thermal == .nominal && measuredFPS >= 57 && currentScale < 1.0 {
                target = min(1.0, currentScale + 0.08)
            }
            if abs(target - currentScale) > 0.02 {
                currentScale = target
                applyGraphics(graphics)
            }
        }

        // Snapshot touch inputs
        inputLock.lock()
        let sx = stickX
        let sy = stickY
        let boost = boostHeld
        let cYaw = camYaw
        let cPitch = camPitch
        let titleMode = isTitleMode
        let blocked = inputBlocked
        inputLock.unlock()

        // Animate THE OWNER hovering + vanish dissolve
        if let owner = ownerNode, ownerPresent {
            owner.position.y = Float(0.32 + sin(elapsed * 2.2) * 0.16)
            if ownerVanishing {
                ownerVanishTimer += fdt
                let p = min(1.0, ownerVanishTimer / 1.1)
                owner.opacity = CGFloat(1.0 - p)
                owner.position.y += p * 2.8
                ownerBeamNode?.opacity = CGFloat(1.0 - p)
                if p >= 1.0 {
                    ownerPresent = false
                    ownerVanishing = false
                    owner.isHidden = true
                    ownerBeamNode?.isHidden = true
                }
            }
        }

        // Pulse Anika alert ring
        if let ring = anikaRingNode {
            let sc = Float(1.0 + sin(elapsed * 5.0) * 0.14)
            ring.scale = SCNVector3(sc, 1, sc)
        }

        if titleMode {
            let a = Float(elapsed * 0.16)
            cameraNode.position = SCNVector3(sin(a) * 42, 18 + Float(sin(elapsed * 0.4)) * 2.5, cos(a) * 42 - 8)
            cameraNode.look(at: SCNVector3(0, 12, -22))
            return
        }

        var speedMPH = 0
        var activePrompt: WorldPrompt? = nil

        if let cIdx = drivingCarIndex {
            let car = cars[cIdx]
            let throttle = blocked ? Float(0) : sy
            let steer = blocked ? Float(0) : -sx
            let isBoosting = boost && throttle > 0.1 && nitro > 2
            if isBoosting && !nitroWasActive {
                Task { @MainActor in SoundManager.shared.playNitro() }
            }
            nitroWasActive = isBoosting
            let topSpeed: Float = isBoosting ? 40 : 27
            let accel: Float = isBoosting ? 31 : 19
            if abs(throttle) > 0.05 {
                car.speed += throttle * accel * fdt
                car.speed = max(-10, min(topSpeed, car.speed))
            } else {
                car.speed *= max(0, 1 - fdt * 2.6)
            }
            if isBoosting {
                nitro = max(0, nitro - fdt * 26)
            } else {
                nitro = min(100, nitro + fdt * 12)
            }
            car.flameLeft.isHidden = !isBoosting
            car.flameRight.isHidden = !isBoosting

            if abs(car.speed) > 0.3 {
                let dir: Float = car.speed >= 0 ? 1 : -1
                car.yaw += steer * 2.25 * dir * fdt
            }
            let nx = car.node.position.x + sin(car.yaw) * car.speed * fdt
            let nz = car.node.position.z + cos(car.yaw) * car.speed * fdt
            let clamped = clampedPosition(x: nx, z: nz)
            car.node.position = SCNVector3(clamped.x, 0, clamped.z)
            car.node.eulerAngles.y = car.yaw
            playerPos = clamped
            playerYaw = car.yaw
            speedMPH = Int(abs(car.speed) * 6.2)

            // Smooth chase cam behind car
            let ideal = SCNVector3(clamped.x - sin(car.yaw) * 10.5, 4.4, clamped.z - cos(car.yaw) * 10.5)
            camCurrent = lerpVec(camCurrent, ideal, min(1, fdt * 6.5))
            cameraNode.position = camCurrent
            cameraNode.look(at: SCNVector3(clamped.x + sin(car.yaw) * 4, 1.3, clamped.z + cos(car.yaw) * 4))
        } else {
            // Comedic ragdoll flop during Anika Virus dead phase!
            if isFakeDead {
                playerBodyNode.eulerAngles.x = .pi / 2
                playerBodyNode.position.y = 0.26
            } else {
                playerBodyNode.eulerAngles.x = 0
                playerBodyNode.position.y = 0
            }

            let moveF = (blocked || isFakeDead) ? Float(0) : sy
            let moveR = (blocked || isFakeDead) ? Float(0) : sx
            let mag = hypot(moveF, moveR)
            if mag > 0.06 {
                let fwdX = sin(cYaw)
                let fwdZ = cos(cYaw)
                let rightX = -cos(cYaw)
                let rightZ = sin(cYaw)
                let vx = (fwdX * moveF + rightX * moveR) / max(1, mag)
                let vz = (fwdZ * moveF + rightZ * moveR) / max(1, mag)
                let spd: Float = boost ? 11.2 : 6.8
                let next = clampedPosition(x: playerPos.x + vx * spd * fdt, z: playerPos.z + vz * spd * fdt)
                playerPos = next
                playerYaw = atan2(vx, vz)
                speedMPH = Int(spd * 2.1)
                if !isFakeDead {
                    playerBodyNode.position.y = abs(Float(sin(elapsed * (boost ? 14 : 9)))) * 0.12
                }
            }
            playerNode.position = playerPos
            playerNode.eulerAngles.y = playerYaw

            // Companion follows smoothly
            let targetComp = SCNVector3(playerPos.x - sin(playerYaw) * 2.1 + cos(playerYaw) * 1.1, 0, playerPos.z - cos(playerYaw) * 2.1 - sin(playerYaw) * 1.1)
            companionPos = lerpVec(companionPos, targetComp, min(1, fdt * 4.5))
            companionNode.position = SCNVector3(companionPos.x, Float(sin(elapsed * 3.2)) * 0.14, companionPos.z)
            companionNode.eulerAngles.y = playerYaw

            // Orbit third-person camera
            let dist: Float = 9.0
            let ideal = SCNVector3(
                playerPos.x - sin(cYaw) * dist * cos(cPitch),
                1.8 + dist * sin(cPitch),
                playerPos.z - cos(cYaw) * dist * cos(cPitch)
            )
            camCurrent = lerpVec(camCurrent, ideal, min(1, fdt * 9.0))
            cameraNode.position = camCurrent
            cameraNode.look(at: SCNVector3(playerPos.x, 1.5, playerPos.z))

            // Find closest world prompt
            activePrompt = findNearestPrompt()
        }

        // 12-Gate Street Race checkpoint detection
        if raceActive {
            raceTimer += dt
            if raceNextGate < CanonicalData.raceCheckpoints.count {
                let cp = CanonicalData.raceCheckpoints[raceNextGate]
                raceRingNodes[raceNextGate].eulerAngles.y += fdt * 1.8
                if hypot(playerPos.x - cp.x, playerPos.z - cp.z) < 6.0 {
                    raceNextGate += 1
                    updateRaceRingVisibility()
                    if raceNextGate >= CanonicalData.raceCheckpoints.count {
                        let finishSec = raceTimer
                        raceActive = false
                        updateRaceRingVisibility()
                        Task { @MainActor [weak self] in
                            self?.store?.handleRaceCompleted(seconds: finishSec)
                        }
                    } else {
                        Task { @MainActor in SoundManager.shared.playCheckpoint() }
                    }
                }
            }
        }

        // Anika live "AKSHAJ!!" chase AI
        updateAnikaChase(dt: fdt, blocked: blocked)

        // Throttled telemetry to SwiftUI (~10 Hz to keep main thread completely idle!)
        telemetryAccum += dt
        if telemetryAccum >= 0.10 {
            telemetryAccum = 0
            let tState = ProcessInfo.processInfo.thermalState
            let tLabel = tState == .nominal ? "Cool" : (tState == .fair ? "Warm" : "Auto-Scaled")
            let snap = SceneTelemetry(
                fps: measuredFPS,
                renderScalePct: Int((currentScale * 100).rounded()),
                thermalLabel: tLabel,
                speedMPH: speedMPH,
                isDriving: drivingCarIndex != nil,
                nitroPct: Int(nitro.rounded()),
                district: districtName(x: playerPos.x, z: playerPos.z),
                prompt: activePrompt,
                anikaChasing: anikaChasing,
                anikaDistance: Int(hypot(playerPos.x - anikaPos.x, playerPos.z - anikaPos.z).rounded()),
                anikaLine: CanonicalData.anikaChaseLines[anikaLineIdx % CanonicalData.anikaChaseLines.count],
                ownerPresent: ownerPresent && !ownerVanishing,
                raceActive: raceActive,
                raceGate: raceNextGate,
                raceTotalGates: CanonicalData.raceCheckpoints.count,
                raceElapsed: raceTimer
            )
            Task { @MainActor [weak self] in
                self?.store?.telemetry = snap
            }
        }
    }

    private func updateAnikaChase(dt: Float, blocked: Bool) {
        guard let aNode = anikaNode else { return }
        if anikaCooldown > 0 { anikaCooldown -= dt }
        let dist = hypot(playerPos.x - anikaPos.x, playerPos.z - anikaPos.z)

        if !anikaChasing {
            // Smoothly return home
            let hd = hypot(anikaHome.x - anikaPos.x, anikaHome.z - anikaPos.z)
            if hd > 0.5 {
                anikaPos.x += ((anikaHome.x - anikaPos.x) / hd) * 5.0 * dt
                anikaPos.z += ((anikaHome.z - anikaPos.z) / hd) * 5.0 * dt
                aNode.position = anikaPos
            }
            if !blocked && !isFakeDead && anikaCooldown <= 0 && dist < 8.0 {
                startAnikaChase(teleportNear: false)
            }
            return
        }

        if blocked { return }

        anikaLineTimer -= dt
        if anikaLineTimer <= 0 {
            anikaLineTimer = 2.6
            anikaLineIdx = (anikaLineIdx + 1) % CanonicalData.anikaChaseLines.count
        }

        // Escape if player pulls 46m away!
        if dist > 46.0 {
            anikaChasing = false
            anikaCooldown = 22.0
            Task { @MainActor [weak self] in
                self?.store?.handleAnikaEscaped()
            }
            return
        }

        // Sprint after player!
        let chaseSpd: Float = drivingCarIndex != nil ? 13.5 : 8.8
        if dist > 0.1 {
            anikaPos.x += ((playerPos.x - anikaPos.x) / dist) * chaseSpd * dt
            anikaPos.z += ((playerPos.z - anikaPos.z) / dist) * chaseSpd * dt
            aNode.position = SCNVector3(anikaPos.x, abs(Float(sin(elapsed * 15))) * 0.18, anikaPos.z)
            aNode.eulerAngles.y = atan2(playerPos.x - anikaPos.x, playerPos.z - anikaPos.z)
        }

        // Tag threshold -> Anika Virus!
        let tagDist: Float = drivingCarIndex != nil ? 2.6 : 1.9
        if dist <= tagDist {
            anikaChasing = false
            anikaCooldown = 24.0
            Task { @MainActor [weak self] in
                self?.store?.handleAnikaTagged()
            }
        }
    }

    private func findNearestPrompt() -> WorldPrompt? {
        var best: (Float, WorldPrompt)? = nil
        func consider(_ dist: Float, _ maxR: Float, _ p: WorldPrompt) {
            if dist <= maxR && (best == nil || dist < best!.0) {
                best = (dist, p)
            }
        }
        // NPCs
        for npc in CanonicalData.npcs {
            if npc.id == .theOwner && (!ownerPresent || ownerVanishing) { continue }
            let pos = npc.id == .anika ? anikaPos : SCNVector3(npc.worldX, 0, npc.worldZ)
            let d = hypot(pos.x - playerPos.x, pos.z - playerPos.z)
            consider(d, 4.4, WorldPrompt(
                kind: .npc(npc.id),
                title: npc.id == .theOwner ? "Meet THE OWNER" : "Talk to \(npc.name)",
                subtitle: npc.id == .theOwner ? "Play Voice Recording" : npc.role
            ))
        }
        // Landmarks
        consider(hypot(playerPos.x, playerPos.z), 6.2, WorldPrompt(kind: .fountain, title: "Golden Sun Fountain", subtitle: "Free Heal & Virus Cure"))
        consider(hypot(playerPos.x - (-20.5), playerPos.z - (-6)), 5.0, WorldPrompt(kind: .boutique, title: "Enter La Boutique", subtitle: "Radiance · 5 T-Shirts"))
        consider(hypot(playerPos.x - 20.5, playerPos.z - (-4.5)), 5.2, WorldPrompt(kind: .casino, title: "El Dorado Casino", subtitle: "Slots · Blackjack · Roulette"))
        consider(hypot(playerPos.x - (-27), playerPos.z - (-25)), 5.0, WorldPrompt(kind: .mart, title: "Vice Mart & Armory", subtitle: "Ancient Sword (1TB RAM)"))
        consider(hypot(playerPos.x, playerPos.z - (-33)), 5.6, WorldPrompt(kind: .tower, title: "Battle Tower (10F)", subtitle: "Challenge Floors 1–10"))
        consider(hypot(playerPos.x - 5.0, playerPos.z - 22.0), 4.2, WorldPrompt(kind: .raceStart, title: "Car's Grand Prix", subtitle: "12-Gate Supercar Race"))
        return best?.1
    }

    private func districtName(x: Float, z: Float) -> String {
        if z < -56 {
            if x < -28 { return "WEST MERIDIAN TERRACES" }
            if x > 28 { return "EAST MERIDIAN TERRACES" }
            return "NORTH MERIDIAN TERRACES"
        }
        if z > 52 {
            if x < -28 { return "WEST HARBOR LOOP" }
            if x > 28 { return "EAST HARBOR LOOP" }
            return "HARBOR LOOP"
        }
        if x < -52 { return "NEON OUTSKIRTS" }
        if x > 52 { return "AURELIA EXTENSION" }
        if z < -28 { return "BATTLE TOWER PLAZA" }
        if z > 32 { return "MARINA BOARDWALK" }
        if x < -17 { return "LA BOUTIQUE AVENUE" }
        if x > 17 { return "EL DORADO CASINO STRIP" }
        return "AURELIA BOULEVARD"
    }

    private func lerpVec(_ a: SCNVector3, _ b: SCNVector3, _ t: Float) -> SCNVector3 {
        SCNVector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)
    }
}

// MARK: - SwiftUI Bridge (`SCNView` backed by Apple Metal)

public struct CitySceneView: UIViewRepresentable {
    public let controller: CitySceneController

    public init(controller: CitySceneController) {
        self.controller = controller
    }

    public func makeUIView(context: Context) -> SCNView {
        let view = SCNView(frame: .zero, options: [
            SCNView.Option.preferredRenderingAPI.rawValue: SCNRenderingAPI.metal.rawValue
        ])
        view.scene = controller.scene
        view.delegate = controller
        view.isPlaying = true
        view.loops = true
        view.preferredFramesPerSecond = 60
        view.antialiasingMode = .multisampling2X
        view.autoenablesDefaultLighting = false
        view.backgroundColor = UIColor(hex: 0x09080C)
        view.contentScaleFactor = min(UIScreen.main.scale, 1.75)
        controller.scnView = view
        return view
    }

    public func updateUIView(_ uiView: SCNView, context: Context) {}
}

#endif
