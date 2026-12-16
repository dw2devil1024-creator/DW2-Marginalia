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

## v0.2.0
- Local PNG studio: original London, Shijian, Yuehen layouts; editable quote, note, source, colors, system fonts, font size, line/letter spacing, width, watermark, 2–5× scale. Actual bitmap preview, automatic pagination with per-image dimension and pixel limits. Download and supported native file share; long-press depends on WebView. No external libraries or network requests.
- Same-message two-point selection; separate defaults/settings and random review. Existing note storage unchanged. Settings are local and separate from note JSON export. Card editing does not overwrite notes. Cross-message merges, custom template import, image assets, managed-mode persistent marks and complete iOS save verification are deferred.
- Pure logic checks: 保留段落换行与空行；中文换行不丢字；超长文字分页；设置范围及非法值保护；开关持久化格式. Device testing remains required.

## v0.2.1
20 independent palette presets + layout default, 8 system font stacks with live samples, local font import (TTF/OTF/WOFF/WOFF2, up to 8 files, 24 MB each) via FontFace and IndexedDB. No remote font fetching. System font availability varies; Chinese glyphs may fall back. Imported fonts/settings are not included in quote backups; keep source font files. Existing layouts and note storage unchanged. iOS font import and PNG save require real-device testing.

## v0.2.2
11 original layout implementations: previous 3 plus classic, portrait, banner, cassette, film, vertical Chinese poetry, brocade letter and calendar. Optional local photos for portrait/banner/film (current card only). Vertical text uses simple glyph columns and punctuation substitutions; not full OpenType vertical typography. 2 extra font modes: system and current TT message computed family. Six named local import slots: Source Han Serif, KingHwa OldSong, LXGW WenKai, Tsanger JinKai, Source Han Sans and Pingfang Shaohua. Actual font binaries are not shipped or copied from Book Excerpt; install lawfully obtained font files yourself, with source links for verified publisher pages. Up to 8 fonts / 40 MB per font / 120 MB total. No automatic remote font requests. Settings and excerpts preserved. Device testing required.

## v0.2.3
- Optional click-to-load Google Noto Serif/Sans SC and ZeoSeven KingHwa OldSong, LXGW WenKai and Pingfang Shaohua. Explicit first-use consent; no external font calls on initial activation, no text query parameter or custom remote URLs. Browser font subset requests may reveal character ranges. Font loads are awaited before PNG rendering; unavailable faces are reported. Tsanger JinKai stays local import: referenced provider item 14 now identifies LXGW ZhiSong, not the named font. Local import remains available for all. 
- Read TT native character/persona avatar filenames, record optional metadata in backwards-compatible v1 records, and render same-origin thumbnail images in cards. Older records can resolve current context only if exact scope matches; missing avatars stay absent. Group character avatar not inferred. Char/User/both/hidden selector, photo override retained. No third-party avatar requests.
- Open layout settings by default. Actual WebView font network and thumbnail loading still require device verification.

## v0.2.4
Preview-first excerpt studio; compact template/font/color drawer, source/text/size drawers, auto-remembered style settings, separate collection and annotation actions. Native TT getThumbnailUrl and rendered local avatar fallback, safe pixel-read probe to protect PNG export, per-avatar status and retry. Fixed single-node .at(-1) error in identity. Existing records retained; missing historical context is not replaced by another chat. Images still require actual iOS testing. No additional remote font providers or external avatar uploads.

## v0.2.5
Fix persisted single-element .at(-1) bug (the prior patch replacement-string semantics collapsed the double dollar selector); explicit querySelectorAll and index. Chat identity independent of optional avatar metadata. Rendered user image, native and legacy thumbnail URLs, same-origin fetch-to-blob and image onload fallback. Selection toolbar tracks range, retries after touch/mouse release; launcher opens current valid selection. No external avatar requests. Existing storage unchanged. Actual source functions regression-tested against empty/populated DOM and forced avatar failure. Device verification remains necessary.

## v0.2.6
Compact 4×2 studio actions, grouped DW2/classic-series independently designed templates, reduced horizontal pickers, collapsed advanced colors, compact defaults and single local-font importer. Online font consent can be revoked in settings. Mark state is stored separately (legacy records default marked); removing overlapping highlights preserves excerpts and notes, including after refresh. Mark restoration remains limited to supported non-managed CSS Highlight mode. No third-party template assets/code redistributed: Book Excerpt LICENSE.md prohibits redistribution, so eight classic-series compositions are original alternatives, not original Book Excerpt templates. Existing avatar pipeline, storage and export retained. Syntax and isolated logic regression tests performed; iOS integration unverified.

