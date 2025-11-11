# MindEase - Expo Prototype

This is a starter Expo React Native app (prototype) for a mental-health chatbot with AdMob placeholders.

## Quick start
1. Install Expo CLI: `npm install -g expo-cli` (or use `npx expo`)
2. Unpack the project files into a folder.
3. Run `npm install`.
4. Run `npm start` (or `expo start`).
5. Open in Expo Go on your phone or run on Android Studio / Xcode simulators.

## AdMob
- Replace the AdMob unit IDs in `App.js` (BANNER_ID and INTERSTITIAL_ID) with your own.
- For testing, you can use Google's test IDs: `ca-app-pub-3940256099942544/6300978111` (banner) and `ca-app-pub-3940256099942544/1033173712` (interstitial).

## Publish
- Google Play: create a developer account ($25 one-time), build an Android release with `eas build` or the classic `expo build:android` (depending on Expo SDK), then upload.
- Apple App Store: requires Apple Developer Program ($99/year). For iOS builds you may need a Mac or use `EAS Build`.

## Notes
- This prototype uses deterministic CBT-style flows (no LLM). You can integrate an LLM later for richer responses.
- Keep sensitive data minimal and anonymized to protect users' privacy.
