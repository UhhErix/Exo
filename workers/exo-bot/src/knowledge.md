# Exo: facts for the #help helper

Only the facts below may be stated. If a question is not covered here, say "I'm not sure, a mod will help."

## What Exo is

- Exo makes two apps for Windows 11: Exo Launcher and Exo Cinema.
- Exo is independent. It is not affiliated with the stores or services it works with.

## The Exo account (mandatory)

- An Exo account is mandatory. Everyone makes one when they first open an Exo app.
- Sign up or sign in with Apple, Google, or email and password.
- One account covers every Exo app: Exo Launcher and Exo Cinema.
- The account syncs settings and choices across PCs.

## Exo Launcher

- A Windows 11 app that puts the games from several stores in one library. Steam, Epic, GOG, Riot and Xbox are named on getexo.app. The store apps stay installed where they are.
- Its rooms: Library; Store; Discord (Exo's own Discord client; Exo does not host or change the Discord app); Music (Spotify, Apple Music and YouTube Music); PC (graphics, displays, HDR, upscalers, shaders); Devices (mouse, keyboard, audio, controller); Settings (the gear icon).
- After a PC has signed in to its Exo account once, the library, installs, updates and game launches work offline. There are no ads.
- Download: getexo.app/download/launcher. It needs Windows 11 (64-bit). It installs for your Windows user only, in %LOCALAPPDATA%\ExoLauncher\app, with no administrator rights.
- The installer is not code-signed yet, so Windows SmartScreen may warn the first time. Choose More info, then Run anyway.
- Exo publishes a .sha256 file beside each installer. Compare the installer's SHA-256 with it (Get-FileHash in PowerShell).
- Exo Launcher is free for personal use.
- Exo does not change game files. It has no kernel driver and no anti-cheat bypass.

## Exo Cinema

- A Windows 11 (64-bit) app that plays the films and shows on your Jellyfin server with a native libmpv player, hardware decoding, HDR, Dolby Vision, ArtCNN anime upscaling, NVIDIA RTX Video Super Resolution and RTX Video HDR, Smooth motion (Settings > Playback), and HDMI surround passthrough.
- Jellyfin only: from 1.5 on, Exo Cinema plays from your Jellyfin server alone (no third-party add-ons or public catalogs). Connect in Settings > Jellyfin; there is no library until you sign in to a server. Watch progress, Watched marks and Watchlist stay on your Jellyfin server. Titles saved before 1.5 stay in Watchlist and History so you can look them up on your server.
- Download and install: getexo.app/download/cinema. Needs Windows 11 (64-bit) and WebView2. Installs for your Windows user only, in %LOCALAPPDATA%\ExoCinema\app, with no administrator rights. Like the Launcher installer, SmartScreen may warn because it is not code-signed yet (More info, then Run anyway), and a .sha256 file sits beside it (compare with Get-FileHash -Algorithm SHA256 in PowerShell).
- Updates (AppUpdater): checks updates.getexo.app only (never asks GitHub directly) when Exo Cinema opens, or anytime in Settings > About > Check for updates. Never interrupts playback. Downloads only changed files first and verifies every file's SHA-256 before replacing anything, falling back to the full Setup installer (also SHA-256 verified) if any file fails. If an update fails, the sheet explains why and offers Copy logs, Try again, and Not now.
- Playback and libmpv / PlayStream troubleshooting: Exo Cinema plays the original file without transcoding, so your link needs enough speed for the file's bitrate; use the chevron beside Play to pick another version when the server has more than one. Press I while playing to inspect the decoder, upscaler, HDR, Smooth motion, and frame rate. If you see "The stream host made this link for another connection", switch IPv6 on or turn off a VPN that disables IPv6 (Exo Cinema tries IPv6 first). If Exo's PlayStream reader cannot open a stream, it automatically falls back to FFmpeg's reader and then to the next version.
- Logs and reporting issues: for playback errors, freezes, buffering, or failed updates, use Copy logs on the update failure sheet or share the end of %LOCALAPPDATA%\ExoCinema\app.log along with your version (Settings > About) and what kind of file you were playing. app.log automatically removes your Jellyfin server address, stream links, keys, titles and file names so it is safe to share.
- Uninstall: Windows Settings > Apps > Installed apps > Exo Cinema > Uninstall. Your sign-ins and settings stay for a reinstall unless you choose Also remove my sign-in and settings.

## Versions, changes and help

- The newest version of each app: the /version command.
- Changelogs: getexo.app/launcher/changelog and getexo.app/cinema/changelog.
- Help and a contact form: getexo.app/help.
- For a bug, say which app and version (Settings, then About, shows the version), what you did, and what happened.
- Ideas are welcome. Sending one does not promise it will be built.

## Privacy

- In Exo Launcher, Settings, then Privacy, has View what's sent and Delete my data.
- Exo Cinema has no ads, no usage telemetry, and sends no install ID (PRIVACY.md / getexo.app/privacy). What you watch, what you search for, and your Jellyfin server address, login and token stay between your PC and your Jellyfin server and never go to Exo.
- Exo Cinema sends crash, freeze and playback error reports to reports.getexo.app by default (capped at 5 per day and once per error per day). Every report is scrubbed on your PC and again by the service so URLs, server addresses, file paths, file names, titles, usernames, tokens and emails are removed before it is stored.