## v0.2.7
Cancel the complete connected overlap cluster on the same message revision, preserving all saved notes and favorites. Clear both range sets and named registrations, and alternate two gated CSS Highlight banks to avoid stale paint. Cancel pending selection debounce and scheduled redraw on synchronous refresh. No changes to avatar, studio, font or template code. Actual-source isolated regression tests cover overlap chains, other messages/revisions, legacy data and registry cleanup. iOS WebKit painting still needs device verification.

## v0.2.8
Authorized Book Excerpt eight original card style rules with compatible DOM structure; DW2 three original Canvas templates retained. CSS JSON (single, arrays, templates/customTemplates bundle), CSS files, basic book-excerpt-layout v1/v2 JSON, local template library, batch import/export/delete. Unsupported blocks or unsafe external image/CSS URLs rejected with per-template errors. Free-layout advanced image effects and precise CSS rendering are not guaranteed; foreign stylesheet font imports are blocked. Local html2canvas 1.4.1 with MIT license, isolated iframe rendering; real-device PNG rendering needs testing. No external template resource fetching, existing opt-in font provider links retained. Save image button same visual style. Existing quote records untouched.

## v0.2.9
After existing online-font consent, automatically preload all configured font styles and sample glyphs at startup/settings. Font selection is immediate; a bounded wait for actual text falls back to a visibly labelled system serif and retries when the original glyphs arrive. Sandbox font waits are nonfatal. Original eight templates fall back to previous independent Canvas composition if DOM rendering fails (explicit preview label); imported templates are not silently replaced. Stage-specific timeout diagnostics. All eight studio action buttons have identical visual style, including disabled export actions; actual disabled behavior remains. Existing template/font storage and highlight/avatars retained. No real iOS integration testing.

## v0.3.0
Live HTML preview for the eight authorized original styles and imported templates; no html2canvas call or font/image network wait is required to show the card. Explicit save/share generates PNG only on request, with preview retained on export error. Static same-origin iframe document with restrictive CSP, sanitized template input, no executable template markup; no sandbox attribute on this trusted rendering frame so the rasterizer can create its own nested clone. Third-party resources remain restricted; optional fonts require existing consent. Bundled MIT html2canvas locally patched for clone-load polling and bounded font/image waits. Original DW2 Canvas path, selection, avatar and template storage retained. Actual iOS PNG export remains unverified.

## v0.3.1
Default card book title now uses the saved character/group display name instead of the raw TT chat filename. Applies to original, DW2 and imported templates through the shared card data. Author, excerpt user and editable chapter remain separate; manual source edits are preserved for the current card. Raw chat filename, scope and record storage are unchanged. Missing title defaults to 摘录; no cross-chat persona fallback.

## v0.3.2
Independent date/book/chapter/watermark controls, scoped source overrides, quote punctuation, known-name masking, role notebook and 84-day local collection heatmap. Persistent custom avatars, formatting capture and template image replacement are deferred. Hard-coded imported text may not follow switches; masking does not guarantee anonymity. Source overrides are local, not in excerpt backup. iOS integration unverified.

## v0.3.3
Custom local avatar option (256px square), preview/free-layout image replacement through image tap or source drawer with ask/session/persistent mode. Original semantic italic and strike ranges captured for new excerpts; recover for older excerpts when exact source is still mounted. Horizontal cards preserve these formats when enabled; vertical text and manually edited body use plain text. Settings and images are local; existing excerpt JSON does not include template/setting backups. iOS integration and image-picker gesture remain unverified.

## v0.4.0 — Éditorial
Four fixed settings tabs, collapsible live typography/colour sample (not an exact template renderer), responsive desktop split layout, fixed save bar, compact avatar/source controls, visual template/colour gallery, local font and template management, day/night/system UI appearance, journal dashboard with real counts and inline 84-day activity, preserved subtitle. Existing settings, backups, image generation and selection logic remain. Custom colour controls remain background/foreground only. No new network dependencies. iOS integration not tested.

## v0.4.1 — Editorial fidelity
Correct root-state CSS selectors, custom accessible switch buttons, compact two-column provenance fields, lightweight icon header, three separate stats tiles, search icon, borderless role cards and heatmap, default book-icon cover with optional real avatar. Homepage filters and extra actions moved into a disclosure; data backup shortcut opens the existing data settings. Actual counts and dates retained. No changes to capture, storage or image export. iOS appearance still requires device verification.

