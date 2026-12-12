// swift-tools-version: 5.9
import PackageDescription

/// Portable Swift Package exposing pure-Swift Battle T.O.W.E.R. core rules,
/// 18x18 Pokémon type chart, 23 canonical Real-Time Fakémon, 7 user-given NPCs,
/// hyperinflated Pokédollar economy, and tactical battle math + XCTest verification suite.
/// For the full Metal 3D iPhone app, open `BattleTower.xcodeproj` in Xcode.
let package = Package(
    name: "BattleTowerCore",
    platforms: [
        .iOS(.v16),
        .macOS(.v13)
    ],
    products: [
        .library(
            name: "BattleTowerCore",
            targets: ["BattleTowerCore"]
        )
    ],
    targets: [
        .target(
            name: "BattleTowerCore",
            path: "Sources/Core"
        ),
        .testTarget(
            name: "BattleTowerCoreTests",
            dependencies: ["BattleTowerCore"],
            path: "Tests"
        )
    ]
)
