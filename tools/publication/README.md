# MAO game pages · publication v2

The catalog owns the visual rules in `tools/publication/publication-v2.css` and `public/compact-nav.css`. The latter is also loaded directly by Releases and Our mission. The sync command combines both into each game’s `publication-v2.css`. Each game pins a copy so a catalog deployment cannot silently change other sites. Place it after the theme CSS in static pages (including script and audit routes), the app layout in React exports, or the editorial navigation in browser games.

Run `node tools/publication/sync.mjs . ../sakura-no-uta ../white-album-2` from this repository with any list of clean game checkouts. It reports drift without writing. Append `--write` to refresh the enrolled copies and run the same check again. Regenerate any publication checksums and static outputs, then run the site tests. The catalog also hosts BLACK SHEEP TOWN and MUMBAImasa. Do not target the separate BLACK SHEEP TOWN patch repository.

## Page contract

- Keep the game art, palette, title breaks, and editorial voice. Use one unbroken MAO Translations wordmark, Release, optional Play online, Script, optional Audit, and GitHub when available. Group multiple audits under one disclosure. No hidden destinations on phones.
- Uppercase title, English description, primary action, Read script. Link a file as Download English patch, multiple downloads as Choose a patch, and a browser game as Play online. A reader-only title leads with Read script and a plain status; no pretend installation steps.
- State required edition, platform, file size where applicable, installation, then release notes. Follow with Patch version or Web version, Coverage, Reader passages, Status. Distinguish unique game entries from reader passages and patch version from script version. Then Read online, installation or play instructions, troubleshooting, credits, and contact.
- Read the actual published version from the game's release, not a candidate or draft. Update the catalog fallback and tests. The refresh script accepts vX.Y.Z or the matching repository-prefixed tag; offline users still see the checked-in version.
- Reader: title and script version above Script browser, followed by a reader-help label and its controlled paragraph. On phones use “Reader help” alone as the toggle label. Keep the guide focused on navigation and search. Keep edition before chapter, script, Current script / All scripts, search and count. Comparison stays with the controls. Audit pages retain the full introduction. Never change the script to fit the template.

## Acceptance checks

Check 320, 390, 768 and 1440 CSS pixels. No document overflow, no wrapped wordmark. On a 390 × 844 screen, the first unfiltered passage should start above the fold. Test help, keyboard focus, search and clear, edition and comparison controls, and direct links. Include the original edition of Fate/stay night, page245, for long Japanese readings. Keep 17px English and 16px Japanese. Check that public actions work without authentication. Browser builds must preserve existing game and reader data. Check the deployed pages again after publication.
