# Mographman revamp work in progress

Record one consolidated entry when a work session wraps up. Group changes by page and include verification, release status, and any open work. Keep earlier entries as a record of decisions and progress.

## Start here · current state (2026-12-22)

Read this section first. The dated entries below are history, and later entries replace earlier ones. When work changes anything here, update this section and add a dated entry at the end.

### Project

- Site code: `F:\website revamp codex\ayush-portfolio-review` (Astro; GitHub, Vercel, media on Cloudflare R2).
- Run locally: start the `mographman` config in `F:\mographman webiste revamp\.claude\launch.json` (port 4321). The gitignored `.env` holds `PUBLIC_MEDIA_URL`.
- Standing rule: everything must work on desktop, tablet and phone.
- Committed on branch `revamp/design-pass-02` and pushed to GitHub (2026-12-22). Not merged into `main` or published to mographman.com.

### What the site does now

- Always dark. No theme button. The Astro dev toolbar is off.
- Home background: a film grain layer (`.carousel::after`, opacity 0.06) sits over the glow and side cards, under the middle card.
- Logo, top center: on hover or keyboard focus, seven symbols scramble, drop to three, then become MGM (1230 ms). Glow filter `#logo-glow`, exposure 0.10.
- Bottom bar: Play, Show all projects, Me. A click flashes a glowing gradient stroke for 1 second (one full turn). The glow is its own filter, `#nav-glow` (exposure 0.7), brighter than the logo's.
- Carousel: 16:9 rounded cards overlapping, smaller and more blurred further back, no drop shadows. Side cards are turned inward 42 degrees in 3D and flatten as they reach the middle. Cards two places back are hidden at rest. Middle card is `min(64.5vw, ...)` from 700px wide and `min(90vw, ...)` below. Background colour glow at 0.25 opacity, drawn and dithered by a WebGL shader (`createGlow()`) from the `glow` colours in `src/data/projects.js`; a new project needs three colours there, or it has no glow.
- Home and grid switch in two steps (`changeView()`), never on screen together: the carousel shrinks away then tiles slide in from both sides; going back, tiles slide out then the carousel grows. No View Transitions API.
- Project grid: horizontal masonry sized from each image, GIF or video (2 rows, 3 on narrow screens, 1 on short ones). Video covers play while visible; Dropbox uses a still.
- Endless scroll (all projects only): rows glide at different speeds, wrap without end, ease to a stop; wheel, arrows, drag, with momentum. Off while searching or filtering and with reduced motion. Modelled on `F:\mographman webiste revamp\Screen Recording 2026-12-22 233313.mp4`.
- Search: on the grid, Show all projects becomes a search bar. Categories (confirmed, set in `src/data/projects.js`): Logo animation, Showreel, Motion branding, Animated videos. Only excluded tiles shrink; each tile keeps its own row and nothing overlaps (shrink, then rows move, then slide; returning tiles come from the side of the screen they belong to).

### Main files

- `src/pages/index.astro`, `src/layouts/BaseLayout.astro`
- `public/js/homepage.js` (carousel, grid, search, views), `public/css/homepage.css`
- `src/scripts/brand-motion.js` (logo animation)

### Open items

- Publish to mographman.com.
- Endless scroll: approved by the user as matching the recording (2026-12-22); touch drag untested.
- Try on a real phone, iPad and Safari; check scroll smoothness with the blur.
- The logo animation does not play on tap.
- Filtered rows can be uneven, because tiles never change rows.
- No GIF cover has been tried yet.
- Unused: `public/css/theme-wave.css`, `public/emoji/`.
- A Responsive Design plugin was offered; not known to be installed.

## 2026-12-20 · Homepage and shared theme

### Homepage layout and navigation

