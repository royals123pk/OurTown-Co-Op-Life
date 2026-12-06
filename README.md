# OurTown 2.0 — Modern Metropolitan Life Simulator

A modern-day 3D multiplayer city-building and couple life simulation game built with **React 19**, **Three.js**, **Firebase (Auth + Firestore + Realtime DB)**, **Node.js WebSocket Relay**, and **Capacitor Android**.

## Features Implemented
- **Modern Metropolitan City Environment**: 6 unlockable districts (`Blossom Lane`, `Harmony Square`, `Midtown Market`, `University Heights`, `Nexus Corporate Mile`, `Skyport Waterfront`) with 28+ interactive, upgradeable buildings including luxury villas, modern apartments, shopping malls, supermarkets, multiplexes, schools, university campus, hospitals, cafes, food courts, IT parks, corporate towers, hotels, gyms, parks, metro stations, bus terminals, airport, police & fire stations, bridges, flyovers, and parking lots.
- **Real Two-Phone Multiplayer (6-Digit Invitation Code)**: Synchronized via **Firebase** (cross-network mobile data/Wi-Fi) or the built-in **Node.js WebSocket Server** (`server/index.js`) for LAN/cloud play. Both players see each other's 3D cartoon characters moving, animating, interacting, and building in real time.
- **Couple Welcome Rewards**: First-time two-player connection triggers a welcome celebration, gifting **Couple's Dream Villa**, **+$3,500 Cash**, **+45 Diamonds**, and unlocking Blossom Lane.
- **Cash & Diamonds Economy**: Complete replacement of legacy coins with Cash & Diamonds, daily login streak rewards, rent collection, business income, construction rewards, and mission/achievement bonuses.
- **Rent Please!-Inspired Landlord & Tenant System**: Build apartments, furnish rooms with 9 appliance/decor items, set rent prices, review tenant applications (with occupations, personalities, budgets, family backgrounds, and lifestyles), approve/decline tenants, and resolve tenant requests/complaints.
- **3D Cartoon Characters & Relationship System**: Blinking eyes, facial expressions, natural walk/run/wave/hug/high-five/dance/celebrate animations, couple tasks, dates, gift sending, birthday celebrations, and private real-time chat.
- **College & Community Life**: Interactive **Metro Tech University Campus** with 6 upgradeable facilities (`classrooms`, `library`, `laboratories`, `cafeteria`, `sportsGround`, `hostels`), 6 student clubs, and city-wide campus festivals.
- **Populated NPC AI**: Android-optimized `InstancedMesh` simulation supporting 200+ pedestrians and vehicles with independent routines and tap-to-inspect citizen profiles.
- **Level 1–10 Progression + 100+ Missions & City Projects**.

## Running Locally
1. **Web Client**:
   ```bash
   npm install
   npm run dev
   ```
2. **Optional LAN / Cloud WebSocket Server** (for two phones on the same Wi-Fi without Firebase):
   ```bash
   npm run dev:server
   ```
   Then open **Cloud Settings** in the app lobby and set `ws://<YOUR_PC_LAN_IP>:8787`.
3. **Firebase Multiplayer** (recommended for playing across different networks):
   - Copy `.env.example` to `.env` and fill in your Firebase Web App credentials (enable Anonymous Auth, Firestore, and Realtime Database), **OR** paste the Firebase config JSON directly into **Cloud Settings** inside the app.
   - Deploy `firestore.rules` and `database.rules.json` via `firebase deploy --only firestore:rules,database`.

## Building Android APK
```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```
The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.
