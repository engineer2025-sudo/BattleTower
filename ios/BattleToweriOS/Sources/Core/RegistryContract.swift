import Foundation
#if canImport(UIKit)
import UIKit
#endif

/// Automatically renders "The Radiance–Senior Covenant" PDF on the device.
/// Generated on qualifying (§19) registration and re-generated after each ceremony step.
/// The document is a personal, ceremonial, parody instrument — Article VII controls: no legal force.
public enum RegistryContract {

    public static func defaultFileName(registeredAt: Date = Date()) -> String {
        let f = DateFormatter()
        f.dateFormat = "yyyyMMdd"
        return "BATTLE-TOWER-RADIANCE-SENIOR-COVENANT-\(f.string(from: registeredAt)).pdf"
    }

    public static func makeCovenantPDF(save: GameSaveState, transfer: AdminTransferRecord?) -> Data? {
        #if canImport(UIKit)
        return renderCovenant(save: save, transfer: transfer)
        #else
        _ = (save, transfer)
        return nil // Linux / non-UIKit: the Core package still builds; PDF is Apple-platform only.
        #endif
    }

    #if canImport(UIKit)

    // MARK: - Layout constants

    private static let pageW: CGFloat = 612
    private static let pageH: CGFloat = 792
    private static let margin: CGFloat = 46
    private static var contentWidth: CGFloat { pageW - 2 * margin }
    private static let pageBottom: CGFloat = pageH - 54
    private static let paper = UIColor.white
    private static let ink = UIColor(red: 0.141, green: 0.118, blue: 0.200, alpha: 1)       // deep slate
    private static let plum = UIColor(red: 0.290, green: 0.227, blue: 0.431, alpha: 1)      // section headers
    private static let gold = UIColor(red: 0.720, green: 0.545, blue: 0.180, alpha: 1)      // print gold
    private static let softGold = UIColor(red: 0.976, green: 0.831, blue: 0.384, alpha: 1)  // light gold
    private static let slateBar = UIColor(red: 0.078, green: 0.063, blue: 0.125, alpha: 1)  // near-black plum

    private static func paragraphStyle(spacing: CGFloat = 2.4, alignment: NSTextAlignment = .left, extraBottom: CGFloat = 0) -> NSMutableParagraphStyle {
        let p = NSMutableParagraphStyle()
        p.lineSpacing = spacing
        p.alignment = alignment
        p.paragraphSpacing = extraBottom
        return p
    }

    private static func bodyText(_ text: String, size: CGFloat = 9.5, color: UIColor = ink, bold: Bool = false, alignment: NSTextAlignment = .left) -> NSAttributedString {
        NSAttributedString(string: text, attributes: [
            .font: bold ? UIFont.systemFont(ofSize: size, weight: .bold) : UIFont.systemFont(ofSize: size, weight: .regular),
            .foregroundColor: color,
            .paragraphStyle: paragraphStyle(spacing: 2.6, alignment: alignment)
        ])
    }

    private static func headerText(_ text: String) -> NSAttributedString {
        NSAttributedString(string: text, attributes: [
            .font: UIFont.systemFont(ofSize: 11.5, weight: .black),
            .foregroundColor: plum,
            .obliqueness: 0.06,
            .paragraphStyle: paragraphStyle(spacing: 1.6)
        ])
    }

    // MARK: - Render