- Integrated Desktop 18 into the existing Astro homepage. The responsive carousel loops both ways and morphs side capsules into the center project frame. It supports the main mouse wheel, horizontal scroll, touch swipe, mouse drag, and arrow keys. The on-screen arrows were removed.
- Built the Desktop 19 project grid with the existing project routes and Cloudflare R2 thumbnails. The visible carousel cards move into their matching grid positions, followed by the remaining tiles. Clicking the MGM logo restores the selected project. The center card expands first, followed by the right and left capsules in sequence. The return took about 900 ms in Chrome.
- Connected Play to the showreel dialog, Show all projects to the grid, and Me to the existing profile and contact information. The three navigation pills fill white on hover and while active. Each click triggers a one-second rotating gradient stroke that appears quickly and fades gradually.

### Logo and theme motion

- Rebuilt the Frame 4 logo from the supplied SVG and loader reference. The idle gradient circle aligns to the left inset and rotates every two seconds. On hover, the circle shifts toward the center of the expanding capsule. The reveal plays once through the corrected diamond and hourglass poses, the M’s move inward as the G settles, and the wordmark holds while the gradient keeps rotating.
- Added a gradual, strongly damped bounce limited to the circle-to-capsule opening. Pointer exit returns the current shape and position to the left-aligned spinning circle in about 200 ms, including when the reveal is interrupted.
- Replaced the native moon and sun with centered, locally hosted Fluent Emoji SVGs and included the MIT license. The controls match the logo’s 29 px visible circle and 10 px edge inset. The SVGs render at 20 px, and the theme button has a 44 px mobile tap target.
- Kept the 240 ms moon-to-sun rotation with the match cut at peak speed. The homepage theme wave starts from the visible button, spreads at an even pace across the viewport in 330 ms, and uses a broad, soft fade on both desktop and mobile.

### Project detail pages and infrastructure

- Shared the theme-wipe stylesheet with the project detail pages, where the existing toggle takes 480 ms.
- Integrated the revamp into the existing Astro repository for mographman.com with its GitHub and Vercel setup and Cloudflare R2 media configuration.

### Verification and release

- The production build generated the homepage and all eight project routes. Chrome checks covered carousel input and wraparound, both grid transitions, project restoration, navigation feedback, interrupted logo reveals, theme timing and coverage, rapid toggles, reduced motion, matching header dimensions, larger emoji artwork, and the project detail toggle.
- The changes are in the local repository. Publishing to mographman.com is pending.

## 2026-12-22 · Dark mode only

### Homepage and project pages

- Removed the theme button from the homepage and the project detail pages, along with its scripts and homepage styles. The whole site is now always dark, whatever the device setting or a previously saved choice.
- This replaces the moon/sun toggle and theme wave described on 2026-12-20. `public/css/theme-wave.css` and `public/emoji/` are no longer used but are still in the repository.

### Local setup

- Added a gitignored `.env` with `PUBLIC_MEDIA_URL` set to the public R2 address, so images load in local dev.

### Verification and release

- The production build passed (9 pages). Checked the homepage (desktop and mobile width) and the Dropbox project page in the browser pane, including with a saved light preference on the homepage.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Header and navigation layout

### Homepage

- Centered the logo at the top. The idle circle and the capsule reveal now share the same center, so the capsule opens evenly to both sides.
- Moved Play, Show all projects and Me to a fixed bar at the bottom center, on desktop and mobile. Added bottom padding to the grid and Me views to make room.

### Local setup

- Turned off the Astro dev toolbar in `astro.config.mjs`, because it covered the middle button in local dev.

### Verification and release

- The production build passed. Checked desktop: logo hover, the grid, and logo click back to the carousel. Checked mobile width: homepage and Me view.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Logo decrypt animation

### Homepage

- The logo reveal now opens on seven symbols that scramble between hourglass and diamond, with a new arrangement on each hover. They drop 7, 6, 5, 4, 3 while the gradient capsule shrinks to fit, then turn into MGM as before. Total reveal time is unchanged (1230 ms).
- Widened the logo canvas from 520 to 1240 units so the seven-symbol capsule is not clipped.

### Verification and release

- The production build passed. Checked sampled frames of the reveal, the final MGM hold and the return to the circle in the browser pane.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Logo glow

### Homepage

