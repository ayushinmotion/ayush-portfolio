# Mographman revamp work in progress

Record one consolidated entry when a work session wraps up. Group changes by page and include verification, release status, and any open work. Keep earlier entries as a record of decisions and progress.

## Start here · current state (2026-12-23)

Read this section first. The dated entries below are history, and later entries replace earlier ones. When work changes anything here, update this section and add a dated entry at the end.

### Project

- Site code: `F:\website revamp codex\ayush-portfolio-review` (Astro; GitHub, Vercel, media on Cloudflare R2).
- Run locally: start the `mographman` config in `F:\mographman webiste revamp\.claude\launch.json` (port 4321). The gitignored `.env` holds `PUBLIC_MEDIA_URL`.
- Standing rule: everything must work on desktop, tablet and phone.
- Branch `revamp/design-pass-02`. Pushed to GitHub including the 2026-12-23 work. Not merged into `main` or published to mographman.com.

### What the site does now

- Always dark. No theme button. The Astro dev toolbar is off.
- Logo, top center: on hover or keyboard focus, seven symbols scramble, drop to three, then become MGM (1230 ms). On touch, a tap plays it and folds back after 0.9s; holding keeps it open. Glow filter `#logo-glow`, exposure 0.10.
- Sizes (2026-12-23): logo and buttons are 25% larger than before (buttons 39px, 55px on touch). The space above and below the work is `--band` (button height + 28px); use it, never fixed paddings.
- Bottom bar: Play, Show all projects, Me. A click flashes a glowing gradient stroke for 1 second (one full turn). The glow is its own filter, `#nav-glow` (exposure 0.7), brighter than the logo's.
- Background: no colour glow or blur (`glow` colours in `src/data/projects.js` are unused). A fine film grain (`public/grain.png`) sits on the black on every page, behind all content; it also hides banding in the glows. It moves in 8 jumps every .667s (`film-grain`, on `:root::after` / `html.dark::after`); still when reduced motion is on. Strength is halved with `opacity: .5`. Movement and strength approved (2026-12-23).
- Glows: `#logo-glow` (logo, exposure .10), `#button-glow` (buttons and search field, .075), `#nav-glow` (button click). All mixed in sRGB.
- Carousel: a flat horizontal strip of 16:9 rounded cards. It bends while moving (`bendSlides()`, 12 slices a card), and each card follows the scroll with a slight delay (`driftSlides()`): gaps open by up to about 6% of a card width per place from the middle, the outer cards settling last. Neither with reduced motion.
- Home and grid switch with a match cut (`cutToGrid()`, `cutToHome()`, 860ms, one ease in and out; `cutClocks`). The logo and buttons are animated on the same clock as the rows, with their CSS transition off meanwhile: each card on screen becomes its own thumbnail and back. Rows part before cards move sideways. Returning to home, the strip is where it was left, with no nudge or other motion after the cards land (user asked).
- Clicking any home card opens its project; coming back lands on that card with a nudge (`landHome()`, sessionStorage `mgm-return`).
- Project grid: horizontal masonry sized from each image, GIF or video (2 rows, 3 on narrow screens, 1 on short ones). Video covers play while visible; Dropbox uses a still.
- Endless scroll (all projects only): rows glide at different speeds, wrap without end, ease to a stop; wheel, arrows, drag, with momentum. Off while searching or filtering and with reduced motion. Modelled on `F:\mographman webiste revamp\Screen Recording 2026-12-22 233313.mp4`.
- Search: on the grid, Show all projects becomes a search bar. Categories (confirmed, set in `src/data/projects.js`): Logo animation, Showreel, Motion branding, Animated videos. Only excluded tiles shrink; each tile keeps its own row and nothing overlaps (shrink, then rows move, then slide; returning tiles come from the side of the screen they belong to).

### Main files

- `src/pages/index.astro`, `src/layouts/BaseLayout.astro`
- `public/js/homepage.js` (carousel, grid, search, views), `public/css/homepage.css`
- `src/scripts/brand-motion.js` (logo animation)

### Open items

- Publish to mographman.com.
- Approved on screen (2026-12-23): delayed follow, grain, glows, return to home without jerk, tablet spacing.
- Not yet confirmed: match cut, card opening and nudge, the 25% stronger bend and offset, the larger header, logo tap and hold on a real device.
- Endless scroll: approved by the user as matching the recording (2026-12-22); touch drag untested.
- Try on a real phone, iPad and Safari, including touch drag and scroll smoothness.
- Project pages were not checked for spacing on phones and tablets.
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

## 2026-12-23 · Home carousel becomes a bending strip

### Homepage

