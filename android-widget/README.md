# Nhớ Widget Android

Native read-only companion for `https://zeuskingpk.github.io/nho-learning/`. Android 8.0+; Java 17, Gradle 8.9, Android Gradle Plugin 8.7.3, compile/target SDK 35. No server, analytics, advertising, WebView, or runtime third-party SDK.

## Operation

- Configure a fine-grained GitHub token scoped to the private `nho-data` repo, Contents read-only. Existing web token also works; code only sends GET requests. Web remains the editor and source of uploaded snapshots.
- GitHub schema 1 `nho-data.json` envelope contains `payload`. Summary derives total/current mastery >=85 with attempts >0, unique mastered English words, lifetime EXP, Vietnam day streak and current deck deadlines. Tests include synthetic snapshots generated from the actual web functions.
- Persist only summary counts, per-day counts, dates and deadline names/counts, not card text or full history. Token/config is AES-GCM encrypted with an Android Keystore key in app-private SharedPreferences; backup disabled, settings window secure, token excluded from view state/autofill, no token logging. Network is HTTPS to api.github.com only, redirects disabled, responses bounded, timeouts set, public repositories rejected. No credentials are built into APK.
- Periodic network JobScheduler job every 30 minutes, flexible/deferred by Android. Receiver refresh uses a scheduled one-shot job; explicit app refresh runs in foreground executor. No exact alarms or background notification permissions. Cached dates allow streak/deadline state to be recomputed after midnight without a new snapshot. Successful sync time and failures remain visible. No realtime guarantee under Doze, battery restriction or force-stop.
- 4x4 resizable RemoteViews widget: sprite frame matches studied-today state, two earliest incomplete deadlines (then complete), red status on near/overdue unfinished sets. All deadlines open on the web. Standard home-screen widget images are static, not a continuous animation loop.
- Disconnect clears only this app's secret and summary, not GitHub/web data. Jobs and app changes serialize through one executor. Offline errors retain the last successful summary.

## Build and verify

```
gradle -p android-widget --no-daemon testReleaseUnitTest lintRelease assembleRelease
```

CI workflow `.github/workflows/android-widget.yml` builds an **unsigned release** and uploads it as a short-lived artifact with `apksigner.jar` and test/lint reports. It never signs using keys committed to GitHub and never accesses the private data repository.

The maintainer signs the release locally using the existing private signing key (outside the repo) and Android `apksigner`, verifies it with `apksigner verify --verbose --print-certs`, and only then publishes `dist/downloads/NhoWidget.apk` and its SHA-256. Keep that signing key for all future APK updates; losing/changing it means Android cannot install over the old app. Never commit keystores or password files. Version code must increase for future releases.

Install instructions live at `dist/widget.html`. This first version is compiled, linted and unit-tested but needs a physical-device/launcher install check. No claims of an emulator or physical-device test unless recorded separately.

## Architecture

- `StudySummary`: pure Java/JSON business rules, compared with web parity fixtures; no Android APIs.
- `GitHubSync`: bounded GET-only transport, summary extraction, last-good cache.
- `Vault`: Android Keystore secret storage, no cloud backup.
- `SyncJob`, `BootReceiver`: periodic/one-shot jobs and re-registration on reboot/update.
- `NhoWidget`: RemoteViews with static original sprite frames and safe explicit PendingIntents.
- `MainActivity`: Vietnamese setup, explicit refresh, widget pin request, link to web and disconnect.

Android references: [widgets](https://developer.android.com/develop/ui/views/appwidgets/overview), [update limits](https://developer.android.com/develop/ui/views/appwidgets/advanced), [Keystore](https://developer.android.com/privacy-and-security/keystore).

Regenerate synthetic parity fixtures from repository root with `node android-widget/tools/generate-web-fixtures.mjs`. CI regenerates them on relevant web calculation changes before running Java tests. The distributed v1.0 APK is built from f139a13e6847189fa2773873fb4bca3b6688899a and locally signed; subsequent documentation/test-tool changes do not change that APK.