- Added a glow to the whole logo (idle circle, capsule, symbols and MGM), modelled on After Effects Deep Glow with exposure 0.10 and radius 250 in logo units (about 36px on screen). It is an inline SVG filter, `#logo-glow`, in `src/pages/index.astro`; the last `k3` value is the exposure.

### Verification and release

- The production build passed. Checked the idle circle and MGM states in the browser pane. Not checked in Safari or on a phone.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Logo exit fix

### Homepage

- When the pointer leaves mid-reveal, the symbols no longer fade to grey. They stay at full brightness and shrink into the closing dark opening. The same applies when the pointer comes back during the exit.

### Verification and release

- The production build passed. Checked sampled exit frames from three points in the reveal in the browser pane.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Nav button glow

### Homepage

- The 1-second gradient stroke on Play, Show all projects and Me now has the same glow as the logo (`#logo-glow`, exposure 0.10). It appears in about 40 ms and fades over the rest of the second.

### Verification and release

- The production build passed. Checked one paused frame of the click glow on Me in the browser pane.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Horizontal project grid

### Homepage

- Show all projects is now a one-screen, horizontally scrolling masonry grid with 10px gaps: two rows on desktop, three on narrow screens. It replaces the two-column vertical grid.
- Each tile takes its width from the loaded image, GIF or video, so new shapes need no settings. Media wider than the screen is trimmed to fit.
- Video covers now play muted and looped while on screen (not with reduced motion). Dropbox keeps its still image.
- Scroll with the mouse wheel, trackpad, mouse drag, touch swipe or arrow keys.

### Verification and release

- The production build passed. Checked wheel and drag scrolling, mixed aspect ratios, video playback and the return to the carousel on desktop, and the layout at mobile width. Touch swipe was not tested on a device, and no GIF cover exists yet.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Faster nav click gradient

### Homepage

- The gradient on a clicked nav button now turns twice as fast: a full turn in the same 1 second, up from a half turn. The fade timing is unchanged.

### Verification and release

- The production build passed. The new speed was not checked by eye.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Overlapping carousel

### Homepage

- Replaced the side capsules with 16:9 rounded rectangles at 75% of the middle card, tucked half under it. The middle card is 68vw wide on desktop (82vw on phones, now 16:9 as well).
- Side cards now show their images. Depth comes from a progressive blur (three backdrop-blur layers, strongest toward the middle card), with no drop shadows. This replaces the capsule morph from 2026-12-20.

### Verification and release

- The production build passed. Checked desktop at rest, after a wheel scroll and after returning from the grid, and mobile width at rest. Drag, touch swipe and Safari were not checked.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Carousel depth, edge to edge

### Homepage

- Added further cards out to the screen edges (75%, 55%, 40% of the middle card, each tucked under the one in front), so wide screens have no empty sides.
- Cards behind now blur as whole shapes, edges included: about 9px one place back and 18px two places back, on top of the progressive blur toward the middle.

### Verification and release

- The production build passed. Checked a wide screen at rest and after scrolling, and a 1024px desktop. Mobile, scroll smoothness and Safari were not checked for this change.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Larger cards and ambient glow

### Homepage

- The middle card now fills as much of the screen as fits between the logo and the nav (up to 86vw on desktop, 90vw on phones). A literal 2x was not possible without running off the screen.
- Added a blurred wash of the nearest cards' colours behind the carousel, following the Figma reference. It crossfades while scrolling and is dimmed so white thumbnails don't grey out the page.

### Verification and release

- The production build passed. Checked a 1440x900 desktop (at rest and after scrolling) and mobile width, with no page overflow. Scroll smoothness and Safari were not checked.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Smaller carousel cards

### Homepage

- Halved the middle card on desktop, from 86vw to 43vw (the side cards scale with it). Phones stay at 90vw, where half would be under 200px wide. This replaces the larger size in the previous entry.

### Verification and release

- The production build passed. Checked a 1440x900 desktop at rest.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Card size and glow opacity

### Homepage

- Enlarged the desktop carousel cards by 1.5x (middle card 43vw to 64.5vw). Phones are unchanged.
- Halved the background glow's opacity (0.5 to 0.25). The blur on the side cards is unchanged.