- From the user's recording (`Screen Recording 2026-12-22 234432.mp4`, a vertical strip), made horizontal. The user chose to replace the overlapping 3D side cards with this flat strip.
- Removed the side-card blur, depth layers and 3D turn. Smaller cards so neighbours show. Drag now moves the cards one to one with the finger.
- Files: `public/js/homepage.js`, `public/css/homepage.css`, `src/pages/index.astro`.

### Verification and release

- Screenshots at 1280x720, 768x1024, 375x812 and 812x375, with the bend set by script. Wheel, a mouse drag and the arrow key moved the strip and it returned flat. Production build passed; no console errors.
- The test browser ran at a low frame rate, so smoothness was not judged. Touch, Safari and real devices not tried.
- On phones only a thin edge of each neighbour shows. While bent, faint joins between slices can show in still frames.
- Local only; not committed or published.

## 2026-12-23 · Lens effect at the carousel edges

### Homepage

- Chromatic aberration and progressive blur on the left and right edges. Red shifts up to 6 to 12px (4px on phones) and green half that, both sampling inwards so the screen edge has no gap.
- Files: `public/js/homepage.js`, `public/css/homepage.css`, `src/pages/index.astro`.

### Verification and release

- Screenshots at 1280x720, 768x1024, 375x812 and 812x375; no console errors; production build passed.
- Scroll smoothness with the filter not judged. Safari and real devices not tried; Safari may show the blur without the colour fringe.
- Local only; not committed or published.

## 2026-12-23 · Edge blur removed

### Homepage

- Removed the progressive blur at the carousel edges (`.lens`) because the user found the site laggy. Colour fringing stays.

### Verification and release

- Checked that the layers are gone and the page loads without errors; production build passed. Whether the lag is gone is for the user to confirm.
- Local only; not committed or published.

## 2026-12-23 · Colour fringing removed

### Homepage

- Removed the chromatic aberration at the carousel edges at the user's request, after the edge blur. Neither lens effect is on the site now; both were tried and dropped because of lag.

### Verification and release

- Page loads without errors; production build passed.
- Local only; not committed or published.
- The user confirmed scrolling is smooth after both removals (2026-12-23). Device and browser not stated.

## 2026-12-23 · Accordion scroll replaces the bending strip

### Homepage

- From the user's second recording (`Screen Recording 2026-12-22 234225.mp4`, a vertical list), made horizontal. The bend and its slices are removed.
- The approved bending strip was never committed; its diff from the last commit is saved in `F:\mographman webiste revamp\backups\bending-strip.patch`.
- Files: `public/js/homepage.js`, `public/css/homepage.css`, `src/pages/index.astro`.

### Verification and release

- Screenshots at 1280x720, 768x1024, 375x812, 812x375 and 1920x900, including half way between two cards. A mouse drag advanced one project without opening it. No console errors; production build passed.
- Smoothness not judged (the test browser runs at a low frame rate). Touch, Safari and real devices not tried.
- Local only; not committed or published.

## 2026-12-23 · Back to the bending strip

### Homepage

- The user asked to revert to the previous scroll, so the accordion is removed and the bending strip restored from `backups\bending-strip.patch`. The accordion is saved as `backups\accordion-scroll.patch` (both in `F:\mographman webiste revamp`).

### Verification and release

- Page loads without errors; production build passed.
- Local only; not committed or published.

## 2026-12-23 · Even gaps on the project grid

### Show all projects

- The gap between the logo and the tiles now equals the gap between the tiles and the buttons (`--nav-gap` in `.projects`, `public/css/homepage.css`; button height is now `--nav-height`).

### Verification and release

- Measured in the browser: 22px and 22px at 1280x720, 768x1024 and 812x375; 66.7px and 66.2px at 375x812, where the rows are centred. No console errors. Not tried on a real device or with a home indicator.
- Local only; not committed or published.

## 2026-12-23 · Home carousel replaced by a 3 x 3 grid

### Homepage

- From the user's mockup: nine tiles, centred, with the project grid's 10px spacing. The carousel, bend, glow and grain are removed (`glow` colours in `src/data/projects.js` are now unused).
- The strip as it was is saved in `F:\mographman webiste revamp\backups\bending-strip-with-even-gaps.patch` (diff from the last commit).

### Verification and release

- Checked at 1280x720, 768x1024, 375x812 and 812x375: no page scroll, logo and buttons clear of the tiles. Switching to all projects and back worked. No console errors; production build passed.
- Not tried on a real device or Safari.
- Local only; not committed or published.

## 2026-12-23 · Logo and buttons centred in the blank strips

### Homepage and Show all projects