## v0.4.2
Restore avatar covers by default (one-time migration from v0.4.1's icon default; subsequent explicit icon choices retained). Restore Georgia serif statistics numerals while retaining the champagne colour. Matching circular settings/journal and close controls; the first switches to a book icon inside settings. Returning to the journal prompts to save pending settings, or stays in the editor. No changes to excerpt records or renderer. iOS visual verification pending.

## v0.4.3
Keep the existing role cover choice and original icon default, without forcing an avatar migration. Preserve the v0.4.2 Georgia statistics numerals and paired header navigation controls. No changes to saved excerpts or rendering. iOS visual verification pending.

## v0.4.4 — Éditorial II
Settings live preview shares the original Canvas paint routine and the authorized/imported HTML card builder with the studio. Synthetic text and placeholder avatars; no PNG encoding or excerpt writes in settings. Template-specific imported styles may override global palette. Two-layer selection toolbar with expandable secondary actions; six home actions above role filter, narrow-screen fallback. Existing cover preference, header, stats, data and export paths retained. iOS integration remains unverified.

## v0.4.5
Sharper Canvas settings previews with 2–3x DPR-aware backing resolution and logical CSS dimensions; PNG export unchanged. Auto appearance follows TT SmartTheme text/tint variables (TT v2.3.0), falls back to system when unavailable, explicit day/night preserved. Free-position launcher supports pointer dragging, click/drag separation, viewport clamping, local normalized position persistence and a reset control. No magnetic edge snapping or integration with other extensions' containers. Added 8px space below the role back button. iOS gesture and appearance integration remain unverified.

## v0.4.6
Recover closed IndexedDB connections for templates and fonts. Coalesce concurrent opens, invalidate closed/version-changed handles, retry transaction creation only, and preserve atomic write semantics. Retry template reads, distinguish read failures from an empty library, add manual reload, and block empty exports after failed reads. Existing database names, versions and stores unchanged; no database deletion or migration. iOS integration unverified.

## v0.4.7
Compact 42 CSS-pixel selection toolbar, single row with a right-arrow secondary action page and back arrow. Explicit height constraints for container, row and buttons to resist TT theme stretching; no changed capture, mark or collection logic. Selection positioning prefers below the selected text, otherwise above or within the viewport. iOS visual verification pending.

## v0.4.8
Add create/edit CSS template (name + CSS or single-template JSON), rename imported layout without changing identity, TXT/BOM support, legacy layout padding/gap/source/date conversion, selected paragraph and inline styles, custom CSS cascade and date/placeholder structure alignment. External resources remain blocked; no claim of full upstream layout parity (advanced crop/frame/floating components/fonts remain partial). Existing templates and database retained. iOS integration unverified.

## v0.4.9 — CSS card compatibility
Match upstream CSS-template paragraph trimming and blank-line removal while maintaining rich-text offsets; restore paper color behind transparent custom cards in preview and export, disable extra quote punctuation in imported CSS thought cards, align custom avatar placeholders and default overflow behavior. Studio size drawer offers an explicit upstream-default typography shortcut (440px, 19px, 2.05, .76px tracking); no automatic change of existing settings or template contents. Tested user sample CSS in an isolated Chromium fixture for transparent background, drop-cap target and vertical title; actual TT iOS preview and PNG export still need device verification. Complex free-layout JSON and html2canvas limitations are unchanged.

## v0.4.10
Appearance panel size slider (75–100%, step 5) with immediate width/height preview, reset to original size and normal settings save flow. Applies to journal/settings only; 100% removes the new overrides. Minimum usable dimensions are viewport-clamped, narrow panels reflow the six actions and settings workspace. Does not scale typography or alter image export, selection toolbar or launcher. iOS layout still needs device verification.

## v0.4.11
Dedicated fifth settings tab (面板) beside Data, grouping appearance, window size, journal cover and floating launcher controls. Data retains template library, backup and privacy; Content retains reading and highlight controls. Five equal navigation columns. Existing preference keys, storage and save behavior unchanged. iOS visual verification pending.

## v0.4.12
Separate TT theme palette, system dark/light, and fixed day/night modes. TT mode derives opaque accessible colors from TT root variables, not theme-name guesses; existing auto preference becomes TT palette sync. Follow-TT text samples actual assistant prose and shares accessible matching font faces with isolated HTML preview/export, resolving relative font URLs. Existing Google Fonts/ZeoSeven font stylesheets can be reused in this explicitly selected font mode; other remote hosts and arbitrary theme CSS remain blocked. CSS templates may specify their own font. Unsupported or inaccessible custom fonts may still fall back. iOS WebKit integration unverified.

## v0.4.13
Detect clipped/transparent-fill text in saved ranges and use a non-interactive rectangle overlay instead of native CSS highlights for those ranges. Normal text retains native highlights. Geometry is refreshed on scroll, resize, theme/font changes and chat updates, clipped to chat and overflow ancestors, and removed on unmark/disable; no chat DOM or text mutations. Adds four independent fixed panel palettes (Mist Violet, Deep Blue, Cream, Warm Gray) with miniature previews, preserving system/TT/day/night options and export colors. iOS WebKit gradient behavior and live scroll alignment need device verification.
