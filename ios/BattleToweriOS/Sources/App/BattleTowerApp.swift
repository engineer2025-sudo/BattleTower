import SwiftUI

#if os(iOS)
@main
struct BattleTowerApp: App {
    @StateObject private var store = GameStore()

    var body: some Scene {
        WindowGroup {
            RootGameView(store: store)
                .statusBarHidden(true)
                .preferredColorScheme(.dark)
        }
    }
}

struct RootGameView: View {
    @ObservedObject var store: GameStore
    @State private var sceneController: CitySceneController? = nil

    var body: some View {
        ZStack {
            Color.towerBg.ignoresSafeArea()

            if let ctrl = sceneController {
                CitySceneView(controller: ctrl)
                    .ignoresSafeArea()
            }

            switch store.screen {
            case .title:
                TitleScreenView(store: store)
            case .setup:
                SetupWizardView(store: store)
            case .playing:
                if let ctrl = sceneController {
                    GameHUDView(
                        store: store,
                        onStickChange: { x, y, boost in ctrl.setVirtualStick(x: x, y: y, boost: boost) },
                        onCameraDrag: { dyaw, dpitch in ctrl.rotateCamera(deltaYaw: dyaw, deltaPitch: dpitch) },
                        onToggleVehicle: { ctrl.toggleOrSummonVehicle() }
                    )
                }

                if store.battle == nil && !store.showOwnerEncounter {
                    AnikaOverlayView(store: store)
                }

                if store.battle != nil {
                    BattleOverlayView(store: store)
                        .onAppear { SoundManager.shared.playBundledTheme(file: "score-danger-strong-boss", ext: "mp3") }
                        .onDisappear { SoundManager.shared.stopBundledTheme() }
                }

                if store.showOwnerEncounter {
                    OwnerEncounterView(store: store)
                }

                if store.save?.isBanned == true {
                    BannedOverlayView(store: store)
                }
            }
        }
        .sheet(item: $store.activeSheet) { sheet in
            ActiveSheetRouter(sheet: sheet, store: store)
        }
        .onAppear {
            if sceneController == nil {
                let c = CitySceneController(store: store)
                sceneController = c
                if let s = store.save { store.syncAllToScene(s) }
            }
            updateSceneMode()
        }
        .onChange(of: store.telemetry.raceActive) { active in
            if active {
                SoundManager.shared.playBundledTheme(file: "score-8bit-spaceshooter", ext: "mp3")
            } else {
                SoundManager.shared.stopBundledTheme()
            }
        }
        .onChange(of: store.screen) { _ in updateSceneMode() }
        .onChange(of: store.activeSheet) { _ in updateSceneMode() }
        .onChange(of: store.showOwnerEncounter) { _ in updateSceneMode() }
        .onChange(of: store.battle != nil) { _ in updateSceneMode() }
    }

    private func updateSceneMode() {
        let isTitle = store.screen != .playing
        let blocked = isTitle || store.activeSheet != nil || store.battle != nil || store.showOwnerEncounter || (store.save?.isBanned == true)
        sceneController?.setMode(isTitle: isTitle, blocked: blocked)
    }
}
#endif