- On both views the logo and buttons are now centred between the tiles and the screen edge (`centreChrome()`; the grid's tile block comes from `layoutGrid()`, so filtering doesn't move them). `.projects` has 64px above and below. This replaces the `--nav-gap` padding from the earlier entry.

### Verification and release

- Measured on the grid: equal above and below at 1280x720, 768x1024, 812x375 (16.5px logo, 16px buttons) and 375x812 (36.4px). Home at 1280x720 is within 0.6px. No console errors; production build passed.
- Not tried on a real device. Local only; not committed or published.

## 2026-12-23 · Bending strip back, with a delayed follow

### Homepage

- The user asked for the previous horizontal scroll instead of the 3 x 3 grid, plus "a little bit of offset" while scrolling, and chose a delayed follow. The centring of the logo and buttons is kept.
- The grid version is saved in `F:\mographman webiste revamp\backups\home-grid.patch`.

### Verification and release

- Scripted scrolls at 1280x720, 768x1024, 375x812 and 812x375: gaps never closed below their resting size, opened to 26 to 45px, and returned to even. No console errors; production build passed.
- Feel at full speed, touch, Safari and real devices not tried. Local only; not committed or published.

## 2026-12-23 · Match cut between home and all projects, glow removed

### Homepage and Show all projects

- Replaced the shrink-and-slide switch with a match cut; any home thumbnail now opens its project; returning nudges the strip.
- Removed the background colour glow, its blur and the film grain at the user's request.
- The version before this is in `F:\mographman webiste revamp\backups\before-match-cut.patch`.

### Verification and release

- Both directions stepped through at 1280x720, 768x1024, 375x812 and 812x375: cards end exactly in place; at most a small corner touch (under 60px) mid-way. Clicked a side card, pressed back: landed on that project. Production build passed. One dev-server 504 (outdated dependency cache) appeared on a project page.
- Not watched at full speed. Touch, Safari and real devices not tried. Local only; not committed or published.

## 2026-12-23 · Match cut: logo and buttons in step, softer easing

### Homepage and Show all projects

- Fixed the logo and buttons overlapping cards on the way home: they now move with the rows' top and bottom edges instead of on their own 0.45s glide.
- Easing is now the same symmetric curve both ways; the cut is 860ms (was 700ms).

### Verification and release

- Stepped every 20ms both ways at 1280x720, 1078x1218, 768x1024, 375x812 and 812x375: logo and buttons never overlapped a card. No console errors. Production build passed.
- Not watched at full speed; real devices, touch and Safari not tried. Local only; not committed or published.

## 2026-12-23 · Button glow, banding, film grain

### All pages

- Film grain on the black background only.

### Homepage and Show all projects

- Play, Show all projects, Me and the search field have the logo's glow, 25% softer (asked for after seeing it at full strength).
- Banding: glow filters now mix in sRGB instead of linearRGB, and the page grain dithers what remains. Approved by the user (2026-12-23).

### Verification and release

- Looked at home, all projects and Me at phone, tablet or desktop sizes, and a project page at desktop. Project pages were not rechecked at tablet, and on phone only before the grain was applied. Banding judged from screenshots only; needs the user's eye on their own screen. Dev server logs "504 Outdated Optimize Dep" errors (its dependency cache); production build passed.
- Real devices and Safari not tried (SVG filters on HTML need a Safari check). Local only; not committed or published.

## 2026-12-23 · Moving grain

### All pages

- The film grain now flickers (12 moves a second) so the black no longer looks like a flat board. Grain strength unchanged.

### Verification and release

- Home checked at phone, tablet and desktop sizes, a project page at desktop: grain moves (computed transform changes), no page scroll added. Full-speed look, battery use, real devices and Safari not tried. Local only; not committed or published.

## 2026-12-23 · Grain at half strength

### All pages

- Grain reduced 50% at the user's request.

### Verification and release

- Home and a project page checked at desktop size in the browser pane. Not rechecked at tablet or phone (same single rule at all sizes), or on a real device. Half the grain also hides less glow banding. Local only; not committed or published.

## 2026-12-23 · Stronger bend and card offset

### Homepage

- Bend depth .16 to .2 of the screen width (`bendSlides()`) and delayed-follow offset .06 to .075 of a card per place (`driftSlides()`), both 25% up.

### Verification and release

- Full bend forced both directions at 1280x720, 768x1024, 375x812 and 812x375: cards never touched the logo or buttons, no page scroll. Not judged while scrolling at full speed; real devices and touch not tried. Local only; not committed or published.

## 2026-12-23 · Logo and navigation buttons 25% larger

### Homepage and Show all projects

- Logo (idle disc and animation), Play, Show all projects, search field and Me are 25% larger, including text, borders, gaps and glow radius. The category pop-up list was not enlarged.
- Layout spacing, animations and transitions unchanged. Below 375px wide the buttons use tighter padding and a 16px search text so the row fits.

