# DW2 · Marginalia v0.1.0

Target: TauriTavern v2.3.0 / iOS, private alpha. No ST backend endpoints, model API, CDN, analytics or network requests. Uses TT ChatRef and mobile-surface attributes. The original README remains untouched.

## Install
TT 2.3.0's anonymous HTTP Git installer does not support private authentication. Keep the repository private. Download the source ZIP while signed into GitHub, extract it, and place the folder containing manifest.json, index.js and style.css into the TT local extension directory data/default-user/extensions/DW2-Marginalia (relative to the TT data root). If iOS does not expose that directory, do not guess the path or change repository visibility; use an available local file-management/import workflow. Restart TT and enable the extension. No ZIP direct-install claim.

## Use
The left quote button opens the notebook. Long-press and select text within a single rendered message; the excerpt toolbar appears. Use whole-message capture if native selection is difficult. Notes, favorites, search, role and current-chat filters, JSON merge/export, and source jump for currently mounted unchanged messages are implemented. Old/edited/swiped/unmounted messages require manual loading. Cross-message and iframe selection are excluded.

## Privacy and limits
LocalStorage is device/origin-scoped, not encrypted and not isolated from other trusted extensions. Clearing app/site data can erase excerpts; export backups regularly. Only explicit user selection is stored. No chat contents are sent out by this extension. Backup files contain private text. Max 1500 records / 2 million serialized characters; quota failures preserve prior storage. Imports merge rather than replace. TT managed ChatSurface mode intentionally disables persistent highlights; non-managed mode uses native CSS Highlights when available. No chat DOM wrappers or source message writes. Full cross-chat navigation, two-point selection, images, glass appearance and native TT data sync are deferred. UI and private-install workflow still require TT iOS device testing.

## Compatibility sources
- https://github.com/Darkatse/TauriTavern/blob/v2.3.0/docs/API/Chat.md
- https://github.com/Darkatse/TauriTavern/blob/v2.3.0/docs/API/ChatSurface.md
- https://github.com/Darkatse/TauriTavern/blob/v2.3.0/docs/API/Layout.md
- https://github.com/Darkatse/TauriTavern/blob/v2.3.0/docs/CurrentState/ThirdPartyExtensions.md

## Pre-commit checks
- TT ChatRef separates chat files
- TT group scope distinct
- backup round trip
- duplicate anchor skipped
- changed content rejected
- UTF-16 range exact
- invalid backup rejected
No DOM/WebKit integration tests have been run.

## v0.1.1 hotfix
Raised the isolated root stacking layer, explicit hit targets and hidden state; removed forced focus on open; added native extensions menu and settings launchers plus visible error fallback. Existing storage key and record format unchanged. Public repositories can now be installed/updated by Git URL. iOS interaction requires device verification.
