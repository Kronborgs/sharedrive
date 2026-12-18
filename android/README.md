# Sharedrive Android prototype

This experimental Android shell connects to a user-provided HTTPS Sharedrive server. It is not a production release: native background audio, push notifications, downloads, app updates, and comprehensive WebView permissions are not implemented. Do not distribute it as a replacement for the existing PWA.

## Local debug build

Install JDK 17 or 21, Android SDK platform 35 and build tools 35.0.0, and Gradle 8.13. Set `JAVA_HOME` and `ANDROID_HOME`, then run `gradle -p android assembleDebug` from the repository root. The debug APK is written to `android/app/build/outputs/apk/debug/` and is signed with a local debug key; it cannot serve as the production update signing identity.

A production release needs a separately backed-up Android signing keystore and a secure build-time signing configuration. The optional `ANDROID_KEYSTORE_PASSWORD` container variable is not used by this prototype. Never commit keystores or passwords.

To build for a specific server without asking for its URL, set the build environment variable `APP_BASE_URL` to that server's HTTPS origin, or pass `-PsharedriveBaseUrl=https://example.com` to Gradle. This value is compiled into the APK: the installed app cannot read a server container's environment. Builds without a configured URL retain the prototype's manual entry screen. Automatic per-server APK generation and download are not implemented.