### Verification and release

- No overlap with cards at rest or through the match cut at 1280x720, 768x1024, 375x812, 320x640 (before the narrow fix for width) and 812x375. 320x640 home and grid rechecked after it; the last search-text tweak was built, not looked at. On phones the 55px buttons sit closer to the grid than before (the 64px band was kept). Real devices and Safari not tried. Local only; not committed or published.

## 2026-12-23 · No jerk on the way back to home

### Homepage and Show all projects

- Removed the nudge after the home match cut, which read as a jerk. The nudge now only happens when coming back from a project page.
- The strip keeps the card it was on, even if the grid was scrolled meanwhile (before, it switched to the thumbnail nearest the screen centre).

### Verification and release

- At 1280x720, 768x1024, 375x812 and 812x375, with the grid scrolled and not: card positions at the last frame, after it and 1.2s later match within 0.02px. Not watched at full speed; real devices and Safari not tried. Local only; not committed or published.

## 2026-12-23 · The actual cause of the return jerk

### Homepage

- From the user's recording (011249): after coming back from all projects the cards touched or covered each other and jumped into place on the next move. `measure()` ran while the match cut was resizing the cards and took that in-between width as the card size. It now reads the strip's `::before` placeholder. Rule: never measure a card that can be mid-animation. Return transition approved by the user (2026-12-23).
- The earlier same-day fix (removing the nudge) did not address this, and its paused-frame check could not see it.

### Verification and release

- Recorded live transitions frame by frame at 1179x1249, 1280x720, 768x1024, 375x812 and 812x375, grid scrolled and not: card spacing identical before and after, final positions unchanged. Real devices and Safari not tried. Local only; not committed or published.

## 2026-12-23 · Logo reacts to touch

### Homepage

- On tablets and phones a tap on the logo now plays the reveal, holds 0.9s and folds back; holding a finger on it keeps it open (`src/scripts/brand-motion.js`). Before, touch was ignored. Long press no longer opens the link menu. Mouse hover unchanged.

### Verification and release

- Touch simulated with scripted pointer events at 375x812 (tap, hold, cancelled touch, mouse hover) and a click at 768x1024; production build passed. Not tried with a real finger, iOS or Android. Local only; not committed or published.

## 2026-12-23 · Spacing on phones and tablets

### Homepage, all projects, Me

- From the user's tablet screenshot: grid tiles nearly touched the 55px buttons (the band stayed 64px when they grew). The band is now `--band` = button height + 28px, used by the grid, the home card size and Me. Never hard-code these paddings again. Spacing approved by the user (2026-12-23).
- Me on short sideways phones ran 10px under the buttons; it now has a wider text column.

### Verification and release

- 320x568, 375x667, 390x844, 430x932, 768x1024, 820x1180, 1024x768, 1180x820, 667x375, 932x430, with touch-size buttons forced at tablet widths: 14px between grid and buttons, no sideways scroll, nothing under the logo or buttons through both match cuts, category menu fits. Console clean. Project pages not audited (not changed by this work). Real devices and Safari not tried. Local only; not committed or published.

## 2026-12-23 · Day summary

### What changed today, in order

- Home carousel: tried a bending strip, edge lens and colour fringing (removed, laggy), an accordion scroll and a 3 x 3 grid; settled on the bending strip with a delayed follow, later 25% stronger.
- Show all projects: even gaps; logo and buttons centred in the blank strips.
- Match cut between home and all projects, with the logo and buttons in step; card background glow removed; return jerk fixed.
- Button glows, less banding, animated film grain at half strength.
- Logo and navigation buttons 25% larger; spacing on phones and tablets fixed to match.
- Logo reacts to tap and hold on touch screens.

### Release status

- Committed (`23ded07`, `c0c86d3`, `e766eb1` and this log update) and pushed to `revamp/design-pass-02`. Not merged or published. Details and verification are in the entries above.

## 2026-12-23 · Code review fixes

### Show all projects

- With reduced motion on, the duplicate tiles for endless scroll no longer pile up at the top left of the grid; they start hidden (`data-out`).
- With the showreel open over the grid, the left and right arrow keys are left to the video instead of scrolling the grid behind it.

### Verification and release

- Checked at 1280x720, 820x1180 and 390x844, with and without simulated reduced motion: copies hidden only with reduced motion, all 8 projects visible, arrows not intercepted while the showreel is open and still moving the grid after it closes. Production build passed. Key presses were scripted; seeking by hand, real devices and Safari not tried. Committed and pushed to `revamp/design-pass-02`; not merged or published.
