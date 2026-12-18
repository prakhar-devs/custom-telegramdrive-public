# CLAUDE.md — Local Fork Changes & Agent Notes

Short reference for agents working in this fork. Always follow `AGENTS.md` (E2E-only tests, Android binaries-only publication).

## Branching & Maintenance

- **Custom branch:** `custom-changes` (created from `main`). **Never push it to `origin`** (upstream; push URL is `no-push` and `.git/hooks/pre-push` blocks it). Push only to the private `personal` remote: `git push --force-with-lease personal custom-changes:main`.
- **Never commit without permission:** Never run `git commit` unless the user explicitly asks or grants permission.
- **Never merge/apply stashed changes:** Never merge, pop, or apply existing `git stash` entries into working changes unless the user explicitly asks.
- **Updating from upstream:** Pull `main` (`git checkout main && git pull origin main`), then switch to `custom-changes` and rebase (`git checkout custom-changes && git rebase main`) so upstream features come in while these custom changes stay intact.

## Summary of Changes Made

1. **Removed Ads, Sponsor Gateways & Supporter Offer Prompts (UI):**
   - Unmounted `AdGateway` (post-login sponsor gate + `ad_click_thanks` toast), `DesktopAdBanner`, `AdsterraBanner`, `SupporterOfferDialog` popups, and the login Donate button/modal.
   - Kept the underlying `$5` supporter settings/recovery UI (`SupporterSettingsSection`, `MobileSupporterCard`, `SupporterContext`) and Rust/Worker code intact so existing entitlements remain compatible.
   - Note: `app/tests/e2e/sponsor-placement.spec.ts`, `supporter-lifetime.spec.ts`, and `tests/visual/supporter-presentation.spec.ts` still target the removed ad/prompt UI.

2. **Faster 2K/4K Channel Video Streaming:**
   - Increased streaming chunk size from `64 KB` to `512 KB` (`524_288`, matching `CDN_ALIGNMENT`) with `4x` parallel read-ahead (`FuturesOrdered`, `PREFETCH_CONCURRENCY = 4`) in `telegram_media_chunks`.
   - Increased transcode download & `moov` probe chunk size from `64 KB` to `512 KB`.

3. **Fixed Audio Playing After Closing Video/Audio Player:**
   - Added `stopMediaElement(el)` (`pause()`, `removeAttribute('src')`, `srcObject = null`, `load()`, revoke `blob:` URLs) and wired it into `useDesktopPlayback` cleanup, `AdaptiveMediaPlayer` unmount, and `useAdaptiveStreaming` cleanup.

4. **iOS / Apple-Style Transitions & Animations:**
   - Switched `MotionContext` transitions to critically-damped springs (`type: 'spring', bounce: 0`).
   - Updated `App.css` with Apple's curve (`cubic-bezier(0.32, 0.72, 0, 1)`), `:active` press scale (`0.97`), `prefers-reduced-transparency: reduce` fallbacks, symmetric `SettingsModal` enter/exit, and CSS animations for `.quiet-raised`, `.quiet-menu`, `.viewer-overlay`/`.viewer-panel`, and Tailwind-style `.animate-in` classes (which were previously no-ops).

5. **Disabled GitHub / Remote Auto-Updater:**
   - Removed `plugins.updater` endpoints/pubkey and set `createUpdaterArtifacts: false` in `tauri.conf.json`.
   - Removed `tauri_plugin_updater` registration and `"updater:default"` capability; stubbed `useUpdateCheck` as a no-op (`available: false`).

6. **Default Video Uploads to Telegram Media & Extensionless Video Previews:**
   - Changed `DEFAULT_SETTINGS.videoUploadMode` from `'file'` to `'media'` in `defaultSettings.ts` so `.mp4`/`.m4v`/`.mov` uploads include `Attribute::Video` + thumbnail for Telegram preview.
   - Updated `DesktopDashboard.tsx`, `FileCard.tsx`, `fileActionDescriptors.ts`, and `MediaPlayer.tsx` to also detect videos/images by `file.mime_type` (fixing thumbnail & playback previews for videos uploaded from iPhone/Telegram without extensions).
   - Added automatic `1080p` HLS transcode fallback in `AdaptiveMediaPlayer.tsx` when native/original 4K playback errors and FFmpeg is available.
   - Set `mime_type: "video/mp4"` in `desktop_video_upload::media` so `.mov`/`.m4v`/`.mp4` media uploads render as inline playable videos in Telegram chat.

7. **Instant Manual Sync Button in TopBar:**
   - Added a Sync/Refresh `<IconButton>` next to Upload in `TopBar.tsx`, wired to `handleManualSync` in `DesktopDashboard.tsx` (which now invalidates the active folder in parallel with `handleSyncFolders()` for instant refresh).