### Verification and release

- The production build passed. Checked a 1440x900 desktop at rest.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Softer side blur and smoother return

### Homepage

- Reduced the side card blur by 25% (both the whole-shape blur and the progressive layers).
- Returning from Show all projects, all the cards behind now fade in together with a small outward drift, nearest first, along with the background glow, while the grid fades out and the middle card lands. The whole return ends at about 850ms. This replaces the right-then-left slide-in.

### Verification and release

- The production build passed. Checked two paused frames of the return and its finished state in the browser pane. The motion was not judged at full speed.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Project search and categories

### Homepage

- On the grid, the Show all projects label scrolls up and the pill becomes a search bar. Focusing it shows All, Logo animation, Showreel, Motion branding and Animated videos. Typing matches project titles and categories, and filtered tiles glide into place. Leaving the grid clears the search.
- Picking a category resizes the pill to fit its name.
- Added `categories` to each project in `src/data/projects.js`: Logo Animations is Logo animation; Showreel 2025 is Showreel; Cred and Berger Paints are Motion branding; Animated Reels, Dropbox, Space and Exploration are Animated videos. Assignments confirmed.

### Verification and release

- The production build passed. Checked category filtering, the pill resizing, the empty result and the reset on returning home on desktop, and the menu and a category pick at mobile width. A real phone keyboard was not tested.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Desktop, tablet and phone pass

Standing requirement from now on: everything must work on desktop, tablet and phone.

### Homepage

- Me view now fits a phone held sideways without the bottom bar covering the links.
- The showreel player fits a sideways phone without scrolling.
- Touch screens get 44px targets and 16px search text (so iOS does not zoom in). Hover colour only applies with a mouse, so buttons do not stay highlighted after a tap.
- The bottom bar moves above the phone keyboard while searching.

### Verification and release

- The production build passed. Checked at 320x568, 375x812, 812x375, 768x1024 and desktop in emulation; the Dropbox project page at 375px. Not tried on real devices or Safari; the touch and keyboard fixes need that. The logo reveal plays on mouse hover or keyboard focus only, not on tap.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Animated category filtering

### Homepage

- Filtered-out tiles now shrink and fade where they are, then the remaining tiles slide into the gap. Returning tiles grow into their new places. The layout still follows the screen size.

### Verification and release

- The production build passed. Checked stepped animation frames on desktop and final layouts at tablet and phone widths. Tiles that change rows can cross over each other mid-move. The motion was not judged at full speed.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Only excluded tiles scale

### Homepage

- Switching categories no longer grows the incoming tiles from nothing. Only excluded tiles shrink; returning tiles now slide in from the right at full size.

### Verification and release

- The production build passed. Checked which tiles scale at desktop and tablet size, and final layouts at phone size. Motion not judged at full speed; not tried on a real device.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · No overlapping while filtering

### Homepage

- Each tile now keeps its own row. Excluded tiles shrink first, then any emptied row closes up, then tiles slide sideways. Returning tiles come in from the right, behind the ones already there.

### Verification and release

- The production build passed. Stepped every category change, including changes mid-animation, at desktop, tablet, phone and sideways-phone sizes: no on-screen overlaps. Not tried on a real device.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · 3D side cards on the homepage

### Homepage

- Carousel side cards now turn inward around their vertical axis (34 degrees, set in `render()` in `public/js/homepage.js`) and flatten smoothly as they scroll to the middle.

### Verification and release

- The production build passed. Checked screenshots at desktop, tablet, phone and sideways-phone sizes, and a half-scrolled frame on desktop. On an upright phone only thin edges of the side cards show, so the effect is slight there. Scroll motion not judged at full speed; not tried on a real device or Safari.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Stronger card turn

### Homepage

- Side card angle raised from 34 to 51 degrees.

### Verification and release

- The production build passed. Screenshots checked at two desktop sizes, tablet and upright phone (the turn barely shows on the phone). Not tried on a real device.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Returning tiles enter from their own side

### Homepage