    private static func renderCovenant(save: GameSaveState, transfer: AdminTransferRecord?) -> Data {
        let longDate = DateFormatter()
        longDate.dateStyle = .long
        longDate.timeStyle = .medium

        let registered = save.registeredAt ?? Date()
        let renderer = UIGraphicsPDFRenderer(bounds: CGRect(x: 0, y: 0, width: pageW, height: pageH))

        return renderer.pdfData { ctx in
            var y: CGFloat = 0
            var pageNumber = 0

            func beginPage() {
                ctx.beginPage()
                pageNumber += 1
                UIColor.white.setFill()
                ctx.fill(CGRect(x: 0, y: 0, width: pageW, height: pageH), blendMode: .normal)
                y = margin
                drawFooter(ctx: ctx, pageNumber: pageNumber)
            }

            func ensureSpace(_ needed: CGFloat) {
                if y + needed > pageBottom {
                    y = pageBottom + 80 // finish current page (footer already drawn)
                    beginPage()
                }
            }

            func drawFlowing(_ attributed: NSAttributedString, gap: CGFloat = 8) {
                let height = attributed.boundingRect(with: CGSize(width: contentWidth, height: .greatestFiniteMagnitude),
                                                     options: [.usesLineFragmentOrigin, .usesFontLeading],
                                                     context: nil).height
                ensureSpace(height)
                attributed.draw(in: CGRect(x: margin, y: y, width: contentWidth, height: height + 2))
                y += height + gap
            }

            func drawRule(gap: CGFloat = 10) {
                ensureSpace(12)
                let path = UIBezierPath()
                path.move(to: CGPoint(x: margin, y: y + 2))
                path.addLine(to: CGPoint(x: pageW - margin, y: y + 2))
                gold.setStroke()
                path.lineWidth = 1.6
                path.stroke()
                let inner = UIBezierPath()
                inner.move(to: CGPoint(x: margin, y: y + 5.5))
                inner.addLine(to: CGPoint(x: pageW - margin, y: y + 5.5))
                gold.setStroke()
                inner.lineWidth = 0.5
                inner.stroke()
                y += gap
            }

            func drawFooter(ctx: UIGraphicsPDFRendererContext, pageNumber: Int) {
                let path = UIBezierPath()
                path.move(to: CGPoint(x: margin, y: pageH - 34))
                path.addLine(to: CGPoint(x: pageW - margin, y: pageH - 34))
                gold.setStroke()
                path.lineWidth = 0.8
                path.stroke()
                let footer = NSAttributedString(string: "BATTLE TOWER · THE RADIANCE–SENIOR COVENANT · AUTO-GENERATED ON-DEVICE · PAGE \(pageNumber)", attributes: [
                    .font: UIFont.monospacedSystemFont(ofSize: 6.2, weight: .semibold),
                    .foregroundColor: UIColor(red: 0.35, green: 0.33, blue: 0.42, alpha: 1),
                    .paragraphStyle: paragraphStyle(alignment: .center)
                ])
                footer.draw(in: CGRect(x: margin, y: pageH - 29, width: contentWidth, height: 16))
            }

            func drawSignatureRule(label: String, scripted: String?, dateText: String) {
                ensureSpace(64)
                let lineY = y + 40
                let path = UIBezierPath()
                path.move(to: CGPoint(x: margin, y: lineY))
                path.addLine(to: CGPoint(x: margin + 300, y: lineY))
                ink.setStroke()
                path.lineWidth = 1.1
                path.stroke()
                if let scripted, !scripted.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    let script = UIFont(name: "SnellRoundhand-Bold", size: 24) ?? UIFont.italicSystemFont(ofSize: 23)
                    let s = NSAttributedString(string: scripted, attributes: [.font: script, .foregroundColor: ink])
                    s.draw(at: CGPoint(x: margin + 4, y: lineY - 30))
                }
                NSAttributedString(string: label, attributes: [
                    .font: UIFont.systemFont(ofSize: 6.6, weight: .bold),
                    .foregroundColor: UIColor(red: 0.35, green: 0.33, blue: 0.42, alpha: 1)
                ]).draw(in: CGRect(x: margin, y: lineY + 3, width: contentWidth, height: 12))
                NSAttributedString(string: "DATE: \(dateText)", attributes: [
                    .font: UIFont.systemFont(ofSize: 7.2, weight: .semibold),
                    .foregroundColor: ink
                ]).draw(in: CGRect(x: margin, y: lineY + 16, width: contentWidth, height: 12))
                y = lineY + 34
            }

            func drawSeal(center: CGPoint, radius: CGFloat) {
                for (inset, width) in [(CGFloat(0), CGFloat(2.2)), (CGFloat(5.5), CGFloat(0.9)), (CGFloat(9.5), CGFloat(0.5))] {
                    let ring = UIBezierPath(arcCenter: center, radius: radius - inset, startAngle: 0, endAngle: .pi * 2, clockwise: true)
                    gold.setStroke()
                    ring.lineWidth = width
                    ring.stroke()
                }
                NSAttributedString(string: "BT", attributes: [
                    .font: UIFont(name: "Georgia-Bold", size: 26) ?? UIFont.systemFont(ofSize: 26, weight: .black),
                    .foregroundColor: gold,
                    .paragraphStyle: paragraphStyle(alignment: .center)
                ]).draw(in: CGRect(x: center.x - radius, y: center.y - 17, width: radius * 2, height: 30))
                NSAttributedString(string: "CITY OF GOLD", attributes: [
                    .font: UIFont(name: "Georgia", size: 5.2) ?? UIFont.systemFont(ofSize: 5.2, weight: .semibold),
                    .foregroundColor: plum,
                    .paragraphStyle: paragraphStyle(alignment: .center)
                ]).draw(in: CGRect(x: center.x - radius, y: center.y + 9, width: radius * 2, height: 10))
            }

            // ============ PAGE 1 — COVER ============
            beginPage()

            // Dark masthead band
            ctx.fill(CGRect(x: 0, y: 0, width: pageW, height: 148), blendMode: .normal)
            slateBar.setFill()
            ctx.fill(CGRect(x: 0, y: 0, width: pageW, height: 148), blendMode: .normal)
            // gold pinstripe at the bottom of the band
            gold.setFill()
            ctx.fill(CGRect(x: 0, y: 146, width: pageW, height: 2.4), blendMode: .normal)

            NSAttributedString(string: "BATTLE TOWER", attributes: [
                .font: UIFont(name: "Georgia-Bold", size: 37) ?? UIFont.systemFont(ofSize: 37, weight: .black),
                .foregroundColor: softGold,
                .kern: 6.0,
                .paragraphStyle: paragraphStyle(alignment: .center)
            ]).draw(in: CGRect(x: 0, y: 20, width: pageW, height: 46))
            NSAttributedString(string: "C  I  T  Y     O  F     G  O  L  D", attributes: [
                .font: UIFont.monospacedSystemFont(ofSize: 9.2, weight: .semibold),
                .foregroundColor: UIColor(red: 0.91, green: 0.76, blue: 0.42, alpha: 0.85),
                .kern: 3.2,
                .paragraphStyle: paragraphStyle(alignment: .center)
            ]).draw(in: CGRect(x: 0, y: 66, width: pageW, height: 16))
            NSAttributedString(string: "REGISTRY DOCUMENT · EXECUTION COPY", attributes: [
                .font: UIFont.monospacedSystemFont(ofSize: 7.4, weight: .bold),
                .foregroundColor: UIColor(red: 0.75, green: 0.70, blue: 0.60, alpha: 0.75),
                .kern: 2.1,
                .paragraphStyle: paragraphStyle(alignment: .center)
            ]).draw(in: CGRect(x: 0, y: 100, width: pageW, height: 14))

            y = 164
            // Seal, right of the title block
            drawSeal(center: CGPoint(x: pageW - margin - 44, y: 236), radius: 40)

            NSAttributedString(string: "THE RADIANCE–SENIOR\nCOVENANT", attributes: [
                .font: UIFont(name: "Georgia-Bold", size: 30) ?? UIFont.systemFont(ofSize: 30, weight: .black),
                .foregroundColor: ink,
                .paragraphStyle: paragraphStyle(spacing: 1.0)
            ]).draw(in: CGRect(x: margin, y: 178, width: contentWidth - 96, height: 76))
            NSAttributedString(string: "AN IN-GAME AND IN-PERSON ADMINISTRATIVE\nTRANSFER INSTRUMENT", attributes: [
                .font: UIFont.systemFont(ofSize: 10.6, weight: .black),
                .foregroundColor: gold,
                .kern: 1.4,
                .paragraphStyle: paragraphStyle(spacing: 2.0)
            ]).draw(in: CGRect(x: margin, y: 252, width: contentWidth - 96, height: 34))
            y = 300
            drawRule()

            drawFlowing(bodyText("THIS COVENANT IS MADE at the City of Gold, Aurel Province, under the perpetual golden-hour sun, on the \(longDate.string(from: registered)), by and between the undersigned parties, in consideration of friendship, honor, and one (1) golden fountain, receipt of which is hereby acknowledged.", size: 9, color: plum, bold: true), gap: 10)

            drawFlowing(headerText("THE PARTIES"), gap: 4)
            drawFlowing(bodyText("A.  AKSHAJ IYENGAR, a.k.a. “RADIANCE” — born of the fountain plaza, keeper of the roll 1–100, wielder of the ACE LOCK-IN, hereinafter “the Outgoing Administrator.”"), gap: 3)
            drawFlowing(bodyText("B.  ARNAV KOCHAR, a.k.a. “SENIOR” — keeper of the keys, watcher of the board, fluent in the 18×18 type chart, hereinafter “the Incoming Administrator.”"), gap: 10)

            drawFlowing(headerText("RECITALS"), gap: 4)
            let recitals = [
                "A.  WHEREAS the Outgoing Administrator has, for longer than he will admit, held the administrative reins of the City of Gold and of the weekly group chat;",
                "B.  WHEREAS the Incoming Administrator has watched all ten floors of the Tower be built, reviewed every patch note, and said “nice” exactly the correct number of times;",
                "C.  WHEREAS the parties desire that administrative authority shall pass — in the Game and in Person — for one (1) mandatory term, without appeal;",
                "D.  WHEREAS Section 19 of the BATTLE TOWER Registry Document (“The Radiance–Senior Covenant”) already binds the in-game build, and Section 20 gates THE OWNER’s voice accordingly;",
                "E.  WHEREAS both parties agree that a covenant worth signing deserves paper, gold leaf, and a witness who never materializes;",
                "F.  NOW, THEREFORE, in consideration of the mutual promises herein — and of one look Senior will give, across the table, upon reading this paragraph — the parties agree as follows:"
            ]
            for r in recitals { drawFlowing(bodyText(r, size: 8.6), gap: 3.4) }
            y += 4

            // ============ ARTICLES ============
            drawFlowing(headerText("ARTICLE I — SCOPE: THE GAME AND IN PERSON"), gap: 4)
            drawFlowing(bodyText("1.1  IN GAME. This Covenant extends to the BATTLE TOWER application on every platform and every copy thereof, including without limitation: this iOS build and all successors (v5.6 and beyond); every save file, wonder roll and Level Method Label; Floors 1 through 10 of the Battle Tower; the Golden Sun Fountain; La Boutique; El Dorado Casino; the Vice Mart & Armory; the Anika Speed Strip; the 23 canonical Real-Time Fakémon and their evolutions; the seven (7) user-given NPCs and NO others; and all administrative rights, tower keys, build-signing authority, and game-master privileges appurtenant thereto."), gap: 4)
            drawFlowing(bodyText("1.2  IN PERSON. This Covenant ALSO binds the parties wherever they are found in the physical world — at the table, in the booth, on the balcony, at the counter, on the stairs, at the next movie, and at any municipal celebration of the Golden Hour — for the same Term, with all courtesies due to the Incoming Administrator extended in person, without condition, caveat, or discount refill."), gap: 10)

            drawFlowing(headerText("ARTICLE II — EFFECTIVENESS"), gap: 4)
            drawFlowing(bodyText("2.1  Effective AUTOMATICALLY and IMMEDIATELY upon the Outgoing Administrator’s signature below, all administrative rights, naming rights, final say, dispute veto, screenshot approval and the authority to declare “we’re playing Battle Tower tonight” pass to the Incoming Administrator. No notice shall be given. The PDF is the ceremony."), gap: 10)

            drawFlowing(headerText("ARTICLE III — THE MANDATORY SIX (6) CALENDAR MONTHS"), gap: 4)
            drawFlowing(bodyText("3.1  For a MINIMUM of SIX (6) CALENDAR MONTHS from the date of signature, this transfer shall hold. It may not be cut short — not by either party; not by any Third Party, NPC, Fakémon or boss; not by reload of the save file; not by deletion of this document; not by nitro, refund, appeal, poetry, or possession of the Ancient Sword; and not by the Outgoing Administrator simply being “very sorry about everything” in person."), gap: 4)
            drawFlowing(bodyText("3.2  During the Term, the Incoming Administrator shall exercise his authority graciously, remembering that Pokédollars are comedic scrip and that the Outgoing is, after all, his brother-in-covenant."), gap: 10)

            drawFlowing(headerText("ARTICLE IV — RETURN OF CONTROL"), gap: 4)
            drawFlowing(bodyText("4.1  The transfer may be reversed ONLY IF ALL of the following occur, IN THIS ORDER: (i) the six (6) calendar months have FULLY ELAPSED; (ii) the Incoming Administrator personally authorizes the return by typing HIS OWN LEGAL NAME (“Arnav Kochar”) into the Registry’s Senior Authorization field; and (iii) thereafter — and not one moment before — the Outgoing Administrator types HIS OWN LEGAL NAME (“Akshaj Iyengar”) into the Registry’s reclaim field."), gap: 4)
            drawFlowing(bodyText("4.2  Signatures are matched case-insensitively and spacing-insensitively. No other path — no money, no Force, no earthquake, no Anika event, no admin password, no “Senior said it’s fine” — effects a return. Any attempted return by other means is void, comedic, and shall be logged in the Tower Chronicle."), gap: 10)

            drawFlowing(headerText("ARTICLE V — THE OWNER’S VOICE"), gap: 4)
            drawFlowing(bodyText("5.1  Pursuant to §20 of the Registry Document, THE OWNER’s recorded voice shall be audible ONLY on devices registered under a qualifying §19 registration. All other registrations receive THE OWNER in solemn silence. This Article V is incorporated by reference and by gold leaf."), gap: 10)

            drawFlowing(headerText("ARTICLE VI — CEREMONIAL ACKNOWLEDGMENT IN PERSON"), gap: 4)
            drawFlowing(bodyText("6.1  At the first shared table after the signing, the Outgoing Administrator shall greet the Incoming Administrator as “Senior,” by that word, once (1), without irony, eye contact optional. The Incoming Administrator shall incline his head no more than is dignified."), gap: 4)
            drawFlowing(bodyText("6.2  At the fountain (if one is accessible), each party shall toss one (1) coin for the Covenant. The coins are not redeemable for ₽ and never were."), gap: 10)

            drawFlowing(headerText("ARTICLE VII — NO LEGAL EFFECT (IMPORTANT — READ TWICE)"), gap: 4)
            drawFlowing(bodyText("7.1  This Instrument is a personal, ceremonial and parody covenant between two friends. It creates NO agency, partnership, joint venture, trust, employment, fiduciary, tenancy, or property relationship of any kind, express or implied."), gap: 3)
            drawFlowing(bodyText("7.2  It transfers NO right, title or interest whatsoever in any real property, personal property, money, securities, intellectual property (including the game itself, parody assets excepted), usernames, accounts, or legal rights of any kind, in any jurisdiction."), gap: 3)
            drawFlowing(bodyText("7.3  It is NOT enforceable in any court of law or equity, at the fountain, at the casino, in arbitration, or at the table. It is a handshake on paper. If this Instrument is ever presented to a court, the parties agree it shall be admitted as evidence of (a) an excellent joke, and (b) the finest possible friendship."), gap: 3)
            drawFlowing(bodyText("7.4  Article VII controls over every other Article, Recital, and margin doodle, forever, no exceptions, case-insensitive."), gap: 10)

            drawFlowing(headerText("ARTICLE VIII — GOVERNING “LAW”, ENTIRE AGREEMENT & SEVERABILITY"), gap: 4)
            drawFlowing(bodyText("8.1  This Instrument is governed by the laws of the City of Gold, Aurel Province, under the perpetual golden-hour sun. Venue lies in the Fountain Plaza, first bench, facing the water. Appeals shall be heard by THE OWNER, who may remain silent (see Article V)."), gap: 3)
            drawFlowing(bodyText("8.2  Entire agreement. Severability. Headings for convenience. Survival: Articles III, IV and VII survive everything — persistence of saved data, deletion of the app, the reroll, the whole nine floors."), gap: 4)

            // Status callout for qualifying registrations
            if let transfer {
                let callout = NSAttributedString(string: transfer.reclaimedAt == nil
                    ? "STATUS: ACTIVE — ADMINISTRATION HELD BY SENIOR\nSix-month mandatory hold through \(longDate.string(from: transfer.minimumUntil))"
                    : "STATUS: RETURNED — ADMINISTRATION RETURNED TO RADIANCE\non \(longDate.string(from: transfer.reclaimedAt!)) after Senior’s authorization\nof \(transfer.authorizedAt.map { longDate.string(from: $0) } ?? "—")",
                attributes: [
                    .font: UIFont.systemFont(ofSize: 9, weight: .black),
                    .foregroundColor: plum,
                    .paragraphStyle: paragraphStyle(spacing: 3, alignment: .center)
                ])
                let ch = callout.boundingRect(with: CGSize(width: contentWidth - 40, height: .greatestFiniteMagnitude), options: [.usesLineFragmentOrigin], context: nil).height + 22
                ensureSpace(ch + 10)
                let box = UIBezierPath(roundedRect: CGRect(x: margin + 20, y: y, width: contentWidth - 40, height: ch), cornerRadius: 10)
                UIColor(red: 0.965, green: 0.910, blue: 0.720, alpha: 1).setFill()
                box.fill()
                gold.setStroke()
                box.lineWidth = 1.4
                box.stroke()
                callout.draw(in: CGRect(x: margin + 30, y: y + 11, width: contentWidth - 60, height: ch - 22))
                y += ch + 12
            }

            drawRule()
            drawFlowing(headerText("EXECUTION"), gap: 6)
            drawFlowing(bodyText("IN WITNESS WHEREOF, the parties have executed this Covenant as of the date first written above, intending it to be read aloud at every floor entrance during the Term.", size: 8.4, color: plum), gap: 12)

            drawSignatureRule(label: "AKSHAJ IYENGAR a.k.a. “RADIANCE” · OUTGOING ADMINISTRATOR (signed at registration)",
                              scripted: save.signature,
                              dateText: longDate.string(from: registered))
            y += 8
            drawSignatureRule(label: save.partyTwoSignature == nil
                                ? "ARNAV KOCHAR a.k.a. “SENIOR” · INCOMING ADMINISTRATOR · PARTY 2 / DEVELOPER (to be signed in person)"
                                : "ARNAV KOCHAR a.k.a. “SENIOR” · INCOMING ADMINISTRATOR · PARTY 2 / DEVELOPER (signed in person)",
                              scripted: save.partyTwoSignature,
                              dateText: save.partyTwoSignedAt.map { longDate.string(from: $0) } ?? "___________________________")
            y += 8
            drawSignatureRule(label: save.ownerSignature == nil
                                ? "THE OWNER · OPTIONAL COUNTERSIGN (silence is also a signature)"
                                : "THE OWNER · OPTIONAL COUNTERSIGN (signed)",
                              scripted: save.ownerSignature,
                              dateText: save.ownerSignedAt.map { longDate.string(from: $0) } ?? "___________________________")
            y += 10

            drawFlowing(bodyText("Generated \(longDate.string(from: Date())) entirely on this device from the on-device BATTLE TOWER registry. Nothing about this Covenant leaves the phone unless you share it — and if you share it, it only makes the friendship louder. §26 CONTACT THE OWNER: Penthouse, Battle Tower, City of Gold — by carrier pigeon, nitro supercar, or smoke signal.", size: 7.4, color: UIColor(red: 0.40, green: 0.38, blue: 0.46, alpha: 1)), gap: 4)
        }
    }

    #endif // canImport(UIKit)
}
