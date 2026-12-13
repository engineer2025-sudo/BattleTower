import Foundation
import SceneKit
import ModelIO

/// One open-source prop placement in the world. Coordinates are engine units, Y is always ground (0).
public struct OpenSourcePlacement {
    public let kit: String
    public let model: String
    public let x: Float
    public let z: Float
    public let yaw: Float
    public let scale: Float
    public init(kit: String, model: String, x: Float, z: Float, yaw: Float = 0, scale: Float = 1) {
        self.kit = kit; self.model = model; self.x = x; self.z = z; self.yaw = yaw; self.scale = scale
    }
}

/// CC0 open-source meshes (Kenney + Quaternius, converted GLB → OBJ via scripts/glb2obj.py).
/// Loaded through Model I/O (`MDLAsset`) — SceneKit's only GLB-free path that still keeps the raw kits reusable.
/// 82 placements across the named districts, THE GOLDEN PLAINS and the far north-east "unfinished part of the city".
public enum OpenSourceAssets {
    public static let bundleSubdirectory = "OpenSourceOBJ"

    public static let placements: [OpenSourcePlacement] = [
        // ── PIRATE'S COVE — bleached plunder at the eastern shoals (248, -182)
        OpenSourcePlacement(kit: "ships_pack", model: "Sail_ship", x: 253, z: -191, yaw: 0.70, scale: 1.6),
        OpenSourcePlacement(kit: "ships_pack", model: "Viking_boat", x: 242, z: -174, yaw: -0.35, scale: 1.4),
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: 243, z: -178, yaw: 0.2, scale: 4.2),
        OpenSourcePlacement(kit: "nature", model: "tree_palmShort", x: 258, z: -175, yaw: -0.4, scale: 4.0),

        // ── SENIOR'S VILLA — gold estate, his radiance resides here (-258, -152)
        OpenSourcePlacement(kit: "city-commercial", model: "detail-parasol-a", x: -252, z: -149, yaw: 0.2, scale: 4.0),
        OpenSourcePlacement(kit: "city-commercial", model: "detail-parasol-b", x: -265, z: -149, yaw: -0.2, scale: 4.0),
        OpenSourcePlacement(kit: "nature", model: "tree_oak", x: -267, z: -160, yaw: 0.5, scale: 4.2),
        OpenSourcePlacement(kit: "nature", model: "rock_largeB", x: -247, z: -157, yaw: 0.9, scale: 2.2),

        // ── ANIKA SPEEDWAY EXT. — the far north gate (168..192, 212)
        OpenSourcePlacement(kit: "street_pack", model: "Streetlight_Single", x: 170, z: 207.5, yaw: 0, scale: 4.6),
        OpenSourcePlacement(kit: "street_pack", model: "Streetlight_Single", x: 186, z: 207.5, yaw: 3.1416, scale: 4.6),
        OpenSourcePlacement(kit: "street_pack", model: "TrafficLight", x: 178, z: 212.5, yaw: 0, scale: 3.8),
        OpenSourcePlacement(kit: "city-roads", model: "construction-cone", x: 172, z: 209, yaw: 0.0, scale: 6.0),
        OpenSourcePlacement(kit: "city-roads", model: "construction-cone", x: 177, z: 209, yaw: 0.6, scale: 6.0),
        OpenSourcePlacement(kit: "city-roads", model: "construction-cone", x: 182, z: 209, yaw: -0.6, scale: 6.0),
        OpenSourcePlacement(kit: "city-roads", model: "construction-barrier", x: 178, z: 210.5, yaw: 0, scale: 5.0),
        OpenSourcePlacement(kit: "city-roads", model: "light-square", x: 165, z: 212, yaw: 0, scale: 9.0),
        OpenSourcePlacement(kit: "city-roads", model: "light-square", x: 191, z: 212, yaw: 0, scale: 9.0),
        OpenSourcePlacement(kit: "car", model: "race", x: 178, z: 204.5, yaw: 1.5708, scale: 1.15),
        OpenSourcePlacement(kit: "street_pack", model: "Street_Straight", x: 178, z: 199.5, yaw: 0, scale: 2.4),

