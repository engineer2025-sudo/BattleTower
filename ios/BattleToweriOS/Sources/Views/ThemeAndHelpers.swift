import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// MARK: - Luxury Art-Deco Gold Palette & Reusable iPhone UI Components

public extension Color {
    init(hex: UInt32, opacity: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: opacity)
    }

    static let towerGold = Color(hex: 0xF4CF6A)
    static let towerGoldDeep = Color(hex: 0xB88628)
    static let towerBg = Color(hex: 0x0A0812)
    static let towerPink = Color(hex: 0xEC4899)
    static let towerCyan = Color(hex: 0x38E8FF)
    static let towerEmerald = Color(hex: 0x34D399)
}

public struct GoldGradientButtonStyle: ButtonStyle {
    public var disabled: Bool = false
    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 13, weight: .black, design: .rounded))
            .foregroundColor(.black)
            .padding(.horizontal, 16)
            .padding(.vertical, 11)
            .background(
                LinearGradient(
                    colors: disabled
                        ? [Color.gray.opacity(0.45), Color.gray.opacity(0.3)]
                        : [Color(hex: 0xFFE69A), Color(hex: 0xE5B242)],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            .scaleEffect(configuration.isPressed ? 0.96 : 1.0)
            .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

/// Loads bundled JPG portraits directly from `Bundle.main` with graceful fallback.
public struct BundledPortrait: View {
    public let filename: String
    public var size: CGFloat = 52
    public var cornerRadius: CGFloat = 14
    public var borderColor: Color = .towerGold

    public init(filename: String, size: CGFloat = 52, cornerRadius: CGFloat = 14, borderColor: Color = .towerGold) {
        self.filename = filename
        self.size = size
        self.cornerRadius = cornerRadius
        self.borderColor = borderColor
    }

    public var body: some View {
        let base = (filename as NSString).deletingPathExtension
        let ext = (filename as NSString).pathExtension
        Group {
            #if canImport(UIKit)
            if let path = Bundle.main.path(forResource: base, ofType: ext),
               let uiImg = UIImage(contentsOfFile: path) {
                Image(uiImage: uiImg)
                    .resizable()
                    .scaledToFill()
            } else {
                fallbackView
            }
            #else
            fallbackView
            #endif
        }
        .frame(width: size, height: size)
        .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .stroke(borderColor.opacity(0.75), lineWidth: 1.5)
        )
    }

    private var fallbackView: some View {
        ZStack {
            LinearGradient(colors: [borderColor.opacity(0.4), .black], startPoint: .top, endPoint: .bottom)
            Image(systemName: "person.fill")
                .foregroundColor(.white.opacity(0.8))
        }
    }
}

/// Loads the curated Kenney CC0 UI/icon sprites bundled under `OpenSourceUI/`.
/// White icon packs are template-tinted; colored packs keep their original pixels.
public enum OpenSourceUIAssets {
    public static let bundleSubdirectory = "OpenSourceUI"

    public static func imageURL(named name: String, subdirectory: String) -> URL? {
        Bundle.main.url(forResource: name, withExtension: "png",
                        subdirectory: bundleSubdirectory + "/" + subdirectory)
    }

    #if canImport(UIKit)
    public static func image(named name: String, subdirectory: String) -> UIImage? {
        guard let url = imageURL(named: name, subdirectory: subdirectory) else { return nil }
        return UIImage(contentsOfFile: url.path)
    }
    #endif
}

/// SwiftUI wrapper with graceful fallback and optional template tinting.
public struct OpenSourceUIIcon: View {
    public let name: String
    public let subdirectory: String
    public var size: CGFloat = 24
    public var tint: Color? = .white
    public var fallbackSystemName: String = "questionmark.square"

    public init(_ name: String, subdirectory: String, size: CGFloat = 24, tint: Color? = .white, fallbackSystemName: String = "questionmark.square") {
        self.name = name; self.subdirectory = subdirectory; self.size = size; self.tint = tint; self.fallbackSystemName = fallbackSystemName
    }

    public var body: some View {
        Group {
            #if canImport(UIKit)
            if let img = OpenSourceUIAssets.image(named: name, subdirectory: subdirectory) {
                Image(uiImage: img)
                    .renderingMode(tint == nil ? .original : .template)
                    .resizable()
                    .scaledToFit()
                    .foregroundColor(tint ?? .white)
            } else {
                Image(systemName: fallbackSystemName)
                    .resizable()
                    .scaledToFit()
                    .foregroundColor(tint ?? .white)
            }
            #else
            Image(systemName: fallbackSystemName)
                .resizable()
                .scaledToFit()
                .foregroundColor(tint ?? .white)
            #endif
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

/// Crisp stylized badge for any of the 23 canonical Real-Time Fakémon.
public struct FakemonAvatar: View {
    public let speciesID: FakemonID
    public var stage: Int = 1
    public var size: CGFloat = 52

    public var body: some View {
        let sp = CanonicalData.species(speciesID)
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.26, style: .continuous)
                .fill(
                    RadialGradient(
                        colors: [Color(hex: sp.primaryHex, opacity: 0.72), Color(hex: 0x120E1D)],
                        center: .topLeading,
                        startRadius: 2,
                        endRadius: size
                    )
                )
            VStack(spacing: 1) {
                Text(glyph(for: sp.silhouette))
                    .font(.system(size: size * 0.44))
                if stage > 1 {
                    Text(stage == 3 ? "III" : "II")
                        .font(.system(size: max(8, size * 0.16), weight: .black, design: .monospaced))
                        .foregroundColor(.towerGold)
                }
            }
        }
        .frame(width: size, height: size)
        .overlay(
            RoundedRectangle(cornerRadius: size * 0.26, style: .continuous)
                .stroke(Color(hex: sp.accentHex, opacity: 0.75), lineWidth: 1.4)
        )
    }

    private func glyph(for s: BodySilhouette) -> String {
        switch s {
        case .table: return "🪑"
        case .blocky: return "🟨"
        case .boulder: return "🪨"
        case .bean: return "📮"
        case .frog: return "🐸"
        case .mantis: return "🦗"
        case .wolf: return "🐺"
        case .dragon: return "🐉"
        case .eel: return "⚡"
        case .bug: return "🪲"
        case .orb: return "🔮"
        case .fox: return "🦊"
        case .scythe: return "🌙"
        case .bird: return "🦅"
        case .shield: return "🔰"
        case .prism: return "💎"
        case .chair: return "💺"
        case .rider: return "👑"
        }
    }
}

public struct GlassCard<Content: View>: View {
    public var borderColor: Color = .towerGold
    @ViewBuilder public var content: Content

    public init(borderColor: Color = .towerGold, @ViewBuilder content: () -> Content) {
        self.borderColor = borderColor
        self.content = content()
    }

    public var body: some View {
        content
            .background(Color(hex: 0x110E1B, opacity: 0.90))
            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .stroke(borderColor.opacity(0.32), lineWidth: 1.1)
            )
    }
}

public struct TypePill: View {
    public let type: PokemonType
    public var body: some View {
        Text(type.rawValue.uppercased())
            .font(.system(size: 9, weight: .black, design: .rounded))
            .foregroundColor(.white)
            .padding(.horizontal, 7)
            .padding(.vertical, 2.5)
            .background(Color(hex: type.hexColor, opacity: 0.85))
            .clipShape(Capsule())
    }
}