8. **YouTube-Style Buffered Progress Bar & Start-from-Beginning Playback:**
   - Tracked `media.buffered` ranges (`bufferedRanges`) on `progress` / `seeked` / `timeupdate` in `useDesktopPlayback.ts`, and always start playback at `0:00` on open (`applyResume` resets `currentTime = 0`).
   - Rendered a clickable seek & grey buffer-progress bar in `PlaybackControls.tsx` showing loaded ranges ahead of the current position.
   - Kept `QualitySelector` visible in `AdaptiveMediaPlayer.tsx` whenever FFmpeg transcoding is available (`!useFallback || transcodeCapabilities?.available`).

9. **Fast-Scroll Thumbnail Prioritization:**
   - Added `AbortController` cancel-on-unmount in `FileCard.tsx` (0ms delay on channel switch) and a `12`-slot LIFO queue in `imagePreviewCache.ts` (`loadThumbnail`) so visible thumbnails load immediately without waiting behind scrolled-past items.

10. **Removed Browser "Desktop App Required" Guard:**
    - Removed the `isBrowser` (`!('__TAURI_INTERNALS__' in window)`) check in `AuthWizard.tsx` so the app UI renders in a regular browser instead of showing the "Desktop App Required" blocker screen. (Note: Tauri `invoke()` backend calls still require the desktop/Tauri runtime unless bridged/mocked.)

11. **Mobile-Responsive UI (Drawer Sidebar, Touch Actions, Safe Areas, Responsive Modals):**
    - Converted `Sidebar.tsx` into a slide-over drawer on `< md` viewports (`mobileOpen` / `onMobileClose` + backdrop + safe-area insets + auto-close on navigation), toggled from the mobile menu button in `DesktopDashboard.tsx`, while keeping the desktop inline collapsible sidebar unchanged.
    - Updated `DesktopDashboard.tsx` to use `h-[100dvh]` and safe-area top/bottom insets; updated `TopBar.tsx` to hide the redundant breadcrumb on `< md`, compact the Upload button label on `< sm`, and constrain dropdown `MenuPanel` widths to viewport.
    - Exposed `.file-card-actions`, `.file-card-select`, and `.sidebar-item-more` on `@media (hover: none)` touch devices in `App.css`, and clamped `ContextMenu.tsx` inside viewport bounds.
    - Replaced fixed-pixel modal widths with `w-[min(...,calc(100vw-2rem))]` in `BulkShareResults.tsx`, `RenameFileModal.tsx`, `RenameFolderModal.tsx`, `MoveToFolderModal.tsx`, and `ConfirmationDialogs.tsx`, added safe-area bottom inset to `TransferCenter.tsx`, and improved mobile wrapping in `AdaptiveMediaPlayer.tsx` / `MediaPlayer.tsx`.

## Modified & Added Files

- `app/src/App.tsx` — Removed `AdGateway` / `sponsor-check` / `ad_click_thanks` flow.
- `app/src/components/desktop/DesktopDashboard.tsx`, `Sidebar.tsx`, `TopBar.tsx`, `ContextMenu.tsx`, `FileCard.tsx`, `SidebarItem.tsx`, `App.css` — Mobile drawer sidebar, safe-area insets, compact mobile toolbar, touch-visible actions, viewport-clamped menus.
- `app/src/components/desktop/dashboard/BulkShareResults.tsx`, `RenameFileModal.tsx`, `RenameFolderModal.tsx`, `MoveToFolderModal.tsx`, `TransferCenter.tsx`, `AdaptiveMediaPlayer.tsx`, `MediaPlayer.tsx`, `app/src/components/shared/ConfirmationDialogs.tsx` — Responsive modal/player widths and mobile wrapping.
- `app/src/components/shared/AuthWizard.tsx` — Removed unused `Heart` import (login Donate UI removed) and removed the `isBrowser` / `Desktop App Required` blocker screen.
- `app/src/components/desktop/DesktopDashboard.tsx` — Removed `DesktopAdBanner` and `SupporterOfferDialog` mounts.
- `app/src/components/mobile/MobileDashboard.tsx` — Removed `AdsterraBanner` and `SupporterOfferDialog` mounts.
- `app/src/components/dev/DesignGallery.tsx` — Removed unused `DesktopAdBanner` import.
- `app/src-tauri/src/server.rs` — `telegram_media_chunks`: `524_288` chunk size + `4x` parallel `FuturesOrdered` prefetch.
- `app/src-tauri/src/transcode.rs` — `chunk_size(524_288)` for transcode download & `moov` probe.
- `app/src/utils/media.ts` *(new)* & `app/src/utils.ts` — Added & exported `stopMediaElement`.
- `app/src/hooks/useDesktopPlayback.ts` — Calls `stopMediaElement(media)` on cleanup.
- `app/src/components/desktop/dashboard/AdaptiveMediaPlayer.tsx` — Calls `stopMediaElement` on `hlsVideoRef`/`mseVideoRef` unmount.
- `app/src/hooks/useAdaptiveStreaming.ts` — Uses `stopMediaElement(videoRef.current)` on cleanup.
- `app/src/context/MotionContext.tsx` — Spring-based `transition()` helper.
- `app/src/components/desktop/dashboard/SettingsModal.tsx` — Symmetric scale/y spring enter & exit.
- `app/src/App.css` — iOS easing, press feedback, dialog/menu/viewer animations, `.animate-in` utilities, reduced-transparency rules.
- `app/src-tauri/tauri.conf.json`, `app/src-tauri/src/lib.rs`, `app/src-tauri/capabilities/default.json`, `app/src/hooks/useUpdateCheck.ts` — Auto-updater disabled.
- `app/src/config/defaultSettings.ts` — Default `videoUploadMode` changed to `'media'`.
- `app/src-tauri/src/desktop_video_upload.rs` — Send `mime_type: "video/mp4"` for Media video uploads.
- `app/src/components/desktop/DesktopDashboard.tsx`, `TopBar.tsx` — Added TopBar Sync button & parallel active-folder invalidation.
- `app/src/hooks/useDesktopPlayback.ts`, `app/src/components/desktop/playback/PlaybackControls.tsx` — Added YouTube-style grey buffered-range & seek progress bar.
- `app/src/components/desktop/dashboard/FileCard.tsx`, `fileActionDescriptors.ts`, `MediaPlayer.tsx` — MIME/type-based thumbnail & video playback detection.
- `app/src/services/imagePreviewCache.ts`, `app/src/components/desktop/dashboard/FileCard.tsx` — 12-slot LIFO thumbnail queue + cancel-on-unmount.

