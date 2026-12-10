# Nhớ Android 2.0

Complete offline study application and animated home-screen widget. Same package and release signer as Nhớ Widget; versionCode 4 permits an in-place upgrade, preserving the encrypted connection. Android 8+, Java 17, Gradle 8.9, AGP 8.7.3, SDK 35.

## App and data

- `bundleStudyApp` copies `dist` into generated APK assets, excluding downloadable APKs, widget guide and release previews. Flashcards, exercises, timers, KaTeX, PDF/DOCX import, progress, deadlines and mascot all run from bundled assets at `https://appassets.androidplatform.net/assets/www/index.html`. No hosted web page is required for studying.
- `LearningActivity` is the launcher. Widget taps explicitly open its `#study` route. Back closes an open dialog before navigating back. `MainActivity` is a compact widget settings screen.
- Web IndexedDB preserves complete study data, pending changes and merge backups. Existing GitHub synchronization retains revision conflict protection, merged review events, EXP and streak logic. The APK changes no study schema. Study data updates automatically; changing APK code requires installing an updated APK.
- `native-host.js` bootstraps an existing widget connection only if the study app has none. Successful web connections update the widget vault; successful GitHub reads/writes update the widget summary immediately. Native background GET refreshes serialize with summary writes on the existing executor. Read-only legacy tokens can read progress but need Contents Read and write to upload study events. No token or private study data is shipped.
- Native bridge uses AndroidX WebKit message listeners restricted to the packaged HTTPS origin and main frame. No broad JavaScript interface. Local asset serving fails closed, external navigation opens the browser only for deliberate external links, iframe/object loading is disabled, GitHub is the only remote API allowed by CSP. File and content URL access is disabled. Native exports use the Android document picker, bounded to 20 MB; imports use the system file picker. No broad storage permission.
- English pronunciation uses Android TextToSpeech on a deliberate speaker press. A missing English voice gives a clear message; learning does not require a microphone.
- Native GitHub config is AES-GCM encrypted using Android Keystore. The web connection lives in app-private IndexedDB; OS backup is disabled. Exports exclude connection credentials. Only api.github.com receives the token. Native refresh is read-only, HTTPS, rejects redirects/public repositories, and bounds responses.
- Background widget update uses persisted JobScheduler about every 15 minutes, deferred by Android. No exact alarms or notifications. App backgrounding makes a best-effort upload; an OS kill may interrupt networking, but IndexedDB retains pending changes for the next opening. Reboot and package updates restore jobs. No claim of immediate background synchronization.

## Mascot and design

`dist/assets/mascot-cartoon-v2.png` (also `res/raw/mascot_cartoon.png`) is a new high-resolution transparent 2×2 sheet redrawn from the user's original character with imagegen editing: happy/open, happy/blink, pout/open, pout/blink. Original sheet remains preserved. Prompt direction: retain chestnut side-braid girl and cream bow blouse, chest-up aligned portraits, clean bold brown outlines, rounded flat cartoon shapes, two-tone shading, no text/logos/brand characters. Runtime CSS and Android Bitmap crops select frames without modifying the source asset. Widget holds four reused 480px-or-smaller portraits, locally animated, with only streak and progress labels.

`cartoon.css` is the shared dark rounded theme, including buttons, folders, study feedback, dialogs, inputs, deadlines and mascot panels. Motion preferences remain supported on the web; launcher determines widget animation scheduling.

## Verify and release

```sh
npm test
node android-widget/tools/generate-web-fixtures.mjs
gradle -p android-widget --no-daemon testReleaseUnitTest lintRelease assembleRelease
gradle -p android-widget --no-daemon connectedDebugAndroidTest
```

CI builds an unsigned APK, tests on Android 15, captures synthetic screenshots and retains reports. Tests cover study calculations against web fixtures, widget size/animation, scheduler migration, trusted-origin policy, bundled study routes, native message replies and IndexedDB persistence across reload. No private repository or credentials are used in CI.

Sign locally using the existing private keystore outside the repository, verify signer against the previously published certificate, then publish `dist/downloads/NhoWidget.apk`, its SHA-256 and certificate. Never commit keystores/passwords. Physical-device and manufacturer-specific launcher behavior remains unverified. Installation guide: `dist/widget.html`.
