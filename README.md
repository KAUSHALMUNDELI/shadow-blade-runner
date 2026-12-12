# Shadow Blade Runner (Stage 1)

Original **2.5D Endless Action Platformer** jo Three.js (`^0.187.0`), Vite, aur Capacitor (`^9.0.0`) ke saath banaya gaya hai — 100% offline Android APK aur web browser ke liye ready!

---

## Game Features (Zone 1: Emerald Canopy — 0m se 500m)
- **Hero "Aric"**: Stylized 3D articulated warrior, flowing scarf, crested helm, glowing runic blade, aur smooth animations (idle, run, jump, double-jump, slash, power cast, hurt).
- **Dynamic Lighting & Graphics Toggle**: Directional + rim lights, PCF soft shadows, glow particles, parallax 3D depth layers, aur **Low Graphics Mode** weak phones ke liye (`GFX: LOW/HIGH`).
- **Procedural Guaranteed-Passable Level**:
  - Pehle 200m easy warmup, uske baad moving platforms, crumbling platforms, spike traps, aur magma/lava pits.
  - **250m Checkpoint Flag**, 3 Lives, aur `localStorage` me saved High Score.
- **5 Rune Powers (Power Chests)**:
  1. **Fire**: Fireball projectile
  2. **Ice**: Freezing shard (enemies ko slow & damage karta hai)
  3. **Shield**: Energy dome jo 1 hit block karta hai
  4. **Double Jump**: Mid-air rune burst jump
  5. **Lightning**: High-speed chain dash + shock damage
- **Zone 1 Enemies & Boss**:
  - **Thorn-Crawler** (patrol & lunge) aur **Canopy Wisp** (hover & projectile).
  - **500m Boss — Sylvan Golem**: Shockwave slam aur boulder throw attacks ke saath (Stage 2 ke liye ready).
- **Offline Audio**: Web Audio API synthesized SFX + Mute toggle.

---

## Controls
- **Mobile (Multi-Touch Landscape)**:
  - `◀` / `▶`: Left / Right move
  - `JUMP`: Jump / Double Jump
  - `ATK`: Runic Blade Slash
  - `PWR`: Active Rune Power cast
- **Desktop / Keyboard**:
  - `A` / `D` ya `Arrow Left/Right`: Move
  - `W` / `Space` / `Arrow Up`: Jump
  - `J`: Attack (Slash)
  - `K`: Power Cast
  - `P`: Pause

---

## Stage 1 Checklist
- [x] `package.json` (Vite + Three.js + Capacitor 9)
- [x] `capacitor.config.json` (`com.mundeli.shadowbladerunner`, fullscreen & hardware acceleration)
- [x] `vite.config.js` (relative `./` base path for offline WebView)
- [x] `index.html` (locked landscape viewport + HUD + multi-touch controls)
- [x] `src/audio.js`, `src/entities.js`, `src/main.js` (60 FPS 2.5D engine)
- [x] `.github/workflows/build-apk.yml` (Node 24, JDK 21, Android SDK, signed APK artifact)
- [x] `README.md` (Hinglish guide & keystore instructions)

---

## Signed Android APK Kaise Banayein (GitHub Actions Setup)

GitHub Actions har push par `ShadowBladeRunner-release.apk` build karta hai. Consistent signed APK ke liye apne system par ek **Keystore** banayein aur 4 **GitHub Secrets** add karein:

### Step 1: Keystore Generate Karein (`keytool`)
Apne terminal/CMD me yeh command chalayein (JDK installed hona chahiye):
```bash
keytool -genkey -v -keystore shadow-blade-release.keystore -alias shadowblade -keyalg RSA -keysize 2048 -validity 10000
```
Password aur details enter karein aur yaad rakhein.

### Step 2: Keystore ko Base64 me Convert Karein
- **Linux / macOS / Git Bash**:
  ```bash
  base64 -w 0 shadow-blade-release.keystore > keystore.b64.txt
  ```
- **Windows PowerShell**:
  ```powershell
  [Convert]::ToBase64String([IO.File]::ReadAllBytes("shadow-blade-release.keystore")) | Out-File -Encoding ascii keystore.b64.txt
  ```

### Step 3: GitHub Repository Secrets Add Karein
Repo ke **Settings → Secrets and variables → Actions → New repository secret** me jaakar yeh 4 secrets add karein:
1. `ANDROID_KEYSTORE_BASE64`: `keystore.b64.txt` ka poora text paste karein.
2. `KEYSTORE_PASSWORD`: Jo keystore password aapne Step 1 me rakha tha.
3. `KEY_ALIAS`: `shadowblade` (ya jo alias aapne diya ho).
4. `KEY_PASSWORD`: Jo key password aapne Step 1 me rakha tha.

### Step 4: APK Download Karein
GitHub ke **Actions** tab me **Build Signed Android APK** workflow open karein aur latest run ke **Artifacts** section se `ShadowBladeRunner-release.apk` download karein!
