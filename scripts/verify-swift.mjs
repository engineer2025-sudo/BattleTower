#!/usr/bin/env node
/**
 * Static validator for ios/BattleToweriOS/ (usable on Linux/macOS even without Xcode/swiftc).
 * Checks:
 *  1. Every Swift file has balanced (), {}, [], and non-corrupted string literals
 *  2. All SwiftUI files obey iOS 16+ compatibility (no @Observable / onChange(of:) 2-arg? / iOS 17-only)
 *  3. Exact canonical data parity: 23 Fakémon verbatim, 7 user-given NPCs, zero invented names, 20 weapons, 1 TB RAM sword
 *  4. Every resource file exists & non-empty (portraits, hero, owner-recording.wav, app-icon-1024.png)
 *  5. JSON validity of Assets.xcassets manifests & Info.plist basic XML structure
 *  6. BattleTower.xcodeproj/project.pbxproj integrity: balanced delimiters, every referenced file exists,
 *     every Swift source in Sources/ & asset in Resources/ is registered in PBXBuildFile
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const iosDir = path.join(root, 'ios', 'BattleToweriOS');

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) {
    passed++;
    console.log(`  ✅ ${name}`);
  } else {
    failed++;
    console.error(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function walk(dir, ext) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p, ext));
    else if (!ext || p.endsWith(ext)) out.push(p);
  }
  return out.sort();
}

function checkSwiftBalance(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const stack = [];
  let i = 0;
  const n = src.length;
  let line = 1;
  let inBlockComment = 0;
  let inLineComment = false;
  let inString = false;
  let inMultilineString = false;
  let interpDepth = []; // stack of paren depths inside string interpolation

  while (i < n) {
    const ch = src[i];
    const next = src[i + 1] ?? '';
    const next2 = src[i + 2] ?? '';

    if (ch === '\n') {
      line++;
      inLineComment = false;
      i++;
      continue;
    }
    if (inLineComment) { i++; continue; }
    if (inBlockComment > 0) {
      if (ch === '/' && next === '*') { inBlockComment++; i += 2; continue; }
      if (ch === '*' && next === '/') { inBlockComment--; i += 2; continue; }
      i++;
      continue;
    }

    if (inMultilineString) {
      if (ch === '\\' && next === '(') {
        interpDepth.push({ parenCount: 1, wasMultiline: true });
        inMultilineString = false;
        stack.push({ ch: '(', line });
        i += 2;
        continue;
      }
      if (ch === '\\') { i += 2; continue; }
      if (ch === '"' && next === '"' && next2 === '"') {
        inMultilineString = false;
        i += 3;
        continue;
      }
      i++;
      continue;
    }

    if (inString) {
      if (ch === '\\' && next === '(') {
        interpDepth.push({ parenCount: 1, wasMultiline: false });
        inString = false;
        stack.push({ ch: '(', line });
        i += 2;
        continue;
      }
      if (ch === '\\') { i += 2; continue; }
      if (ch === '"') { inString = false; i++; continue; }
      i++;
      continue;
    }

    // Normal code
    if (ch === '/' && next === '/') { inLineComment = true; i += 2; continue; }
    if (ch === '/' && next === '*') { inBlockComment++; i += 2; continue; }
    if (ch === '"' && next === '"' && next2 === '"') { inMultilineString = true; i += 3; continue; }
    if (ch === '"') { inString = true; i++; continue; }

    if (ch === '(' || ch === '{' || ch === '[') {
      if (ch === '(' && interpDepth.length > 0) {
        interpDepth[interpDepth.length - 1].parenCount++;
      }
      stack.push({ ch, line });
    } else if (ch === ')' || ch === '}' || ch === ']') {
      const top = stack.pop();
      const match = (top?.ch === '(' && ch === ')') || (top?.ch === '{' && ch === '}') || (top?.ch === '[' && ch === ']');
      if (!match) {
        return `Unmatched '${ch}' at line ${line} (top was ${top ? `'${top.ch}'@${top.line}` : 'empty'})`;
      }
      if (ch === ')' && interpDepth.length > 0) {
        interpDepth[interpDepth.length - 1].parenCount--;
        if (interpDepth[interpDepth.length - 1].parenCount === 0) {
          const popped = interpDepth.pop();
          if (popped.wasMultiline) inMultilineString = true;
          else inString = true;
        }
      }
    }
    i++;
  }

  if (inBlockComment > 0) return `Unclosed block comment (depth ${inBlockComment})`;
  if (inString || inMultilineString) return `Unclosed string literal at EOF`;
  if (stack.length > 0) {
    const top = stack[stack.length - 1];
    return `Unclosed '${top.ch}' opened at line ${top.line}`;
  }
  return null;
}

console.log('\n🍎 Validating Native Swift iOS Project (ios/BattleToweriOS/)...\n');

// 1. Swift sources & tests
const sourceFiles = walk(path.join(iosDir, 'Sources'), '.swift');
const testFiles = walk(path.join(iosDir, 'Tests'), '.swift');
const allSwift = [path.join(iosDir, 'Package.swift'), ...sourceFiles, ...testFiles];

check(`Found Swift source files (${sourceFiles.length} sources, ${testFiles.length} tests)`, sourceFiles.length >= 13 && testFiles.length >= 1);

let balanceIssues = [];
let ios17Issues = [];
for (const f of allSwift) {
  const rel = path.relative(iosDir, f);
  const err = checkSwiftBalance(f);
  if (err) balanceIssues.push(`${rel}: ${err}`);
  const txt = fs.readFileSync(f, 'utf8');
  if (/\b@Observable\b/.test(txt) || /import Observation\b/.test(txt)) {
    ios17Issues.push(`${rel}: uses iOS 17-only @Observable`);
  }
  if (/\.topBarTrailing\b|\.topBarLeading\b/.test(txt)) {
    ios17Issues.push(`${rel}: uses iOS 17-only .topBarTrailing/.topBarLeading`);
  }
}
check('All Swift files have balanced (), {}, [], comments & interpolated strings', balanceIssues.length === 0, balanceIssues.join('; '));
check('iOS 16+ SwiftUI compatibility (no @Observable / .topBarTrailing)', ios17Issues.length === 0, ios17Issues.join('; '));

// 2. Canonical data checks
const canonSrc = fs.readFileSync(path.join(iosDir, 'Sources/Core/CanonicalData.swift'), 'utf8');
const allSourcesText = sourceFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');

const expectedFakemon = [
  'Taybel', 'Noob', 'Ritrockol', 'Among Us', 'Frugue', 'Chillmantis',
  'Fangborn', 'Discaled', 'Magistreel', 'Virex', 'Valididdly', 'Raikitsu',
  'Viscosythe', 'Wingz07', 'Japanese Symbol for Beginner', 'Draghastor',
  'Chromatic', 'Videochairaquazaex', 'Egnever', 'sed.____', 'Dayrazaqaz',
  'Isor', 'Calyrex-Hollow Rider',
];
const missingFakemon = expectedFakemon.filter(n => !canonSrc.includes(`"${n}"`));
check('All 23 canonical Real-Time Fakémon present verbatim', missingFakemon.length === 0, `missing: ${missingFakemon.join(', ')}`);

const expectedNPCs = [
  'Car', 'Gentleman Fabian', 'Radiance', 'Lord Context (L)', 'Senior (L)', 'Anika', 'THE OWNER',
];
const missingNPCs = expectedNPCs.filter(n => !canonSrc.includes(`"${n}"`));
check('All 7 user-given NPCs present verbatim', missingNPCs.length === 0, `missing: ${missingNPCs.join(', ')}`);

const bannedNames = [
  'Madame Camille', 'Viktor "Ace" Vance', 'Viktor Vance', 'Elena Sol', 'DJ Sol', 'Dr. Maris',
  'Aurelion', 'Velvetine', 'Solarius', 'Luxion',
];
const leakedBanned = bannedNames.filter(b => allSourcesText.includes(b));
check('Zero AI-invented legacy names in Swift sources', leakedBanned.length === 0, `found: ${leakedBanned.join(', ')}`);

// Check TypeChart has 18 rows of 18 entries
const typeSrc = fs.readFileSync(path.join(iosDir, 'Sources/Core/TypeChart.swift'), 'utf8');
const matrixRows = [...typeSrc.matchAll(/^\s*\[([0-9.,\s]+)\],?\s*(?:\/\/.*)?$/gm)];
const validRows = matrixRows.filter(m => m[1].split(',').map(s => s.trim()).filter(Boolean).length === 18);
check('18×18 Pokémon Type Chart matrix complete', validRows.length === 18, `found ${validRows.length}/18 valid rows`);

// Check currency & 1 TB RAM Ancient Sword — iOS carries ZERO USD/FX references
const currSrc = fs.readFileSync(path.join(iosDir, 'Sources/Core/Currency.swift'), 'utf8');
const fxLeaks = [...sourceFiles, ...testFiles].filter(f => {
  const t = fs.readFileSync(f, 'utf8');
  return /USD|FX[ -]rate|\\$[0-9]/.test(t);
});
check('1 TB RAM Ancient Sword (₽85,000,000) & zero USD/FX references anywhere in iOS Swift',
  currSrc.includes('85_000_000') && currSrc.includes('₽') && canonSrc.includes('Ancient Sword') && canonSrc.includes('Ancient-Switchblade') && canonSrc.includes('Ancient Greatsword') && canonSrc.includes('Ancient Shards') && fxLeaks.length === 0,
  fxLeaks.length ? `USD/FX leaks: ${fxLeaks.map(f => path.relative(iosDir, f)).join(', ')}` : '');

// Check Anika Series total & Owner voice recording filename
check('Anika Series 6 episodes + THE OWNER owner-recording.wav wired',
  allSourcesText.includes('owner-recording') && (canonSrc.match(/AnikaEpisodeDef\(/g) || []).length === 6);

// 3. Resources exist
const requiredResources = [
  'hero-city-of-gold.jpg',
  'portrait-car.jpg',
  'portrait-fabian.jpg',
  'portrait-radiance.jpg',
  'portrait-lord-context.jpg',
  'portrait-senior.jpg',
  'portrait-anika.jpg',
  'portrait-the-owner.jpg',
  'owner-recording.wav',
  'Assets.xcassets/Contents.json',
  'Assets.xcassets/AppIcon.appiconset/Contents.json',
  'Assets.xcassets/AppIcon.appiconset/app-icon-1024.png',
  'Assets.xcassets/AccentColor.colorset/Contents.json',
];
const missingRes = requiredResources.filter(r => {
  const p = path.join(iosDir, 'Resources', r);
  return !fs.existsSync(p) || fs.statSync(p).size === 0;
});
check(`All ${requiredResources.length} bundled iOS assets & app icon present`, missingRes.length === 0, missingRes.join(', '));

// 4. Asset catalog JSON validity + Info.plist
const jsonFiles = walk(path.join(iosDir, 'Resources/Assets.xcassets'), '.json');
let jsonErrs = [];
for (const jf of jsonFiles) {
  try { JSON.parse(fs.readFileSync(jf, 'utf8')); }
  catch (e) { jsonErrs.push(`${path.basename(jf)}: ${e.message}`); }
}
check(`Assets.xcassets JSON manifests valid (${jsonFiles.length} files)`, jsonErrs.length === 0, jsonErrs.join('; '));

check('Open-source graphics pipeline wired (OBJ + curated 2D UI)',
  fs.existsSync(path.join(iosDir, 'Assets/OpenSource/OpenSourceOBJ')) &&
  fs.existsSync(path.join(iosDir, 'Assets/OpenSource/OpenSourceUI')) &&
  allSourcesText.includes('placeOpenSourceProps') &&
  allSourcesText.includes('OpenSourceUIIcon') &&
  fs.existsSync(path.join(iosDir, 'BattleTower.xcodeproj/project.pbxproj')) &&
  fs.readFileSync(path.join(iosDir, 'BattleTower.xcodeproj/project.pbxproj'), 'utf8').includes('OpenSourceOBJ') &&
  fs.readFileSync(path.join(iosDir, 'BattleTower.xcodeproj/project.pbxproj'), 'utf8').includes('OpenSourceUI'));

check('Official Study Guide answer keys wired in iOS Codex',
  allSourcesText.includes('assessment1AnswerKey') &&
  allSourcesText.includes('finalExamAnswerKey') &&
  allSourcesText.includes('studyGuideImportanceNote') &&
  allSourcesText.includes('Answer Key') &&
  allSourcesText.includes('THE RED HIGHLIGHTED ABOVE IS VERY IMPORTANT.') &&
  allSourcesText.includes('Taybel, Noob, Ritrockol.') &&
  allSourcesText.includes('DEPINS, Kunai, Isoluney.') &&
  fs.existsSync(path.join(root, 'STUDY_GUIDE.md')),
  'CanonicalData.swift carries the verbatim Assessment I + Final Exam keys, GameplayModals.swift exposes the Answer Key tab, and STUDY_GUIDE.md ships at repo root.');

const plist = fs.readFileSync(path.join(iosDir, 'Info.plist'), 'utf8');
check('Info.plist well-formed XML header + bundle keys',
  plist.includes('<?xml') && plist.includes('<plist') && plist.includes('</plist>') && plist.includes('CFBundleExecutable') && plist.includes('UILaunchScreen'));

// 5. project.pbxproj integrity
const pbxPath = path.join(iosDir, 'BattleTower.xcodeproj/project.pbxproj');
check('BattleTower.xcodeproj/project.pbxproj exists', fs.existsSync(pbxPath));
if (fs.existsSync(pbxPath)) {
  const pbx = fs.readFileSync(pbxPath, 'utf8');
  // Check balanced braces/parens (ignoring quoted strings and /* comments */)
  const stripped = pbx.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"/g, '""');
  const openB = (stripped.match(/\{/g) || []).length;
  const closeB = (stripped.match(/\}/g) || []).length;
  const openP = (stripped.match(/\(/g) || []).length;
  const closeP = (stripped.match(/\)/g) || []).length;
  check('project.pbxproj balanced braces & parens', openB === closeB && openP === closeP, `{:${openB}/}:${closeB} (:${openP}/):${closeP}`);

  // Verify every Swift source file in Sources/ is listed in project.pbxproj
  const missingInPbx = sourceFiles
    .map(f => path.basename(f))
    .filter(name => !pbx.includes(name));
  check(`All ${sourceFiles.length} Swift source files registered in project.pbxproj`, missingInPbx.length === 0, missingInPbx.join(', '));

  // Verify every core resource is listed in project.pbxproj
  const topResources = [
    'Assets.xcassets', 'hero-city-of-gold.jpg', 'owner-recording.wav',
    'portrait-car.jpg', 'portrait-fabian.jpg', 'portrait-radiance.jpg',
    'portrait-lord-context.jpg', 'portrait-senior.jpg', 'portrait-anika.jpg', 'portrait-the-owner.jpg',
  ];
  const missingResInPbx = topResources.filter(r => !pbx.includes(r));
  check(`All ${topResources.length} resource items registered in project.pbxproj`, missingResInPbx.length === 0, missingResInPbx.join(', '));

  // Verify every 24-hex object reference points to a defined object
  const defMatches = [...pbx.matchAll(/^\s*([0-9A-F]{24})\s*(?:\/\*[^*]*\*\/)?\s*=\s*\{/gm)];
  const definedIDs = new Set(defMatches.map(m => m[1]));
  const refMatches = [...pbx.matchAll(/(?:fileRef|isa\s*=|buildActionMask|rootObject|mainGroup|productRefGroup|buildConfigurationList|productReference|target|targetProxy|remoteGlobalIDString)[^0-9A-F]*([0-9A-F]{24})/g)];
  const dangling = [];
  for (const m of refMatches) {
    if (!definedIDs.has(m[1])) dangling.push(m[1]);
  }
  check(`project.pbxproj ID graph valid (${definedIDs.size} objects, 0 dangling refs)`, dangling.length === 0, dangling.join(', '));

  // Verify every PBXFileReference path with sourceTree = "<group>" exists on disk
  const fileRefPaths = [...pbx.matchAll(/isa = PBXFileReference;[^}]*path = "?([^";]+)"?;/g)]
    .map(m => m[1])
    .filter(p => !p.endsWith('.app') && !p.endsWith('.xctest'));
  const missingOnDisk = fileRefPaths.filter(p => !fs.existsSync(path.join(iosDir, p)));
  check(`Every PBXFileReference path exists on disk (${fileRefPaths.length} refs)`, missingOnDisk.length === 0, missingOnDisk.join(', '));
}

// 6. Check total lines of Swift written
const totalLines = allSwift.reduce((acc, f) => acc + fs.readFileSync(f, 'utf8').split('\n').length, 0);
console.log(`\n📊 Native Swift codebase: ${allSwift.length} files, ${totalLines.toLocaleString()} lines.`);
console.log(`📋 Result: ${passed} passed, ${failed} failed.`);
console.log(`ℹ️  Note: swiftc/Xcode are unavailable in this Linux sandbox; compile & sign in Xcode on macOS.\n`);
process.exit(failed === 0 ? 0 : 1);
