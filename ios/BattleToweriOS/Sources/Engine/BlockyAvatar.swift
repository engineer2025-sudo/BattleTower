import UIKit
import SceneKit

/// Roblox-style "blocky noob" avatars, recreated procedurally — zero external assets,
/// zero licensing concerns, identical chunky silhouette (box head, 2x2 studs, smile decal).
/// Used for the full cast (NPCs, the player body, and the ambient crowd wandering the promenade).
public enum BlockyAvatar {

    public struct Palette {
        public let skinHex: UInt32
        public let torsoHex: UInt32
        public let pantsHex: UInt32
        public let trimHex: UInt32

        public init(skinHex: UInt32 = 0xF5CD30, torsoHex: UInt32 = 0x00A2FF,
                    pantsHex: UInt32 = 0x00A651, trimHex: UInt32 = 0xED1C24) {
            self.skinHex = skinHex
            self.torsoHex = torsoHex
            self.pantsHex = pantsHex
            self.trimHex = trimHex
        }
    }

    public struct Handle {
        public let root: SCNNode
        public let head: SCNNode
        public let torso: SCNNode
        public let leftArm: SCNNode
        public let rightArm: SCNNode
        public let leftLeg: SCNNode
        public let rightLeg: SCNNode
    }

    /// Classic yellow-skinned noob: blue torso, green legs, red buckle trim.
    public static let classic = Palette()
    /// City of Gold exclusive — molten gold torso over midnight pants.
    public static let cityGold = Palette(skinHex: 0xFFD75E, torsoHex: 0xF4CF6A, pantsHex: 0x2B1D4A, trimHex: 0x111827)
    /// Silent grey wanderer.
    public static let guest = Palette(skinHex: 0xC6C6C6, torsoHex: 0x8B8B8B, pantsHex: 0x5F5F5F, trimHex: 0x3A3A3A)
    /// Crimson/white split jersey noob.
    public static let crimson = Palette(skinHex: 0xF5CD30, torsoHex: 0xED1C24, pantsHex: 0x0057A8, trimHex: 0xFFFFFF)
    /// Teal-and-sandal noob.
    public static let teal = Palette(skinHex: 0xF5CD30, torsoHex: 0x00C4B4, pantsHex: 0x7A3A22, trimHex: 0xFFE69A)

    // MARK: - Materials

    private static func uiColor(_ hex: UInt32, alpha: CGFloat = 1.0) -> UIColor {
        UIColor(red: CGFloat((hex >> 16) & 0xFF) / 255.0,
                green: CGFloat((hex >> 8) & 0xFF) / 255.0,
                blue: CGFloat(hex & 0xFF) / 255.0,
                alpha: alpha)
    }

    private static func plastic(_ hex: UInt32) -> SCNMaterial {
        let m = SCNMaterial()
        m.diffuse.contents = uiColor(hex)
        m.specular.contents = UIColor(white: 0.55, alpha: 1.0)
        m.shininess = 0.55
        m.roughness.contents = 0.38
        m.metalness.contents = 0.02
        return m
    }

    // MARK: - Face decal (eyes + big smile, drawn once per palette)

    private static var cachedFace: UIImage? = nil
    private static var cachedOwnerFace: UIImage? = nil

    private static func faceImage(isOwner: Bool) -> UIImage {
        if isOwner, let cachedOwnerFace { return cachedOwnerFace }
        if !isOwner, let cachedFace { return cachedFace }
        let size = CGSize(width: 256, height: 256)
        let image = UIGraphicsImageRenderer(size: size).image { ctx in
            UIColor.clear.setFill()
            ctx.fill(CGRect(origin: .zero, size: size))
            let ink = UIColor(red: 0.06, green: 0.05, blue: 0.12, alpha: 1)
            // Two chunky square eyes
            ink.setFill()
            UIBezierPath(roundedRect: CGRect(x: 52, y: 74, width: 34, height: 44), cornerRadius: 7).fill()
            UIBezierPath(roundedRect: CGRect(x: 170, y: 74, width: 34, height: 44), cornerRadius: 7).fill()
            // Eye glints
            UIColor.white.setFill()
            UIBezierPath(ovalIn: CGRect(x: 60, y: 80, width: 10, height: 10)).fill()
            UIBezierPath(ovalIn: CGRect(x: 178, y: 80, width: 10, height: 10)).fill()
            // The smile — one bold friendly arc (owner gets a wider, smugger curve)
            let smile = UIBezierPath()
            if isOwner {
                smile.move(to: CGPoint(x: 58, y: 168))
                smile.addQuadCurve(to: CGPoint(x: 198, y: 148), controlPoint: CGPoint(x: 128, y: 196))
            } else {
                smile.move(to: CGPoint(x: 64, y: 156))
                smile.addQuadCurve(to: CGPoint(x: 192, y: 156), controlPoint: CGPoint(x: 128, y: 214))
            }
            smile.lineWidth = 17
            smile.lineCapStyle = .round
            ink.setStroke()
            smile.stroke()
        }
        if isOwner { cachedOwnerFace = image } else { cachedFace = image }
        return image
    }

    // MARK: - Builder

