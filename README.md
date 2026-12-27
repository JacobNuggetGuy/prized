# Prized for iPhone

Prized v1 is an interactive Waterfront employee app demo. The launch tour introduces Rosie, then uses the fictional PIN **246810** to open Today, Baton, Schedule, Team, and More. Closing and relaunching the app starts the tour again. **More → Restart demo** also clears sample activity and starts the tour over during a walkthrough.

The demo stores its activity in memory. Check off Baton tasks, claim bounties, submit sample requests, post shout-outs and reactions, complete training, and redeem Prize Tags. **More → Leadership preview** opens a fictional leader dashboard. Slack, HotSchedules, and the existing Prized backend will need an approved integration before those systems can exchange data with the app.

## Run locally

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm start
```

In Expo CLI, press **w** for the web walkthrough or **i** for the iOS simulator on a Mac with Xcode installed. The iOS app uses Expo Router's system tab bar with original Prized icons. iOS 26 supplies Liquid Glass, and earlier iOS versions use their system appearance. The browser uses a floating tab bar for the walkthrough.

```sh
npm run typecheck
npm run export:web
npm run preview
npm run export:ios -- --output-dir dist-ios
```

The web preview runs on port 3000. The iOS export verifies the JavaScript bundle and assets.

## Build an IPA in GitHub Actions

Open [Build Prized IPA](https://github.com/JacobNuggetGuy/prized/actions/workflows/build-ipa.yml), select **Run workflow**, and choose `main`. After the run succeeds, download **Prized-iPhone-unsigned** from the run's **Artifacts** section and extract `Prized.ipa`.

GitHub's macOS runner builds the app for a physical iPhone. The workflow uses Expo's precompiled iOS dependencies to reduce compilation time. If GitHub cannot assign an Apple Silicon runner, use **Run workflow** again and select `macos-26-intel`. A separate Ubuntu job checks the native build's checksum, packages it, verifies the IPA contents, and uploads the download with a SHA-256 checksum. If packaging fails after compilation succeeds, choose **Re-run failed jobs** to retry without compiling the app again.

Sign the IPA with your sideloading tool before installation. The workflow uses no Apple credentials and keeps the downloadable IPA for 14 days.

## Sign and distribute through Apple

An Apple Developer team controls signing. Confirm ownership of the bundle identifier in `app.json` before distributing the app. On a Mac, generate the native iOS project with `npx expo prebuild --platform ios`, then archive and sign it through Xcode. Alternatively, connect the project to an approved Expo account and run `eas build --platform ios --profile preview` with the EAS CLI. The EAS preview profile uses internal distribution, which requires registering the iPhones that will install the app. Use the production profile for an App Store or TestFlight archive.