- Returning tiles now come from the left or the right according to the side they belong to, not all from the right. Same timing and easing.

### Verification and release

- The production build passed. Stepped every category change at desktop, tablet and both phone orientations: tiles enter from both sides with no on-screen overlaps. A few land just across the middle from the side they entered, because tiles cannot cross the ones already in their row. Not judged at full speed or on a real device.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Grain on the glow, faster filtering

### Homepage

- Added film grain over the background glow and side cards to break up colour banding. The middle card stays clean.
- Category filtering runs 1.5 times as fast (about 0.8 s at most, was 1.2 s).

### Verification and release

- The production build passed. Grain checked in screenshots at desktop, tablet and phone; banding needs judging on a real display. Filtering re-stepped at those sizes with no on-screen overlaps.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Lighter grain

### Homepage

- Grain reduced by 25% (opacity 0.08 to 0.06).

### Verification and release

- The production build passed. Checked in a desktop screenshot; the one setting applies at every screen size. Not judged on a real display.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Stronger button glow

### Navigation

- The click glow on the bottom buttons is much stronger and wider, using its own filter in `src/pages/index.astro`. The logo glow is unchanged.

### Verification and release

- The production build passed. Checked a paused frame at desktop and phone size; no sideways overflow. Not seen at full speed, on a real device or in Safari.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Logo and buttons centred in the gaps

### Homepage

- On the home view the logo and the bottom buttons sit midway between the card and the screen edge (`centreChrome()` in `public/js/homepage.js`). Grid and Me keep them at the edges; they glide between the two.

### Verification and release

- Measured at desktop, tablet, phone and sideways-phone sizes: both centred to within 1px. Not tried on a real device.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Dithered glow, no strip at the screen edges

### Homepage

- The background glow is now drawn by a small shader that dithers it pixel by pixel, to remove colour banding. The CSS blur remains only as a fallback. Its colours are sampled once from each cover.
- Side card turn eased from 51 to 42 degrees, and the cards two places back are hidden at rest, so no strip shows at the screen edges.

### Verification and release

- The production build passed. At desktop, wide, tablet and phone sizes only three cards show at rest; the glow drew at desktop, tablet and both phone orientations, and grid-and-back caused no errors. Banding must be judged on a real display; not tried on a real device or Safari.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Clean transition between home and the grid

### Homepage

- Replaced the cross-fading, card-to-tile morph with two steps, so home cards and grid thumbnails never overlap. Little fading; motion is scale and slide.
- The logo and buttons finish moving sooner and no longer cross thumbnails or the card.
- Fixed: after returning from the grid, the logo and buttons could be placed over the card, because it was measured while still growing.

### Verification and release

- The production build passed. Sampled every animation frame in both directions at desktop, tablet, phone and sideways-phone sizes: logo and buttons never touched a thumbnail or the card. Not judged by eye at full speed; not tried on a real device or Safari.
- Changes are local only. Publishing to mographman.com is still pending.

## 2026-12-22 · Endless scroll on Show all projects

### Homepage

- From the user's screen recording (`F:\mographman webiste revamp\Screen Recording 2026-12-22 233313.mp4`): the grid now scrolls endlessly, rows glide at different speeds (`rowSpeeds` .8 / 1 / .6) and ease to a stop. Wheel, arrows, mouse drag and touch drag, with momentum.
- Each tile has one hidden-from-screen-readers copy so rows can wrap. `runLoop()`/`applyLoop()` move tiles with `transform`; `translate` still holds their layout place.
- The endless view is off while searching or filtering, with reduced motion, and if a row is too short to wrap; the grid then scrolls as before.

### Verification and release

- Automated checks at 1024x768, 1920x900, 768x1024, 375x812 and 812x375: no gaps or overlaps while scrolling, filtering still works. One tablet run right after a resize reported overlaps while filtering; three further runs did not.
- One real mouse drag on desktop moved the grid without opening a project. Leaving for home and returning worked.
- Not judged by eye against the recording at full speed. Touch drag not tested. Not tried on a real device or Safari.
- The production build passed. Changes are local only; nothing is published or committed.