## Guardrails for New Agents

- **Verify after every frontend edit:** `cd app && npm run build && npm run bundle:check`
  - **Tight budgets:** `MediaPlayer.tsx` chunk is at `249925 / 250000` bytes and `total CSS` is at `139940 / 140000` bytes—keep additions minimal.
- **Verify after every Rust edit:** `cd app/src-tauri && cargo check`
- **Build macOS DMG:** `cd app && npm run tauri build -- --bundles dmg` (stop `tauri dev` first).
- **Run on the iPhone simulator (from `app/`):**
  ```sh
  export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer  # xcode-select points at CommandLineTools
  npm run tauri -- ios dev "iPhone 18 Pro"          # boots the simulator, installs, live-reloads
  npm run tauri -- ios dev "iPhone 18 Pro" --open   # same, but opens the project in Xcode
  ```
  - **Frontend edits:** show up instantly while `ios dev` runs.
  - **Rust edits:** rebuild and relaunch the app automatically.
  - **`Info.ios.plist` or capability changes:** stop with Ctrl+C and run `ios dev` again.
  - **Port 1420 busy:** stop any `npm run tauri dev` first.
  - **Seeing the phone screen:** Xcode 27 has no Simulator app. The simulators live in **DeviceHub**: run `open /Applications/Xcode.app/Contents/Applications/DeviceHub.app` and select the booted **iPhone 18 Pro**. Keep the `ios dev` terminal running: it serves the frontend.
- **Test the app on the simulator, step by step (from `app/`):**
  1. `export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`. Needed in every new terminal.
  2. `xcrun simctl boot "iPhone 18 Pro"`. Starts the simulator; "already booted" is fine.
  3. `npm run tauri -- ios build --debug --target aarch64-sim`. Builds the app with your latest code, in about 5 to 10 minutes.
  4. `xcrun simctl install booted "src-tauri/gen/apple/build/arm64-sim/Telegram Drive.app"`. Installs it.
  5. `xcrun simctl launch booted com.cameronamer.telegramdrive`. Starts the app.
  6. `open /Applications/Xcode.app/Contents/Applications/DeviceHub.app`, then click **iPhone 18 Pro**. Shows the phone screen.

  After a code change, repeat steps 3 to 5. Step 3 can be skipped if only DeviceHub was closed.
- **Build the iPhone IPA (always this way):** a release build made by the GitHub workflow "iOS unsigned IPA" (`.github/workflows/ios-unsigned.yml`) on the `public` repo (`prakhar-devs/custom-telegramdrive-public`). It runs on **Apple Silicon `runs-on: macos-15`**; keep it there, never Intel or `macos-latest`. Steps:
  1. Merge to `main`.
  2. Start it with `gh workflow run ios-unsigned.yml -R prakhar-devs/custom-telegramdrive-public --ref main`.
  3. Download the `TelegramDrive-unsigned-ipa` artifact with `gh run download`.
  4. Sideload the unsigned `.ipa` with Sideloadly.

  **Local release IPA (Xcode 27):** `cd app && npm run tauri -- ios build --ci --no-sign`, output at `src-tauri/gen/apple/build/arm64/Telegram Drive.ipa`.
  - This needs `rustup component add llvm-tools`. Without it, swift-rs's Xcode 27 fix silently skips and the link fails with undefined `_init_plugin_*` symbols.
  - If that happened, also delete `target/aarch64-apple-ios/release/build/tauri-plugin-*` before rebuilding.
