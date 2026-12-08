import SwiftUI

/// Native iPhone HUD + Virtual Dual-Thumb Touch Controls (Locked 60 FPS overlay!).
public struct GameHUDView: View {
    @ObservedObject var store: GameStore
    public let onStickChange: (Float, Float, Bool) -> Void
    public let onCameraDrag: (Float, Float) -> Void
    public let onToggleVehicle: () -> Void

    @State private var knobOffset: CGSize = .zero
    @State private var stickVec: (Float, Float) = (0, 0)
    @State private var boosting: Bool = false
    @State private var lastCamDrag: CGPoint? = nil

    private let stickRadius: CGFloat = 42

    public var body: some View {
        guard let save = store.save else { return AnyView(EmptyView()) }
        let activeVice = save.squad.indices.contains(save.activeViceIndex) ? save.squad[save.activeViceIndex] : save.squad[0]
        let isAce = (save.activeClass == .ace && save.aceViceID == activeVice.id)

        return AnyView(
            ZStack {
                // Invisible right-half camera orbit swipe gesture
                HStack(spacing: 0) {
                    Color.clear
                        .allowsHitTesting(false)
                    Color.clear
                        .contentShape(Rectangle())
                        .gesture(
                            DragGesture(minimumDistance: 2)
                                .onChanged { val in
                                    if let last = lastCamDrag {
                                        let dx = Float(val.location.x - last.x)
                                        let dy = Float(val.location.y - last.y)
                                        onCameraDrag(dx * 0.006, dy * 0.004)
                                    }
                                    lastCamDrag = val.location
                                }
                                .onEnded { _ in lastCamDrag = nil }
                        )
                }
                .ignoresSafeArea()

                VStack(spacing: 0) {
                    // TOP BAR
                    HStack(alignment: .top, spacing: 8) {
                        // Active Companion + 3 Lives
                        Button {
                            SoundManager.shared.playClick()
                            store.activeSheet = .squad
                        } label: {
                            HStack(spacing: 8) {
                                FakemonAvatar(speciesID: activeVice.speciesID, stage: activeVice.evolutionStage, size: 36)
                                VStack(alignment: .leading, spacing: 2) {
                                    HStack(spacing: 4) {
                                        Text(CanonicalData.species(activeVice.speciesID).name)
                                            .font(.system(size: 11, weight: .black))
                                            .foregroundColor(.white)
                                            .lineLimit(1)
                                        if isAce {
                                            Text("ACE 2.25×")
                                                .font(.system(size: 7, weight: .black, design: .monospaced))
                                                .foregroundColor(.black)
                                                .padding(.horizontal, 4)
                                                .padding(.vertical, 1)
                                                .background(Color.towerGold)
                                                .clipShape(Capsule())
                                        }
                                    }
                                    HStack(spacing: 5) {
                                        Text("Lv.\(activeVice.level)")
                                            .font(.system(size: 9, weight: .bold, design: .monospaced))
                                            .foregroundColor(.towerGold)
                                        HStack(spacing: 2) {
                                            ForEach(0..<3, id: \.self) { i in
                                                Image(systemName: i < save.lives ? "heart.fill" : "heart")
                                                    .font(.system(size: 8))
                                                    .foregroundColor(i < save.lives ? .pink : .white.opacity(0.3))
                                            }
                                        }
                                    }
                                }
                            }
                            .padding(.horizontal, 9)
                            .padding(.vertical, 6)
                            .background(Color.black.opacity(0.72))
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                            .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.towerGold.opacity(0.38), lineWidth: 1))
                        }

                        // District pill (or active Race timer)
                        Spacer(minLength: 4)
                        if store.telemetry.raceActive {
                            HStack(spacing: 8) {
                                Text("🏁 GATE \(store.telemetry.raceGate)/\(store.telemetry.raceTotalGates)")
                                    .font(.system(size: 11, weight: .black, design: .monospaced))
                                    .foregroundColor(.towerGold)
                                Text(String(format: "%.1fs", store.telemetry.raceElapsed))
                                    .font(.system(size: 11, weight: .bold, design: .monospaced))
                                    .foregroundColor(.white)
                            }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 7)
                            .background(Color.black.opacity(0.82))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Color.towerGold, lineWidth: 1.4))
                        } else {
                            Text(store.telemetry.district)
                                .font(.system(size: 9, weight: .black, design: .monospaced))
                                .foregroundColor(.white.opacity(0.85))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 5)
                                .background(Color.black.opacity(0.55))
                                .clipShape(Capsule())
                        }
                        Spacer(minLength: 4)

                        // Weak Pokédollar Wallet (₽ + live USD equiv!)
                        HStack(spacing: 6) {
                            Text("₽")
                                .font(.system(size: 11, weight: .black))
                                .foregroundColor(.black)
                                .frame(width: 20, height: 20)
                                .background(Color.towerGold)
                                .clipShape(Circle())
                            VStack(alignment: .trailing, spacing: 0) {
                                Text(PokeCurrency.formatCompact(save.pokedollars))
                                    .font(.system(size: 11, weight: .black, design: .monospaced))
                                    .foregroundColor(.towerGold)
                                Text("≈ \(PokeCurrency.formatUSD(save.pokedollars))")
                                    .font(.system(size: 8, design: .monospaced))
                                    .foregroundColor(.white.opacity(0.68))
                            }
                        }
                        .padding(.horizontal, 9)
                        .padding(.vertical, 5)
                        .background(Color.black.opacity(0.75))
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.towerGold.opacity(0.45), lineWidth: 1))

                        // Live Metal FPS button -> Graphics Studio
                        Button {
                            SoundManager.shared.playClick()
                            store.activeSheet = .graphics
                        } label: {
                            HStack(spacing: 3) {
                                Circle()
                                    .fill(store.telemetry.fps >= 50 ? Color.towerEmerald : (store.telemetry.fps >= 35 ? Color.towerGold : Color.red))
                                    .frame(width: 6, height: 6)
                                Text("\(store.telemetry.fps) FPS")
                                    .font(.system(size: 10, weight: .black, design: .monospaced))
                                    .foregroundColor(.white)
                            }
                            .padding(.horizontal, 9)
                            .padding(.vertical, 8)
                            .background(Color.black.opacity(0.75))
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.white.opacity(0.18), lineWidth: 1))
                        }
                    }
                    .padding(.horizontal, 12)
                    .padding(.top, 8)

                    // Toast banner
                    if let toast = store.toastMessage {
                        Text(toast)
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 7)
                            .background(Color.black.opacity(0.84))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Color.towerGold.opacity(0.65), lineWidth: 1))
                            .padding(.top, 8)
                            .transition(.move(edge: .top).combined(with: .opacity))
                    }

                    Spacer()

                    // BOTTOM CONTROLS: Left Thumbstick + Right Action Cluster
                    HStack(alignment: .bottom) {
                        // Virtual Thumbstick
                        ZStack {
                            Circle()
                                .fill(Color.black.opacity(0.42))
                                .frame(width: 112, height: 112)
                                .overlay(Circle().stroke(Color.towerGold.opacity(0.48), lineWidth: 2))
                            Circle()
                                .fill(
                                    LinearGradient(colors: [Color(hex: 0xFFE8A3), Color.towerGoldDeep], startPoint: .topLeading, endPoint: .bottomTrailing)
                                )
                                .frame(width: 48, height: 48)
                                .overlay(Circle().stroke(Color.white.opacity(0.75), lineWidth: 1.5))
                                .offset(knobOffset)
                        }
                        .gesture(
                            DragGesture(minimumDistance: 0)
                                .onChanged { v in
                                    let dx = v.location.x - 56
                                    let dy = v.location.y - 56
                                    let dist = hypot(dx, dy)
                                    let scale = dist > stickRadius ? stickRadius / dist : 1
                                    let cx = dx * scale
                                    let cy = dy * scale
                                    knobOffset = CGSize(width: cx, height: cy)
                                    let nx = Float(cx / stickRadius)
                                    let ny = Float(-cy / stickRadius)
                                    stickVec = (nx, ny)
                                    onStickChange(nx, ny, boosting)
                                }
                                .onEnded { _ in
                                    knobOffset = .zero
                                    stickVec = (0, 0)
                                    onStickChange(0, 0, boosting)
                                }
                        )

                        Spacer()

                        // Driving speedometer when in supercar
                        if store.telemetry.isDriving {
                            VStack(spacing: 2) {
                                Text("\(store.telemetry.speedMPH) MPH")
                                    .font(.system(size: 16, weight: .black, design: .monospaced))
                                    .foregroundColor(.towerGold)
                                ProgressView(value: Double(store.telemetry.nitroPct), total: 100)
                                    .tint(.orange)
                                    .frame(width: 84)
                            }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 7)
                            .background(Color.black.opacity(0.72))
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                        }

                        Spacer()

                        // Right Thumb Action Cluster
                        VStack(alignment: .trailing, spacing: 10) {
                            // Contextual world interaction button
                            if let prompt = store.telemetry.prompt, !store.telemetry.isDriving {
                                Button {
                                    store.handlePromptTap(prompt)
                                } label: {
                                    HStack(spacing: 6) {
                                        Image(systemName: "hand.tap.fill")
                                        VStack(alignment: .leading, spacing: 0) {
                                            Text(prompt.title)
                                                .font(.system(size: 12, weight: .black))
                                            Text(prompt.subtitle)
                                                .font(.system(size: 8, weight: .semibold))
                                                .opacity(0.75)
                                        }
                                    }
                                    .foregroundColor(.black)
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 8)
                                    .background(LinearGradient(colors: [Color(hex: 0xFFE69A), Color.towerGold], startPoint: .leading, endPoint: .trailing))
                                    .clipShape(Capsule())
                                    .shadow(color: .towerGold.opacity(0.45), radius: 8)
                                }
                            }

                            HStack(spacing: 10) {
                                // Wild Rift Battle shortcut
                                Button {
                                    store.startWildEncounter()
                                } label: {
                                    Image(systemName: "sparkles")
                                        .font(.system(size: 17, weight: .bold))
                                        .foregroundColor(.purple)
                                        .frame(width: 44, height: 44)
                                        .background(Color.black.opacity(0.72))
                                        .clipShape(Circle())
                                        .overlay(Circle().stroke(Color.purple.opacity(0.6), lineWidth: 1.4))
                                }

                                // Phone Menu (all stores, Anika Series, Codex, Summon OWNER)
                                Button {
                                    SoundManager.shared.playClick()
                                    store.activeSheet = .phone
                                } label: {
                                    Image(systemName: "iphone")
                                        .font(.system(size: 18, weight: .bold))
                                        .foregroundColor(.towerCyan)
                                        .frame(width: 48, height: 48)
                                        .background(Color.black.opacity(0.72))
                                        .clipShape(Circle())
                                        .overlay(Circle().stroke(Color.towerCyan.opacity(0.6), lineWidth: 1.5))
                                }

                                // Drive / Exit Supercar
                                Button {
                                    SoundManager.shared.playClick()
                                    onToggleVehicle()
                                } label: {
                                    Image(systemName: "car.fill")
                                        .font(.system(size: 18, weight: .bold))
                                        .foregroundColor(store.telemetry.isDriving ? .white : .towerGold)
                                        .frame(width: 50, height: 50)
                                        .background(store.telemetry.isDriving ? Color.red.opacity(0.8) : Color.black.opacity(0.72))
                                        .clipShape(Circle())
                                        .overlay(Circle().stroke(Color.towerGold.opacity(0.7), lineWidth: 1.6))
                                }

                                // Hold RUN / NITRO Boost button
                                ZStack {
                                    Circle()
                                        .fill(
                                            boosting
                                                ? AnyShapeStyle(LinearGradient(colors: [.orange, .pink], startPoint: .top, endPoint: .bottom))
                                                : AnyShapeStyle(Color.towerGold.opacity(0.28))
                                        )
                                        .frame(width: 64, height: 64)
                                        .overlay(Circle().stroke(boosting ? Color.white : Color.towerGold, lineWidth: 2))
                                    VStack(spacing: 1) {
                                        Image(systemName: "flame.fill")
                                            .font(.system(size: 18, weight: .black))
                                        Text(store.telemetry.isDriving ? "NITRO" : "RUN")
                                            .font(.system(size: 8, weight: .black))
                                    }
                                    .foregroundColor(.white)
                                }
                                .gesture(
                                    DragGesture(minimumDistance: 0)
                                        .onChanged { _ in
                                            if !boosting {
                                                boosting = true
                                                onStickChange(stickVec.0, stickVec.1, true)
                                            }
                                        }
                                        .onEnded { _ in
                                            boosting = false
                                            onStickChange(stickVec.0, stickVec.1, false)
                                        }
                                )
                            }
                        }
                    }
                    .padding(.horizontal, 18)
                    .padding(.bottom, 12)
                }
            }
        )
    }
}