    /// Builds the full blocky body. Total height ≈ 2.05 units (matches the legacy cast scale).
    public static func makeHandle(palette: Palette, isOwner: Bool = false) -> Handle {
        let root = SCNNode()

        // Grounded AO contact shadow disc
        let ao = SCNNode(geometry: SCNCylinder(radius: 0.5, height: 0.015))
        let aoMat = SCNMaterial()
        aoMat.lightingModel = .constant
        aoMat.diffuse.contents = UIColor(white: 0, alpha: 0.38)
        ao.geometry?.materials = [aoMat]
        ao.position = SCNVector3(0, 0.012, 0)
        root.addChildNode(ao)

        // ——— Legs (green by default) — pivots at the hips so walk-swing works
        func makeLeg(x: Float) -> SCNNode {
            let pivot = SCNNode()
            pivot.position = SCNVector3(x, 0.80, 0)
            let box = SCNNode(geometry: SCNBox(width: 0.235, height: 0.74, length: 0.245, chamferRadius: 0.02))
            box.geometry?.materials = [plastic(palette.pantsHex)]
            box.position = SCNVector3(0, -0.37, 0)
            box.castsShadow = true
            pivot.addChildNode(box)
            root.addChildNode(pivot)
            return pivot
        }
        let leftLeg = makeLeg(x: -0.145)
        let rightLeg = makeLeg(x: 0.145)

        // ——— Torso — the boxy slab every Roblox kid knows
        let torsoPivot = SCNNode()
        torsoPivot.position = SCNVector3(0, 0, 0)
        let torso = SCNNode(geometry: SCNBox(width: 0.64, height: 0.62, length: 0.31, chamferRadius: 0.03))
        torso.geometry?.materials = [plastic(palette.torsoHex)]
        torso.position = SCNVector3(0, 1.11, 0)
        torso.castsShadow = true
        torsoPivot.addChildNode(torso)

        // Waist trim slab (belt buckle energy)
        let trim = SCNNode(geometry: SCNBox(width: 0.655, height: 0.085, length: 0.325, chamferRadius: 0.02))
        trim.geometry?.materials = [plastic(palette.trimHex)]
        trim.position = SCNVector3(0, 0.845, 0)
        torsoPivot.addChildNode(trim)

        // Blocky chest emblem (contrasting square over the heart)
        let emblem = SCNNode(geometry: SCNBox(width: 0.16, height: 0.15, length: 0.022, chamferRadius: 0.008))
        emblem.geometry?.materials = [plastic(palette.trimHex)]
        emblem.position = SCNVector3(0, 1.14, 0.165)
        torsoPivot.addChildNode(emblem)
        root.addChildNode(torsoPivot)

        // ——— Arms — skin slabs, pivots at the shoulders
        func makeArm(x: Float, side: Float) -> SCNNode {
            let pivot = SCNNode()
            pivot.position = SCNVector3(x, 1.37, 0)
            pivot.eulerAngles.z = side * -0.10
            let box = SCNNode(geometry: SCNBox(width: 0.20, height: 0.64, length: 0.21, chamferRadius: 0.02))
            box.geometry?.materials = [plastic(palette.skinHex)]
            box.position = SCNVector3(0, -0.27, 0)
            box.castsShadow = true
            pivot.addChildNode(box)
            root.addChildNode(pivot)
            return pivot
        }
        let leftArm = makeArm(x: -0.425, side: -1)
        let rightArm = makeArm(x: 0.425, side: 1)

        // ——— Head — the famous box, 2×2 studs, smile decal on the +Z face
        let head = SCNNode(geometry: SCNBox(width: 0.52, height: 0.47, length: 0.49, chamferRadius: 0.035))
        head.geometry?.materials = [plastic(palette.skinHex)]
        head.position = SCNVector3(0, 1.685, 0)
        head.castsShadow = true
        root.addChildNode(head)

        // Face decal as a separate plane (renderer/order agnostic, no material-index guessing)
        let faceMat = SCNMaterial()
        faceMat.lightingModel = .constant
        faceMat.diffuse.contents = faceImage(isOwner: isOwner)
        faceMat.diffuse.contentsTransform = SCNMatrix4Identity
        let face = SCNNode(geometry: SCNPlane(width: 0.44, height: 0.42))
        face.geometry?.materials = [faceMat]
        face.position = SCNVector3(0, 1.685, 0.2485)
        root.addChildNode(face)

        // 2×2 studs on the crown of the head — the giveaway silhouette
        let studGeo = SCNCylinder(radius: 0.062, height: 0.05)
        for sx in [Float(-0.13), Float(0.13)] {
            for sz in [Float(-0.115), Float(0.115)] {
                let stud = SCNNode(geometry: studGeo)
                stud.geometry?.materials = [plastic(palette.skinHex)]
                stud.position = SCNVector3(sx, 1.92 + 0.022, sz)
                root.addChildNode(stud)
            }
        }

        if isOwner {
            // THE OWNER keeps the crown from the legacy build — gold, always
            let crown = SCNNode(geometry: SCNTorus(ringRadius: 0.30, pipeRadius: 0.055))
            crown.geometry?.materials = [plastic(0xFFD86B)]
            crown.geometry?.materials.first?.emission.contents = uiColor(0xD97706)
            crown.position = SCNVector3(0, 2.02, 0)
            crown.eulerAngles.x = .pi / 2
            root.addChildNode(crown)
        }

        return Handle(root: root, head: head, torso: torso,
                      leftArm: leftArm, rightArm: rightArm,
                      leftLeg: leftLeg, rightLeg: rightLeg)
    }
}
