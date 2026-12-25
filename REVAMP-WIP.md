# Mographman revamp work in progress

Record one consolidated entry when a work session wraps up. Group changes by page and include verification, release status, and any open work. Keep earlier entries as a record of decisions and progress.

## Start here · current state (2026-12-25)

Read this section first. The dated entries below are history, and later entries replace earlier ones. When work changes anything here, update this section and add a dated entry at the end.

### Project

- Site code: `F:\website revamp codex\ayush-portfolio-review` (Astro; GitHub, Vercel, media on Cloudflare R2).
- Run locally: start the `mographman` config in `F:\mographman webiste revamp\.claude\launch.json` (port 4321). The gitignored `.env` holds `PUBLIC_MEDIA_URL`.
- Standing rule: everything must work on desktop, tablet and phone.
- Branch `revamp/design-pass-02`, pushed to GitHub with all work up to and including 2026-12-25. Not merged into `main` or published: **mographman.com is still the old site and must stay as it is until the user says to publish** (user, 2026-12-25). GitHub, R2 and Vercel are to be kept in step with this folder (user, 2026-12-25): R2 first, then the push. Vercel builds a preview of each push.

### What the site does now

- Always dark. No theme button. The Astro dev toolbar is off.
- Logo, top center: on hover or keyboard focus, seven symbols scramble, drop to three, then become MGM (1230 ms). On touch, a tap plays it and folds back after 0.9s; holding keeps it open. Glow filter `#logo-glow`, exposure 0.10, only while hovered (or tapped, or keyboard focused) or while the disc spins with a view change (`data-spinning`); none at rest. The disc's glow is a second copy (`.brand-idle::after`) that fades in and out; on hover `brand-motion.js` fades the filter's `k3`.
- Sizes (2026-12-23): logo and buttons are 25% larger than before (buttons 39px, 55px on touch). The space above and below the work is `--band` (button height + 28px); use it, never fixed paddings.
- Spacing: every gap between cards, thumbnails, clips, buttons and social links is `--gutter` (10px), and the logo and buttons sit midway between the work and the screen edge on every view (`centreChrome()`; on Me they use the same band). Me is centred on the screen. Nothing may overlap, at rest or in motion (user, 2026-12-24).
- Logo disc and view changes (user, 2026-12-24): each view change flips the disc's direction once. It speeds up in the new direction (to 6 turns a second), eases down to idle speed and keeps that direction, hover included, until the next change (`spinDisc()`, `spinWithView()`). Between home, the grid and Play its speed follows the scroll's own easing; to and from Me it is a fixed .7s spin. Going back part-way keeps the current direction, as it is the same move reversed. A page load starts anticlockwise.
- Button shape (user, 2026-12-24): plain round ends (`border-radius: 999px`). Apple-style smooth corners were tried and turned down; do not bring them back.
- Bottom bar: Play, Show all projects, Me. A click flashes a glowing gradient stroke for 1 second (one full turn). The glow is its own filter, `#nav-glow` (exposure 0.7), brighter than the logo's.
- Background: no colour glow or blur (`glow` colours in `src/data/projects.js` are unused). A fine film grain (`public/grain.png`) sits on the black on every page, behind all content; it also hides banding in the glows. It moves in 8 jumps every .667s (`film-grain`, on `:root::after` / `html.dark::after`); still when reduced motion is on. Strength is halved with `opacity: .5`. Movement and strength approved (2026-12-23).
- Glows: `#logo-glow` (logo, exposure .10), `#button-glow` (buttons and search field, only while hovered or pressed, .075), `#nav-glow` (button click). Nothing glows at rest, the current page's filled button included (user, 2026-12-24). All mixed in sRGB.
- Carousel: a flat horizontal strip of 16:9 rounded cards. It bends while moving (`bendSlides()`, 12 slices a card), and each card follows the scroll with a slight delay (`driftSlides()`): gaps open by up to about 6% of a card width per place from the middle, the outer cards settling last. Neither with reduced motion.
- View changes (2026-12-24): home to the grid, home to Play and the grid to Play are the same move (`startRush()`, 1.7s), and so are the ways back, which shrink instead of grow. The grid to Play and back doesn't change size at all (user asked). Changes to or from Me are a plain switch. Pressing back or another view's button part-way turns it round from where it is (`motion`, `turn()`, `turnRound()`). Only translate, scale and a short blur are animated; the logo and buttons move on the cards' clock, starting from wherever they are (between the grid and Play they hold until the cut). Videos hold still during a move and start on landing, because a playing video halved the frame rate. The home strip returns to where it was left, with no nudge (user asked).
- Home to the grid (user asked, replaces each card becoming its own thumbnail): the home to Play move, but left to right, both going and coming back (`rush.way`). The grid returns to where it was left.
- Home to Play (user asked, replaces the dissolve): the bent strip speeds up right to left and grows; at top speed, slightly blurred (8px at most), it cuts to the clips, which carry on at the same speed, direction and rate of growth and glide to a stop. Going home runs left to right. Once past the cut, a wheel or drag takes over from the glide.
- Show all projects to Play (user asked): straight sideways at full size, no growing or shrinking; do not add it back. Otherwise the home to Play move (`startRush()`), with the grid's rows in place of the strip (`rush.near`), and the same in reverse. The rows are the same height on both pages, so they line up across the cut. With a search on, stills of every project follow in from behind (`fillGridRush()`), as the results alone would run out; the same on very wide screens.
- The bottom bar is centred by its margins and moved up and down with `translate` alone, in plain pixels. Do not move it with `bottom` or a `-50%` translate during a view change: the browser then paints it in the next view's place, over the thumbnails.
- Content (user, 2026-12-24, replaces the client-only split): Show all projects has exactly these 8, in this order (`GRID_PROJECTS` in `src/data/projects.js`): Berger Paints, Dropbox, Showreel 2025, Space, Animated reels, Karan showreel, Trisecure, Logo animations (user, 2026-12-25: one card for all logo animations; Adrush, Livsain and M11 Studio play inside it, their own pages open from home). Home has exactly these 11 (`HOME_PROJECTS`; user, 2026-12-25): Showreel 2025, Dropbox, Space, Berger Paints, Animated reels, Karan showreel, Adrush, Livsain, Trisecure, M11 Studio, Logo animations. Cred and Exploration have pages that nothing links to.
- Opening a card from the side of the home strip (user, 2026-12-25): it glides to the middle while the upright move begins (`rush.glide`, `rushTiming.lead` and `.glide` in `homepage.js`).
- A project (user, 2026-12-25, replaces the side-scrolling blocks): opens in the same page, from any card, and **scrolls down**, like Behance. Everywhere else still scrolls sideways. `.case-wall` is a native scroller between the logo and the buttons, so nothing passes under them; the layout is all CSS (`.case-*`), one centred column with `half` items in pairs. The wheel and keys work wherever the pointer is (`scrollCase()`). Nothing opens a pop-up (user, 2026-12-25). Between the media, `images` can hold `{ intro: true }`, `{ heading, text }` (with `links` for words that link), `{ quote }`, `{ row }` and `{ text }` (a short title).
- Into and out of a project (user, 2026-12-25): the same move as the others (1.7s, same easing, growth, blur and disc spin) turned upright: work rises going in and comes down going back. `rush.upright` in `startRush()`; the view being left rises out of the way and the project rises in behind it. **No other thumbnails may show in between** (user); the old fillers (`stackBelow()`, `sendAhead()`) are gone, do not bring them back. A `clip-path` window keeps the work off the logo and buttons. No wheel takeover from the view being left; during the landing the wheel moves the landing place. Home, grid and Play moves between each other stay sideways. Addresses are still `/projects/<name>/`; direct links, back and forward work.
- Animated reels (user, 2026-12-25): no GIFs, no packed grid, no pop-up. An open introduction, then ten numbered reels, **two side by side** with the pair in the middle (user, 2026-12-25; one per row on phones) and one space of 40px between them, under them and between text and film (`--reel-gap`, 32px on phones; wider than `--gutter` on purpose), each with only its title, description and main video, then the client's quote. `reel()` in `src/data/projects.js`, `ProjectTiles.astro`, `setUpReel()` in `homepage.js`, `.reel-*` in `homepage.css`.
- Logo Animations (user, 2026-12-25): a wall from side to side, Pinterest style, `--gutter` everywhere including the page edges: 2 columns, 3 from 1000px, 4 from 2200px. `wall: true` on the project; `wall()` in `ProjectTiles.astro` works out the places at build time, `.case-brick` in `homepage.css` uses them, no script. It has 38 logo animations: all 34 of the six Behance volumes and 4 more, each logo once. Items may be put in any order or added, the columns still end level: `wall()` moves items between columns until they nearly do, and the last one or two take up the rest.
- Thumbnails (user, 2026-12-25): each project on home and in Show all projects has its own Behance cover, **shown whole at full height, in the middle, never cropped**, with only the background at the sides carried on to make 1920 x 1080. **Never stretch or draw in a person** (user): Livsain, whose arms reach the edges, is the original cover scaled to fill instead (`thumb: 'images/home-posters/<slug>-thumb.webp'`), except Berger Paints, Space and Dropbox (the user's own choices) and Logo Animations (the blue Volume 003 cover, redrawn to say LOGO ANIMATIONS, with nothing else on it: no number, sticker, hashtag or year).
- One-video projects (user, 2026-12-25): Showreel 2025, Dropbox and Space have only what their Behance pages give as title, description and credits, and one main video in the reel player, no pop-up. Dropbox alone also keeps its 27 images and GIFs under the video. `plain: true` on the project. **Do not copy other Behance material in; the user says how each project is to be filled.**
- Font (user, 2026-12-25): **Chiron GoRound TC only, everywhere**, the logo's font. `public/brand/chiron-goround-tc.woff2` (74 KB, weights 200 to 900, Latin letters, punctuation and arrows) is cut from the user's installed font. Text in other scripts needs a new cut.
- Text sizes (user asked for a scale like Material's or Apple's): the `--display-*`, `--headline-*`, `--title-*`, `--body-*` and `--label-*` values at the top of `homepage.css`, from Material Design 3. Use those, not new sizes.
- Project text (user, 2026-12-25): title, description and credits never side by side. One column in the middle, each under the other, **all of it centred text** (user, 2026-12-25), the reels' too: number, title and description above the film, or beside it on a phone held sideways. Long descriptions show their first paragraph, the rest behind Read more (`.case-more`).
- Main videos (user, 2026-12-25): every project's main video has the reel player in the page: play/pause, position bar, volume, nothing else. That is any full-width video with `controls`, or a project's only video (`isFilm()` in `ProjectTiles.astro`, `.main-film`), or one marked `film: true`. `silent: true` leaves out the volume button on films with no sound (Adrush, Livsain, M11 Studio). There is no pop-up anywhere on the site.
- Reel player (user): every reel plays by itself, silent and looping. Play/pause, a position bar and a sound button sit on the video; clicking the video also plays or pauses. Sound only comes on from its button, one reel at a time, and goes off when the reel leaves the screen.
- Play (`#play`): a wall of 42 clips, Showreel 2025 first, then the 41 in `src/data/play.js`. Horizontal scroll only (user asked), with the grid's row sizes, speeds, easing and endless wrap (`layoutWall()`, `applyWall()`; shared `rowSizes()`, `glideTowards()`).
- **Media quality (user, 2026-12-25): as good as the originals, no visible loss.** Pictures are always the original. A video's light copy (`videos/light/`, `data-small`) plays only where it has a pixel for every pixel of the screen (`lightEnough()`), and only exists if it is lighter than the original. GIFs play as silent videos (`isGif()` in `src/data/media.js`), so the 22 Dropbox ones stop off screen.
- **After adding or changing a video or GIF: `npm run media:light`, then `npm run media:upload`.** The first (`scripts/make-light-media.mjs`) needs ffmpeg and `MEDIA_COPY="F:/mographman webiste revamp/ayush-portfolio-media"` for files that are only online, and lists what it made in `src/data/light-media.json`, which goes into git. The second (`scripts/upload-new-media.mjs`, `--check` to only compare) builds the site and adds the files its pages use and R2 lacks; it never replaces or deletes anything. A changed file needs a new name.
- Loading: a few videos at a time (4, on touch screens 2), those on screen first (`queueVideo()`). A project's stills load as they come near.
- Frame rate: Chrome draws the whole page at 30 frames a second while all videos on screen are slower than that. `keepPace()` plays a 2px, nearly transparent 120 fps clip (`public/brand/pace.mp4`) that prevents it. Do not remove it: Play drops from 59 to 30.
- Videos that fail or lose their connection load themselves again (`reviveVideo()`: six tries over about 30s, then when back online or, on Play, when the clip next comes near); a missing light copy falls back to the original. At most about 30 clips stay loaded, 16 on touch screens (`releaseClips()`), because phones limit open videos per page. The local server answers range requests, which looping needs; do not remove that (`localMediaPlugin()` in `astro.config.mjs`).
- Every video loops. Play clips behave like GIFs: silent, no controls, and nothing happens when they are clicked (user, 2026-12-25).
- Clicking any home card opens its project; coming back lands on that card. There is no nudge any more, as the move itself brings it back.
- Project grid: every thumbnail is 1920 x 1080 (16:9) and the same size (user, 2026-12-25), cropped to fill; never sized from its media. 2 rows, 3 on narrow screens, 1 on short ones. All 11 home projects have a still of their own (`thumb`), used on home and in the grid, so no clips play in the grid now. `gridCover` still works but nothing uses it.
- Endless scroll (all projects only): rows glide at different speeds, wrap without end, ease to a stop; wheel, arrows, drag, with momentum. Off while searching or filtering and with reduced motion, when the duplicate tiles it needs stay hidden (`data-out`). The arrow keys are left to the showreel while it is open. Modelled on `F:\mographman webiste revamp\Screen Recording 2026-12-22 233313.mp4`.
- Search: on the grid, Show all projects becomes a search bar. Categories (set in `src/data/projects.js`): Logo animation, Motion branding, Animated videos; Showreel. Only excluded tiles shrink; each tile keeps its own row and nothing overlaps (shrink, then rows move, then slide; returning tiles come from the side of the screen they belong to). Row changes are transforms (`rowMoves`), and videos of hidden tiles are paused. The categories open above the search bar and the thumbnails draw in to make room (`makeRoom()`, `--menu-room`), so nothing is covered.

### Main files

- `src/components/Site.astro` (the whole page, used by `src/pages/index.astro` and `src/pages/projects/[slug].astro`), `src/components/ProjectTiles.astro` (a project's text and media), `src/layouts/BaseLayout.astro`
- `src/data/projects.js` (projects, order, text), `src/data/media.js` (local file in dev if there is one, else R2)
- `public/js/homepage.js` (carousel, grid, search, Play, projects, views), `public/css/homepage.css`
- `src/scripts/brand-motion.js` (logo animation)
- `src/data/play.js` (Play clips). Their files are in the gitignored `videos/play/` and `images/play/`; dev serves them from there, production from R2.

### Open items

- R2 is up to date (2026-12-25): all 575 files the new site uses are online. The bucket `ayush-portfolio-media` belongs to the user's ayushinmotion Cloudflare account (not ayushsharma00765 or themographman). 618 files, 399 MB; the free plan has 10 GB, 1 million writes and 10 million reads a month, and **must not be exceeded** (user).
- **No duplicates or leftovers in R2** (user, 2026-12-25). Everything there is used by the live or the new site. 43 files (30.6 MB) are used only by the live site: remove them after the new site is published, not before, and ask first.
- Not yet confirmed by the user: the down-scrolling project page, its upright move, the 16:9 thumbnails.
- Sharper artwork wanted from the user: the Livsain cover (only an 808 x 632 copy was found, so it is a little soft) and the MPL logo animation (made from the Behance GIF).
- Filling the other projects from Behance: the user directs each one. Done: Animated reels, Showreel 2025, Dropbox, Space, Karan showreel, Berger Paints, Adrush, Livsain, Trisecure, M11 Studio and Karan showreel (the last six in full, in Behance's order). None waiting. All listed on https://www.behance.net/themographman.
- Animated reels: on Behance, reels 6 and 7 have the same description ("prioritize excellence, success will follow"), probably a copy-paste slip. Ask the user for the right one. Behance says the year is 2022 and the tools Illustrator and After Effects; the site says 2022-2023, After Effects and Premiere Pro (left as is).
- Not yet confirmed by the user: the new Animated reels page.
- The media address (`PUBLIC_MEDIA_URL`) is R2's `r2.dev` one, which Cloudflare slows down under load and does not cache; it recommends a custom domain for a live site. Worth doing before Play goes live, as it loads many clips. Not raised with the user before 2026-12-24.
- Is Berger Paints client work? It is marked Case Study and is still on home and all projects.
- On very wide screens (5120px) the same thumbnail can show twice at once in the endless grid.
- Publish to mographman.com.
- Approved on screen (2026-12-23): delayed follow, grain, glows, return to home without jerk, tablet spacing.
- Play clips the user may want to drop: the MTV logo clip that swears, and one of the two near-identical Garden Atelier clips. No answer yet.
- Not yet confirmed by the user, from 2026-12-24: the left-to-right move between home and the grid (the way back also runs left to right, as the request read), the grid to Play move without scaling (the short blur at the cut was kept), the bottom buttons no longer jumping, the spacing pass, the category menu making room, and the logo disc's spin.
- Not yet confirmed, older: card opening and nudge, the 25% stronger bend and offset, the larger header, logo tap and hold on a real device.
- Endless scroll: approved by the user as matching the recording (2026-12-22); touch drag untested.
- Try on a real phone, iPad and Safari, including touch drag and scroll smoothness.
- Filtered rows can be uneven, because tiles never change rows.
- No GIF cover has been tried yet.
- Unused: `public/brand/switzer.woff2` (the old font), `public/css/theme-wave.css`, `public/emoji/`, `images/trisecure/website.webp`, and the old project layout: `public/css/style.css`, `public/js/project-page.js`, `site.js`, `home.js`, `projects-data.js`, `vendor/simple-player.js`, `src/scripts/smooth-corners.js`. Kept on disk; ask before deleting.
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
- Code review of the whole branch: two bugs fixed in `675428f` (duplicate tiles piled up with reduced motion; arrow keys scrolled the grid behind the open showreel).

### Release status

- Committed (`23ded07`, `c0c86d3`, `e766eb1` and this log update) and pushed to `revamp/design-pass-02`. Not merged or published. Details and verification are in the entries above.

## 2026-12-23 · Code review fixes

### Show all projects

- With reduced motion on, the duplicate tiles for endless scroll no longer pile up at the top left of the grid; they start hidden (`data-out`).
- With the showreel open over the grid, the left and right arrow keys are left to the video instead of scrolling the grid behind it.

### Verification and release

- Checked at 1280x720, 820x1180 and 390x844, with and without simulated reduced motion: copies hidden only with reduced motion, all 8 projects visible, arrows not intercepted while the showreel is open and still moving the grid after it closes. Production build passed. Key presses were scripted; seeking by hand, real devices and Safari not tried. Committed as `675428f` and pushed to `revamp/design-pass-02`; not merged or published.

## 2026-12-24 · Play wall, client and personal work split

### Play

- Play was a showreel pop-up; it is now its own view with every video and GIF from the user's Drive folder `Play` (41; the still `Raven.jpg` was left out because the user asked for videos). First built with vertical columns, then changed to horizontal rows at the user's request.
- Clips were converted to a light wall version (20 MB in all) and a full version, and load only when near the screen.

### Homepage and Show all projects

- Client work only: Showreel 2025 and Exploration removed. Two sets of grid copies instead of one, so the endless scroll still fits with 6 projects.

### Project pages

- Compared with the live site: all project text and media were already identical, and all 16 live Exploration clips are the Drive ones. Nothing had to be copied. Only the previous/next links changed, to skip personal projects.

### Verification and release

- 1280x720, 1920x900, 768x1024, 812x375 and 375x812: both match cuts stepped every 20ms with no clip crossing another or touching the logo or buttons; no gaps while scrolling; no page scroll. Wheel, mouse drag, arrow keys and opening a clip tried at 1280x720. Reduced motion simulated: ordinary sideways scroll, stills only. Production build passed.
- Not watched at full speed. Touch, Safari and real devices not tried. R2 bucket contents could not be listed (Cloudflare login expired), so media not used by the live site was not looked for. Local only; not committed, uploaded or published.

## 2026-12-24 · View changes made consistent

### Homepage, Show all projects and Play

- Home to Play: replaced the thumbnail dissolve with a speeding-up scroll and match cut, as the user described. Same direction, on-screen speed and rate of growth on both sides of the cut.
- Home to the grid: same match cut idea, rebuilt on translate, scale and clipping instead of left, top, width and height.
- Both now run backwards for the way home and can be turned round part-way. Before, a second click jumped to the end.
- Cards are paired as a group, so none pass through each other. Other thumbnails no longer slide over the cards or each other.
- Videos hold still during a move and start on landing. In the test browser any playing video dropped the page to 30 frames a second; the moves now run at 60.
- Layout, sizes and content are unchanged.

### Verification and release

- Stepped frame by frame at 1280x720, 1920x900, 768x1024, 375x812 and 812x375, both directions: cards never touch the logo or buttons; landing within 0.5px; home position kept; no page scroll. Where two rows part, corners overlap by a sliver of 1 to 2px for a moment on the larger sizes.
- Live at full speed at 1280x720, 768x1024 and 375x812, including turning back part-way. Real click on Play, wheel during the glide, a filtered grid, switching from Play to the grid mid-move, and simulated reduced motion (plain switch) at 1280x720. Production build passed.
- The first time Play opens, there is one wait of about 0.1s at the very start while clips load. The first few frames of a return can run slow while the browser lets go of the videos.
- Not tried on a real phone, tablet or Safari. Local only, not committed or published.

## 2026-12-24 · Motion performance pass

### Show all projects

- Search and categories: thumbnails changing rows now move with a transform instead of `top`. Same path and timing.
- Fixed: videos of thumbnails hidden by a search kept playing unseen (15 playing with one project showing; now 1).

### Logo

- The resting glow is drawn on the disc and turns with it, instead of being filtered around it as it spins. While the logo plays, the glow covers the whole drawing as before.

### Reviewed and left alone

- Carousel, endless scroll, Play wall and film grain already follow the rules. A real scroll through Play with 10 videos playing had 2 slow frames in 63.
- The search bar still animates `width`, and the Play transition blurs a large area (8px at most) for a moment: small or short, and the blur is what the user asked for.

### Verification and release

- Filtering compared before and after at 1280x720, 768x1024 and 375x812: 1,080 values each (position and width), largest difference 0.1px. Changing the search mid-move causes no jump. Logo pixels match apart from the grain; hover and return looked right at 1280x720.
- Typing a search with real keys at 1280x720: 7 slow frames in 42 the first time, 0 in 50 when clearing it. All view changes still land. Production build passed.
- Not tried on a real phone, tablet or Safari. Local only, not committed or published.

## 2026-12-24 · Even spacing, no overlaps, logo spin

### Home, Show all projects, Play and Me

- Gaps between home cards were 6 to 10.6px and between buttons 9px; both are now 10px (`--gutter`), like the grid and Play. On phones the button row keeps 10px from the screen edges, and "Search projects" fits in full (it was cut off).
- Me is centred on the screen, with the logo and buttons in the same bands as the grid and Play. It was pinned to the top. Social links are 10px apart (was 12px).
- The search categories covered the bottom thumbnails. The thumbnails now draw in to make room for them (250ms), keeping the same projects in view.
- Home to the grid: rows finish parting a little sooner and cards move sideways a little later (`gridCutClocks`: upright 0 to 500, sideways 320 to 860), which removes the last corner overlaps on larger screens. The total is still 860ms.
- Leaving the grid while the categories are open or closing, or part-way through a search, no longer makes thumbnails collide. Leaving a filtered grid had an older overlap too: cards that were filtered out now come in only from a side with a clear path, or are uncovered in place.
- On short screens the opened Play clip hides the logo and buttons behind it, because there is no room to clear them.
- The logo disc spins up with every view change and flips direction once each time (user asked). Top speed is limited to 6 turns a second; matching the strip's real speed would be about 50, where the colours appear to stand still.

### Project pages

- Checked for the first time at desktop, tablet and phone sizes: no overlaps and no sideways scroll on the six client pages. Showreel 2025 and Exploration were not checked.
- Animated Reels and Cred: rows of reels were 24px apart on desktop and 10px on phones; now 10px everywhere. The text keeps its spacing.

### Verification and release

- Measured at 1280x720, 1920x900, 768x1024, 375x812 and 812x375, and spacing also at 360x740 and 320x568.
- View changes were stepped frame by frame from different cards, scroll positions and categories, and run live, including turning back part-way: no visible overlap between cards, or with the logo, buttons or category menu.
- The disc was measured on every change: one flip each, ending at idle speed. Production build passed.
- Not tried: a real phone or tablet, Safari, or the on-screen keyboard with the categories open.
- Local only, not committed or published. The R2 upload is still to do.

## 2026-12-24 · Smooth button corners

### Home, Show all projects, Play and Me

- Every button had plain semicircle ends, which meet the straight sides abruptly. The curve now starts earlier and eases in (Apple-style). Sizes, gaps, borders, colours and glow are unchanged.
- Covers the bottom bar, the click stroke, the search field, the category buttons, Get in touch and the player's Close button. Project pages have no rounded buttons. Cards and the category panel were left as they were.

### Verification and release

- Looked at enlarged at 1280x720, and at 768x1024 and 375x812 with the categories open; Me at 375x812. The Close button was only checked by its computed style. No console errors; production build passed.
- Not tried: a real phone or tablet, or Safari and Firefox. Where `corner-shape` is missing, the old round ends show.
- Local only, not committed or published.

## 2026-12-24 · Smooth button corners reverted

### Home, Show all projects, Play and Me

- The user did not want the smooth corners in the entry above. All buttons, the click stroke, the search field and the category buttons have their plain round ends back.
- `homepage.css` matches the copy taken just before that change; the spacing, overlap and logo work is untouched.
- Found while checking: with the categories open, narrowing the window or turning a phone wrapped them onto more rows, which covered the bottom thumbnails. Their room is now measured again whenever their size changes (`homepage.js`, `ResizeObserver` on `.finder-menu`).

### Verification and release

- Checked at 1280x720, 768x1024 and 375x812. Production build passed. Not tried on a real device.
- Local only, not committed or published.

## 2026-12-24 · Glow only on hover, click and spin

### Home, Show all projects, Play and Me

- The bottom buttons and search field no longer glow at rest (user asked). The same glow shows while hovered or pressed, and the 1-second click flash is unchanged.
- The logo no longer glows at rest. It glows while its disc spins up for a view change (in over 200ms, out over 350ms once it is back at idle speed), and while its hover animation plays.
- "Rotates" was taken to mean the fast spin on a view change, as the disc always turns slowly.
- With reduced motion there is no spin, so the logo only glows on hover or focus.

### Verification and release

- At 1280x720, 768x1024 and 375x812: no glow at rest on the views tried, and the logo's glow came and went with each change. At 1280x720: hover on a button, the logo and the search field, and a real click. A logo tap was simulated at 375x812. No console errors; production build passed.
- Not tried: a real phone or tablet, Safari, or reduced motion.
- Local only, not committed or published.

## 2026-12-24 · Buttons no longer jump, and Show all projects to Play

### Show all projects to home

- The bottom buttons jumped up over a thumbnail at the start of the move home (user's screenshots). The page measured them in the right place, but the browser painted them at home's height; it was reproduced in screenshots at 2560x1300.
- The bar's place came from `bottom` plus a `-50%` translate, and both changed while it was animated. It is now centred by its margins and raised with a pixel `translate` only (`homepage.css`, `readChrome()`, `startGridCut()`, `drawRush()`). Its resting place is unchanged on every view.

### Show all projects and Play

- Going between them was a plain switch. It is now the home to Play move (user asked): the rows speed up right to left, grow and blur slightly, cut at top speed to the clips, and glide to a stop. Play back to Show all projects is the same in reverse, and the grid returns to where it was left.
- Found and fixed while checking: the growing rows gave the page a scrollbar, which pushed the buttons up 15px; on phones they reached 3px into the buttons; and the "No projects match" line was run over by the thumbnails.

### Verification and release

- Every frame checked for overlap at 1920x975, 768x1024, 375x812 and 812x375: grid to Play and back, turned round part-way, with a search on, with the categories open, and part-way through a search. At 2560x1300 and 1280x720: the plain moves and turning round. Home to the grid and home to Play were rechecked at all six sizes.
- Painted frames looked at: grid to home at 2560x1300; grid to Play at 2560x1300, 1920x975, 1280x720 and 375x812. A real click on Play, a simulated wheel before and after the cut, and switching to a third page mid-move at 1280x720. Buttons at 320x568, a simulated keyboard lift, and the logo disc turning the other way once per change. No console errors; production build passed.
- Simulated reduced motion: all these changes stay plain switches, with no movement of the rows.
- Not tried: a real phone or tablet, or Safari and Firefox.
- Local only, not committed or published.

## 2026-12-24 · Home and Show all projects: the Play move, left to right

### Home and Show all projects

- The 860ms move where each card became its own thumbnail is replaced by the home to Play move (user asked): the strip speeds up, grows and blurs slightly, cuts at top speed to the rows, and they glide to a stop. It runs left to right in both directions. Coming back, the rows shrink and cut to the strip, as from Play.
- `startRush()` now works between any two of home, the grid and Play (`near`, `far`), with the direction in `way`. `startGridCut()` and its helpers are gone. That version was never committed; it is saved as `F:\mographman webiste revamp\backups\cards-to-thumbnails-2026-12-24.patch` (against commit 675428f).
- The rows return to where they were left; they no longer line up with the home card.

### Show all projects, leaving for home or Play

Found and fixed while checking:

- On phones, leaving with the categories open, or turning back during a search, dropped the buttons 17px in one frame. They now glide from where they are.
- Leaving while a search was still being cleared made thumbnails jump and overlap. They now freeze first (`holdFilter()` runs before anything is measured).
- Leaving with the categories open and the results scrolled along shifted the thumbnails for one frame.
- The "No projects match" line could widen the page as it moved right. `.projects` is now positioned, so it is clipped with the rest.

### Verification and release

- Every frame checked for overlap, page widening and button jumps at 2560x1300, 1920x975, 1280x720, 768x1024, 375x812 and 812x375: all six moves between home, the grid and Play. Turning back early and late at those sizes and 5120x1440.
- Leaving for home with the categories open, with a search on, with no results, with results scrolled along, and part-way through a search: 1920x975, 768x1024 and 375x812. The same leaving for Play: 375x812 only.
- Painted frames looked at: 2560x1300 both ways, 1280x720 and 375x812 going to the grid. At 1280x720: a real click on Show all projects, a simulated wheel before and after the cut, switching to a third page mid-move, and the logo disc turning the other way once per change. Simulated reduced motion stays a plain switch. No console errors; production build passed.
- Not tried: a real phone or tablet, or Safari and Firefox.
- Local only, not committed or published.

## 2026-12-24 · Show all projects and Play: no change of size

### Show all projects and Play

- The rows no longer grow or shrink between the two pages (user asked). They travel straight across, right to left into Play and left to right back, and keep the same height and vertical position across the cut. Speed, timing (1.7s), match cut and the short blur at the cut are as before.
- `nearZoom` is 1 when the near view is the grid, which makes `farZoom` 1 too. The trimming that kept growing rows off the logo and buttons is gone, as nothing grows.
- Rows now reach 20px past the screen edges on the page being left as well, so the blur doesn't darken them there (`openEdges(leaving)`).
- On phones, leaving part-way through a search put the logo about 2px into the rows. The logo and buttons now hold their place until the cut and settle after it (`settled` in `drawRush()`).
- Left as it is: leaving with the category menu open, the rows return to full height as the menu closes; leaving within a moment of closing it during a search, they do so at the cut.

### Home

- No change intended. Going to and from the grid and Play was rechecked.

### Verification and release

- Every frame measured for row height, vertical position, direction, gaps, overlap and page widening. Show all projects to Play and back, turning back early and late: 5120x1440, 2560x1300, 1920x975, 1280x720, 768x1024, 375x812 and 812x375. One height and one position throughout, gaps 10px, no overlap.
- Leaving with the menu open, a search on, no results, and part-way through a search: 375x812, 768x1024 and 812x375 on the final code; 1920x975 before the logo and button change.
- Home to and from both pages: 1920x975, 768x1024 and 375x812. Painted frames looked at: 1920x975 and 375x812 into Play. No console errors; production build passed.
- Not tried: a real phone or tablet, or Safari and Firefox.
- Local only, not committed or published.

## 2026-12-24 · Day summary

### What changed today, in order

- Play: a wall of 42 looping clips (Showreel 2025 and 41 from the user's Drive folder), in place of the showreel pop-up. Horizontal scroll only, with the grid's layout and motion.
- Client and personal work split: home and Show all projects are client work only; everything else is on Play.
- Home to Play: a speeding-up scroll with a match cut and a short blur, in place of the dissolve.
- Performance pass on search, hidden videos and the logo's glow.
- Even 10px spacing everywhere, no overlaps at rest or in motion, and room made for the search categories.
- Logo disc spins up with each view change and flips direction once.
- Smooth button corners tried and reverted.
- Glow only on hover, click and spin.
- Bottom buttons no longer jump on the way back to home.
- Show all projects to Play: the home to Play move, in place of a plain switch.
- Home and Show all projects: the same move, left to right both ways, in place of cards becoming their thumbnails.
- Show all projects to Play and back: no longer changes size.

### View changes as they stand

| From | To | Direction | Size |
| --- | --- | --- | --- |
| Home | Show all projects | Left to right | Grows |
| Show all projects | Home | Left to right | Shrinks |
| Home | Play | Right to left | Grows |
| Play | Home | Left to right | Shrinks |
| Show all projects | Play | Right to left | No change |
| Play | Show all projects | Left to right | No change |
| Any | Me, and back | Plain switch | No change |

All six moves take 1.7s, with a match cut and a short blur at top speed. With reduced motion they are plain switches.

### Release status

- Nothing from today is committed, pushed, uploaded to R2 or published. Details and verification are in the entries above.
- Checked in the desktop preview browser at desktop, tablet and phone sizes only. Still to try: a real phone and tablet, Safari and Firefox.

## 2026-12-24 · Play: clips no longer freeze

### Play

- Fixed: some clips stopped on one frame and never moved again (user report, with a screenshot). Two of them, The Garden Atelier emblem and Leaf heart, looked like empty coloured cards because their first frame is blank.
- Cause: the local dev server ignored range requests and gave no file size, so Chrome could not rewind a clip or pick up a dropped one ("data source error"), and the page never tried a failed clip again. R2 does answer range requests (checked on the showreel file).
- `astro.config.mjs`: the local media server now answers range requests, gives sizes, and closes files when the browser hangs up.
- `public/js/homepage.js`: a failed video loads itself again (`reviveVideo()`), on Play, in the opened clip and in Show all projects. Videos also start again when the page returns from the background.
- Play lets go of clips far off screen past 30 loaded (`releaseClips()`). A released clip shows its still, then starts from the beginning when it comes back.

### Verification and release

- Whole wall, headless Chrome with touch emulation on the small sizes: every one of the 42 clips started, played past its end and carried on at 1920x975, 768x1024, 375x812 and 812x375. No errors. At 1920x975 two clips paused 1.1s when the test itself skipped ten clips to near their end at once, then looped as normal; an earlier pass in the preview browser had no pause over 1s.
- Home, Show all projects, Play and Me in turn, opening and closing a clip, and videos stopped as a phone would: 1280x720 and 375x812. All clips on screen were moving again each time.
- Simulated at 1920x975: a clip whose download failed twice recovered by itself; clips that failed offline were playing about 0.3s after coming back online; a clip that can never load stops being asked for.
- Production build passed.
- Not tried: a real phone or tablet, Safari or Firefox, or Play from R2 (the clips are not uploaded yet).
- Local only, not committed or published.

## 2026-12-24 · Eleven projects, and projects open sideways

### Show all projects

- The 11 projects and order the user listed. New entries: Karan showreel, Adrush, Livsain, M11 Studio, Trisecure. Showreel is back as a search category.

### Projects

- Clicking any project makes the same sideways move as the other views, into a horizontal layout. The old project layout is no longer used (user asked). Titles, descriptions and credits were kept.
- Rows end together and nothing overlaps. Media is shown whole, except where a single 16:9 item is slightly too wide for the screen: up to about 7% is trimmed at the sides (tablet held sideways, two pictures on a phone). Opened full size it is whole.
- Files the old layout cropped now have their true shape in `projects.js` (showreel, three Dropbox photos, T-Series).
- The page no longer nudges when returning home.

### Trisecure

- Follows https://www.behance.net/gallery/202577279/Trisecure-Visual-Identity-Design item by item: film, title and introduction, scope and credits, then Brand Attributes, Colour Composition, Typeface Selection and UI Design text where each sits between the images, ending with the Thanks For Viewing banner. Behance's wording, with one stray "; " removed from the colour text.
- Media comes from the user's own originals in `C:\Work\Personal\Trisecure animation`, except the business card wall, downloaded from Behance. The tall website picture is split into its three parts (laptop, layout grid, social posts), in the same order, as it was tiny in one piece.

### Verification and release

- Headless Chrome at 1280x720, 1920x975, 2560x1300, 768x1024, 1024x768, 375x812 and 812x375: opening Trisecure from the grid, scrolling to the end, opening an image and the film, back, forward, home, a home card, and turning back part-way. No errors, no tile over another or under the logo and buttons during the grid to project move, and the grid came back to the same spot.
- All 13 projects by direct link at 1280x720, 1920x975, 768x1024, 1024x768, 375x812 and 812x375; three of them at 2560x1300. Order right, 10px gaps, no text cut off.
- Real mouse click, film with sound, mouse drag and reduced motion at 1280x720 and 375x812.
- With several browsers running at once, a clip was sometimes not playing within 7s. It was a different clip each time and most played on a rerun; the test machine's load is the likely cause, not proven.
- Production build passed.
- Not tried: a real phone or tablet, touch swipes, Safari or Firefox, or the new media from R2.
- Local only: not committed, uploaded or published.

## 2026-12-25 · Animated reels: everything from Behance

### Animated reels

- Follows https://www.behance.net/gallery/198949941/Animated-Reels in the side-scrolling bento layout: title, introduction, scope and credits, then the ten reels in order, then Apeksha Gupta's photo and quote.
- Each reel has its title and description (Behance's wording in sentence case, with small slips corrected, such as "ack" to "lack"), the reel, and its bento animation.
- The nine bento GIFs and one bento video sit on a bright blue board on Behance. Each panel is cut out as a clip of its own (39 clips, silent, looping MP4 with a still), so they form the grid on the black page. The blue is gone, corners included.
- Finding ideas, Client and Goldilocks zone had no sound and were 720p on the site. They now use the user's 1080p originals with sound, under new names (`*-sound.mp4`). The old files on R2 are untouched.
- Originals: `C:\Work\Client\Apeksha gupta`. The Goldilocks bento came from there, as Vimeo refuses downloads; the GIFs and pictures came from Behance.
- A hairline shows the edge of each clip on this page only, as many are as dark as the page. Reel titles and descriptions are larger than other panel text.

### All projects

- Fixed: opened by a direct link, a project's first clips sometimes stayed frozen until the page was scrolled. `play()` could run before the clip had its address, which cancelled it; `playCaseVideos()` now loads the clip first.

### Verification and release

- Headless Chrome, whole page: 1440x900, 768x1024, 375x812 and 812x375; parts of it at 1920x975 and 1024x768. No overlap, cut-off text, cropping or errors, order right, and every clip checked was moving.
- From Show all projects at 1280x720, 768x1024 and 375x812: the project opens, a reel opens with sound and controls, back returns to the grid.
- After the frozen clip fix: five loads in a row at 1440x900 and 768x1024 started every clip on the first screen (at 375x812 the first screen is all text).
- Dropbox and Trisecure (first third) at 1440x900 and Cred (first half) at 375x812 still lay out and play properly. Production build passed. Both checked again after the fix.
- Not tried: a real phone or tablet, touch swipes, Safari or Firefox, or the new media from R2.
- Local only: not committed, uploaded or published.

## 2026-12-25 · Animated reels: spaced out, main videos only

### Animated reels

- User feedback: the text was squeezed, the grid felt thrown together and the ten reels ran into each other; no pop-up; remove all the GIFs. The bento layout from the entry above is gone, with its `chapter` code and styles.
- Each reel is a large number, the title and the description beside its video, or above it on an upright phone, with 72 to 200px before the next one. The text has no cards behind it and is larger.
- The videos have their own player on the page (see Start here). Left and right arrow keys on the position bar move 5 seconds.
- The 39 bento clips and their stills were moved out of the site, to `F:\mographman webiste revamp\backups\animated-reels-bento-2026-12-25`, so they will not be uploaded.
- With reduced motion on, reels wait for the play button.

### Verification and release

- Headless Chrome, all ten reels: 1920x975, 1440x900, 1024x768, 768x1024, 390x664, 375x812, 360x640 and 812x375. Nothing cut off, every reel started by itself, silent. Pause (and staying paused), clicking the video, both ways on the position bar, sound, and dragging without pausing all worked, with no pop-up.
- With four browsers and a build running at once some reels had not started within 1.8s. With one browser all ten were already moving when they came on screen.
- Opening from Show all projects and going back: 1440x900 and 375x812. First third of Trisecure (1440x900) and Dropbox (768x1024) unchanged. Production build passed.
- Not tried: a real phone or tablet, touch swipes, dragging the position bar by touch, reduced motion, Safari or Firefox, or the new files from R2.
- Local only: not committed, uploaded or published.

## 2026-12-25 · Projects scroll down

### Show all projects

- Every thumbnail is now 16:9 and the same size. Animated reels had an upright cover, so it got a new 1920 x 1080 one made from reels 1, 2 and 9: `videos/animated-reels/cover-1920.mp4` and `images/animated-reels/cover-1920.webp`.

### Project pages

- Projects scroll down instead of sideways, all of them, not only Animated reels. The JavaScript that packed and moved the side-scrolling blocks is gone.
- Text is set openly in columns rather than in panels.

### Transition

- Opening and leaving a project uses the same move as the other views, turned upright. The sideways moves were not changed.

### Verification and release

- Headless Chrome. Move: from the grid at 1440x900 and 375x812, from home at 1440x900 and 768x1024, from Play at 1440x900, each in, back and turned round part-way. 1.7s, one direction only, no sideways movement, and at least 13px kept from the logo and buttons in every frame.
- Pages: Animated reels at 1920x975, 1440x900, 1024x768, 768x1024, 375x812 and 812x375; Trisecure at 1440x900, 768x1024 and 375x812; Dropbox at 1440x900 and 768x1024; Cred and Exploration at 1440x900 and 375x812; the others at 1440x900. Nothing cut off or overlapping, and every video played. Exploration's `disc1-loop-music.mp4` was still in one phone run under load and played when repeated.
- Thumbnails 16:9 at 1440x900, 768x1024, 375x812 and 812x375. Searching keeps the thumbnails 16:9 with no overlap at 1440x900 and 375x812, and opening a result and going back works. Reel player, keys, finger swipes (simulated) and reduced motion work. Production build passed.
- The first move into a project sometimes stutters (worst frame 200-317 ms, seen from home, the grid and Play; repeats from home and Play ran at a steady 60 a second). Probably thumbnails loading; the cause was not confirmed.
- Not tried: a real phone or tablet, Safari, Firefox, and the move from Play on small screens.
- Code from before this change is in `F:\mographman webiste revamp\backups\*-before-vertical-2026-12-25.*`.
- Uncommitted, not uploaded to R2, not published.

## 2026-12-25 · One-video projects

### Showreel 2025, Dropbox, Space and Karan showreel

- Text replaced with the user's Behance descriptions, word for word. Titles follow Behance: Animation for Dropbox Keynote, IntoSpace - Motion Video, Karan's Showreel. The scope, year, role line and short lead are no longer shown on these pages.
- Behance has no formal credits for the two showreels, so theirs are the maker and music named there, plus the client for Karan. Behance names Kuber Chopra as creative director of a project shown in Karan's reel, not of the reel, so that is not in the credits.
- The videos already on the site were kept: same length and shape as the ones on Behance (compared by those, not frame by frame).
- Dropbox's 27 images and GIFs were already the ones on Behance, in its order.

### Verification and release

- Headless Chrome at 1440x900, 768x1024, 375x812 and 812x375: nothing cut off or overlapping, every video plays. Player (play, pause, position, sound, loop, muted at first) at 1440x900 and 375x812. Production build passed.
- With three browsers loading at once, the Dropbox video did not load; alone it starts in about 1 second. Probably the `r2.dev` address slowing down, which is already under Open items.
- Not tried: real devices, Safari, Firefox.
- Text and media lists from before are in `F:\mographman webiste revamp\backups\projects-before-one-video-2026-12-25.js`. No media was deleted. Uncommitted, not published.

## 2026-12-25 · One font, type scale and stacked project text

### Whole site

- Chiron GoRound TC replaces Switzer for all text, the search field included. It loads early and text waits for it, so no other font shows first. Text inside the videos and images is artwork and was not touched.
- Text sizes come from Material Design 3's type scale. Buttons and search keep the sizes the user set earlier.

### Project pages and Me

- Title, description and credits are stacked in one column instead of three side by side. Titles went from 72px to 45px (36px on phones), reading text from 18px to 16px and lighter, reel numbers from 120px to 57px.
- Descriptions of more than one paragraph are folded after the first. No text was removed.
- The reels' text and film share the same column edges as the introduction.
- Me uses the same sizes.

### Verification and release

- Headless Chrome reported Chiron GoRound TC for every letter on home, the grid, Play, Me, Animated reels, Trisecure and Dropbox at 1440x900, 768x1024 and 375x812.
- Layout checked at 1440x900, 768x1024, 375x812, 812x375 and, for the buttons and Me, 390x664, 360x640 and 320x568. Nothing cut off or overlapping. Read more works by click and keyboard. The move into and out of a project is unchanged. Production build passed.
- Not tried: real devices, Safari, Firefox.
- Earlier versions are in `F:\mographman webiste revamp\backups\` (`*-before-chiron-*`, `*-before-type-scale-*`). Uncommitted, not published.

## 2026-12-25 · Even gaps in Dropbox

- The main video had 48px more space under it than the other media. Removed (user asked): every gap between media is `--gutter` (10px).
- Measured in headless Chrome at 1440x900, 768x1024 and 375x812. Uncommitted, not published.

## 2026-12-25 · Zupit clip without blue lines

- Logo animations: the All Zupit clip had two blue strips, 2px tall, in the file itself, at the top and bottom edges of every frame. `videos/logo-animations/all-zupit-clean.mp4` is a copy with the green background drawn over those rows. The old file is still on R2.
- No blue left in any of its 97 frames; the rest of the picture matches the old file. The Zupit clip on Play is a different file and has no such lines.
- Checked in headless Chrome at 1440x900, 768x1024 and 375x812. **Upload the new file to R2 before publishing**, or the clip will be missing online. Uncommitted, not published.

## 2026-12-25 · Centred project text, no pop-ups

### Project pages

- All text in every project is centred, as are the credits. In Animated reels the number, title and description moved from beside each film to above it, so the films are centred too.
- The pop-up is gone from every project. Berger Paints, Trisecure, Cred, Adrush, Livsain and M11 Studio now have the in-page player the reels have. Other clips and images do nothing when clicked.
- On Exploration (a page nothing links to) five clips have sound that could only be heard in the pop-up; they now play silent.

### Verification and release

- Headless Chrome, all 13 projects at 1440x900, 768x1024 and 375x812: every text centred. No click opened anything, and play, pause, forward, back and volume worked on each main video, tried at one to three sizes each.
- Not tried: real devices, Safari, Firefox.
- Earlier versions: `backups\homepage-before-centred-text-2026-12-25.css`, `homepage-before-no-popup-2026-12-25.js`. Uncommitted, not published.

## 2026-12-25 · New thumbnails, Cred's category

### Home and Show all projects

- Berger Paints (paint buckets) and Space (wallet) use the stills the user supplied, in place of a playing clip. Berger's was already 1920 x 1080. Space's was 808 x 632: scaled to full height, its flat background carried on to the sides, nothing cut off.
- Dropbox: the same event photo, cropped closer so the stage is centred and less of the dark audience shows. The CSS zoom it used before is gone.
- Cred is in the Animated videos category. It is still not in Show all projects, the only place categories show; the user was asked whether to add it.
- The early load of the first home image no longer points at the live site while developing.

### Verification and release

- Headless Chrome at 1440x900, 768x1024 and 375x812: all three show the new files at 16:9 on home and in the grid. Production build passed.
- Uncommitted, not published. The new files must be uploaded to R2 first, or these thumbnails will be missing online.

## 2026-12-25 · One card for logo animations

### Show all projects

- The Logo animation category shows one card, Logo Animations, which holds 31 clips. The Adrush, Livsain and M11 Studio cards are gone; their animations were already in it.
- Trisecure is a full branding project and not in that collection, so its card stays, under Motion branding only.

### Verification and release

- Headless Chrome at 1440x900, 768x1024 and 375x812: eight projects in the grid, one under Logo animation, Berger Paints and Trisecure under Motion branding; pages still open. Production build passed.
- Not tried: real devices, Safari, Firefox. Searching "Adrush", "Livsain" or "M11" no longer finds a card.
- Earlier version: `backups\projects-before-one-logo-card-2026-12-25.js`. Uncommitted, not published.

## 2026-12-25 · Clicked card to the centre, home's 11 projects, Berger Paints filled

### Home

- A project clicked at the side of the strip glides to the middle in 0.5 s; the rise starts as it arrives, then runs as before. Opening from a side card takes 0.25 s longer (1.95 s); the middle card is unchanged at 1.7 s. Turned back part-way, the strip rests on that card.
- The strip shows the 11 projects the user listed, in that order. Cred is off.
- Covers: Showreel 2025 uses the finished title (it was a half-built frame). Karan, Adrush, Livsain, Trisecure and M11 Studio have the same frames at 1920 x 1080 (were 720 wide).

### Berger Paints

- Title, description, credits and main film unchanged at the top. Below, everything from the Behance project in its order: pictures, clips and text. Its opening paragraph and film are not repeated, as they are the ones at the top.
- Clips are made from the user's originals in `C:\Work\Personal\berger paint` as silent MP4 loops, in place of GIFs; "Thank you" is made from its GIF. Pictures come from Behance, as WebP.

### Animated reels and credits

- The same space between a film and the next number as between text and film: 40px, 32px on phones (was up to 200px).
- Credits have columns of one width, so the middle one is truly in the middle, on every project. On phones they stack.

### Verification and release

- Headless Chrome. The glide, frame by frame: 2560x1300, 1440x900, 768x1024 and 375x812, from both sides, turned back early and late: gaps constant, no jumps, card centred before the cut. Berger Paints scrolled end to end at 1440x900, 768x1024 and 375x812: all media loads, gaps 10px. Credits on 12 projects at the same three sizes. Production build passed.
- Not tried: real devices, Safari, Firefox. Uncommitted, not published; new media must be uploaded to R2 first.
- Earlier versions in `backups\`: `homepage-before-card-to-centre`, `homepage-before-even-reels`, `projects-before-berger-behance`, all 2026-12-25.

## 2026-12-25 · Behance covers, the logo wall, reels in pairs

### Home and Show all projects

- New stills, 1920 x 1080: Showreel 2025, Animated Reels, Karan showreel, Adrush, Livsain, Trisecure, M11 Studio and Logo Animations. Berger Paints, Space and Dropbox keep theirs.
- Adrush, Trisecure and M11 Studio come from the full-size pictures behind the Behance covers, cut to 16:9; Karan's was already 16:9. Showreel 2025: the paper is carried on at both sides. Livsain: cut to 16:9 from the 808 x 632 cover with the logo kept.
- Animated Reels: the grid is carried on at both sides, and the stickers the cover cut off at its edges are completed; one ring that could not be is replaced by the cover's coral star.
- Logo Animations: the blue Volume 003 cover redrawn (paper, grid, rounded letters, orange 2022 sticker), saying Logo Animation instead of a number.

### Logo Animations

- Eight logo animations added, so all 34 of the six Behance volumes are in, 39 in total: MPL, JDM Junkies, Tint Studio, K-star, Ayushinmotion, Rise, Threads, DC Cargo Mall. K-star from the user's own MP4, the others from the Behance GIFs. MPL is softened slightly to hide the GIF's dots.
- The media is now a wall from side to side in even columns. The order was mixed so square, wide and 16:9 ones alternate.

### Animated Reels

- Two reels side by side, texts and films level with each other. One per row on phones, either way up.

### Verification and release

- Wall measured at 2560 x 1300, 2000 x 980, 1440 x 900, 768 x 1024 and 375 x 812: every gap and both page edges 10px, columns end level, no sideways overflow. At 1440 and 768 all 39 clips play as they come on screen, most within .6s.
- Reels measured at 2000 x 980, 1440 x 900, 768 x 1024, 375 x 812 and 812 x 375: pair centred, all ten play.
- Home strip (three sizes), grid and categories (1440 x 900), and opening a project and going back (1440 x 900 and 375 x 812): right covers, no errors. Production build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, uploaded or published. Copies of the files before this are in `F:\mographman webiste revamp\backups\` (`*-before-logo-wall-2026-12-25`).

## 2026-12-25 · Logo Animations thumbnail wording

### Home and Show all projects

- The blue thumbnail says LOGO ANIMATIONS (with the S, as there are many) and the orange 2022 sticker, #AFTEREFFECTS and 2023 are gone (user asked), with the lettering centred again. Same file name, `logo-animations-thumb.webp`.

### Verification and release

- Seen on home at 1440 x 900, 768 x 1024 and 375 x 812, and in Show all projects at 1440 x 900. Not tried on a real device. Local only: not committed, uploaded or published.

## 2026-12-25 · Thumbnails exactly as on Behance

### Home and Show all projects

- The user sent their Behance covers as the reference for six thumbnails only: Animated Reels, Karan showreel, Adrush, Trisecure, Livsain, M11 Studio. Each now shows the whole cover at full height, centred, and only the sides are added. The other five stay as they were.
- Adrush has the cover's St and Gr badges (in the top right corner) and its colour. The full photo gives most of the width; some grass is carried on at the right.
- Livsain: the arms and backdrop are carried on at both sides, as only the 808 x 632 cover exists. The logo and hands in the middle are untouched, bar a light sharpening.
- Animated Reels: the ring on the right is back (its hidden half comes from the cover's other rings), instead of the star.
- Karan showreel: moved so the cover's middle is the middle.

### Verification and release

- The middle of each thumbnail compared with the Behance cover: mean difference 2 to 5 out of 255 on the first five checked, mostly from resizing; Karan measured after centring. Seen on home and in Show all projects at 1440 x 900, 768 x 1024 and 375 x 812, no errors.
- Not tried on a real device. Local only: not committed, uploaded or published. The thumbnails before this are in `F:\mographman webiste revamp\backups\thumbs-before-exact-covers-2026-12-25\`.

## 2026-12-25 · Adrush filled from Behance, Livsain thumbnail

### Home and Show all projects

- Adrush thumbnail: the St and Gr badges are gone (user asked).
- Livsain thumbnail: the user did not like the stretched arm. It is now the original cover scaled to fill 16:9, a little off the top and bottom, with the hands, heart and logo in view.

### Adrush

- Title, "Sportswear & Apparel", 2022, the two description paragraphs and the credits (Prateek Sharma, Ayush Sharma) are real text, word for word from the Behance project. `wholeText: true` shows a short description whole, without Read more.
- Under the logo animation: the other 43 of Behance's 44 pieces in Behance's order. The logo animation is not repeated, as it is the main film. The strip with the four brand values is real text instead of an image, as it was too small to read on a phone.
- Animations: posts, bus stop and street poster from the user's MP4s, typeface and logo grid from the PNG sequences, stories and animated poster from the Behance GIFs. All silent MP4s.
- New `{ row: [image, image] }` in `images`: pictures side by side at one height (`.case-row`), as on Behance.

### Logo Animations

- Seven of the eight clips added earlier were made again with their colours marked (bt709), as browsers could show them slightly off. **Convert GIFs and PNGs with `out_color_matrix=bt709` and the bt709 tags.**

### Verification and release

- Adrush scrolled end to end at 1440 x 900, 768 x 1024 and 375 x 812: everything loads in order, all 8 videos play, no overlap or sideways overflow. Brand green measured the same in video as in the images.
- Home seen at the same three sizes. Production build passes.
- Not tried on a real device. Local only: not committed, uploaded or published. Copies of the files before this: `F:\mographman webiste revamp\backups\*-before-adrush-2026-12-25`.

## 2026-12-25 · Livsain filled from Behance

### Livsain

- Main video is now the 40 second identity film that Behance shows, with its sound (off until turned on), copied from the user's own `Livesain video.mp4` (September 2022, the version on Vimeo). A 2023 copy has smaller patterns for a few seconds; not used. The logo animation that was on top is in its Behance place, in the brand colours.
- Title, description, scope, duration, client and the full credits are at the top; the other 25 images and animations and 6 text sections follow in Behance's order. The text is word for word, so its small slips are there too: "Stationary" (should be Stationery), "Those inspiration led", "has it proper usage". Ask the user before changing them.
- Animations made from the user's PNG sequences, the logo one from the Behance GIF.

### Adrush

- The stills shown before each animation starts had slightly wrong greens; made again. **Make a still from a video with `scale=in_color_matrix=bt709:in_range=tv,format=bgra`.**

### Verification and release

- Livsain scrolled end to end at 1440 x 900, 768 x 1024 and 375 x 812: everything loads in order, all 8 videos play, no overlap or sideways overflow, no errors. Adrush and Livsain stills measured against their videos: the same. Production build passes.
- Not tried on a real device. Local only: not committed, uploaded or published. Copy of the data before this: `F:\mographman webiste revamp\backups\projects-before-livsain-2026-12-25.js`.

## 2026-12-25 · Trisecure filled again from Behance, Livsain credits and thumbnail

### Trisecure

- It already had every Behance piece, in small, heavily compressed copies. All made again from the full-size Behance files and the user's originals, up to 1920 wide (`behance-NN.webp`, `*-hq.mp4`), each animation with a still.
- Now laid out like the other projects: title, description, scope and credits, then the 30 second film (sound off until turned on), then Behance's order. The description shows whole, and every piece has the full width (the annual report and binder were a pair).
- Behance's last tall image is in three parts (laptop, grid, social posts), as whole it would be too small to read. A stray "; " after "while" in the colour text was left out.
- The old small files are still in `images/trisecure/` and `videos/trisecure/`; the page no longer uses them.

### Livsain

- Scope and duration sit side by side, on a phone too (new `duration` field next to `scope`). Motion Design is the first credit (user asked).
- Thumbnail: the heart is in the exact middle, the logo is smaller and in the bottom left corner (from the user's `livsain-logo.png`). The hands are the original photo, only scaled.

### Verification and release

- Trisecure scrolled end to end at 1440 x 900, 768 x 1024 and 375 x 812: everything loads in order, all 7 videos play, no overlap or sideways overflow, no errors. Livsain checked again at the same sizes, its thumbnail on home at all three. Production build passes.
- Not tried on a real device. Local only: not committed, uploaded or published. Copies from before: `F:\mographman webiste revamp\backups\projects-before-trisecure-2026-12-25.js`, `trisecure-media-before-2026-12-25\`, `livsain-thumb-before-logo-move-2026-12-25.webp`.

## 2026-12-25 · M11 Studio and Karan showreel filled, clean project move, no pop-up in Play

### M11 Studio

- Everything from Behance, in its order: opening film on top (it has no sound, so no volume button), then 40 images and animations and 6 text sections, word for word. Year 2022 and the credits (Aditya Ojha, brand design and art direction) are from Behance.
- Mission and vision are a pair, one per row on phones so they can be read. The logo animation is the one already on R2.

### Karan's Showreel

- Replaces the "one main video" rule for this project (user). Title, description, credits and film stay on top, then all 16 animations and the text, in Behance's order. The testimonial is real text with Karan's photo, not a picture of text. The music credit and names link where they do on Behance.
- Left out: "Enjoy the showreel!" with its arrow (the film is above) and the emoji (not in the site's font).

### Livsain

- Thumbnail logo 25% smaller again and closer into the bottom left corner, 40px from both edges of the 1920 x 1080 picture (user). Copy from before: `F:\mographman webiste revamp\backups\livsain-thumb-before-smaller-logo-2026-12-25.webp`.

### Into and out of a project

- The user did not want thumbnails passing through between the two views. Now only the view being left and the project are seen, with the same upright move, blur and timing.

### Play

- The pop-up window is removed (user), with all of its code. The clips are no longer buttons; they keep playing. Dragging, wheel and arrow keys work as before.

### Logo Animations

- The Threads logo was there twice (one was labelled "Loading animation"). The user's request: keep one. Kept the one already online, now labelled Threads; the other file is in `F:\mographman webiste revamp\backups\threads-duplicate-2026-12-25.mp4`.
- With one fewer, the last clip in a column was being trimmed a lot, so the columns are now balanced better at build time.

### Verification and release

- M11 Studio and Karan scrolled end to end at 1440 x 900, 768 x 1024 and 375 x 812: everything loads, every video plays, no overlap or sideways overflow, no errors. Stills match their videos.
- Play tapped, dragged, scrolled and moved with the arrow keys at the same sizes: nothing opens, clips keep playing. The project move filmed there too, from home and the grid, both ways: no thumbnails in between.
- Logo wall measured at 2560, 1440, 768 and 375 wide: 38 clips, all gaps 10px, columns end level. Production build passes.
- Not tried on a real device, Safari or Firefox. Local only: not committed, uploaded or published. Copies from before: `F:\mographman webiste revamp\backups\*-before-play-popup-*`, `*-before-clean-move-*`, `projects-before-m11-*`, `ProjectTiles-before-wall-level-*`.

## 2026-12-25 · Livsain wording

### Livsain

- Four slips from Behance corrected (user asked): "That inspiration led", "its proper usage", "sans serif", "Stationery" (heading and text). Then the smaller grammar slips in Color Palette, Stationery, Online Interactions and Posters & Billboards (user asked). The rest is still word for word, so do not copy the text in from Behance again.

### Verification and release

- Page read and scrolled at 1440 x 900, 768 x 1024 and 375 x 812. Not tried on a real device. Local only: not committed or published. Behance itself still has the slips.

## 2026-12-25 · Smooth media

### Every page with video

- Why scrolling stuttered: Chrome halves the whole page to 30 frames a second when every video on screen is slower than that. Fixed with `keepPace()`.
- Videos on screen load first and a few at a time; before, everything near loaded at once. Stills in a project no longer all load on opening.
- The `preconnect` to the media address was of a kind that pictures and videos can't use; now it is.

### Play

- Clips come from the full files in `videos/play/`, or a 720 light copy where that is as sharp as the screen. The older, more compressed `-wall.mp4` files are no longer used (kept on disk). Showreel 2025 plays from the real film instead of its small home copy.

### Dropbox

- The 22 GIFs play as silent videos, made at twice the size so that no colour detail is lost. The GIFs themselves are untouched.

### Verification and release

- Headless Chrome with a slowed processor and connection, scrolling, before and after: Play 30 to 59 frames a second on desktop, 35 to 59 on phone, 29 to 59 on tablet; Logo Animations 54 to 57, 51 to 56, 50 to 57; Livsain on phone 47 to 51; Dropbox 56 on both.
- Light copies compared with their originals (VMAF, where about 95 and up can't be told apart): 95.7 at the lowest, GIFs 96.3.
- All 11 linked projects scrolled end to end at 1440 x 900, 820 x 1180 and 390 x 844: every video plays, every picture loads, no errors, no sideways overflow. Views changed back and forth. Going past a light copy's size swaps in the original at the same moment.
- Production build passes. Not tried on a real device, in Safari or in Firefox.
- Pushed to `revamp/design-pass-02`, not published. Files from before: `F:\mographman webiste revamp\backups\before-light-media-2026-12-25\`.

## 2026-12-25 · Media online

### Every page

- 491 new files uploaded to R2, nothing replaced or deleted. 75 local files that no page uses were left out. No two files online have the same content.
- The `r2.dev` address answered "429 too many requests" when many files were asked for at once, so it does turn visitors away under load. A domain of the user's own is needed before publishing (Open items).

### Verification and release

- Every file used by the new site and by the live site was asked for one by one: all are there. mographman.com unchanged.

## 2026-12-25 · R2 leftovers removed

### Every page

- 31 files that neither the live nor the new site uses were deleted from R2 (user said yes to the list). Checked just before: no mention in either site, and an identical copy of each on this computer, in `F:\mographman webiste revamp\ayush-portfolio-media\` (`images/animated-reels/cover-1920.webp` is in this folder's `images/`).
- Used only by the live site, to remove after publishing:
  - `images/dropbox/posting-gifs/11.gif`
  - `images/dropbox/posting-gifs/12.gif`
  - `images/dropbox/posting-gifs/13.gif`
  - `images/dropbox/posting-gifs/15.gif`
  - `images/dropbox/posting-gifs/16.gif`
  - `images/dropbox/posting-gifs/17.gif`
  - `images/dropbox/posting-gifs/18.gif`
  - `images/dropbox/posting-gifs/19.gif`
  - `images/dropbox/posting-gifs/20.gif`
  - `images/dropbox/posting-gifs/21.gif`
  - `images/dropbox/posting-gifs/22.gif`
  - `images/dropbox/posting-gifs/23.gif`
  - `images/dropbox/posting-gifs/24.gif`
  - `images/dropbox/posting-gifs/25.gif`
  - `images/dropbox/posting-gifs/26.gif`
  - `images/dropbox/posting-gifs/27.gif`
  - `images/dropbox/posting-gifs/3.gif`
  - `images/dropbox/posting-gifs/5.gif`
  - `images/dropbox/posting-gifs/6.gif`
  - `images/dropbox/posting-gifs/7.gif`
  - `images/dropbox/posting-gifs/8.gif`
  - `images/dropbox/posting-gifs/9.gif`
  - `images/home-posters/animated-reels-hq.webp`
  - `images/home-posters/cred-hq.webp`
  - `images/home-posters/dropbox-hq.webp`
  - `images/home-posters/exploration-arya-hq.webp`
  - `images/home-posters/exploration-last-pour-hq.webp`
  - `images/home-posters/logo-animations.jpg`
  - `images/home-posters/logo-luc-san-hq.webp`
  - `images/home-posters/logo-smoothbot-hq.webp`
  - `videos/animated-reels/01-burnout-home-hq.mp4`
  - `videos/animated-reels/02-ideas.mp4`
  - `videos/animated-reels/08-clients.mp4`
  - `videos/animated-reels/09-goldilocks-zone.mp4`
  - `videos/cred/cred-animation-reel-home-hq.mp4`
  - `videos/dropbox/dropbox-reel-home-hq.mp4`
  - `videos/exploration/arya-home-hq.mp4`
  - `videos/exploration/the-last-pour-home-hq.mp4`
  - `videos/logo-animations/all-zupit.mp4`
  - `videos/logo-animations/luc-san-home-hq.mp4`
  - `videos/logo-animations/smoothbot-home-hq.mp4`
  - `videos/showreel-2025/showreel-2025-home-hq.mp4`
  - `videos/space/space-video-home-hq.mp4`

### Verification and release

- Asked for one by one afterwards: all files of the live site and all 575 of the new one are online. mographman.com unchanged.