        // ── GONE FISHING — dockside camp, far west-north shore (-192, 228)
        OpenSourcePlacement(kit: "survival_pack", model: "Tent", x: -191, z: 225, yaw: 0.3, scale: 0.28),
        OpenSourcePlacement(kit: "survival_pack", model: "Bonfire", x: -189, z: 231, yaw: 0.0, scale: 2.0),
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: -197, z: 224, yaw: 0.8, scale: 4.2),
        OpenSourcePlacement(kit: "city-roads", model: "sign-highway", x: -183, z: 232, yaw: 0.8, scale: 6.0),
        OpenSourcePlacement(kit: "car", model: "hatchback-sports", x: -174, z: 228.5, yaw: 2.1, scale: 1.15),
        OpenSourcePlacement(kit: "survival_pack", model: "FlareGun", x: -188.2, z: 229.2, yaw: -0.6, scale: 0.65),
        OpenSourcePlacement(kit: "survival_pack", model: "GasCan", x: -190.6, z: 232.3, yaw: 0.5, scale: 0.72),
        OpenSourcePlacement(kit: "survival_pack", model: "PropaneTank", x: -186.5, z: 233.2, yaw: -0.3, scale: 0.70),

        // ── THE BLACK MARKET — violet vaults at the north-east rim (298, 62) + annex (308, 70)
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "AC", x: 293.5, z: 57.5, yaw: 0.3, scale: 1.6),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "AC_Side", x: 302.5, z: 58.5, yaw: -0.2, scale: 1.4),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Antenna_1", x: 311, z: 76, yaw: 0.0, scale: 4.5),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Antenna_2", x: 306, z: 66, yaw: 0.9, scale: 3.0),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Light_Square", x: 295, z: 59, yaw: 0, scale: 2.4),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Light_Square", x: 305, z: 65, yaw: 0, scale: 2.4),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Lootbox", x: 298.5, z: 66.5, yaw: 0.4, scale: 1.6),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Lootbox", x: 309, z: 69, yaw: -0.3, scale: 1.6),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_ContainerFull", x: 310, z: 73, yaw: 0.5, scale: 4.2),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Crate", x: 296.5, z: 65, yaw: 0.2, scale: 1.6),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Crate", x: 303.5, z: 63, yaw: -0.3, scale: 1.6),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Vessel", x: 300, z: 68, yaw: 0.0, scale: 1.8),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Computer", x: 294, z: 63, yaw: 0.9, scale: 1.5),
        OpenSourcePlacement(kit: "street_pack", model: "Streetlight_Double", x: 291, z: 60, yaw: 0, scale: 4.6),
        OpenSourcePlacement(kit: "city-industrial", model: "chimney-large", x: 315, z: 79, yaw: 0.2, scale: 5.0),
        OpenSourcePlacement(kit: "car", model: "sedan-sports", x: 302.5, z: 55.5, yaw: 0.8, scale: 1.15),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Cable_Long", x: 301.5, z: 62.5, yaw: 0.35, scale: 2.2),

        // ── VICE MINE 7 — the stacked-stone pit, far north-west (-318, -18)
        OpenSourcePlacement(kit: "city-industrial", model: "chimney-basic", x: -321.5, z: -15, yaw: 0.1, scale: 7.0),
        OpenSourcePlacement(kit: "city-industrial", model: "chimney-large", x: -313.5, z: -21.5, yaw: -0.2, scale: 5.0),
        OpenSourcePlacement(kit: "city-industrial", model: "building-a", x: -322, z: -22, yaw: 0.4, scale: 4.5),
        OpenSourcePlacement(kit: "city-industrial", model: "building-b", x: -310, z: -13, yaw: -0.3, scale: 4.5),
        OpenSourcePlacement(kit: "nature", model: "rock_largeA", x: -315, z: -10, yaw: 0.4, scale: 2.2),

        // ── POPPY FIELDS — do not sneeze (109..130, -314..-340)
        OpenSourcePlacement(kit: "nature", model: "mushroom_red", x: 113, z: -319, yaw: 0, scale: 3.0),
        OpenSourcePlacement(kit: "nature", model: "mushroom_red", x: 125, z: -332, yaw: 0.7, scale: 3.0),
        OpenSourcePlacement(kit: "nature", model: "plant_bush", x: 118, z: -325, yaw: 0.3, scale: 3.5),
        OpenSourcePlacement(kit: "nature", model: "tree_fat", x: 109, z: -333, yaw: 1.4, scale: 4.5),
        OpenSourcePlacement(kit: "simple_nature_pack", model: "Tree2", x: 132, z: -326, yaw: -0.8, scale: 0.9),
        OpenSourcePlacement(kit: "nature_pack", model: "BirchTree_3", x: 128, z: -317, yaw: 0.9, scale: 1.1),

        // ── CITY OF GOLD OUTSKIRTS — the last friendly cottages (-46..-66, 318..334)
        OpenSourcePlacement(kit: "buildings_pack_2", model: "Building1_Large", x: -50, z: 326, yaw: 0.2, scale: 2.0),
        OpenSourcePlacement(kit: "buildings_pack_2", model: "Building3_Big", x: -62, z: 331, yaw: -0.4, scale: 1.6),
        OpenSourcePlacement(kit: "street_pack", model: "Streetlight_Single", x: -56, z: 329, yaw: 0, scale: 4.6),
        OpenSourcePlacement(kit: "city-roads", model: "sign-highway-wide", x: -44, z: 321, yaw: 0.5, scale: 6.0),

        // ── THE GOLDEN PLAINS — palms & stones along the old trade roads
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: 120, z: -140, yaw: 0.4, scale: 4.2),
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: -150, z: 60, yaw: 1.2, scale: 4.2),
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: -60, z: -240, yaw: 2.1, scale: 4.2),
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: 200, z: -60, yaw: 2.8, scale: 4.2),
        OpenSourcePlacement(kit: "nature", model: "tree_palmTall", x: -220, z: -260, yaw: 0.9, scale: 4.2),
        OpenSourcePlacement(kit: "nature_pack", model: "PalmTree_1", x: 88, z: -188, yaw: 0.0, scale: 1.15),
        OpenSourcePlacement(kit: "nature_pack", model: "PalmTree_3", x: -108, z: -160, yaw: 1.1, scale: 1.15),
        OpenSourcePlacement(kit: "nature_pack", model: "PalmTree_2", x: 160, z: 150, yaw: 2.0, scale: 1.4),
        OpenSourcePlacement(kit: "nature_pack", model: "PalmTree_4", x: -80, z: 120, yaw: 0.5, scale: 1.4),
        OpenSourcePlacement(kit: "nature_pack", model: "CommonTree_2", x: -210, z: 140, yaw: 1.7, scale: 1.3),
        OpenSourcePlacement(kit: "nature", model: "rock_largeA", x: 140, z: 180, yaw: 0.7, scale: 2.2),
        OpenSourcePlacement(kit: "nature", model: "rock_largeA", x: -190, z: -40, yaw: 2.2, scale: 2.2),
        OpenSourcePlacement(kit: "simple_nature_pack", model: "Rock2", x: 75, z: -260, yaw: 0.2, scale: 1.6),

        // ── THE VICE DIMENSION — the portal that didn't stay closed (0, -396)
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Teleporter_1", x: -5, z: -392, yaw: 0.5, scale: 1.6),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Teleporter_2", x: 5, z: -392, yaw: -0.5, scale: 1.6),
        OpenSourcePlacement(kit: "modular_sci_fi", model: "Props_Laser", x: 0, z: -389, yaw: 0.0, scale: 1.6),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Antenna_1", x: -8, z: -398, yaw: 0.0, scale: 4.5),
        OpenSourcePlacement(kit: "cyberpunk_pack", model: "Antenna_2", x: 9, z: -390, yaw: 0.4, scale: 3.0),

        // ── THE PART OF THE CITY THAT DIDN'T STOP — skyline silhouettes beyond the Black Market
        OpenSourcePlacement(kit: "city-commercial", model: "building-skyscraper-a", x: 332, z: 28, yaw: 0.2, scale: 6.0),
        OpenSourcePlacement(kit: "city-commercial", model: "building-skyscraper-b", x: 348, z: 60, yaw: 0.8, scale: 5.0),
        OpenSourcePlacement(kit: "city-commercial", model: "building-skyscraper-c", x: 334, z: 52, yaw: 1.5, scale: 4.5),
        OpenSourcePlacement(kit: "city-commercial", model: "building-skyscraper-d", x: 352, z: 26, yaw: 0.4, scale: 4.0),
        OpenSourcePlacement(kit: "city-commercial", model: "building-skyscraper-e", x: 320, z: 38, yaw: 2.3, scale: 4.5),
    ]

    /// Loads one converted OBJ via Model I/O and re-pivots it so it stands on the ground at y = 0.
    public static func makeNode(kit: String, model: String) -> SCNNode? {
        guard let url = Bundle.main.url(forResource: model, withExtension: "obj",
                                        subdirectory: bundleSubdirectory + "/" + kit) else {
            print("⚠️ OpenSource OBJ missing from bundle: \(bundleSubdirectory)/\(kit)/\(model).obj")
            return nil
        }
        let asset = MDLAsset(url: url)
        let node = SCNNode(mdlObject: asset)
        let (minV, maxV) = node.boundingBox
        let dx = (minV.x + maxV.x) * 0.5
        let dz = (minV.z + maxV.z) * 0.5
        // Pivot at base-center so placements sit ON the ground with trivial yaw math.
        node.pivot = SCNMatrix4MakeTranslation(dx, minV.y, dz)
        return node
    }
}
