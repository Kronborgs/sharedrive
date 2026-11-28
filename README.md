# Sharedrive

Privacy-first, self-hosted file sharing and personal cloud platform with secure storage, resumable uploads, WebDAV, collaborative document editing, built-in notes and checklists, granular sharing, TOTP 2FA, backups, and a full admin dashboard — packaged as a single Docker container. An optional Mailcow integration adds mail, calendar, and contacts to the Sharedrive workspace.

[Mailcow setup and user guide](#mail-calendar-and-contacts-with-mailcow) · [GitLab CI/CD pipeline and release documentation](docs/PIPELINE.md)

![Admin Dashboard](pics/dashboard.png)

*Admin dashboard — disk usage, 30-day stats, live bandwidth per user (updates every 3 s), and real-time activity feed.*

---

## Changelog
### October 2026

#### New features
- **Multiple MFA methods per account** — users and Guests can add multiple TOTP authenticator apps or devices, view each method and its last use, and remove methods while the last active MFA method is protected.
- **Email MFA** — administrators can enable email MFA from Admin → Settings. One-time codes are delivered through the existing SMTP service, stored as one-time Redis challenges, expire after 10 minutes, and a new request invalidates the previous code.
- **Automatic MFA hygiene** — an MFA method that has not been used for more than 30 days can be disabled when another active method has been used recently. The next successful MFA verification informs the user about the disabled method.
- **OnlyOffice in Rooms and chat** — supported Word, spreadsheet, and presentation files shared in Rooms, direct chats, and group chats open in the configured OnlyOffice Document Server so participants with file access can collaborate on the same document. Other files continue to use the normal preview.
- **Admin MFA policy** — administrators can allow or disallow email MFA and choose whether email MFA is available as a normal method or backup method.

### September 2026

#### New features
- **Rooms and chat improvements** — rooms support custom icons, and the Rooms area brings room chats and direct conversations into one searchable list with unread filtering.
- **Direct and group conversations** — start a private chat with an existing Sharedrive user or invite someone by email. Create named groups from room contacts, add members, and manage groups as their owner.
- **Files in direct chats** — share file attachments in private and group conversations, with the existing Sharedrive access checks applied to linked resources.
- **Self-hosted GIF library** — search the Rooms GIF collection and share animated previews. GIFs imported from supported external sources are stored in Sharedrive before being used in chat.
- **Unread chat email digests** — when SMTP is configured, users receive one digest for unread room and direct messages, at most once every 12 hours. The email links back to each message.
- **Generic chat push notifications** — opt-in Web Push alerts for new room and direct messages show only “Ny besked” or “New message”, with no sender, chat name, or message content. Tap a notification to open the conversation. A stable message id and notification tag prevent the same message from creating duplicate visible notifications when Sharedrive, Notes, and Rooms are installed together.
- **Central admin access controls** — administrators can view and cycle per-user access for Files, Rooms, Notes, and Music between none, limited, and full. Backend middleware enforces disabled product access; the existing resource-level permission checks remain authoritative.
- **Per-user chat notification control** — chat notifications are enabled by default and can be turned off for an individual user from the admin Users view. The preference is respected by chat email digests and generic Rooms Web Push notifications.
- **Rooms access administration** — the admin Rooms view now includes Sharedrive/Rooms accounts, pending Room invitations, active guest sessions, and group membership management. Pending invitations and guest sessions can be revoked from the overview.
- **Complete guest administration** — the admin Guests view now offers the same account controls as regular users where applicable: enable or disable chat notifications, resend invitations, force password reset, require or remove TOTP 2FA, lock or unlock access, promote a guest to a regular user, and delete the guest.
- **Notes images and links** — paste an image from the clipboard or choose an image file in Notes. The image is uploaded through Sharedrive Files and inserted into the note; URLs are rendered as clickable links that open in a new browser tab, and supported image URLs are shown inline.

#### Bug fixes and refinements
- **Unread indicators** — total unread chat counts are visible in the Rooms conversation list, Sharedrive sidebar, and browser title. When the user is in Files or Notes, a generic desktop toast also appears when new unread chat messages arrive.
- **Mobile chat navigation** — conversation selection and chat layout have been refined for narrow screens.
- **Chat and GIF reliability** — corrected group-member and chat-only account routing, handled mixed GIF catalogue metadata, and fixed animated GIF previews and import behavior.
- **Meeting setup** — camera devices can be selected, and Rooms reports when LiveKit is unavailable before a user tries to join.
- **Mobile app layout** — the app uses the dynamic viewport height. The compact music player stays at the top of the mobile page, below the header and behind the mobile sidebar overlay, so Notes, My Files, and other navigation items remain tappable.

---

### v2.1.1 — 8 August 2026

#### Notes and checklists
- **Integrated Notes workspace** — create plain-text notes and checklists without leaving Sharedrive. Notes support debounced autosave, search across titles/content/checklist items, pinning, archive, trash, restore, and permanent deletion.
- **Checklist editing** — add, remove, check, and reorder items; hide completed items; empty draft rows are discarded instead of being stored. Existing text notes can be converted safely into checklists.
- **Lightweight collaboration** — open notes refresh every two seconds and merge remote field and checklist changes while preserving local drafts. Optimistic version checks prevent stale writes, conflicts are surfaced in the editor, and the latest editor is shown by name.
- **Secure accountless sharing** — invite any email address through the existing SMTP setup with `view`, `check`, or `edit` access. Invitations can have no expiry or a chosen expiry date, can be resent, changed, or revoked immediately, and never include note content in the email.
- **Guest Notes experience** — invitation tokens are exchanged for short-lived HttpOnly guest sessions. Guests get a focused responsive editor without needing a Sharedrive account; permissions, expiry, revocation, note state, rate limits, and request origin are revalidated on every operation.
- **Backup and audit integration** — full user backups include notes, checklist items, and active share configuration. Note creation, updates, deletion, sharing, guest sessions, and guest edits are included in the existing immutable audit trail.

#### Installable web apps
- **Separate Sharedrive and Notes PWAs** — Sharedrive (`/files`) and Sharedrive Notes (`/notes/`) now have distinct app identities, scopes, names, and icons, so both can be installed side-by-side from the same server.
- **One-click install actions** — "Install Sharedrive" appears in the My Files toolbar and "Install Notes" appears in Notes and guest Notes when the browser offers installation. The actions disappear automatically in standalone mode or after installation.
- **Guest installation support** — new guest links open inside the Notes app scope and legacy `/guest/notes/...` links redirect automatically, allowing invited users to install the focused Notes web app.
- **PWA cache refresh** — the service-worker shell cache was versioned to deliver the corrected manifests while continuing to exclude private API and note data from caching.

#### Music playback
- **Android lock-screen media controls** — the persistent playlist player now integrates with the browser Media Session API, exposing track metadata, play, pause, previous, next, and seek controls on supported Android lock screens, Bluetooth headsets, and car media systems.
- **More reliable background track changes** — UI controls, Media Session actions, and automatic next-track playback now use the same playback path, including defensive AudioContext resume and rejected-play handling when Android suspends the app.

#### Reliability and maintainability
- **Collaboration-safe drafts** — local checklist rows and unsaved note fields survive background refreshes without creating blank persisted items or false conflict states.
- **Frontend quality pass** — Notes control flow, React Effect Events, optional chaining, and dialog accessibility were tightened to satisfy TypeScript, ESLint, and SonarQube analysis.
- **Validated release** — backend tests, frontend type checking, linting, production builds, manifest parsing, and browser checks cover both PWA identities and the guest installation flow.

---

### v1.2.0 — 14 May 2026

#### Features
- **Fair-trade buddy backup quota** — set a maximum amount of space (in GB) your buddy is allowed to store on your server. The system automatically expands the effective quota to match whatever you are currently storing at your buddy's server, ensuring neither side is disadvantaged. Set the quota from the Backup page → "Din modtage-info" section; leave blank for unlimited.
- **Buddy quota usage bars** — the Backup page now shows two live usage indicators: how much space your buddy is currently using on your server (with a progress bar relative to the configured quota), and how much you are storing at your buddy's server.
- **Peer storage byte tracking** — each successful push now records the total bytes you have accumulated at the peer's server (`peer_stored_bytes`). This value is used by the fair-trade logic and displayed in the UI.
- **Receive quota enforcement** — when a buddy push arrives and the sender's allocation is full, the server responds with HTTP 507 Insufficient Storage so the pusher gets an immediate, actionable error rather than a silent failure.
- **i18n completeness pass** — all remaining hard-coded UI strings in the file manager (`FileViews`), download dialog (`DownloadDialog`), and first-run setup wizard (`setup`) are now routed through the translation system. Full English and Danish support across every page.

#### Bug fixes
- **Buddy push error banner persisted after fix** — after the `ErrPeerStorageUnavailable` sentinel was introduced, existing database rows still held the old error string, causing a permanent red error banner for affected users. Migration `0043` clears those stale values on startup.
- **Migration 0043 parse error** — the migration file was missing the required `-- +goose Up` annotation, preventing the container from starting. Fixed.

#### Database migrations
- **0043** — clears stale `last_push_error` rows that pre-date the peer-storage-unavailable sentinel
- **0044** — adds `receive_quota_bytes` (nullable, bytes) and `peer_stored_bytes` (bigint) to `user_buddy_configs`

---

### v1.1.7 — 14 May 2026

#### Security
- **Internal security assessment** — full review of authentication, authorisation, encryption, API safety, frontend storage, security headers, rate limiting, SSRF, injection, and dependency hygiene. See [Security](#security) section for the full model.
- **Logout cookie fix** — the session cookie clearing on logout now includes all original security attributes (`HttpOnly`, `Secure`, `SameSite=Lax`, `Domain`). Without matching attributes, some browsers did not reliably clear the cookie.
- **Global JSON body limit** — a 4 MB `MaxBytesReader` is now applied globally to all non-upload endpoints, preventing large-body denial-of-service.
- **Backup token moved to sessionStorage** — the backup export/restore token was previously stored in `localStorage` (persistent). It is now stored in `sessionStorage` (cleared when the tab closes), reducing the XSS exposure window.
- **Hex key parsing hardened** — `FILE_ENCRYPT_KEY` parsing in the storage layer now uses stdlib `hex.DecodeString` with length validation instead of a manual byte loop, preventing silent zero-byte key corruption on malformed input.
- **Permissions-Policy extended** — `payment`, `usb`, `display-capture`, and `interest-cohort` directives added to the header.

#### Features
- **App version in sidebar** — the current build version is shown at the bottom of the user menu popup in the sidebar, making it easy to verify which version is running after a deployment.
- **Buddy backup wrap key auto-generated** — `BACKUP_WRAP_KEY` is no longer required in the Docker environment. If not set, a cryptographically random key is generated at first startup and stored in `system_settings`, so buddy backup works out of the box without admin intervention.
- **Buddy backup error messages** — validation errors when saving peer configuration (invalid URL, missing HTTPS, etc.) are now surfaced as readable toast messages instead of a generic failure.

---

### v1.1.6 — 11 May 2026

#### New features
- **Admin → Blocked IPs: live lockout list** — the Blocked IPs page now shows all IPs currently locked out, including tier (60-minute / 6-hour / 24-hour / manual), time until expiry, and the total number of failed login attempts recorded for the IP. Previously the list was always empty.
- **Admin → Blocked IPs: one-click unblock** — clicking Unblock on an active lockout immediately removes the Redis lockout key, the failure counter *and* the rate-limiter sliding-window counter, so the user can log in again straight away without waiting for the TTL to expire.
- **Lockout targets real WAN IP** — login failures are now counted against the client's real WAN IP (from the `CF-Connecting-IP` header when the request comes through a trusted Cloudflare or LAN proxy), not the internal proxy IP. Requires `TRUSTED_PROXIES` to be set in the environment (comma-separated CIDRs).

---

### v1.1.4 — 24 April 2026

#### New features
- **Retro media player transport buttons** — Play, Pause, Previous, and Next controls in the sidebar player are now neumorphic press-down buttons styled after a vintage high-end tape deck. Each button physically depresses on click (inset shadow + 1 px translate) and lights up with a colour glow when active (green for play, purple for shuffle). Replaces the previous flat icon buttons.
- **LED segment display** — a VFD-style readout panel replaces the plain text track name. Shows a cyan track-number counter (`01`, `02` …) and an amber scrolling track-name ticker that animates left–right for long titles. Clicking the display expands/collapses the track list.
- **Upload folder** — a new "Upload mappe" button in the Files toolbar (desktop only) lets you select an entire local folder including subfolders. Sharedrive recreates the full folder hierarchy on the server and uploads each file into the correct subfolder. Available on browsers that support `webkitdirectory`.
- **Mine delinger tab** — the "Delt med mig" page now includes a "Mine delinger" tab listing all shares you have created, with interactive per-permission toggles (View / Upload / Edit / Rename / Delete / Re-share) that update without leaving the page, and a "Navigate to folder" button that jumps directly to the shared folder in the file manager.

#### Bug fixes
- **WebDAV: argon2id latency on ARM** — app-password verification (argon2id) now uses an in-memory cache (5-minute TTL, SHA-256 key). Only the first request per credential window pays the 1–3 s hashing cost; subsequent requests on ARM servers (Raspberry Pi, ARM VPS) are instant.
- **WebDAV: rate-limiter exhaustion** — the Redis sliding-window rate limiter previously counted every auth attempt including successful ones, which exhausted the budget for legitimate clients during normal use. The counter now only increments on failed authentication attempts.
- **WebDAV: rename fails for root-level files** — renaming a file located in the WebDAV root (no parent folder) produced a PostgreSQL uuid cast error due to a `$2::uuid` cast on a null value. Fixed by using a nullable UUID helper.
- **Folder delete returns 400** — deleting a folder that contained files triggered a database trigger (`trg_check_parent_owner`) that re-validated parent ownership during the soft-delete cascade, incorrectly firing after `deleted_at` was already set. Migration `0037` adds an early return when `NEW.deleted_at IS NOT NULL`.

---

### v1.1.3 — 23 April 2026

#### New features
- **Audio equaliser** — Bass, Volume, and Treble neumorphic dials replace the flat volume slider in both the sidebar mini-player and the audio preview modal. Each dial sweeps ±12 dB via a Web Audio API `BiquadFilterNode` chain (low-shelf 200 Hz for bass, high-shelf 4 kHz for treble) with a `GainNode` for volume. Drag up to increase, down to decrease; all three dials remember their value for the current playback session.
- **Admin → Storage: corrupt file scanner** — scans every file blob on disk and flags entries that are structurally broken (truncated JPEG, invalid PNG/GIF/WebP header, non-PDF magic bytes, etc.). Results are cached until you re-run the scan. You can preview a corrupt file before deleting it, or bulk-purge all flagged entries in one click. The purge removes both the database record and the file on disk.
- **Admin → Storage: orphan blob scanner** — finds files on disk that have no matching database record (left behind by failed uploads or manual interventions). Each orphan can be previewed, permanently deleted, or restored as a real file into a special "Restored from cleanup" folder. Bulk-delete is also available.
- **Admin → Storage: scheduled scans** — configure corrupt and orphan scans to run automatically on an hourly, daily, weekly, or monthly schedule so storage hygiene is maintained without manual intervention.
- **Trash enhancements** — files in the trash can now be previewed in the full preview modal before you decide to restore or permanently delete them. Bulk restore and bulk permanent delete buttons let you process multiple items at once.

#### Bug fixes
- **Admin backup history** — the "Previous backups" list on the Admin → Backup page was always empty when the `BACKUPS_ROOT` environment variable was not explicitly set. The handler now falls back to `/mnt/backup` (the Unraid default mount point) exactly like the user-facing backup handler does, so history and downloads work out of the box on Unraid without any extra configuration.
- **Corrupt scan coverage** — SVG, HTML, XML, and other text-based formats are now excluded from the binary-integrity check to avoid false positives. JPEG/PNG/GIF/WebP headers are validated using `image.DecodeConfig` for accuracy; all other binary types use a 512-byte magic-byte check.
- **Storage scan pagination** — the corrupt and orphan scanners now process every file in the database (no 5 000-row cap) with deterministic ordering, so large libraries are fully covered.

---

### v1.1.2 — 21 April 2026

#### New features
- **File search** — instant search across all your own files and files shared with you, accessible from the header bar. Results are grouped (My files / Shared with me). Clicking a result navigates to the file's folder, opens the correct viewer (image preview, OnlyOffice editor, text editor), and scrolls the file into view with a brief visual highlight that fades when you scroll or interact.
- **Preview navigation** — Previous / Next arrow buttons in the preview modal header let you step through all files in the current folder without closing and re-opening. Keyboard ← / → shortcuts work too. Wraps around at both ends.
- **Delete from preview** — a trash-can icon in the preview header deletes the current file and automatically jumps to the next one. A large "Delete corrupted file" button also appears on the error screen when an image fails to load — making it easy to clean up files that were broken during migration from an old server.

#### Bug fixes
- **Mobile layout** — fixed overlapping PWA install banner, cramped toolbar on small screens, and the per-file ⋮ menu rendering off-screen. Toolbar now stacks vertically on mobile and uses a bottom-sheet menu.
- **Image preview on desktop browsers** — files migrated from older servers were stored with `mime_type = application/octet-stream`. Chrome/Firefox on desktop strictly honour the Content-Type header and refused to show the image; mobile browsers guessed from the file extension and showed it fine. The preview endpoint now falls back to MIME detection from the file extension, so all browsers render images correctly.
- **Preview highlight after closing a viewer** — the file row highlight (shown after navigating from search results) was being cleared immediately when OnlyOffice, the text editor, or the image preview closed, because the `navigate` call dropped the `?highlight=` URL parameter. All three `onClose` handlers now preserve the parameter.
- **Stale error state in image preview** — navigating from a broken image to a healthy one showed "Failed to load image" for the healthy file because React reused the component instance. Fixed by keying `ImageRenderer` on the preview URL so it remounts on every navigation.

---

## Features at a glance

### Files
- List and grid view with breadcrumb navigation
- **Image thumbnails** — raster images (JPEG, PNG, GIF, WebP) render a 256 px thumbnail in the file list and grid; other types fall back to an icon
- Drag-and-drop upload zone + file picker button
- **Resumable uploads** via the [tus protocol](https://tus.io/) — survives network interruptions and browser restarts
- **Direct upload URL** — bypass Cloudflare for large files at full speed (configured in admin settings)
- Live upload progress panel with per-file speed (MB/s) and ETA
- Create folders, rename, **move**, **duplicate** (right-click or context menu)
- Right-click context menu: open, download, share, rename, move, duplicate, add to playlist, trash
- Multi-select with shift-click or checkbox; bulk download as ZIP, bulk trash
- **Download ZIP dialog** — optional password protection (auto-generated or custom), with a clear password display and a "Download started" confirmation step
- **Mobile toolbar dropdown** — compact action menu on small screens; all file actions accessible
- **Recent files** — last 50 accessed or modified items
- **Activity feed** — personal history of the last 50 file events (upload, download, preview, delete, etc.) with timestamp and IP address; accessible via the sidebar
- **File search** — instant search across all your own files and files shared with you; results grouped by ownership; clicking a result navigates directly to the file's folder, opens the correct viewer (image preview, OnlyOffice, text editor), and scrolls the file into view with a brief visual highlight

### File Preview
- **PDF** — rendered page-by-page in the browser via PDF.js with a loading spinner
- **Office documents** — converted server-side to PDF via [Gotenberg](https://gotenberg.dev/) (built-in, no separate container); shows a "Preparing preview…" spinner while conversion runs. Supported formats include:
  - **Word**: DOC, DOCX, DOCM, DOT, DOTX, RTF, ODT, OTT
  - **Excel**: XLS, XLSX, XLSM, XLSB, XLTX, CSV, ODS, OTS
  - **PowerPoint**: PPT, PPTX, PPTM, POTX, ODP, OTP
  - **Other**: EPUB, HTML, XHTML, VSD, VSDX, PUB, and many more
- **Images** (JPEG, PNG, GIF, WebP, SVG) — full-size preview with a fade-in loading state; correct MIME type always served regardless of how the file was originally uploaded
- **Previous / Next navigation** — arrow buttons (and keyboard ← →) step through all files in the current folder; wraps around at both ends
- **Delete from preview** — trash-can icon in the header deletes the current file and jumps to the next one automatically; a prominent "Delete corrupted file" button also appears on the error screen when an image fails to load
- **Video** (MP4, WebM, OGG, MOV) — native browser player
- **Audio** (MP3, WAV, AAC, M4A, Opus) — native browser player; FLAC detected at render time — shows a download-to-play fallback if the browser does not support it
- **3D models** (STL, 3MF) — interactive WebGL viewer (Three.js)
- **Text & code** — syntax-highlighted viewer; previews truncated at 1 MB with a notice
- **Print button** — prints PDF, office, image, and text files directly from the preview modal using the browser's print dialog (no server-side printer required)

### OnlyOffice Integration
- **Collaborative document editing** — connect an external [OnlyOffice Document Server](https://helpcenter.onlyoffice.com/installation/docs-community-install-docker.aspx) for full in-browser editing of Word, Excel, and PowerPoint files
- **Supported formats** — DOC, DOCX, DOCM, DOT, DOTX, RTF, ODT, OTT; XLS, XLSX, XLSM, XLSB, XLTX, CSV, ODS, OTS; PPT, PPTX, PPTM, POTX, ODP, OTP.
- **New document creation** — create blank Word, Excel, or PowerPoint documents from the "New document" dropdown in any folder
- **Shared files & public links** — OnlyOffice editing works on files shared with other users and on public share links (respects per-share permissions)
- **Easy setup** — enter the OnlyOffice Document Server URL in Admin → System Settings; Sharedrive validates the connection with a live connectivity test
- **Security** — document download URLs carry short-lived signed tokens; CSP headers are updated dynamically to allow the OnlyOffice origin

### Text Editor
- **Built-in code & text editor** — powered by [Monaco Editor](https://microsoft.github.io/monaco-editor/) (the engine behind VS Code), opens directly in the browser
- **Syntax highlighting** — automatic language detection for 40+ file types including Markdown, JSON, YAML, XML, HTML, CSS, JavaScript, TypeScript, Python, Go, SQL, Shell scripts, Dockerfiles, config files, and many more
- **Full editing** — edit and save text files in place; unsaved changes are tracked with a visual indicator
- **Create new files** — create blank `.txt`, `.md`, or `.json` files from the "New document" dropdown
- **Read-only mode** — files larger than 5 MB open read-only; files over 10 MB show a size warning instead
- **Works everywhere** — available on your own files, shared files, and public share links (respects permissions)
- **Dark mode** — follows the system/site theme automatically

### Download Rate Limiting
- **Per-user limits** — 200 single-file downloads / hour; 30 ZIP downloads / hour
- **Per-IP limits** — 600 single-file downloads / hour; 60 ZIP downloads / hour
- Returns HTTP 429 with `Retry-After: 3600` on breach

### Sharing
- Share files or folders with **users**, **groups**, or a **public link**
- Per-share permissions: View, Upload (folders only), Edit, Rename, Delete, Re-share
- Optional expiry date per share
- **Pending shares** — invites a non-registered email and converts the share on registration
- Share notification emails and invitation emails via SMTP

### Rooms and chat
- **Room collaboration** — join rooms, chat with members, reply and react to messages, and share file or note resources.
- **OnlyOffice from Chat and Rooms** — supported Word, spreadsheet, and presentation files shared in Rooms, direct conversations, and group conversations open in the configured OnlyOffice editor for participants who already have file access.
- **Private and group conversations** — start direct chats with room contacts or invited users, create named groups, and share attachments.
- **GIFs and unread status** — search the self-hosted GIF library and see unread chat counts in the conversation list, sidebar, and browser title.
- **Voice, video, and screen sharing** — optional LiveKit meetings; installation and security details are in [Rooms architecture and operations](docs/ROOMS.md).
- **Unread email digests** — optional SMTP email reminders for unread room and direct messages.
- **Generic chat push notifications** — opt-in alerts show only that a new message arrived; the lock screen never shows the sender, conversation name, or message text.

### Mail, calendar, and contacts with Mailcow

Sharedrive connects to an existing Mailcow server with SOGo. Each Sharedrive user connects one mailbox with their own hostname, email address, and app password. Users on the same Sharedrive installation can connect to different Mailcow servers. The workspace opens within Sharedrive, with Files, chat, and the other sections still available in the sidebar.

The mail, calendar, and contacts workspace adapts code from **Brogaard Suite** for Sharedrive. The screenshots below illustrate the original workspace. The Sharedrive version includes its own navigation, settings, and Rooms integration. [Brogaard Suite source and screenshots](https://github.com/mrbridgefarm/Brogaard-Suite) · [Imported code revision and service notes](services/mailcow/README.md#kilderevision)

#### Set up the Mailcow connection

1. **Administrator.** In **Admin → Settings → Mail**, turn on **Enable Mail, Calendar and Contacts**. The standard Sharedrive image runs the internal Mailcow service. The **SMTP** tab separately configures Sharedrive's own notifications and share emails.
2. **Mailcow user.** Create an app password for your mailbox in Mailcow. Use the hostname that serves both Mailcow and SOGo, for example `mail.example.com`. Enter the hostname without `https://` or a path. It must resolve to a public IPv4 address and present a valid TLS certificate.
3. **Sharedrive user.** Click **Mail** next to the theme selector, continue to the account details, and enter your Mailcow hostname, full email address, and app password. Choose **Test and connect account**. Sharedrive saves the account once IMAP, SMTP, CalDAV, and CardDAV all pass. The test checks SMTP login without sending a message.
4. Open **Mail**, **Calendar**, or **Contacts** from the Sharedrive sidebar. The setup button disappears after the account is connected. Use the gear in the workspace to open **My Mailcow account** to test, update, or disconnect your mailbox.

| Service | What Sharedrive uses it for |
|---|---|
| IMAP over TLS, port 993 | Read mail, list folders, and save or move messages |
| SMTP over TLS, port 465 by default | Send from your mailbox |
| CalDAV over HTTPS | Sync SOGo calendars and events |
| CardDAV over HTTPS | Sync SOGo address books and contacts |

If a connection test fails, check the result for each protocol. Verify the mailbox's app password, server name, certificate, and access to the failing service. If Mailcow refuses a saved login, Sharedrive pauses automatic attempts for that account. Reopen **My Mailcow account** and save a working app password. Keep the installation's `TOTP_ENCRYPT_KEY` with the database when migrating Sharedrive, since the key is used to derive the encryption key for stored app passwords. [Mailcow service configuration and optional settings](services/mailcow/README.md)

#### Mail

![Original Brogaard Suite mail workspace showing the IMAP folder tree, message list, and reading pane](pics/brogaard-suite/mail-overview.png)

- Read and search mail, open nested IMAP folders, and filter for unread, starred, or attachment-bearing messages. Reply, forward, move, or archive messages, and save drafts. Manage server-side mail rules when ManageSieve is available.
- Compose formatted or plain-text mail and attach images and files. Received attachments can be opened in the browser or downloaded. Supported Office, text, and 3D attachments can be opened as copies in Sharedrive, using OnlyOffice when configured for Office files.
- Open **Signatures and senders** from the compose window to set a signature per sender identity. You can import a supported signature from SOGo or copy your Sharedrive signature and paste it into SOGo's identity settings.
- Import `.eml` files or an MBOX archive into the selected IMAP folder. Export a single message as `.eml` or the selected folder as MBOX. MBOX transfers are limited to 20 MiB.
- In **Files**, right-click a file or folder and choose **Add to email**. Create a share link and open a draft with that link so you can write a personal message. To send a standard Sharedrive sharing email instead, use the existing **Share** dialog and the server's SMTP setup.

#### Calendar and meeting links

![Original Brogaard Suite calendar showing the calendar list and month view](pics/brogaard-suite/calendar-month.png)

- View events by month, week, or day, add reminders, and manage participants and RSVP. Open supported calendar invitations from Mail and add them to a writable calendar. Use **Import/Export** in the calendar sidebar to transfer `.ics` files. You can share a calendar with other users or publish a read-only link.
- With **Rooms** enabled in **Admin → Settings → Rooms**, use **Rooms meeting** when creating or editing an event. Select a room you can access or paste a Sharedrive Rooms link, then add participants and save. The Rooms URL is stored with the event. When Rooms is disabled, the calendar offers a field for external meeting links such as Google Meet, Teams, or Zoom.
- To send a Rooms link by email, open **Compose → Insert chat link**, choose a room or paste a Sharedrive Rooms link, and choose **Insert into email**. The link is added to your draft so you can write your message and send it yourself.
- Room links follow the room's existing access rules. For recipients without access, use a guest link created in Rooms and make sure it remains valid through the meeting. For calls, enable Rooms voice and video and configure LiveKit. Guest links also need permission to use voice and video. [Rooms setup and guest access](docs/ROOMS.md)

#### Contacts

![Original Brogaard Suite contacts workspace showing address books, contact list, and bulk actions](pics/brogaard-suite/contacts-bulk.png)

- Sync SOGo address books, search contacts, manage favorites, and select multiple contacts for bulk actions. Mail and Calendar can suggest addresses from your contacts as you add recipients or attendees.
- Import `.vcf` (vCard) files into a writable address book, such as your personal address book. Export the displayed or selected contacts as `.vcf`.
- If SOGo publishes a Global Address List (GAL), use it to look up directory entries. Select entries and copy them into a writable address book to make personal copies you can edit. The GAL itself is read-only.

### M3U Playlists
- Create M3U playlists directly from selected audio files in the file manager
- **Persistent sidebar player** — plays in the background while navigating; collapses to a mini-bar; expands to show track list with per-track remove button and Bass / Volume / Treble neumorphic dials
- **Android media controls** — supported browsers expose track details, play/pause, previous/next, and seeking through the Android lock screen, notification shade, Bluetooth headsets, and compatible car controls
- **Retro transport controls** — Play, Pause, Previous, and Next are neumorphic press-down buttons styled after a vintage tape deck; physically depress on click and glow when active
- **LED display** — VFD-style panel shows a cyan track-number counter and an amber scrolling track-name ticker; click to expand/collapse the track list
- **Mobile top player** — compact player stays below the top bar on small screens; tap to expand the track list and controls
- **Audio equaliser** — neumorphic dial controls for Bass (low-shelf 200 Hz), Volume, and Treble (high-shelf 4 kHz) via the Web Audio API; available in both the sidebar player and the audio preview modal; each dial sweeps ±12 dB
- **Shuffle mode** — randomises track order; toggles with a single click; highlighted when active
- **Cross-device state sync** — active playlist, current track index, volume and shuffle mode are saved server-side (per user) and restored on any device or browser after login; instant hydration from localStorage on same device
- Add files or folders to the current playlist from the context menu ("Add to playlist")
- Playlist files are editable (add/remove tracks, with an administrator-configured limit)
- **Upload folder** — select an entire local folder from the Files toolbar; Sharedrive recreates the folder hierarchy on the server and uploads each file into the correct subfolder

### Notes

Sharedrive includes a database-backed Notes workspace designed as a simple, self-hosted alternative to lightweight note and checklist services.

- **Plain-text notes and checklists** — escaped text only, with ordered and checkable list items
- **Fast organization** — search titles, note content, and checklist items; pin important notes; archive completed work
- **Safe deletion** — soft-delete to a dedicated trash view, restore later, or permanently delete
- **Autosave and conflict protection** — debounced field-level updates use optimistic versions and report stale-write conflicts instead of silently overwriting data
- **Lightweight collaboration** — two-second refresh, field/item-aware merging, local draft preservation, and latest-editor attribution without requiring WebSockets or a CRDT service
- **Text-to-checklist conversion** — convert an existing text note into a checklist while preserving its saved state
- **Accountless email invitations** — share one note through the configured SMTP service with `view`, `check`, or `edit` permission
- **Invitation controls** — no-expiry default or a selected expiry date, resend, permission changes, and immediate revocation
- **Secure guest sessions** — invitation tokens are removed from the address bar and exchanged for short-lived HttpOnly cookies; guest APIs are origin-checked, rate-limited, audited, and marked `no-store`
- **Responsive guest editor** — invited users can read, check, or edit from desktop or mobile without creating an account
- **Images and clickable URLs** — paste an image from the clipboard or insert one from a local image file. Notes store the uploaded Sharedrive file reference, render supported image previews inline, and turn URLs into links that open in a new browser tab.
- **Backup support** — full per-user archives include notes, checklist items, and note shares; ephemeral guest sessions are intentionally excluded
- **Separate Notes PWA** — install Sharedrive Notes from the Notes workspace or directly from an invited guest note, with its own icon and app identity
- **Danish and English UI** — follows the existing Sharedrive language setting

See [Notes architecture and security](docs/NOTES.md) for the data model, API, limits, invitation flow, and backup format.

### Backup & Restore
- **Per-user encrypted backup** — HMAC-SHA256 signed gzip JSON export (metadata only, no blobs)
- **Selective export** — choose exactly which folders/files to include using a tree picker
- **Tertiary storage** — automatically copies finished backups to a local path (e.g. a USB drive or NAS mount at `/mnt/backup`); configurable retention (number of archives to keep)
- **Buddy backup** — push encrypted backups to a remote trusted Sharedrive instance over HTTPS; configure the peer URL and per-user token per user
- **Fair-trade buddy quota** — set a maximum amount of space (in GB) your buddy may store on your server; the effective quota automatically expands to match however much you are storing at your buddy's server, so neither side can be disadvantaged. Leave blank for unlimited.
- **Buddy usage bars** — live indicators show how much space your buddy is using on your server (relative to quota) and how much you are using at theirs
- **Receive quota enforcement** — over-quota push attempts are rejected with HTTP 507 Insufficient Storage before the file is written, protecting your disk
- **Auto-backup schedule** — configurable interval (hourly, daily, weekly); only backs up when the file tree has actually changed (SHA-256 change detection)
- **Backup failure notifications** — email alert after 24 h of continuous buddy or tertiary backup failure; configurable per user
- Backup exports include real folder structure and filenames for easy inspection
- Archives are `.zip` files compatible with 7-Zip and standard tooling
- Full restore available from Admin → Backup or during first-run wizard
- **Notes included** — full user archives contain notes, checklist items, and share configuration; short-lived guest sessions are excluded and must be re-established from an active invitation


- Soft-delete with automatic ownership transfer (guest-uploaded files land in the folder owner's trash)
- **Preview from trash** — open any trashed file in the full preview modal (image, PDF, video, audio, etc.) before deciding what to do with it
- **Bulk restore / bulk permanent delete** — select multiple trashed items and restore or permanently delete them in one action
- Restore individual files or empty the entire trash
- Configurable per-user retention period (auto-cleanup)

### Authentication
- Email + Argon2id password
- **TOTP 2FA** (RFC 6238) with 10 single-use backup codes; secrets stored AES-256-GCM encrypted
- **Trusted devices** — 30-day TOTP bypass cookie after first verification
- Session management — list and revoke individual active sessions
- **Self-service password reset** via email token (1-hour expiry)
- **Forced password change** — admin can require a reset on next login
- Invitation-based onboarding with 7-day invite links

### Security
- **Progressive IP lockout** — Redis sliding-window counters with automatic tier escalation (60 min → 6 h → 24 h)
- **Manual IP block** (permanent, admin-managed) + CIDR whitelist to bypass all rate limiting
- **Download rate limiting** — sliding-window Redis counters, separate limits per user and per IP for single-file and ZIP downloads
- Passwords: Argon2id
- Sessions: opaque 256-bit tokens, SHA-256-stored in DB
- TOTP secrets: AES-256-GCM at rest
- **Multiple MFA methods** — several active TOTP authenticators can be attached to one account; the last active method cannot be deleted by the user.
- **Email MFA** — administrator-controlled SMTP delivery with one-time, expiring Redis challenges.
- **MFA usage tracking** — each method records last use and stale methods are disabled only when another active method remains available.
- Security headers on every response: HSTS, CSP, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`
- CSP `connect-src` updated dynamically with the configured direct upload URL
- Audit log: immutable, covers all auth, file, share, and admin events — never deleted by the application

### Admin Dashboard
- **User management** — create, edit, lock/unlock, force password reset, re-invite, view sessions
- **MFA administration** — require or remove MFA for users and Guests, while users manage their own enrolled MFA methods.
- **Email MFA policy** — enable email MFA and select normal or backup mode from Admin → Settings.
- **Promote / Demote** — change a user's role between `user` and `admin` directly from the user table; a last-admin guard prevents the final admin from being demoted
- **Quota management** — per-user storage quota with presets (10 GB – 1 TB) and custom values
- **Per-user limits** — max upload size, daily bandwidth cap, WebDAV toggle
- **Live Bandwidth panel** — real-time per-user upload/download rate (updated every 3 s); tracks both browser (TUS resumable) and WebDAV (Windows Explorer / macOS Finder) transfers as they stream
- **Guest accounts** — limited role; redirect to Shares view; promotable to full user
- **Group management** — create groups, add/remove members, use groups as share targets
- **Central product access** — view and change a user’s Files, Rooms, Notes, and Music access from the Users tab. `none` blocks the product; `limited` and `full` are stored for the next resource-level permission layer.
- **Chat notification preference** — toggle a user’s chat notifications on or off. New users default to enabled, and disabled users are excluded from chat email and Web Push delivery.
- **Rooms access overview** — review Room-enabled accounts, pending invitations, active guests, and group members from the admin area; invitations and guest sessions can be revoked.
- **Tag management** — admin-defined tags with custom colours; applicable to any file
- **Admin support access** — limited-scope impersonation of a user account, fully audited; the user sees a real-time banner via SSE
- **Backup & restore** — export HMAC-signed gzip JSON (metadata only, no file blobs); restore at any time or during first-run setup; backup history shown automatically whether or not `BACKUPS_ROOT` is explicitly configured (falls back to `/mnt/backup`)
- **Storage health** — corrupt file scanner (validates JPEG/PNG/GIF/WebP/PDF/ZIP magic bytes; text-based formats excluded from binary checks) and orphan blob scanner (disk files with no database record); results cached across navigation; preview before deleting; bulk purge; configurable automatic schedule (hourly / daily / weekly / monthly)
- **System settings** — site name, open registration, default quota, global max upload size, direct upload URL, OnlyOffice Document Server URL, SMTP configuration with live test
- **Audit log viewer** — filterable by event type and actor email, paginated, colour-coded; deduplication of repeated login events; enriched delete/backup entries
- **Blocked IPs** — view active lockouts with tier/TTL, manually block or unblock, manage CIDR whitelist
- **Dashboard tabs** — Overview tab (disk usage, bandwidth, activity) and Users tab (live table) for a cleaner layout

### WebDAV
- Mounted at `/dav/` — map as a network drive in Windows Explorer, macOS Finder, or any WebDAV client
- Per-user **app passwords** (named, scoped, revocable); plain text shown once on creation
- **Per-file/folder app passwords** — create an app password scoped exclusively to a single file or folder directly from the Share dialog (right-click → Share → WebDAV tab); the password grants access to that resource only — nothing else in the drive is reachable
- WebDAV can be disabled globally or per user

### Infrastructure
- Single Go binary serves the embedded React SPA, REST API, TUS upload endpoint, and WebDAV
- **Gotenberg built-in** — Office-to-PDF conversion runs inside the same container; no separate service needed
- **Two installable PWAs** — Sharedrive Files and Sharedrive Notes can be installed side-by-side on supported desktop and mobile browsers, each with its own name, icon, start URL, and non-overlapping scope
  - **In-app install actions** — install Sharedrive from the My Files toolbar; install Notes from the Notes workspace or a guest note
  - Standalone display (no browser chrome), dedicated splash screens and icons
  - **Web Share Target** — share photos, files, or documents from any Android app (Gallery, Files, Camera, WhatsApp…) directly into Sharedrive; a folder picker lets you choose the destination before uploading
  - **Offline upload resilience** — uploads pause automatically when connectivity is lost and resume the moment the connection returns
  - **Offline indicator** — amber banner shown across all pages when the device is offline
  - **Private data stays private** — the shared service worker caches only the application shell and static assets; authenticated file and Notes APIs are never cached
- **Cloudflare Tunnel ready** — designed for reverse-proxy-free deployments on Unraid or any Docker Compose host
- PostgreSQL for all metadata; Redis for rate limiting and ephemeral state (ephemeral — no volume needed)
- **Internationalization (i18n)** — full English and Danish translations; language toggle in the sidebar
- **Multi-platform image** — supports `linux/amd64` and `linux/arm64` (Raspberry Pi 4/5, Apple Silicon VMs, ARM servers)
- Dark mode — system-detected with manual toggle

---

## Prerequisites

- Unraid (or any Linux + Docker Compose host)
- Existing [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) Docker network (or configure your own reverse proxy)
- A domain pointing at your Cloudflare Tunnel

---

## Quick start (Unraid / Docker Compose)

### 1. Pull and configure

```bash
mkdir -p /mnt/user/appdata/sharedrive
cd /mnt/user/appdata/sharedrive

# Download the example env file
curl -O https://raw.githubusercontent.com/Kronborgs/sharedrive/master/.env.example
cp .env.example .env
nano .env   # fill in secrets + your domain
```

Generate the four required secrets:

```bash
openssl rand -hex 32   # run once per secret
# Paste each into: SESSION_SECRET, BACKUP_HMAC_SECRET, TOTP_ENCRYPT_KEY, DEVICE_TRUST_SECRET
```

> `TOTP_ENCRYPT_KEY` must be exactly **64 hex characters** (32 bytes).

### 2. Cloudflare Tunnel

Sharedrive joins your **existing** `cloudflared` tunnel network — no separate tunnel container needed. Set `CLOUDFLARE_NETWORK_NAME` in `.env` to match your tunnel's Docker network name.

In your Cloudflare dashboard → Zero Trust → Networks → Tunnels, add a public hostname:

| Field | Value |
|---|---|
| Subdomain | `drive` (or anything you prefer) |
| Domain | `yourdomain.com` |
| Service | `http://sharedrive:8080` |

**Optional — direct upload subdomain (bypasses Cloudflare for large files):**

Add a second hostname (e.g. `upload.yourdomain.com` → `http://sharedrive:8080`) and set `direct_upload_url` in Admin → Settings.

### 3. Start

```bash
# Download docker-compose.yml
curl -O https://raw.githubusercontent.com/Kronborgs/sharedrive/master/docker-compose.yml

docker compose up -d
```

### Optional Rooms voice and video (LiveKit)

Voice is **off by default**. Install LiveKit separately (for example with the
Unraid Community Apps template), then enable it in **Admin → Settings → Rooms**
only after the connection has been verified. Sharedrive keeps its own data,
PostgreSQL, Redis and files unchanged; LiveKit is only the real-time voice
service. Camera access is requested only when a participant explicitly presses
**Start camera** in an active Rooms meeting; it is never enabled on page load.

Screenshots can be added without changing this document structure:

```text
docs/images/rooms/rooms-workspace.png
docs/images/rooms/rooms-meeting.png
docs/images/rooms/rooms-video.png
```

<!-- Add committed screenshots here when available:
![Rooms workspace](docs/images/rooms/rooms-workspace.png)
![Rooms meeting](docs/images/rooms/rooms-meeting.png)
![Rooms video](docs/images/rooms/rooms-video.png)
-->

1. Create two different values in the Sharedrive template:
   `LIVEKIT_API_KEY` (the identifier) and `LIVEKIT_API_SECRET` (the secret).
2. Set `LIVEKIT_URL=wss://livekit.yourdomain.com` in Sharedrive.
3. In LiveKit's `config.yaml`, use the *same values* as an API-key map — the
   Sharedrive API key on the left and the Sharedrive secret on the right:

   ```yaml
   port: 7880
   rtc:
     tcp_port: 7881
     port_range_start: 52000
     port_range_end: 52999
     use_external_ip: true
   redis:
     address: your-redis-host:6379
   keys:
     "value-of-LIVEKIT_API_KEY": "value-of-LIVEKIT_API_SECRET"
   ```

4. Put `livekit.yourdomain.com` behind a WebSocket-capable HTTPS reverse proxy
   to the **LiveKit container's own IP** on TCP 7880. Do not proxy it to the
   Sharedrive container.
5. Open TCP 7881 and UDP 3478 plus the configured UDP media range (above:
   52000–52999) to the LiveKit host. Do not expose the Sharedrive API key or
   secret in a browser, client-side file or email.
6. Restart both Sharedrive and LiveKit after changing keys/configuration, then
   enable **Tale i Rooms** in Admin → Settings → Rooms.

Voice, camera and screen sharing use the same LiveKit connection. Sharedrive
issues short-lived server-side tokens and never sends `LIVEKIT_API_SECRET` to a
browser. Keep LiveKit behind HTTPS/WSS and expose only its documented media
ports to the internet.

LiveKit's `keys` map is deliberately asymmetric: the key is a public
identifier used in signed token metadata; the secret is only used by Sharedrive
and LiveKit to sign and validate those tokens.

For the complete Rooms security, backup and operational model, see
[Rooms architecture and operations](docs/ROOMS.md).

### 4. First-run wizard

Open `https://drive.yourdomain.com`. An empty database triggers an automatic redirect to `/setup`. The three-step wizard takes under two minutes:

1. **Site** — set a name and optionally restore a backup
2. **Admin account** — display name, email, password (≥ 12 chars)
3. **SMTP** — mail server details (can be skipped and configured later)

---

## Upgrading

```bash
docker compose pull
docker compose up -d
```

Database migrations run automatically on startup.

---

## Development

Requires: Go 1.23+, Node 22+, Docker Compose.

```bash
# Full dev stack with hot reload (frontend + backend)
make dev

# Frontend only
cd frontend && npm install && npm run dev

# Backend only (requires air)
cd backend && air
```

Dev stack ports:
- `:5173` — Vite dev server (proxies `/api` and `/upload` to backend)
- `:8080` — Go backend with Air live reload
- `:5432` — PostgreSQL
- `:6379` — Redis

### Bump version

```bash
make bump     # increments patch version in VERSION file
```

### Building a multi-platform image (AMD64 + ARM64)

Sharedrive supports `linux/amd64` and `linux/arm64` (Raspberry Pi 4/5, ARM servers, etc.).

**Prerequisites:** Docker Buildx with a builder that supports multi-platform builds.

```bash
# Create a multi-platform builder (once)
docker buildx create --use --name multibuilder

# Build and push both architectures in one step
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t your-name/sharedrive:latest \
  --push .
```

> **Note:** If you get an error like `golang:1.25-alpine not found`, change the Go base image in the `Dockerfile` to `golang:1.24-alpine`. Go 1.25 had not yet been released when this note was written.

---

## Installable Web Apps — Sharedrive, Notes & Rooms

Sharedrive provides three focused Progressive Web Apps that can be installed side-by-side from the same deployment:

| App | Start URL | Purpose |
|---|---|---|
| **Sharedrive** | `/files` | File manager, uploads, previews, file sharing, and the Android Share Target |
| **Sharedrive Notes** | `/notes/` | Notes, checklists, and focused accountless guest access |
| **Sharedrive Rooms** | `/rooms/` | Room chat, direct conversations, and meetings |

Each app uses its own manifest identity and scope. Installing Notes or Rooms does not replace another Sharedrive app or its icon. All three apps use the shared root service worker for chat push delivery, so a message is deduplicated across the installed app contexts.

### Install Sharedrive

1. Open **My Files** at `/files` in a supported browser.
2. Select **Install Sharedrive** in the file toolbar.
3. Confirm the browser installation prompt.

### Install Sharedrive Notes

1. Open the Notes workspace at `/notes/`, or open a valid guest invitation.
2. Select **Install Notes** in the Notes header or guest editor.
3. Confirm the browser installation prompt.

### Install Sharedrive Rooms

1. Open the Rooms workspace at `/rooms/` in a supported browser.
2. Select **Install Rooms** or use the browser menu to install the app / add it to the Home Screen.
3. Confirm the browser installation prompt.

If an in-app install action is not shown, the app may already be installed or the browser may not currently consider installation available. Use the browser's **Install app** or **Add to Home Screen** action as a fallback.

> **Required:** The site must be served over HTTPS.

### Android lock-screen and background music

The Sharedrive playlist player uses the standard browser Media Session API. On supported Android browsers this provides media metadata and controls on the lock screen and notification shade, as well as commands from Bluetooth headsets and compatible car systems. Start playback once while Sharedrive is open before locking the phone.

Android may restrict an installed web app in the background unless battery use and notifications are allowed. The exact labels vary by Android version and by the browser used to install Sharedrive. In the settings below, select **Sharedrive** when it is listed as its own app; otherwise select the installing browser, such as **Chrome**.

**Standard Android:**

1. Open **Settings → Apps → See all apps → Sharedrive** (or the installing browser).
2. Open **App battery usage** or **Battery**, enable **Allow background usage**, and select **Unrestricted** when that option is available.
3. Open **Notifications** and allow notifications. Make sure media/player notifications are not disabled.
4. Open **Settings → Notifications → Notifications on lock screen** and allow notification content and controls to be shown.
5. Check that **Battery Saver** is off while testing uninterrupted playback.

**Nothing Phone (2) / Nothing OS:**

1. Open **Settings → Apps → See all apps → Sharedrive** (or **Chrome** if Sharedrive is not listed separately).
2. Select **App battery usage**, enable **Allow background usage**, then choose **Unrestricted** if Nothing OS offers the option.
3. Return to **App info → Notifications** and enable notifications for the app, including any playback or media category shown.
4. Open **Settings → Notifications → Notifications on lock screen** and choose to show notifications and their content.
5. Disable **Battery Saver** and any per-app battery restriction while testing playback with the screen off.

After changing these settings, close and reopen Sharedrive, start a track, confirm that the media notification appears, and then lock the screen. If controls still do not appear, verify that the browser itself is allowed to show notifications and is up to date.

> **Platform limitation:** Media Session requests lock-screen controls but cannot override Android, Nothing OS, browser autoplay rules, battery management, or lost audio focus. A phone may still pause playback when another app takes audio focus or the operating system force-stops the browser.

### Chat notifications on Android and iPhone/iPad

Rooms can show a lock-screen notification for a new room or direct message while the app is in the background. The visible notification contains only **“Ny besked”** or **“New message”**; it never contains the sender, room/conversation name, or message text. Notifications require HTTPS, server VAPID keys, browser permission, and permission in the phone lock-screen settings.

#### Configure Web Push on the Sharedrive server

1. Generate one VAPID key pair from the repository:

   ```bash
   cd backend
   go run ./cmd/generate-vapid-keys
   ```

2. Add the printed `WEB_PUSH_PUBLIC_KEY` and `WEB_PUSH_PRIVATE_KEY` values to the server `.env`. Set `WEB_PUSH_SUBJECT` to a contact URI such as `mailto:admin@yourdomain.com`.
3. Restart Sharedrive and keep the same key pair. Changing it requires devices to enable notifications again. Never publish or commit the private key.

#### Android

1. Install **Sharedrive Rooms** from Chrome: open `/rooms/`, choose **Install Rooms** or **Install app** in the browser menu, and confirm.
2. Open the installed Rooms app, sign in, open the conversation list, and tap **Enable chat notifications**. Allow the notification permission prompt.
3. In Android **Settings → Apps → Sharedrive** (or **Chrome**, if Android lists the browser instead), allow notifications. Enable lock-screen notifications and choose to show notifications on the lock screen.
4. If the notification permission was denied earlier, re-enable it from the same Android app/browser settings, then return to Rooms.

#### iPhone and iPad

1. On iOS/iPadOS 16.4 or later, open `/rooms/` in Safari, choose **Share → Add to Home Screen**, and launch the installed Rooms app from the Home Screen.
2. Sign in, open the conversation list, tap **Enable chat notifications**, and allow notifications.
3. In iPhone/iPad **Settings → Notifications → Sharedrive Rooms**, allow notifications and enable **Lock Screen**. The exact labels can vary by OS version.

The phone controls whether notifications appear on its lock screen. Focus modes, notification summaries, battery restrictions, or disabled lock-screen previews can delay or hide them.

---

### Share files from Android directly to Sharedrive

Once installed, Sharedrive appears in Android's system **Share** sheet — the same menu you use to share to WhatsApp, email, etc.

**Example flow — uploading a photo from the Gallery:**

1. Open the Gallery app on Android
2. Long-press a photo (or select multiple) → tap **Share**
3. Select **Sharedrive** from the share sheet
4. The app opens and shows a **folder picker** — choose where to upload
5. Tap **Upload** — the files upload using the existing resumable upload system

Works from any app that supports Android's share intent: Gallery, Camera, Files, WhatsApp, Signal, Chrome, etc.

> **Note:** Share Target only works when the app is **installed** as a PWA. It does not work from the browser tab.

### Offline resilience

- If you lose connectivity during an upload, the upload **pauses automatically**
- An amber offline banner is shown across all pages
- When the connection returns, uploads **resume from where they stopped** — no re-upload needed
- Based on the [tus resumable upload protocol](https://tus.io/)

---

## WebDAV

WebDAV is available at `https://drive.yourdomain.com/dav/`.

**Generate an app password first:** Web UI → user menu (top-right) → App Passwords → New.

**Per-file/folder access:** Right-click any file or folder → **Share** → **WebDAV** tab. Create an app password scoped to that specific resource — it works only for that file or folder and nothing else in your drive.

### Windows (File Explorer)

1. Right-click **This PC** → **Map network drive**
2. Folder: `\\drive.yourdomain.com@SSL\dav`
3. Credentials: your email + app password

### Windows WebDAV troubleshooting

#### Large files fail or are silently cut off

Windows limits WebDAV file transfers to 50 MB by default. Raise the limit to 4 GB by running the following in an **Administrator** PowerShell:

```powershell
Set-ItemProperty `
  -Path "HKLM:\SYSTEM\CurrentControlSet\Services\WebClient\Parameters" `
  -Name FileSizeLimitInBytes `
  -Value 0xFFFFFFFF

Restart-Service WebClient
```

> You may need to re-map the drive after restarting the service.

#### "Incorrect credentials" even though username and password are correct

Windows caches WebDAV credentials in Credential Manager. If you recently changed your app password, the cached entry must be removed:

1. Press **Win + R**, type `control /name Microsoft.CredentialManager`, press **Enter**
2. Click **Windows Credentials**
3. Find the entry for your Sharedrive host (e.g. `upload.sharedrive.yourdomain.com`) and expand it
4. Click **Remove** → **Yes**
5. Re-open the mapped drive — Windows will prompt for credentials again

### macOS (Finder)

1. **Go** → **Connect to Server** (`⌘K`)
2. Server: `https://drive.yourdomain.com/dav/`

> **Large files over WebDAV:** Cloudflare's free tier limits HTTP requests to 100 MB. For files larger than that, use the web UI (which uses the tus protocol for resumable uploads) or configure a **direct upload URL** that bypasses Cloudflare.

---

## Direct Upload (bypass Cloudflare)

By default all traffic — including uploads — goes through Cloudflare, which caps each request at ~100 MB on the free tier.

To remove this limit:

1. Create a second tunnel hostname pointing directly at your server (e.g. `upload.yourdomain.com`), **or** use a DNS-only (orange cloud off) record.
2. In Admin → Settings → **Direct upload URL**, enter `https://upload.yourdomain.com`.
3. The frontend will automatically use this URL for all uploads and display an **⚡ Direct** badge in the upload panel.

Auth works seamlessly: the frontend fetches a short-lived upload token from the main domain and sends it as an `X-Upload-Token` header, so no session cookie is required cross-subdomain.

---

## Trusted proxies (Cloudflare)

Sharedrive only trusts proxy headers (`CF-Connecting-IP`, `X-Forwarded-For`) from IP ranges you explicitly allow via `TRUSTED_PROXIES`. **Without this, the app cannot see the real client IP** — it will see your reverse proxy's IP instead.

### Where to find the CIDRs

Cloudflare publishes its current ranges at:

- **IPv4:** <https://www.cloudflare.com/ips-v4>
- **IPv6:** <https://www.cloudflare.com/ips-v6>
- **JSON API:** <https://api.cloudflare.com/client/v4/ips>

> **Tip:** Bookmark the IPv4 page and check it periodically — Cloudflare adds new ranges occasionally (last update was adding `172.64.0.0/13`).

### Current Cloudflare IPv4 ranges (April 2026)

```
173.245.48.0/20
103.21.244.0/22
103.22.200.0/22
103.31.4.0/22
141.101.64.0/18
108.162.192.0/18
190.93.240.0/20
188.114.96.0/20
197.234.240.0/22
198.41.128.0/17
162.158.0.0/15
104.16.0.0/13
104.24.0.0/14
172.64.0.0/13
131.0.72.0/22
```

### Docker network subnet

If your `cloudflared` container connects to Sharedrive over a Docker network (e.g. Unraid's custom network), the Docker subnet is the **direct peer** — it must also be trusted. Check the subnet with:

```bash
docker network inspect cloudflare --format '{{range .IPAM.Config}}{{.Subnet}}{{end}}'
```

Then prepend it to `TRUSTED_PROXIES`, e.g.:

```
TRUSTED_PROXIES=10.10.70.0/24,173.245.48.0/20,103.21.244.0/22,...
```

### Example `.env`

```bash
# Cloudflare IPv4 + local Docker network
TRUSTED_PROXIES=10.10.70.0/24,173.245.48.0/20,103.21.244.0/22,103.22.200.0/22,103.31.4.0/22,141.101.64.0/18,108.162.192.0/18,190.93.240.0/20,188.114.96.0/20,197.234.240.0/22,198.41.128.0/17,162.158.0.0/15,104.16.0.0/13,104.24.0.0/14,172.64.0.0/13,131.0.72.0/22
```

---

## Storage layout

```
/data/files/
  {first-2-chars-of-uuid}/
    {uuid}       ← raw file bytes, no metadata
```

File metadata (name, size, MIME type, owner, checksum) lives entirely in PostgreSQL. The on-disk paths are opaque.

---

## Volumes

| Container path | Purpose |
|---|---|
| `/data/files` | All uploaded file data |
| `/data/backups` | Backup export destination |

### File permissions (PUID / PGID)

By default the container process runs as uid/gid **1000**. If your host-mounted `/data` directory is owned by a different user (common on Oracle Linux, Unraid, or NAS systems), set `PUID` and `PGID` to match:

```yaml
environment:
  PUID: 1001   # uid of the host user that owns /data
  PGID: 1001   # gid of the host group that owns /data
```

The entrypoint remaps the internal `sharedrive` user to the specified uid/gid before starting the process, so no `chmod 777` is needed. Use `id yourusername` on the host to find the right values.

Redis is **intentionally ephemeral** — it holds rate-limit counters, pending 2FA tokens, and upload tokens that are safe to lose on restart.

---

## Architecture

```
┌──────────────────────────────────────┐
│          Cloudflare Tunnel           │
│        (existing container)          │
└───────────────┬──────────────────────┘
                │  cloudflare Docker network
┌───────────────▼──────────────────────┐
│          sharedrive:8080             │
│    Go binary — single process        │
│  ┌───────────┐  ┌─────────────────┐  │
│  │  REST API │  │  TUS upload     │  │
│  │  /api/v1  │  │  /upload        │  │
│  └───────────┘  └─────────────────┘  │
│  ┌───────────┐  ┌─────────────────┐  │
│  │  WebDAV   │  │  Embedded SPA   │  │
│  │  /dav     │  │  (React + Vite) │  │
│  └───────────┘  └─────────────────┘  │
└──────────────┬───────────────┬───────┘
               │               │
   ┌───────────▼──────┐  ┌─────▼────────┐
   │   PostgreSQL 16  │  │   Redis 7    │
   │  (all metadata)  │  │  (ephemeral) │
   └──────────────────┘  └──────────────┘
```

---

## Security

| Aspect | Implementation |
|---|---|
| Passwords | Argon2id (default params) |
| TOTP secrets | AES-256-GCM encrypted at rest |
| Backup integrity | HMAC-SHA256 (`BACKUP_HMAC_SECRET`) |
| Sessions | Opaque 256-bit random tokens; SHA-256 stored in DB |
| Device trust | HMAC-SHA256 signed 32-byte tokens |
| Rate limiting | Redis sorted-set sliding windows |
| IP lockout | Progressive tiers: 60 min → 6 h → 24 h |
| CSP | Dynamic per-request (direct upload URL injected) |
| HSTS | `max-age=63072000; includeSubDomains; preload` |
| IP extraction | Trusted-proxy CIDR validation; `CF-Connecting-IP` / `X-Forwarded-For` only honoured from configured `TRUSTED_PROXIES` ranges |
| Audit log | Immutable — never deleted by application code |

---

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `APP_BASE_URL` | **required** | Full public URL, e.g. `https://drive.yourdomain.com` |
| `APP_HOST` | `0.0.0.0` | Listen address |
| `APP_PORT` | `8080` | Listen port |
| `PUID` | `1000` | UID the container process runs as — set to match your host volume owner |
| `PGID` | `1000` | GID the container process runs as — set to match your host volume owner |
| `GO_ENV` | `production` | Set to `development` for dev mode |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed CORS origins |
| `TRUSTED_PROXIES` | — | Comma-separated CIDRs whose proxy headers are trusted (see [Trusted proxies](#trusted-proxies-cloudflare)) |
| `COOKIE_DOMAIN` | — | Explicit cookie domain scope; leave blank for host-only (most secure) |
| `SESSION_SECRET` | **required** | 32+ byte random secret |
| `BACKUP_HMAC_SECRET` | **required** | 32+ byte random secret |
| `TOTP_ENCRYPT_KEY` | **required** | Exactly 64 hex chars (32 bytes) |
| `DEVICE_TRUST_SECRET` | **required** | 32+ byte random secret |
| `WEB_PUSH_PUBLIC_KEY` | — | Optional VAPID public key for Rooms chat push notifications. |
| `WEB_PUSH_PRIVATE_KEY` | — | Optional VAPID private key. Keep it secret and stable; never commit it. |
| `WEB_PUSH_SUBJECT` | — | VAPID contact URI, e.g. `mailto:admin@yourdomain.com`. |
| `POSTGRES_HOST` | — | PostgreSQL host |
| `POSTGRES_PORT` | `5432` | PostgreSQL port |
| `POSTGRES_DB` | `privatedrive` | Database name |
| `POSTGRES_USER` | `privatedrive` | Database user |
| `POSTGRES_PASSWORD` | **required** | Database password |
| `POSTGRES_SSLMODE` | `disable` | `disable` / `require` / `verify-full` |
| `REDIS_ADDR` | `redis:6379` | Redis address |
| `REDIS_PASSWORD` | — | Redis password (optional) |
| `REDIS_DB` | `0` | Redis database index |
| `FILES_ROOT` | `/data/files` | File storage root |
| `BACKUPS_ROOT` | `/data/backups` | Backup export root |
| `TUS_UPLOAD_DIR` | `/data/files/tmp/uploads` | TUS temporary directory |
| `WEBDAV_ENABLED` | `true` | Global WebDAV toggle |
| `DEFAULT_QUOTA_BYTES` | `10737418240` | Default user quota (10 GB) |
| `TOTP_REQUIRED_FOR_ADMIN` | `true` | Enforce TOTP for admin accounts |
| `CLOUDFLARE_NETWORK_NAME` | `cloudflare` | External Docker network name |
| `RL_USER_LOCKOUT_THRESHOLD` | `5` | Failed logins before user lockout |
| `RL_USER_LOCKOUT_DURATION_MIN` | `30` | User lockout duration (minutes) |
| `RL_IP_THRESHOLD_60M` | `10` | IP failures for 60-minute lockout |
| `RL_IP_THRESHOLD_6H` | `15` | IP failures for 6-hour lockout |
| `RL_IP_THRESHOLD_24H` | `20` | IP failures for 24-hour lockout |
| `RL_WINDOW_SECONDS` | `900` | Rate-limit sliding window (15 min) |

SMTP credentials can be set via environment variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_TLS`) **or** through Admin → Settings in the UI.

---

## Backup & Restore

### Export
Admin → Backup → **Export backup**. Choose full or selective export (pick specific folders). Downloads a gzip-compressed JSON file (`.zip`) containing all metadata: users, groups, tags, files (metadata + SHA-256 checksums), shares, TOTP credentials, app passwords, system settings and — when **Include Rooms in backup** is enabled — Rooms, membership, chat, reactions, read state and resource references. **File blobs are not included.**

The export is HMAC-SHA256 signed using `BACKUP_HMAC_SECRET` to detect tampering.

### Tertiary & Buddy storage
After export, backups can automatically be:
- **Copied to a local path** (tertiary storage) — configure a directory accessible inside the container (e.g. `/mnt/backup`). Retention pruning keeps the N most recent archives.
- **Pushed to a remote peer** (buddy backup) — configure a trusted remote Sharedrive URL and per-user token. The remote instance stores the archive on behalf of the source user.

Auto-backup can run on a schedule (hourly / daily / weekly) and only creates a new archive when the file tree has changed.

### Restore
Admin → Backup → **Restore from backup** — upload the `.zip` file. The HMAC is verified before applying. All metadata is overwritten; files on disk are unaffected.

Restore is also available during the **first-run wizard** (step 1) to migrate from another instance.

Rooms restore preserves chat history and references to existing Files and Notes, but never restores working guest access: all guest invitations and guest browser sessions are revoked during restore. Backups created before Rooms, or with Rooms excluded, are refused when the target contains Rooms, preventing an accidental loss of Room data.

---

## Audit Log

Every significant action is recorded permanently in the `audit_logs` table. Covered events include:

**Auth:** login, logout, failed login, TOTP enable/disable, password change/reset, session revoke, device trust grant/revoke  
**Files:** upload, download, rename, move, duplicate, delete, restore, permanent delete, folder create  
**Shares:** create, modify, revoke  
**Admin:** user create/delete/lock/unlock/quota change/role change, group create/delete, settings change, backup export/import, support access start/end, IP block/unblock/whitelist  
**WebDAV:** app password create/revoke, file put, file delete  

Repeated login events are deduplicated; backup and delete events include enriched context. View and filter at Admin → Audit Logs.

---

## Security

Sharedrive is designed with security as a core concern. This section documents the model and the controls in place.

### Authentication

| Control | Implementation |
|---|---|
| Password hashing | **Argon2id** (via `alexedwards/argon2id`, default params) — resistant to GPU/ASIC attacks |
| Session tokens | 32-byte cryptographically random, **SHA-256 hashed** before storage — raw token never persists to DB |
| Session cookies | `HttpOnly`, `Secure`, `SameSite=Lax` — inaccessible to JavaScript, not sent cross-site |
| Session expiry | Configurable idle timeout with sliding window; absolute expiry enforced in DB |
| Logout | Session immediately revoked in DB; clearing cookie includes all original security attributes |
| Brute-force / lockout | Progressive IP lockout: 5 failures → 60 min, 10 → 6 h, 20 → 24 h; separate Redis rate limiter on top |
| TOTP 2FA | TOTP secret encrypted at rest (AES-256-GCM); pending TOTP token has 10-min TTL and 5-attempt limit before invalidation |
| Device trust | 30-day trusted-device cookie (HttpOnly, Secure) lets users skip 2FA on known devices |
| Password reset | Token is 32-byte random, SHA-256 hashed, single-use, 1-hour TTL; email never confirms user existence |
| Forced password change | Reset token delivered as HttpOnly cookie — never in URL or response body |

### Authorisation

- Every API endpoint behind `/api/v1/` (except auth and health) requires a valid session.
- Admin endpoints have a dedicated `RequireAdmin` middleware that rejects non-admin sessions with 403.
- File access is always validated against the authenticated user's ownership or an active share grant — IDOR is prevented at the service layer, not the controller.
- Share tokens for link shares are 32-byte random, SHA-256 hashed.

### Transport & Headers

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'`; inline script hashes computed at startup from `dist/index.html` — no `unsafe-eval` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` (set when behind HTTPS proxy) |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=(), interest-cohort=()` |

CORS is configured with an explicit allow-list (`CORS_ORIGINS`) and `AllowCredentials: true` only for the listed origins.

### IP & Rate Limiting

All limits are applied against the **real client IP** — proxy headers are only trusted from CIDRs listed in `TRUSTED_PROXIES`, preventing IP spoofing.

| Endpoint | Limit |
|---|---|
| Login | Configurable (default 5 per window) + progressive lockout |
| TOTP verify | 10 per 60 s per IP |
| Password reset | 10 per 15 min per IP |
| Invite accept | 20 per 15 min per IP |
| File download | Redis sliding-window limiter |

### Encryption at Rest

- **File content:** Optional AES-256-GCM per-chunk encryption when `FILE_ENCRYPT_KEY` is set. Existing unencrypted files remain readable (backward-compatible magic-byte detection).
- **TOTP secrets:** AES-256-GCM, key from `TOTP_ENCRYPT_KEY`.
- **Buddy backup tokens:** AES-256-GCM, key auto-generated per instance and stored in `system_settings` if `BACKUP_WRAP_KEY` is not set.
- **Backup archives:** HMAC-SHA256 signed (`BACKUP_HMAC_SECRET`); tamper detection on restore.
- **App passwords (WebDAV):** Argon2id hashed.

### Request Safety

- Global **4 MB JSON body limit** on all non-upload endpoints prevents large-body DoS.
- File uploads use `http.MaxBytesReader` with per-user quota enforcement.
- Backup restore endpoints apply a 512 MB decompressed limit.
- **SSRF protection** on buddy backup peer URLs: literal private/reserved IP addresses are blocked; domain names are allowed (Cloudflare Tunnel, split-horizon DNS).
- **Path traversal** is not possible — files are stored at UUID-sharded paths on disk with no user-supplied name component.

### Secrets Handling

- No secrets in repository or frontend bundle.
- All keys and credentials are loaded from environment variables at startup.
- Secrets are never logged; error responses to clients are generic (`"internal error"`).

### Security Assessment (May 2026)

A full internal security review was conducted in May 2026 covering authentication, authorisation, encryption, API safety, frontend storage, headers, rate limiting, SSRF, injection, and dependency hygiene. Findings and fixes applied:

| Severity | Finding | Fix applied |
|---|---|---|
| High | Logout did not include `Secure`/`HttpOnly`/`SameSite` on the clearing `Set-Cookie` — browser may not clear the session cookie in edge cases | Cookie attributes now match original `Set-Cookie` on logout |
| Medium | No global body-size limit on JSON endpoints — large bodies could exhaust memory | Global 4 MB `MaxBytesReader` middleware added to the router |
| Medium | Backup token persisted to `localStorage` — survives browser restart, accessible to XSS | Moved to `sessionStorage` (cleared on tab close) |
| Low | Manual hex parsing in `storage.go` used `fmt.Sscanf` — silent `\x00` bytes on invalid input | Replaced with `hex.DecodeString` + length validation |
| Low | `Permissions-Policy` missing modern browser features | Added `payment`, `usb`, `display-capture`, `interest-cohort` |

No critical vulnerabilities were found. All medium/high findings are remediated.

---

## License

MIT
