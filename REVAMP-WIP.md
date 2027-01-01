# Mographman revamp work in progress

Record one consolidated entry when a work session wraps up. Group changes by page and include verification, release status, and any open work. Keep earlier entries as a record of decisions and progress.

## Start here · current state (2027-01-02)

Read this section first. The dated entries below are history, and later entries replace earlier ones. When work changes anything here, update this section and add a dated entry at the end.

### Project

- Social video about the redesign (2026-12-30; not part of the site): comp `MGM Post` in `C:\Work\Personal\MGM\MGM loader.aep`, preview `C:\Work\Personal\MGM\renders\MGM Post v4.mp4` (15 seconds, matches the comp). User wants it built only from editable layers in that comp. Waiting for the user's review; see the last dated entry.
- Site code: `F:\website revamp codex\ayush-portfolio-review` (Astro; GitHub, Vercel, media on Cloudflare R2).
- Run locally: start the `mographman` config in `F:\mographman webiste revamp\.claude\launch.json` (port 4321). The gitignored `.env` holds `PUBLIC_MEDIA_URL`.
- Standing rule: everything must work on desktop, tablet and phone. Check all three sizes only for big changes that can affect the responsive layout or other elements, not for small ones such as a thumbnail swap (user, 2026-12-26).
- **Published: mographman.com is the new site since 2026-12-27** (user), from `main` (latest: merge `62c3a90`, pull request 10, 2026-12-28). Vercel publishes every push to `main` and makes a private preview of every push to another branch. Work goes on `revamp/design-pass-02`; publish only when the user says so. GitHub, R2 and Vercel are to be kept in step with this folder (user, 2026-12-25): R2 first (`npm run media:upload`), then the push.

### What the site does now

- Always dark. No theme button. The Astro dev toolbar is off.
- Logo, top center: on hover or keyboard focus, seven symbols scramble, drop to three, then become MGM (1230 ms). On touch, a tap plays it and folds back after 0.9s; holding keeps it open. Glow filter `#logo-glow`, exposure 0.10, only while hovered (or tapped, or keyboard focused) or while the disc spins with a view change (`data-spinning`); none at rest. The disc's glow is a second copy (`.brand-idle::after`) that fades in and out; on hover `brand-motion.js` fades the filter's `k3`. **It has a quiet sound** (user, 2026-12-27): MGM in real Morse (seven signs, as many as the symbols), off key at first and settling as symbols drop, then a reveal: a low tone rises an octave and opens into a warm chord as the letters appear, a note for each; low, warm beeps with rounded edges to match the round logo, with clear silence between them so they read as code (user) (`playReveal()` in `brand-motion.js`, made live, no files; `soundVolume`, `homePitch`). Browsers keep it silent until the first click, tap or key on the page. None with reduced motion.
- Favicon (user, 2027-01-02): the logo's gradient disc, **standing still**. It turned in the tab for a short while; the user saw it lag in Brave and wants no animation, so do not bring it back. The files come from `scripts/make-favicons.mjs`; raise `?v=` in `BaseLayout.astro` when they change.
- Sizes (2026-12-23): logo and buttons are 25% larger than before (buttons 39px, 55px on touch). The space above and below the work is `--band` (button height + 28px); use it, never fixed paddings.
- Spacing: every gap between cards, thumbnails, clips, buttons and social links is `--gutter` (10px), and the logo and buttons sit midway between the work and the screen edge on every view (`centreChrome()`). On Me the logo is in the same band as on a project, and the buttons stand exactly midway between the strip and the bottom of the screen (user, 2026-12-27; worked out in `centreChrome()`, `--below` is gone). Nothing may overlap, at rest or in motion (user, 2026-12-24).
- The user reviews every change on the local copy before it goes live (2026-12-27).
- Opening (user, 2026-12-27): on an empty screen the disc winds up in the middle through one turn (.65s), opens at top speed into the reveal (symbols, MGM), and once the page is ready folds back into the disc **while** rising to its place, one movement (.9s) on the view changes' easing made 25% tighter (user: `cubic-bezier(.81, 0, .19, 1)` in `homepage.css`, which the fold follows by itself); the page fades in with an 18px rise. About 3.3s in all on a fast connection. `openSite()`, `windUp()` in `brand-motion.js`; `[data-loading]` in `homepage.css`, set in `BaseLayout.astro`, which shows the page after 8s if the scripts fail. On every full page load, not on view changes; not with reduced motion. Silent, as browsers allow no sound yet.
- Work drifts by itself, right to left, 41px a second on a laptop and 28 on a phone (user, 2026-12-27; `idle()`, `idlePace()`), **and is already moving as the page fades in** (user). A hovered card glides to the middle, stays and plays its montage; off it, the drift goes on. A card from the side slides away from under the mouse, so it is kept until the mouse has moved 40px onto another card or off the strip, and a click opens the card that plays. After a scroll, swipe or view change it waits .6s; it holds for a finger or keyboard focus. Not with reduced motion. The strip may now rest between two cards.
- Logo disc and view changes (user, 2026-12-24): each view change flips the disc's direction once. It speeds up in the new direction (to 7.5 turns a second; user, 2026-12-27: 25% faster than before), eases down to idle speed and keeps that direction, hover included, until the next change (`spinDisc()`, `spinWithView()`). Between Work and Play its speed follows the scroll's own easing; to and from Me too (2026-12-26). Going back part-way keeps the current direction, as it is the same move reversed. A page load starts anticlockwise.
- Button shape (user, 2026-12-24): plain round ends (`border-radius: 999px`). Apple-style smooth corners were tried and turned down; do not bring them back.
- Me (`#me`; user, 2026-12-26): words about the user and, **right under them, the social links** (user, 2026-12-27; Get in touch stood between them until 2026-12-28), then a strip that scrolls sideways like Work's, a bit smaller, all centred. The strip holds **17 of the user's photos and one clip** (2026-12-28; four more were removed, user), listed in order in `src/data/me.js`, made from `F:\mographman webiste revamp\Me media` by `scripts/make-me-photos.mjs`, each cropped to only the part that matters (user). **When a photo is cropped, the crop is 16:9** (user, 2026-12-27). **Only a picture the user wants to see whole, or that loses too much at 16:9, gets a card in its own shape, as tall as the others; no blurred or added sides, and no awkward close-ups** (user, 2026-12-27): `shape` in `me.js`, so far Crime Master Motion, the portrait, the cold coffee, the flower, the suit, the blue-green one the black and white one by the window and the motorbike; the last five show the whole photo (user). **The "animation is my pasion" clip is in the middle every time Me is opened** (user, 2026-12-27): it stands first in `me.js`, and `changeView()` puts the strip back to it. The strip then stops at each card's own middle (`stops`, `stopAt()`, `stopAfter()`, `layStops()` in `meStrip`). **The words start as far below the logo as on a project** (user, 2026-12-26: centred on the screen left a huge gap); the links stand 20px below the words, the strip keeps clear of the Play, Work and Me buttons, and the room left over is shared equally between above and below the strip. Cards are 16:9 unless given a shape, a little smaller than Work's (44vw; 68vw on phones; 72vw on upright tablets, larger than Work's there, to keep the gaps down), and shrink where the screen is short; phones held sideways have the strip beside the words. `meStrip` in `homepage.js` (shares `bendCards()`, `placeCards()`, `driftCards()`, `spring()` with Work), `.about-*` in `homepage.css`, `ME` in `Site.astro`. The clip is an animated WebP, so the slices of a bent card show it like a photo; a still stands in under reduced motion. The five cards nearest the middle load after the page, the rest when Me is first opened.
- Get in touch: stands **in the bottom bar, right after Me** (user, 2026-12-28), so it shows on every page. Its place keeps the width of "Get in touch" and the capsule grows or shrinks to the right, so Play, Work and Me never move. No arrow. **The words in the button change** (user, 2026-12-27): "Get in touch", on hover "Click to copy", after a click "Email copied" with the tick (user, 2027-01-02; before, "Copied"; on phones under 430px wide these words and the tick are a little smaller, or the button would leave the screen). **They slide up through the capsule, which masks them, and the next ones rise from below; in .3s (`--slide-time`; user: 50% faster than the first .45s); the capsule takes the width of the words it shows, with 23px on either side all the way** (user; `--width-1` to `--width-3`, `copyWidths` in `homepage.js`). On touch it goes straight to "Email copied". A click copies connect@mographman.com, runs the Play, Work and Me buttons' gradient stroke and glow round it, and draws a round-ended tick in the same gradient and glow, plain after a second; the words come back after 2.4s. The social links have a line only on hover or keyboard focus (user, 2026-12-27). If copying fails the mail app opens. `.copy-*` in `homepage.css`, `copyMail` in `homepage.js`. `--strip-clear` is the least room kept under the strip on top of the button band (less on small screens).
- **No break anywhere in a move (user, 2026-12-27).** The middle and height of the work go from one view's to the other's along one smooth path, `travelled()`, on both sides of the swap, and the logo and buttons with it (`drawRush()`). So Work to Me feels like the strip itself sinking a little. Between Work and Me both strips have a card on the same spot at the swap, with the same bend and spread, and the next strip lies laid out ahead of it (`data-ready`). Into and out of a project both views show, one right behind the other as on one sheet (`data-along`), so the screen is never empty. During a move do not load all pictures, change CSS values on `:root` or restyle whole views: that is what made it stutter.
- Work to Me (user liked the idea, 2026-12-26): the same move as Work to Play, right to left, but shrinking down to Me's strip (`travelled()`); the words and links fade in as it lands and out before it leaves, so nothing overlaps. Play and Me go straight to each other the same way; Me and a project use the upright move.
- Bottom bar: Play, Work, Me, Get in touch. On phones up to 480px wide the buttons are narrower, and below 390 and 360px their words smaller, so all four fit. **Work is the home page** (user, 2026-12-25): the site opens on it, with its button filled. There is no Show all projects section, search or filter any more; do not bring them back. An old `/#projects` link opens Work. A click flashes a glowing gradient stroke for 1 second (one full turn). The glow is its own filter, `#nav-glow` (exposure 0.7), brighter than the logo's.
- Background: no colour glow or blur (`glow` colours in `src/data/projects.js` are unused). A fine film grain (`public/grain.png`) sits on the black on every page, behind all content; it also hides banding in the glows. It moves in 8 jumps every .667s (`film-grain`, on `:root::after` / `html.dark::after`); still when reduced motion is on. Strength is halved with `opacity: .5`. Movement and strength approved (2026-12-23).
- Glows: `#logo-glow` (logo, exposure .10), `#button-glow` (buttons, only while hovered or pressed, .075), `#nav-glow` (button click). Nothing glows at rest, the current page's filled button included (user, 2026-12-24). All mixed in sRGB.
- Carousel: a flat horizontal strip of 16:9 rounded cards. From 700px wide, **exactly half of the project on either side shows** (user, 2026-12-26): card width `50vw - var(--gutter)`; phones 78vw. Corners of every thumbnail, picture and video on the site are `--corner`, 15px (user, 2026-12-26). It bends while moving (`bendSlides()`, 12 slices a card), and each card follows the scroll with a slight delay (`driftSlides()`): gaps open by up to about 6% of a card width per place from the middle, the outer cards settling last. Neither with reduced motion.
- View changes: Work to Play is one move (`startRush()`, 1.36s; **all moves 25% faster**, user, 2026-12-27), and the way back undoes it, shrinking instead of growing. Me is one of these moves too (2026-12-26, see Me below); only reduced motion gives a plain switch. Pressing back or another view's button part-way turns it round from where it is (`motion`, `turn()`, `turnRound()`). Only translate, scale and a short blur are animated. **The logo and buttons start, move and stop with the work's scale, on both sides of the cut and both ways** (user, 2026-12-25; `gone` in `drawRush()`). The clips on Play go on playing all through a move to or from Play, both ways (user, 2026-12-26); `keepPace()` keeps that at 60 frames a second. A project's videos hold still during its move and start on landing. The home strip returns to where it was left, with no nudge (user asked).
- Home to Play (user asked, replaces the dissolve): the bent strip speeds up right to left and grows; at top speed, blurred (19.2px at most, 10.8px on a phone, half of that into and out of a project; user, 2026-12-27: 20% more; it sets in earlier and more evenly, `rushSoftness()`; with a subtle red and blue split at every edge, `.rush-fringe` and `fringeRush()`; `rushBlur()`; doubled on 2026-12-26, user asked for more; an even blur, not a directional one), it cuts to the clips, which carry on at the same speed, direction and rate of growth and glide to a stop. Going home runs left to right. Once past the cut, a wheel or drag takes over from the glide.
- The bottom bar is centred by its margins and moved up and down with `translate` alone, in plain pixels. Do not move it with `bottom` or a `-50%` translate during a view change: the browser then paints it in the next view's place, over the thumbnails.
- Content: Work has exactly these 11 (`HOME_PROJECTS`; user, 2026-12-25): Showreel 2025, Dropbox, Space, Berger Paints, Animated reels, Karan showreel, Adrush, Livsain, Trisecure, M11 Studio, Logo animations. Cred and Exploration have pages that nothing links to.
- Opening a card from the side of the home strip (user, 2026-12-25): it glides to the middle while the upright move begins (`rush.glide`, `rushTiming.lead` and `.glide` in `homepage.js`).
- A project (user, 2026-12-25, replaces the side-scrolling blocks): opens in the same page, from any card, and **scrolls down**, like Behance. Everywhere else still scrolls sideways. `.case-wall` is a native scroller between the logo and the buttons, so nothing passes under them; the layout is all CSS (`.case-*`), one centred column with `half` items in pairs. The wheel and keys work wherever the pointer is (`scrollCase()`). Nothing opens a pop-up (user, 2026-12-25). **No blur or fade at its top and bottom edges, in any project** (user, 2026-12-26: tried and turned down). Between the media, `images` can hold `{ intro: true }`, `{ heading, text }` (with `links` for words that link), `{ quote }`, `{ row }` and `{ text }` (a short title).
- Into and out of a project (user, 2026-12-25): the same move as the others (1.36s, same easing and disc spin; blur 9.6px at most, half of the sideways moves') turned upright: work rises going in and comes down going back. `rush.upright` in `startRush()`; the view being left rises out of the way with the project right behind it, both in sight. **No other thumbnails may show in between** (user); the old fillers (`stackBelow()`, `sendAhead()`) are gone, do not bring them back. A `clip-path` window keeps the work off the logo and buttons, cut off straight: **melting or blurring those edges during the move was tried and turned down as ugly** (user, 2026-12-26). Loops playing in the project go on until it is out of sight, on all projects (user; `rush.playing`), and a reel's sound fades with it. No wheel takeover from the view being left; during the landing the wheel moves the landing place. Work and Play moves between each other stay sideways. Addresses are still `/projects/<name>/`; direct links, back and forward work.
- Animated reels (user, 2026-12-25): no GIFs, no packed grid, no pop-up. An open introduction, then ten numbered reels, **two side by side** with the pair in the middle (user, 2026-12-25; one per row on phones) 40px apart (`--reel-gap`). **Each title sits right on its own film and far from the one above** (user, 2026-12-25), so it is plain whose they are: 20px to its own (`--reel-near`, 16px on phones), at least 120px from the film before (`--reel-far`, 96px on phones), each with only its number and title on one line, as "7. Money balance", and its main video: **no description and no big number** (user, 2026-12-25). Then the client's quote. `reel()` in `src/data/projects.js`, `ProjectTiles.astro`, `setUpReel()` in `homepage.js`, `.reel-*` in `homepage.css`.
- Logo Animations (user, 2026-12-25): a wall from side to side, Pinterest style, `--gutter` everywhere including the page edges: 2 columns, 3 from 1000px, 4 from 2200px. `wall: true` on the project; `wall()` in `ProjectTiles.astro` works out the places at build time, items with `top: true` (listed first) keep the top rows, `.case-brick` in `homepage.css` uses them, no script. It has 38 logo animations: all 34 of the six Behance volumes and 4 more, each logo once. Items may be put in any order or added, the columns still end level: `wall()` moves items between columns until they nearly do, and the last one or two take up the rest.
- Order on Work (`HOME_PROJECTS` in `src/data/projects.js`): **Dropbox is in the middle whenever the site opens** (user, 2026-12-26), so it stands first in the list; the strip is a loop, with Showreel 2025, last in the list, to its left. **Adrush and Livsain never next to each other** (user, 2026-12-26), both are green; Trisecure stands between them.
- Thumbnails (user, 2026-12-25): each project on Work has its own Behance cover, **shown whole at full height, in the middle, never cropped**, with only the background at the sides carried on to make 1920 x 1080. **Never stretch or draw in a person** (user) (`thumb: 'images/home-posters/<slug>-thumb.webp'`), except Livsain (the user's picture: the round white logo with its two lines of text on green; user, 2026-12-26, `livsain-thumb-logo-green.webp`), Showreel 2025 (user, 2026-12-26: closer in, the lettering fills the card and its 3D block runs off the bottom, `showreel-2025-thumb-close.webp`), Berger Paints, Space (no big SPACE title on it, the wallet large; user, 2026-12-26, `space-thumb-wallet.webp`), Trisecure (the user's picture, scaled up 25%: only the logo symbol, without the name, between white lines on blue, the two sides brought closer together; user, 2026-12-26, `trisecure-thumb-symbol-close.webp`), Animated reels (its cover scaled up 20%; user, 2026-12-26, `animated-reels-thumb-close.webp`), M11 Studio (only the logo in the middle above the large two-tone brand pattern, on navy; user, 2026-12-26, `m11-studio-thumb-pattern-dark-logo-450.webp`), Adrush (black arrow on Adrush green with small text in the corners; user, 2026-12-26, `adrush-thumb-arrow-green-small-text.webp`), Dropbox (the user's picture: the orange smiley in blue rings, redrawn as a vector, no logo; user, 2026-12-26, `dropbox-thumb-smile-large.webp`) and Logo Animations (the blue Volume 003 cover, redrawn to say LOGO ANIMATIONS, with nothing else on it: no number, sticker, hashtag or year; text 15% smaller and ANIMATIONS set tighter, wall texture half as strong, user, 2026-12-26, `logo-animations-thumb-soft.webp`).
- Hover previews on Work (user, 2026-12-26): resting the mouse on any of the 11 cards plays a silent, looping montage of that project's best scenes, 6 to 8s long, about half a second to a second each. **Only scenes from videos and GIFs, never still pictures** (user). It reacts at once and fades in over the thumbnail in .4s, and out the same way. **Nothing of the thumbnail may show at the edges or corners meanwhile** (user): the video reaches 1px past the card and the thumbnail is hidden once covered. Scrolling fades it out, and it starts again as the strip slows down. Not with reduced motion, and not on touch screens, which have no hover and load none of it. The scenes are listed in `scripts/make-previews.mjs`, the files in `src/data/previews.js`; `updatePreview()` in `homepage.js`, `.preview` in `homepage.css`.
- One-video projects (user, 2026-12-25): Showreel 2025, Dropbox and Space have only what their Behance pages give as title, description and credits, and one main video in the reel player, no pop-up. Dropbox alone also keeps its 27 images and GIFs under the video. `plain: true` on the project. **Do not copy other Behance material in; the user says how each project is to be filled.**
- Font (user, 2026-12-25): **Chiron GoRound TC only, everywhere**, the logo's font. `public/brand/chiron-goround-tc.woff2` (74 KB, weights 200 to 900, Latin letters, punctuation and arrows) is cut from the user's installed font. Text in other scripts needs a new cut.
- Text sizes (user asked for a scale like Material's or Apple's): the `--display-*`, `--headline-*`, `--title-*`, `--body-*` and `--label-*` values at the top of `homepage.css`, from Material Design 3. Use those, not new sizes.
- Project text (user, 2026-12-25): title, description and credits never side by side. One column in the middle, each under the other, **all of it centred text** (user, 2026-12-25), the reels' too: the title above the film, or beside it on a phone held sideways. Long descriptions show their first paragraph, the rest behind a rounded arrow, down for more and up for less, no words (user, 2026-12-25; `.case-more`), 18px. The text opens and closes smoothly over .6s with a fade, and the arrow turns over with a slight elastic bounce (`.case-rest`, in `homepage.js`).
- Main videos (user, 2026-12-25): every project's main video has the reel player in the page: play/pause, position bar, volume, nothing else. That is any full-width video with `controls`, or a project's only video (`isFilm()` in `ProjectTiles.astro`, `.main-film`), or one marked `film: true`. `silent: true` leaves out the volume button on films with no sound (Adrush, Livsain, M11 Studio). There is no pop-up anywhere on the site.
- Reel player (user): every reel plays by itself, silent and looping. Play/pause, a position bar and a sound button sit on the video; clicking the video also plays or pauses. Sound only comes on from its button, one reel at a time, and goes off when the reel leaves the screen.
- Play (`#play`): a wall of 42 clips and 5 still pictures (two removed 2026-12-28, user), Showreel 2025 first, then the 46 in `src/data/play.js` (a picture has `image` in place of `id`). Horizontal scroll only (user asked), in rows of one height at their own speeds, with endless wrap (`layoutWall()`, `applyWall()`; shared `rowSizes()`, `glideTowards()`).
- **Media quality (user, 2026-12-25): as good as the originals, no visible loss.** Pictures are always the original. A video's light copy (`videos/light/`, `data-small`) plays only where it has a pixel for every pixel of the screen (`bestFile()`), and only exists if it is lighter than the original. GIFs play as silent videos (`isGif()` in `src/data/media.js`), so the 22 Dropbox ones stop off screen.
- **After adding or changing a video or GIF: `npm run media:light`, then `npm run media:upload`.** The first (`scripts/make-light-media.mjs`) needs ffmpeg and `MEDIA_COPY="F:/mographman webiste revamp/ayush-portfolio-media"` for files that are only online, and lists what it made in `src/data/light-media.json`, which goes into git. The second (`scripts/upload-new-media.mjs`, `--check` to only compare) builds the site and adds the files its pages use and R2 lacks; it never replaces or deletes anything. A changed file needs a new name.
- First paint (2026-12-26): Work must be right before `homepage.js` runs. `--frame-width`, `--frame-top` and the resting places of the logo and buttons in `homepage.css` give the same places as `measure()` and `centreChrome()`: change both together. The script now loads in the head (`BaseLayout.astro`). The three cards on screen, all Play clips and, on a project's own address, its first 12 pictures or videos carry a tiny copy of their picture (`--tiny`, `src/data/tiny-thumbs.js`): after changing a thumbnail, a Play clip or the top of a project run `MEDIA_COPY="F:/mographman webiste revamp/ayush-portfolio-media" node scripts/make-tiny-thumbs.mjs`.
- `warmUp()` (next line) no longer runs right after loading on Work: it made the drift stutter on a first visit. It runs only while the strip stands still, under a held card or after a scroll (2026-12-27).
- First move (2026-12-26): the first time an effect is drawn, the browser builds graphics programs for it and the page stands still. `warmUp()` in `homepage.js` draws everything the move from Work to Play needs once, right after loading, on invisible copies (`.warm-up`, opacity .001; at .004 they showed on the dark background, so never raise it). It must keep drawing the same things as the move: if the move, the glows or the cards change, change it too. It stands aside for hover fades and scrolling, and stops when a move starts. Its clip is `web1.mp4` (17 KB), the lightest on Play; if that leaves Play, name another in `warmClip`.
- Loading: a few videos at a time (4, on touch screens 2), those on screen first (`queueVideo()`). A project's stills load as they come near.
- Pictures that fail are asked for again, six times over about a minute and when back online (`revivePicture()`); the tiny copy shows meanwhile. Me loads four photos at a time, nearest first.
- Phones (under 700px wide) get smaller copies of the photos on Work and Me (user, 2026-12-27: faster, without losing quality): `images/phone/**.avif`, made by `npm run media:phone` (run it after changing a thumbnail or a Me photo), listed in `src/data/phone-photos.json`, used through `phoneSet()` in `media.js`. Wider screens keep the originals. AVIF, as WebP visibly loses colour detail; a browser that can't open it falls back to the original (`revivePicture()`). On R2 since 2026-12-27.
- Phones get lighter copies of Play's clips too (user, 2026-12-27): `videos/phone/480` and `/720`, made by `npm run media:phone-clips` (needs ffmpeg with libvmaf, and `MEDIA_COPY` for the Showreel; run it after adding a clip), listed in `src/data/phone-clips.json`, chosen by `bestFile()` in `homepage.js`: the lightest with a pixel for every pixel of the screen. Tablets and desktops never take them. **VMAF does not see colour**: a clip that scored 98 had frayed colour edges, so look at the frames too, and keep the settings in the script.
- Me's strip (user, 2026-12-28): a fling wheels on freely for 3 to 4 seconds and slows down into an idle drift like Work's; it no longer snaps to a photo after a drag. Hovering stops it and brings that photo to the middle. All in `meStrip` (`roam()`, `free`, `coasting`) in `homepage.js`. The wheel and arrow keys still go photo by photo.
- Loading order (user, 2026-12-28: PageSpeed 90 to 95 on mobile, faster media). Only Work's first thumbnail is in the page and preloaded; the others are asked for once it is there (`loadThumbs()`, `pageLoaded` in `homepage.js`; until then their tiny copies show). Play's stills and Me's first photos are fetched after 4s of peace on a phone (1.5s elsewhere), not on a slow or metered connection, or at once when their button is touched. Google Analytics comes at the first touch or 4s after the page. `homepage.css` is built into the page by `BaseLayout.astro`: edit the file as before.
- Frame rate: Chrome draws the whole page at 30 frames a second while all videos on screen are slower than that. `keepPace()` plays a 2px, nearly transparent 120 fps clip (`public/brand/pace.mp4`) that prevents it. Do not remove it: Play drops from 59 to 30.
- Videos that fail or lose their connection load themselves again (`reviveVideo()`: six tries over about 30s, then when back online or, on Play, when the clip next comes near); a missing light copy falls back to the original. At most about 30 clips stay loaded, 16 on touch screens (`releaseClips()`), because phones limit open videos per page. The local server answers range requests, which looping needs; do not remove that (`localMediaPlugin()` in `astro.config.mjs`).
- Every video loops. Play clips behave like GIFs: silent, no controls, and a click enlarges the wall (below).
- Enlarging Play (user, 2026-12-26; replaces "nothing happens when clicked"): a magnifying glass is the cursor over the whole wall, plus at rest, minus when enlarged. A click or tap enlarges the wall to **200%, never more**, around the pointer, in 1s (user, 2026-12-27), slow then fast then slow; another brings it back, also part-way. Enlarged, it drags any way: up and down past the ends of the rows by 20vmin (`lensPast()`), so the outermost designs come clear of the soft edge (user), sideways without end. On touch screens two fingers do it as well (user, 2026-12-26): spread to zoom in, up to the same 200%, pinch to zoom out, and move both to look around; it stays at the size they leave it (`lens.rest`; within a little of 100% or 200% it goes all the way). Tap and one-finger drag still work, and the mouse is unchanged. `startPinch()`, `drawPinch()`, `endPinch()`, `toggleLens()`, `runLens()`, `drawLens()` in `homepage.js`, `.wall-sheet` and `.wall-edges` in `homepage.css`. **Only the grid may change: it keeps to the area the rows fill, and the logo, buttons and spacing stay as they are** (user).
- Play enlarged looks as through binoculars (user, 2026-12-27, with a picture from Red Dead Redemption 2; replaces the straight edge blur of 2026-12-26): two round lenses that run into one another, sized by the height between the logo and buttons (one tall one on upright screens; as wide as the screen was tried and turned down, user, 2026-12-27), clear in the middle, then blur in five overlapping steps (.8 to 9px, `.wall-edges .soft`) up to a soft rim, outside which the cards fade into the page background. Red and blue part by up to 7.6px towards the rim (`#fringe`, an eighth more than `fringeMost()`, which the view changes use; 3.2px on a phone), so it is blue on the left and red on the right. The lenses close in with the zoom and open again (`--zoomed`, `--lens` in `homepage.css`). Grow the blur's radius, never its opacity: at less than full opacity browsers skip a backdrop blur. The colour split needs a browser that takes an SVG filter as `backdrop-filter`; one that does not, as Safari is thought not to, shows the blur alone.
- The binoculars have a sound (user, 2026-12-27, after Red Dead Redemption 2's; made from scratch by `scripts/make-lens-sounds.mjs`, nothing taken from the game): leather, a dial ticking in time with the zoom, a click as it lands; a quieter one with a lower dial on the way out. On a click, tap or key only (`soundLens()`), not on a pinch. Clicked again part-way it starts from as far along as the zoom is. `lensVolume` sets how loud. The zoom takes 1s each way (`lensTime`, was .8s); change it or its easing and the sounds must be made again.
- While the binoculars are up there is air around you (user, 2026-12-27): very quiet dark noise, looped without a seam, that wanders at random between the ears, stronger and weaker, mostly crossing over (`openAir()`). It comes and goes with the zoom, however that is entered or left, and everything is stopped 2.2s after. Dragging adds a light whoosh to the side the work moves to, by its speed (`rushAir()`). Levels: `airVolume`, `rushVolume`. Earlier whooshes were too harsh for the user: keep it low and dark.
- Enlarged, clips playing a light copy get the original laid on top once it runs in step (`sharpenClips()`), to keep the quality rule.
- Clicking any home card opens its project; coming back lands on that card. There is no nudge any more, as the move itself brings it back.
- Thumbnails on Work are all stills, 1920 x 1080 (16:9), with a montage on hover (below). Play: 2 rows, 3 on narrow screens, 1 on short ones.

### Main files

- `src/components/Site.astro` (the whole page, used by `src/pages/index.astro` and `src/pages/projects/[slug].astro`), `src/components/ProjectTiles.astro` (a project's text and media), `src/layouts/BaseLayout.astro`
- `src/data/projects.js` (projects, order, text), `src/data/media.js` (local file in dev if there is one, else R2)
- `public/js/homepage.js` (Work strip, Play, projects, views), `public/css/homepage.css`
- `src/scripts/brand-motion.js` (logo animation)
- `src/data/play.js` (Play clips). Their files are in the gitignored `videos/play/` and `images/play/`; dev serves them from there, production from R2.

### Open items

- Me: the crops and order of the photos are not yet confirmed by the user, nor is the move to it. More GIFs or videos may come. `images/me/` is on R2 (2026-12-27). Mist and blue-green are small files (769 to 1130px wide) and look a little soft on sharp screens; better originals would help.
- R2 is up to date (2026-12-28): all files the site uses are online. The bucket `ayush-portfolio-media` belongs to the user's ayushinmotion Cloudflare account (not ayushsharma00765 or themographman). 618 files, 399 MB on 2026-12-25, 57 added since; the free plan has 10 GB, 1 million writes and 10 million reads a month, and **must not be exceeded** (user).
- **No duplicates or leftovers in R2** (user, 2026-12-25). Everything there is used by the live or the new site. 43 files (30.6 MB) are used only by the live site: the new site is published now, so they can go, but ask first, and keep them while the user may still want to roll back.
- Not yet confirmed by the user: the down-scrolling project page, its upright move, the 16:9 thumbnails.
- Sharper artwork wanted from the user: the Space wallet (only an 808 x 632 picture was found, enlarged 2.3 times), the Livsain cover (only an 808 x 632 copy was found, so it is a little soft) and the MPL logo animation (made from the Behance GIF).
- Filling the other projects from Behance: the user directs each one. Done: Animated reels, Showreel 2025, Dropbox, Space, Karan showreel, Berger Paints, Adrush, Livsain, Trisecure, M11 Studio and Karan showreel (the last six in full, in Behance's order). On Karan showreel the goal of the project comes right after About Client, and Behance's closing "Book a call" and follow links are left out (user, 2026-12-25); do not put them back. No project has a "View full project here" link to Behance (user, 2026-12-25). None waiting. All listed on https://www.behance.net/themographman.
- Animated reels: on Behance, reels 6 and 7 have the same description ("prioritize excellence, success will follow"), probably a copy-paste slip. Ask the user for the right one. Behance says the year is 2022 and the tools Illustrator and After Effects; the site says 2022-2023, After Effects and Premiere Pro (left as is).
- Not yet confirmed by the user: the new Animated reels page.
- The media comes from `https://media.mographman.com` (R2 bucket `ayush-portfolio-media` behind Cloudflare), **published on 2026-12-28** through `PUBLIC_MEDIA_URL` in Vercel (type Config) and `.env`. DNS records are edited at Cloudflare, not Squarespace. `r2.dev` stays on for a rollback. **DNSSEC on since 2026-12-30 23:36 (India time): keys at Cloudflare, DS record at Squarespace. To ever turn it off, remove the DS record at Squarespace first and wait a day before turning it off at Cloudflare.** Email and phones tested by the user on 2026-12-31: both fine. The user wants to stay on Cloudflare's free plan.
- Is Berger Paints client work? It is marked Case Study and is still on home and all projects.
- The first move from Work to Play is much smoother but not perfect: about 50 frames a second with one pause of .1 to .15s, against 60 and none from the second move on (2026-12-26, headless Chrome). Only tried in Chrome on one computer.
- The merge of 2026-12-22 into `main` was never published by Vercel; the cause is unknown. The one of 2026-12-27 was, at once.
- In the Claude app's browser pane the view changes crawl (about 2 frames a second); the same build runs at 55 to 61 in headless Chrome. Measure there, not in the pane.
- Approved on screen (2026-12-23): delayed follow, grain, glows, return to home without jerk, tablet spacing.
- Play clips the user may want to drop: the MTV logo clip that swears, and one of the two near-identical Garden Atelier clips. No answer yet.
- Not yet confirmed by the user, from 2026-12-24: the bottom buttons no longer jumping, the spacing pass, the category menu making room, and the logo disc's spin.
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

## 2026-12-25 · Karan showreel: goal moved up, Book a call and Behance links removed

### Karan's Showreel

- "Goal of the project" now comes right after About Client, before Projects in Focus (user). It was after the animations.
- The closing "Book a call if you want to discuss a project!" with its follow links is removed (user). The page ends with Karan's quote.

### Every project

- The "View full project here" link to Behance is removed (user) from the six that had it: Berger Paints, Karan showreel, Adrush, Livsain, M11 Studio and Trisecure. The rightbrainedhumans.com link on Animated reels is a different link and stays.

### Livsain thumbnail

- The Livsain Diagnostics logo in the bottom left corner is removed (user). Its place is filled with the backdrop around it; the hands and heart are untouched. New file `images/home-posters/livsain-thumb-no-logo.webp`; the old `livsain-thumb.webp` is still in the folder, no longer used.

### Verification and release

- Karan showreel seen at 1440 x 900, 768 x 1024 and 375 x 812: right order, no overlap or sideways overflow, no errors. The six pages without the link checked at the same sizes. Not tried on a real device.
- Livsain thumbnail seen on home at the same three sizes.
- Local only: not committed or pushed (user: not yet). The new Livsain thumbnail is not on R2: run `npm run media:upload` before the push. mographman.com unchanged.

## 2026-12-25 · Show all projects removed, home is Work, logo and buttons move with the scale

### Work (home)

- The Show all projects section is gone, with its search, categories and filter (user: every project is already in the strip). The middle button is now Work and goes to the home strip, which is what the site opens on. Its button is filled there.
- Removed with it: `GRID_PROJECTS`, the grid's tiles in `Site.astro`, and about 700 lines of `homepage.js` and 100 of `homepage.css`. Play keeps the row sizes, speeds and easing it shared with the grid.

### Moves between Work and Play, and into projects

- The move itself is unchanged. The logo and buttons used to do all their travelling on the Work side of the cut, so going back they waited 0.9s before moving. They now follow the scale through the whole move, both ways (user). Projects share this.

### Verification and release

- Work, Play, Me and projects in every order, back button, turning round before and after the cut, wheel on both: right view and button each time, no errors. Production build passes.
- Work to Play and back measured frame by frame at 1440 x 900, 1920 x 1080, 768 x 1024, 375 x 812, 812 x 375 and 320 x 568: logo and buttons start and stop with the scale, never go backwards, at least 11px clear of the work.
- Not judged by eye at full frame rate (the test browser was throttled), and not tried on a real device.
- Local only: not committed or pushed (user: not yet). Copies from before: `F:\mographman webiste revamp\backups\before-work-section-2026-12-25\`. The grid's own video covers may no longer be used by any page; nothing was deleted. mographman.com unchanged.

## 2026-12-25 · Animated reels: titles tied to their own reel

### Animated reels

- A short title used to float away from its film, as both texts of a pair stood at the top of a row as tall as the longer one, and the space above a text equalled the space below it (user: confusing which reel a title belongs to). Titles now stand at the foot of the row, on their own film, with 6 times the space above. Films in a pair still start level. A phone on its side keeps the text beside the film.

### Verification and release

- All ten reels measured at 1920 x 1080, 1440 x 900, 1024 x 768, 768 x 1024, 375 x 812, 320 x 568 and 812 x 375: 20px (16px on phones) to the own film every time, at least 120px (96px) to the one before, no sideways overflow. Seen at desktop, tablet and phone size. Not tried on a real device.
- Local only: not committed or pushed. Copy from before: `F:\mographman webiste revamp\backups\homepage-before-reel-spacing-2026-12-25.css`. mographman.com unchanged.

## 2026-12-25 · Animated reels: number and title only

### Animated reels

- The descriptions are gone from all ten reels, and the big number above the title. The number now leads the title on one line at the title's size: "7. Money balance" (user). `reel()` in `src/data/projects.js` no longer takes a description.
- 28px where the films are 400px wide or more. Narrower films take all ten titles down together (24, 22 or 16px, new `--title-medium`), so the longest, "3. Skill of the future: creativity", stays on one line.

### Verification and release

- Measured at eleven sizes from 1920 x 1080 to 320 x 568, and 812 x 375: every title on one line, inside its column, 20px above its film (16px on phones), no sideways overflow. Seen at desktop, tablet and phone size. Not tried on a real device.
- Local only: not committed or pushed. Copies from before, with the descriptions: `F:\mographman webiste revamp\backups\before-reel-titles-2026-12-25\`. mographman.com unchanged.

## 2026-12-25 · Arrows for Read more and Read less

### Every project with a long description

- "Read more" and "Read less" are now a down arrow and an up arrow with rounded strokes (user). The words stay for screen readers only. The area to click or tap is 44px.

### Verification and release

- Opened and closed at 1440 x 900, 768 x 1024 and 375 x 812, no errors. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-25 · Animated reels: client credit

### Animated reels

- The client credit is only "Apeksha Gupta", without "(Right Brained Human)" (user).

### Verification and release

- Checked at 1440 x 900, 768 x 1024 and 375 x 812. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-25 · Read more arrow smaller, text opens smoothly

### Every project with a long description

- The arrow is 25% smaller, 18px (was 24px); the area to tap is still 44px (user).
- The text expands and closes over .6s, fading in and out, and the arrow turns over with a slight elastic bounce, both ways (user): about 12% past, then it settles, .9s. A click part-way turns it round. With reduced motion it opens at once.

### Verification and release

- Stepped through at 1440 x 900, 768 x 1024 and 375 x 812: opens and closes without a jump at either end, and turns round part-way. Not judged by eye at full frame rate, and not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-25 · Luc San on the logo wall

### Logo animations

- Added the Luc San logo animation (user), a square, last in the list: 39 on the wall. `videos/logo-animations/luc-san-logo-animation.mp4` is the user's own 2160 x 2160 file, not re-encoded. Light copy made with `npm run media:light`.
- It has sound, like others on the wall; it plays silent.

### Verification and release

- At 2560, 1440, 768 and 375 wide: it plays, nothing overlaps, the columns end level, 10px between all, no sideways scroll, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.
- Before the next push: `npm run media:upload`, as this video and its light copy are not on R2 yet.

## 2026-12-25 · Three logos moved to the bottom of the wall

### Logo animations

- All Zupit, Gaming Akhada and MPL are now the last three in the list, so they sit at the bottom of the wall (user). Keep them last when adding more.

### Verification and release

- At 2560, 1440, 768 and 375 wide: each is the last or second to last in its column, nothing overlaps, the columns end level, no sideways scroll. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-25 · Ten logos in the top rows of the wall

### Logo animations

- Adrush, Adobe, Silks, ClickUp, Sparked, Know Your Place, Ping, Livsain, Voiceflow and Safehouse fill the top rows (user). They are first in the list with `top: true`, which stops the levelling of the columns from moving them down. All Zupit, Gaming Akhada and MPL stay at the bottom.

### Verification and release

- At 2560, 1440, 1000, 768 and 375 wide: no other logo sits above any of the ten in its column, nothing overlaps, gaps 10px, columns end level, no sideways scroll, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-26 · Know Your Place ends with the logo

### Logo animations

- The Know Your Place animation stops when the logo has shrunk away, at 5.03s (was 7.95s): the three social handles after it are cut (user). New file `videos/logo-animations/kyp-fifa-logo-only.mp4`, re-encoded near lossless (SSIM .999), with a light copy. The old file is untouched, still online and in the media copy, no longer used.

### Verification and release

- The last frame is empty, with nothing of the handles. It plays and loops at 1440, 768 and 375 wide. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. This video and its light copy also need `npm run media:upload` before the push.

## 2026-12-26 · Seven pictures on Play

### Play

- Added the user's seven pictures: Bloody Wine, Glowing ring, Cloud head, Gentleman, Circuit board, and the cup and the title of The last pour. The files are as sent, in `images/play/`. The names are mine, only read by screen readers.
- Play now takes still pictures (`image` in `src/data/play.js`). They sit in the rows and move with them, uncropped; the code for loading and playing clips leaves them out (`videoClips`, `wallPictures` in `homepage.js`).
- They are spread among the clips. The two from The last pour are frames of a clip that is also on Play, so they sit far from it.
- Bloody Wine has nearly the colour of the page, so its tile has no visible edge.

### Verification and release

- At 1440 x 900, 768 x 1024, 375 x 812 and 812 x 375: all seven load, nothing is cropped or overlaps, the rows move and still loop. Work to Play and back, and Me to Play, land right. `npm run build` passes, no console errors. Not tried on a real device; the moves were not judged by eye at full frame rate.
- Local only: not committed or pushed. mographman.com unchanged. The seven files also need `npm run media:upload` before the push.

## 2026-12-26 · Maya logo square, on a darker green

### Play

- The Maya logo clip has the background #277900 (was #3da60c) and is square, 1440 x 1440 (was 1920 x 1080) (user): 240px cut from each side, 180px of green added above and below, the logo at its full size in the middle. Every frame was recoloured, soft edges and fades included; the white and black are as they were. New files `videos/play/maya-logo-square.mp4` and `images/play/maya-logo-square.webp`, id `maya-logo-square`. The old `test` files are untouched and no longer used.

### Verification and release

- Same length (157 frames, 24 fps). Plays in its row at 1440, 768 and 375 wide in the new colour. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new files also need `npm run media:upload` before the push.

## 2026-12-26 · Dropbox thumbnail

### Work

- The Dropbox thumbnail is the user's "Keynote Visual Motion Graphics / live event" cover in 16:9: same height, margins and wording, with the extra width on the right. New file `images/home-posters/dropbox-thumb-keynote.webp` (1920 x 1080); the stage photo `dropbox-thumb.webp` is still in the folder, no longer used.
- The user's file was only 808 x 632, so it was redrawn sharp from the font and logo in their Dropbox client folder (DB Sharp Grotesk, `dropbox-3.svg`) and compared with theirs.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Showreel 2025 thumbnail closer in

### Work

- The Showreel 2025 thumbnail is framed like the picture the user sent: the same title frame, closer in, with the 3D block running off the bottom edge. New file `images/home-posters/showreel-2025-thumb-close.webp` (1920 x 1080); `showreel-2025-thumb.webp` is still in the folder, no longer used.
- Cut from the user's own After Effects export (`E:\Work\Personal\Showreel\2025\Showreel 2025 (0-00-02-08).jpg`, 1440 x 1080), as the picture sent was only 875 x 490. The area is 1425 x 802 from (8, 88), enlarged 1.35 times, so it is slightly softer than a true 1920 export would be.

### Verification and release

- Compared with the user's picture: mean difference 2.4 out of 255. Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Space thumbnail without its title

### Work

- The big white SPACE title is gone from the Space thumbnail (user). Only the wallet is left, in the same place and size; the small "SPACE" label on its card is part of the wallet and stays. New file `images/home-posters/space-thumb-no-title.webp` (1920 x 1080); `space-thumb.webp` is still in the folder, no longer used.
- The letters also showed faintly through the wallet's top edge, so that edge and its two corners were redrawn from the clean parts of the picture.

### Verification and release

- No trace of the letters with the contrast raised four times. Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Space wallet bigger

### Work

- The wallet in the Space thumbnail is a third larger and sits higher, 88px from the top (user), and its foot fades out at the bottom edge. New file `images/home-posters/space-thumb-wallet.webp` (1920 x 1080). It replaces `space-thumb-no-title.webp` from the entry above, which was never online and is deleted.
- Made from the user's own file (`E:\Work\Client\Vortex films\space thumbnail.png`, 808 x 632), enlarged 2.3 times and lightly sharpened; the wallet's top edge was redrawn at full size. No larger picture of the wallet was found, and it is not in the Space film.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device, nor on a very large or high-density screen, where it may look a little soft.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Trisecure thumbnail

### Work

- The Trisecure thumbnail is the picture the user sent (the logo in the middle, white lines at both sides, on blue), filled to 16:9 and then scaled up 25% from the centre (user), so the outer ends of the lines are cut off. New file `images/home-posters/trisecure-thumb-logo.webp` (1920 x 1080, from 2000 x 1041); `trisecure-thumb.webp` is still in the folder, no longer used.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Animated reels thumbnail 20% larger

### Work

- The Animated reels thumbnail is scaled up 20% from the centre (user). The stickers along the top and bottom are cut off more by the edges; the title and handle are whole. New file `images/home-posters/animated-reels-thumb-close.webp` (1920 x 1080), made from `animated-reels-thumb.webp`, as no larger original was found; that one is still in the folder, no longer used.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio thumbnail

### Work

- The M11 Studio thumbnail is the picture the user sent ("Building Better Infrastructure." over two rows of angled shapes), whole and at its own size. New file `images/home-posters/m11-studio-thumb-infrastructure.webp` (1920 x 1080); `m11-studio-thumb.webp` is still in the folder, no longer used.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio logo in place of the headline

### Work

- On the M11 Studio thumbnail the headline "Building Better Infrastructure." is gone and the M11 Studio logo stands in its place (user), in the headline's own off-white (#f2f2f2), as wide as the headline was, centred between the top edge and the shapes. New file `images/home-posters/m11-studio-thumb-logo.webp` (1920 x 1080). `m11-studio-thumb-infrastructure.webp` from the entry above is still in the folder, no longer used and never online.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio logo 25% smaller

### Work

- The logo on the M11 Studio thumbnail is 25% smaller (user), 908px wide instead of 1210, still centred between the top edge and the shapes. New file `images/home-posters/m11-studio-thumb-logo-small.webp` (1920 x 1080). `m11-studio-thumb-logo.webp` from the entry above is still in the folder, no longer used and never online.

### Verification and release

- Seen on Work at 1440 x 900, 768 x 1024 and 375 x 812, no console errors. `npm run build` passes. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Adrush thumbnail with the big arrow

### Work

- New Adrush thumbnail after the user's black square design: a big white arrow at the top right on black, "Defining → Rules / © — ADRUSH" at the top left, the stacked logo at the bottom left, "Sportswear & Apparel" and "ESTD. Twenty 22" under the arrow. The words come from the user's pictures; the "@adrush" handle is left out. New file `images/home-posters/adrush-thumb-arrow.webp` (1920 x 1080); `adrush-thumb.webp` (the photo) is still in the folder, no longer used.
- The arrow is redrawn as a vector, the logo is cut from the user's 1600 x 1200 picture, and the text is in Aeonik, the brand's typeface as it looks in their pictures. The site's own text stays in Chiron GoRound TC.

### Verification and release

- Looked at as a picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Adrush thumbnail in green

### Work

- The Adrush thumbnail is now on the brand's green (#23a24c) with the arrow, logo and text in its black (#0e0e0e), both taken from the user's logo picture (user asked to try it). Same layout. New file `images/home-posters/adrush-thumb-arrow-green.webp` (1920 x 1080); the black version, `adrush-thumb-arrow.webp`, is still in the folder in case the user prefers it, never online.

### Verification and release

- Looked at as a picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule). The user chose green over black (2026-12-26).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio thumbnail in the brand's own layout

### Work

- Two new M11 Studio thumbnails (user), made after studying the project's slides and mockups. The brand's layout: small logo at the top left, message in a second column that lines up with an upright edge of the pattern, pattern running edge to edge and off the page, one background with two tones. The landscape envelope is the closest piece and was the model.
- Both have the logo, "Building Better Infrastructure.", "Architecture - Infrastructure" and the user's pattern (half a tile, then two whole ones), redrawn as a vector. Text in Creato Display, the brand's font; colours from the brand's palette.
  - Dark, `images/home-posters/m11-studio-thumb-pattern-dark.webp`: #1D2F3D, pattern #C0D3E5 and #4A5964. **On the site now.**
  - White, `images/home-posters/m11-studio-thumb-pattern-white.webp`: #F2F2F2, pattern #1D2F3D and #C0D3E5. Not used yet.
- The earlier M11 thumbnails are still in the folder, no longer used and, apart from `m11-studio-thumb.webp`, never online.

### Verification and release

- Both looked at as pictures; they load from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule). The user chose dark (2026-12-26).
- Local only: not committed or pushed. mographman.com unchanged. The chosen file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio thumbnail, smaller logo in the middle

### Work

- On the dark M11 Studio thumbnail the line "Architecture - Infrastructure" is gone and the logo is half as large (300px wide), with the same space (201px) above it to the edge and below it to the top of the pattern (user). It stays at the left margin. The headline moved down 39px so that its middle is level with the logo's. New file `images/home-posters/m11-studio-thumb-pattern-dark-centred.webp` (1920 x 1080); `m11-studio-thumb-pattern-dark.webp` is still in the folder, no longer used and never online. The white version was not changed.

### Verification and release

- Spacing measured on the picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio thumbnail, logo and pattern only

### Work

- The headline "Building Better Infrastructure." is off the M11 Studio thumbnail too (user). The logo, 300px wide, now stands in the middle from left to right as well, with 201px above and below it. New file `images/home-posters/m11-studio-thumb-pattern-dark-logo.webp` (1920 x 1080); `m11-studio-thumb-pattern-dark-centred.webp` from the entry above is still in the folder, no longer used and never online.

### Verification and release

- Looked at as a picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · M11 Studio logo 50% bigger

### Work

- The logo on the M11 Studio thumbnail is 450px wide instead of 300 (user), still in the middle with equal space above and below. New file `images/home-posters/m11-studio-thumb-pattern-dark-logo-450.webp` (1920 x 1080); the 300px one is still in the folder, no longer used and never online.

### Verification and release

- Spacing measured on the picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Adrush corner texts half as large

### Work

- On the Adrush thumbnail the three small texts are half as large (user): "Defining → Rules / © — ADRUSH" 28px instead of 56, "Sportswear & Apparel" and "ESTD. Twenty 22" 22px instead of 44. They keep the same 80px margins; arrow, logo and green are unchanged. New file `images/home-posters/adrush-thumb-arrow-green-small-text.webp` (1920 x 1080); `adrush-thumb-arrow-green.webp` is still in the folder, no longer used and never online.

### Verification and release

- Margins measured on the picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Logo Animations thumbnail, smaller text

### Work

- On the Logo Animations thumbnail "LOGO ANIMATIONS" is 15% smaller, scaled from the middle, and the letters of "ANIMATIONS" stand closer: gaps of about 4 to 5px instead of 5 to 11 before scaling, the word 497px wide instead of 528 (user). Blue, grid and paper texture keep their size.
- No layered original was found, so it was rebuilt from the picture: the original letters were cut out and reused, and the blue behind them was redrawn. New file `images/home-posters/logo-animations-thumb-smaller.webp` (1920 x 1080); `logo-animations-thumb.webp` is untouched, no longer used.

### Verification and release

- Looked at in full, zoomed in, and with the background at 3x contrast: no trace of the old letters. The file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Logo Animations, wall texture half as strong

### Work

- The wall texture on the Logo Animations thumbnail is 50% weaker, on the blue and on the white letters (user). Same grain size, colours, grid, text and rough letter edges. New file `images/home-posters/logo-animations-thumb-soft.webp` (1920 x 1080); `logo-animations-thumb-smaller.webp` is still in the folder, no longer used and never online.

### Verification and release

- Texture contrast measured before and after: half on both blue and white. The file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Trisecure thumbnail, symbol only

### Work

- The name "Trisecure" is off the thumbnail (user). The logo symbol keeps its size (about 133px wide) and stands in the middle: 287px to the white lines on both sides, and level with their middle, which is 4px above the middle of the picture. New file `images/home-posters/trisecure-thumb-symbol.webp` (1920 x 1080); `trisecure-thumb-logo.webp` is still in the folder, no longer used and never online.

### Verification and release

- Spacing measured on the picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Trisecure symbol twice as large

### Work

- The symbol on the Trisecure thumbnail is twice as large (user), about 267px wide, still in the middle between the white lines (220px on each side). To keep it sharp it was taken from `images/trisecure/logo-animation-poster.webp`, where it already has this size, not enlarged. New file `images/home-posters/trisecure-thumb-symbol-large.webp` (1920 x 1080); `trisecure-thumb-symbol.webp` is still in the folder, no longer used and never online.

### Verification and release

- Size and spacing measured on the picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Trisecure, a second version with only the name

### Work

- The user then sent a picture without a note: the same white lines with only the name "Trisecure", no symbol. Made from it as an alternative, cut to 16:9 at full height: `images/home-posters/trisecure-thumb-name.webp` (1920 x 1080). **Not on the site**; the large symbol stays until the user chooses. In the user's picture the right lines sit slightly higher than the left ones (about 7px here); left as it is.

### Verification and release

- Looked at as a picture, blue is the same as on the other version. Local only: not committed or pushed. mographman.com unchanged. The user chose the symbol (2026-12-26).

## 2026-12-26 · Trisecure, side shapes closer together

### Work

- The two white side shapes on the Trisecure thumbnail stand closer together (user): 528px apart instead of 706, about a quarter less, with the symbol unchanged in size and in the middle. The shapes come from the wide picture the user sent, which has more of them at the sides, so nothing was made up; they are now level with each other and with the middle of the card. New file `images/home-posters/trisecure-thumb-symbol-close.webp` (1920 x 1080), **on the site now**.
- The version with only the name got the same: 788px apart instead of about 933, `images/home-posters/trisecure-thumb-name-close.webp`. Not on the site.
- No longer used and never online: `trisecure-thumb-symbol-large.webp`, `trisecure-thumb-symbol.webp`, `trisecure-thumb-name.webp`, `trisecure-thumb-logo.webp`.

### Verification and release

- Gaps measured on the pictures; both load from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The chosen file also needs `npm run media:upload` before the push. The user chose the symbol (2026-12-26).

## 2026-12-26 · Livsain thumbnail

### Work

- The Livsain thumbnail is the picture the user sent: the white logo with "Livsain Diagnostics" and "Where care comes first" around it, on green. Used as it is, already 1920 x 1080. New file `images/home-posters/livsain-thumb-logo-green.webp`. It replaces the cover with the person, `livsain-thumb-no-logo.webp`, which is still in the folder.

### Verification and release

- The file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Adrush and Livsain apart

### Work

- Adrush and Livsain, both green, are no longer side by side (user). Livsain and Trisecure swapped places; the end of the strip is now Karan showreel, Adrush (green), Trisecure (blue), Livsain (green), M11 Studio (navy), Logo Animations (blue).

### Verification and release

- New order seen on the local site and in the build; `npm run build` passes. Not checked at different screen sizes, as only the order changed (user's rule).
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-26 · Dropbox thumbnail

### Work

- The Dropbox thumbnail is the picture the user sent: the Dropbox logo, blue symbol and black name, on white. Used as it is, already 1920 x 1080. New file `images/home-posters/dropbox-thumb-logo-white.webp`. It replaces `dropbox-thumb-keynote.webp`, which is still in the folder.

### Verification and release

- The file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Dropbox logo 25% bigger

### Work

- The logo on the Dropbox thumbnail is 25% bigger (user), 937px wide instead of 750, in the middle both ways. New file `images/home-posters/dropbox-thumb-logo-white-large.webp` (1920 x 1080); `dropbox-thumb-logo-white.webp` is still in the folder, no longer used and never online.

### Verification and release

- Size and margins measured on the picture; the file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Dropbox thumbnail, the smiley

### Work

- The Dropbox thumbnail is now the orange smiley in the middle of blue rings (user), in place of the logo. The user's picture was 808 x 632, so it was redrawn as a vector at 1920 x 1080: the same height shown whole, and the rings carried on to the sides in the same step. New file `images/home-posters/dropbox-thumb-smile.webp`. `dropbox-thumb-logo-white-large.webp` is still in the folder, no longer used and never online.

### Verification and release

- The redraw was laid over the user's picture: average difference under 2 of 255. The file loads from the local site and `npm run build` passes. Not checked at different screen sizes, as it is a small change (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Site opens on Dropbox, smiley 25% bigger

### Work

- Dropbox is in the middle when the site opens on Work (user), in place of Showreel 2025. Dropbox is now first in `HOME_PROJECTS` and Showreel 2025 last. As the strip is a loop, every project keeps its neighbours: Showreel on the left of Dropbox, Space on its right. Dropbox's thumbnail is now also the picture that is loaded first.
- The smiley on the Dropbox thumbnail is 25% bigger (user), with its white ring; the blue rings are unchanged. New file `images/home-posters/dropbox-thumb-smile-large.webp` (1920 x 1080); `dropbox-thumb-smile.webp` is still in the folder, no longer used and never online.

### Verification and release

- Opened fresh on the local site: Dropbox in the middle. `npm run build` passes. Not checked at different screen sizes, as only the order and a thumbnail changed (user's rule).
- Local only: not committed or pushed. mographman.com unchanged. The new file also needs `npm run media:upload` before the push.

## 2026-12-26 · Larger strip on Work, rounder corners everywhere

### Work

- The strip is larger, until half of the project on either side shows (user): card width from 42vw to `50vw - 10px`, about 18% more (605 to 710px on a 1440px screen). The user also said 25%, but that would leave only 44% of the side projects in view, so the half was followed. Before, about 67% of them showed.
- Phones held upright are unchanged at 78vw: only 10% of the side projects shows there, and a larger card would hide them.

### All pages

- Corners are 15px instead of 10 (user) on the Work cards, Play clips, and all pictures, videos and reels in the projects. One value now, `--corner` in `:root` of `public/css/homepage.css`.

### Verification and release

- Work at 1440 x 900, 768 x 1024 and 812 x 375: 50.0% of each side project shows, no overlap with the logo or buttons, no sideways overflow. 375 x 812: same size as before with the new corners. At 1440 x 900: scrolled one card, Work to Play and back, all end in the right place. All 284 pictures and videos in the 13 projects and the 49 Play clips have 15px corners. No errors, `npm run build` passes.
- The pane was in the background, so how smooth the moves look was not judged. On very wide, low windows the height limits the card, and more than half of the side projects shows. Not tried on a real device.
- Local only: not committed or pushed. mographman.com unchanged.

## 2026-12-26 · Hover previews on Work, Play clips keep playing

### Work

- Every project plays a fast montage when hovered (user): 9 to 13 scenes each, cut from its own videos. Logo Animations shows a glimpse of the first 10 logos on its page; Showreel, Dropbox and Space are cut from their main video. 11 new files in `videos/previews/`, 1600 x 900, 0.6 to 3.7 MB each, 23 MB together, made by the new `scripts/make-previews.mjs` (run with `MEDIA_COPY`, like `media:light`).
- The preview fades in and out over .4s (user), starting on the frame after the mouse arrives. For that, the cards in view and the next one on each side load theirs after the page itself.
- The thumbnail showed as a thin line under the preview at some window sizes (user), because a card's height is seldom a whole number of pixels. The preview now reaches past the card, and the thumbnail is hidden once covered.
- While the strip bends, the slices show the montage too, so it fades out smoothly when you scroll.
- Adrush first had five photos in its montage; they were replaced with scenes from its videos (user: no images).

### Play

- The clips no longer freeze during the move between Work and Play, either way (user). Before, they stood still for the whole move.

### Verification and release

- Measured in headless Chrome at 60 frames a second. Fade: .4s. After scrolling one card, the next preview starts about .9s after the wheel turn. Opening a project and coming back works, and the preview plays again.
- Edges: all 11 thumbnails swapped for plain magenta and counted along the card's edges and corners during the preview: none, at 1440 x 900, 1366 x 768 (125%), 1101 x 733, 768 x 1024 and 375 x 812.
- Play clips during the moves: paused for at most 2 frames, as they enter the screen, against about 50 before. 60 frames a second on a computer once loaded; the first move after opening the site stutters, as it did before this change (open item).
- Tablet (768 x 1024) and phone (375 x 812), emulated with touch: Play clips run through the moves there too, at 56 to 60 frames a second after the first; no preview loads or shows, and nothing overflows sideways.
- `npm run build` passes. Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed or pushed. mographman.com unchanged. The 11 new files also need `npm run media:upload` before the push.

## 2026-12-26 · First move from Work to Play smoother

### Work and Play

- The first move after opening the site stuttered because the browser built about a dozen graphics programs (blur, glow, bent cards, video on moving clips) in the middle of it. They are now built right after the page has loaded, by `warmUp()`. How the move looks is unchanged.
- The cost: for about 2 to 3 seconds after loading, the home page itself has short hitches (up to .3s, seen in the spinning logo disc). A hover in that time fades in as smoothly as ever but may start up to .6s late; after that, at once.
- Not the cause: the hover previews. The comparison in the entry before this one still had them loading; with them off, the stutter was the same.
- Tried without gain: fewer blur steps, making each copied piece faint instead of the group, hiding the idle previews.

### Verification and release

- First move, before and after, headless Chrome on this computer: desktop 1440 x 900 from about 24 to 50 frames a second, longest pause from about 450 to 150 ms; tablet 768 x 1024 (touch) 27 to 55, 267 to 83 ms; phone 375 x 812 (touch) 25 to 45, 267 to 117 ms. Second move: 60, as before.
- Play clips still run through the moves, the 11 previews still work after scrolling and after coming back from a project, and none of a thumbnail shows at the edges (1440 x 900). The copies were thought too faint to see; they were not, see the next entry.
- `npm run build` passes. Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Faint thumbnails behind the home page on load fixed

### Work

- For 2 to 3 seconds after loading, faint thumbnails showed on the dark background (reported by the user, with a recording). They were the copies `warmUp()` draws: at opacity .004 they still brightened the background by one step. Now .001 in `homepage.css`, which changes nothing.

### Verification and release

- Page frozen at three points of the warm-up (navigation, cards, Play clips), copies switched on and off, every pixel compared at 1440 x 900: 0 pixels differ (before: up to 535,000).
- The first move is as smooth as before the fix: 50 frames a second on average in four runs of each setting.
- Headless Chrome only; not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Flicker on reload fixed

### Work

- On each reload the page showed for about .07s with the cards at the top as grey boxes, the first one too big and off to the right, then jumped (user's recording). The right layout only came from the script. The CSS now gives it from the first paint.
- The three cards on screen load first, the other eight after them. One that is still late shows a tiny, soft copy of its own picture instead of grey; it is taken away once the real one is there, so it can't show behind a preview.

### Play, Me and projects

- Reloading Play or Me first painted Work. The browser now keeps the old picture until the script has laid out the view (`blocking="render"`); browsers without that show plain background meanwhile, 3s at most.
- The tiles there could still be plain grey for about .05 to .15s: fixed in the next entry.

### Tried and dropped

- Keeping a reloaded page hidden until its pictures are ready: Chrome shows a dark blank meanwhile, which is worse.

### Verification and release

- First paint against finished page, script held back: every card, the logo and buttons in the same place at 1440 x 900, 768 x 1024, 375 x 812 and 812 x 375.
- Reloads recorded frame by frame, headless Chrome: before, 66% of the picture was wrong for a moment on each; now 17 of 21 desktop reloads show no change at all, and 4 a soft card for about .1 to .17s. Tablet and phone, 4 reloads each: no jump.
- Still fine: hover previews (edges on all 11, after opening a project and coming back), Play clips through the moves, the first move to Play (47 to 50 frames a second), all addresses, a missing script. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Play can be enlarged and dragged

### Play

- Click to enlarge to 200%, drag in any direction, click to come back, with a magnifying glass cursor and a blur along the four edges (user). Blur made 25% stronger and its reach wider (user: too low): 20 and 11vmin instead of 14 and 7.
- Wheel and left/right keys move the enlarged wall sideways. Keyboard: + enlarges, up/down look around, - or Escape comes back.
- Leaving Play while enlarged brings it back to size during the move. With reduced motion it enlarges at once and scrolls both ways.
- `warmUp()` now also draws the enlarging, and runs when the site is opened on Play: the first zoom had a pause of up to .2s, now none.

### Verification and release

- Headless Chrome, real mouse and touch input, 1440 x 900, 768 x 1024, 375 x 812 and 812 x 375: the point under the pointer stays put in zooming and dragging; 60 frames a second, .8s each way; the logo and buttons do not move and nothing overlaps them; no sideways overflow. Turning back part-way, leaving for Work and Me, resizing, keys, wheel and reduced motion work. No errors; the build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox. The magnifying glass is a mouse cursor, so touch screens show none.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · No grey tiles on reload on Play and projects

### Play and projects

- Tiles were grey on a reload until their stills arrived; on Logo animations, which has no stills, until each video did. Each now shows a tiny, soft copy of its own picture (or the video's first frame) for that moment, taken away half a second after the real one is there.
- 184 tiny copies, 24 pixels wide (64 for the Work thumbnails), made by `scripts/make-tiny-thumbs.mjs`. A page is about 195 to 210 KB, 38 KB as sent.
- Opening a project from Work is unchanged: only its own address carries the copies.

### Verification and release

- Reloads recorded frame by frame, headless Chrome, 29 in all: Play at 1440 x 900, 768 x 1024 and 375 x 812; Dropbox, Logo animations, Space, Animated reels and M11 Studio on desktop, Logo animations on phone and Dropbox on tablet. No grey tile in any.
- After scrolling through four projects no tiny copy is left behind.
- Still fine: hover previews and their edges on all 11, Play clips through the moves, the first move to Play (54 and 56 frames a second), Work reloads, all addresses. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Soft edges, stronger blur, loops that play on when leaving a project

### Play

- Enlarged, the cards blur and fade into the background at the top and bottom, with no hard line (user), clear of the logo and buttons.
- Enlarged, it can be dragged 20vmin past the first and last row, so the designs there can be seen whole (user).
- Work to Play and back: blur at the cut doubled, 8 to 16px (phone 4.5 to 9px) (user).

### Projects

- Going back to Work, looping videos no longer freeze first; they play until they are out of sight (user). Hover previews on Work do the same when their card is clicked.
- Soft, blurred edges at the top and bottom while scrolling a project were tried and taken out again on all projects (user: no blur inside a project).
- Melting edges and a stronger blur on the way in and out were tried and taken out again (user: ugly). That move is as before.

### Verification and release

- Headless Chrome, 1440 x 900, 768 x 1024 and 375 x 812: loops never stood still for a frame on the way back, all 11 projects on each size (re-run after the last change on 5 at desktop and 5 at phone size). Logo and buttons differ by at most 1 of 255 while enlarged, also at 812 x 375. Dragged fully, the rows end 109 to 180px in, past the 60 to 144px fade. No sideways overflow or script errors. Build passes.
- After taking the project blur out: no mask, blur or script error in any of the 11 projects while scrolled, at 1440 x 900 and 375 x 812.
- Moves: 48 to 60 frames a second. Zooming, Play to Work and mostly also project to Work are smooth. Opening a project or Play still pauses once for up to about .17s, at times.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Pinch to zoom on Play for phones and tablets

### Play

- Two fingers zoom in and out and move the wall, following the fingers (user). Lifting one finger goes on as a drag with the other. Tap to zoom and one-finger drag are as before. Desktop is unchanged (user).
- With reduced motion switched on, two fingers use the browser's own page zoom instead; a tap still enlarges Play.

### Verification and release

- Headless Chrome with simulated two-finger touch, 375 x 812, 768 x 1024 and 812 x 375: the spot between the fingers stays put wherever it could be measured, never above 200%, 60 frames a second, no accidental tap on letting go, rows back in place after pinching in, the page itself does not zoom, and leaving for Work mid-pinch is fine.
- Desktop 1440 x 900: click zoom 60 frames a second, same drag limits as before. No script errors. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox. Pinch most needs a real iPhone or iPad.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Me: a strip in the middle, and a move from Work

### Me

- New layout (user): words on top, a sideways strip in the middle, links below. The strip loops, bends, trails and snaps like the one on Work, by wheel, drag, swipe or arrow keys, at three quarters of its size. Blank grey boxes with the usual corners until the user uploads media. Text and links are the old ones.
- Work to Me and back is now a sideways move instead of a plain switch (user's idea); Play to Me, and Me to and from a project, move as well. It can be turned round part-way like the others.

### Work

- The strip's bend, placing, trailing and spring are now functions shared with Me; how it looks and moves is meant to be unchanged.

### Verification and release

- Built-in browser, 1440 x 900, 768 x 1024, 375 x 812, 812 x 375 and 320 x 568: nothing cut off or overlapping at rest. At the first three, the move was read frame by frame both ways: the strip is one size on both sides of the cut (within 5px) and stays at least 23px from the words and links whenever they show.
- At 1440 x 900: wheel, drag, turning round before and after the cut, Play, a project and the back button all end on the right view, with no leftovers. No script errors. Build passes.
- Smoothness not measured: that browser runs at about 30 frames a second even when idle. Arrow keys, touch swiping and reduced motion not tried, nor a real phone or tablet, Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Me: spacing as on the projects

### Me

- The words moved up under the logo, with the project page's spacing: 55px from logo to title, 24px from title to text (user). Everything was centred on the screen before.
- The strip stands midway between words and links, and is a little larger than in the first version (44vw, was 37.5vw).
- The Play, Work and Me buttons are higher on this page: as far from the links as from the bottom of the screen (user: they were too low). They glide there and back with the view change.

### Verification and release

- Built-in browser. Logo to title is 55px on both Me and Dropbox at 1440 x 900. Gaps around the strip: 53px at 1440 x 900, 83px at 1920 x 1080, 137px at 768 x 1024, 62px at 375 x 812. Buttons centred in their space at all of these and at 320 x 568 and 812 x 375. Nothing overlaps.
- Moves to and from Work: at least 25px between words, strip, links and buttons whenever the words show, on desktop, tablet and phone sizes. Me and Play: the same on tablet and phone sizes; not finished at desktop size after this change, as the browser had slowed to 2 frames a second. No script errors. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Me: links close to the strip

### Me

- Get in touch and the social links moved up to 24px below the strip (20px on phones); they were too close to the Play, Work and Me buttons (user). Those buttons stay where they were.

### Verification and release

- Built-in browser, links to strip and links to buttons: 24 and 58px at 1440 x 900, 24 and 88px at 1920 x 1080, 24 and 142px at 768 x 1024, 20 and 66px at 375 x 812. On a phone on its side (812 x 375) the links are still 23px from the buttons, as there is no more height. No script errors. Build passes. The view moves were not run again.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-26 · Me: Get in touch copies the email address

### Me

- Get in touch moved from beside the social links to under the words (user), and is now a click-to-copy button with a hover prompt, the gradient stroke and an animated tick in place of the arrow (user).
- Low windows on a computer (under 760px) are set a little tighter, so the strip keeps some size. Phones held sideways have the social links under the strip instead of under the words.

### Verification and release

- Built-in browser: hover prompt, click, coloured tick and closing seen at 1280 x 800; the address was on the Windows clipboard afterwards. That browser refused the usual way of copying, so it was the fallback that ran.
- Layout at 1280 x 800, 1440 x 900, 1366 x 650, 768 x 1024, 375 x 812, 320 x 568 and 812 x 375: nothing overlaps. Links to buttons 56px on desktop, 131px on tablet, 69px on phone. The strip gave up some height for the button (240px at 1280 x 800, 340px at 1440 x 900). No script errors. Build passes.
- The view moves were not run again. Not tried on a real phone or tablet, nor in Safari or Firefox; there the gradient turning in the tick is most worth a look.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-27 · Binocular zoom on Play, faster moves with more blur

### Play

- Enlarged, the wall is seen through binoculars: progressive blur, slight colour fringes and a soft rim, after the user's picture. The corners outside the lenses are now empty; the wall can still be dragged to see everything.

### All view changes and projects

- 25% faster, both ways, opening and leaving a project included: 1.7s is now 1.36s, plus .2s when a card at the side is opened first. The logo's disc turns 25% faster during them (user).
- Blur up 20%, setting in earlier and more evenly, with a subtle colour split (user). No focus ring while moving: blurred, it showed as a teal line around the card in the user's screenshot.

### Verification and release

- Headless Chrome. Zooming, dragging and zooming out: 58 to 61 frames a second at 1440 x 900, 1920 x 1080, 768 x 1024, 375 x 812 and 812 x 375. Looked at still pictures of the lens at 1440 x 900 and 375 x 812 only.
- Moves at 1440 x 900 and 375 x 812, with blur and colour split: 1.37 to 1.4s and 58 to 60 frames a second. The first move to Play (47 to 49) and the first into a project (53 to 54) still pause once, for .09 to .13s, as before. At 768 x 1024 measured only before the new blur.
- All moves end on the right view, nothing left behind, no script errors. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-27 · Play: wider binoculars, softer edge

### Play

- The lens reaches both sides of the screen on computers and any screen wider than tall (user); it stopped short of them on wide screens. A little taller too.
- The soft rim and the blur reach 20% further in, and the colour split of the lens is 12.5% stronger (user). The view changes keep theirs.

- Sounds for the binoculars with a turning dial, its opening whoosh then halved and dulled as it was too harsh (user), and a zoom of a full second each way instead of .8s (user). The two files in `public/brand` are new and must go along when the site is published.

### Verification and release

- Headless Chrome. Looked at 2000 x 1019 (the user's window), 1366 x 650, 812 x 375 and 375 x 812; 768 x 1024 only before the last small change of height and colour. Nothing cut off straight, nothing over the logo or buttons.
- Zooming, dragging and zooming out: 60 frames a second at 2000 x 1019 with the 1s zoom; 59 to 61 at 375 x 812, measured at .8s.
- Sound: starts on a click within about .01s, in and out, from part-way when turned round, and not after a drag; the dial's ticks fall where the zoom passes them. Nobody has judged by ear yet how it sounds or how loud it is: checked by measurements only.
- No script errors. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. mographman.com unchanged.

## 2026-12-27 · Play: binoculars back to their first size

- As wide as the screen was too far out to the sides (user): the lens has its earlier width and height again. The softer rim, wider blur, stronger colour split, 1s zoom and sounds stay.
- Looked at 2000 x 1019, 1366 x 650 and 375 x 812 in headless Chrome. Build passes. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Logo: a quiet code-cracking sound

- On hover, tap or keyboard focus the logo's reveal has a sound (user): the Morse for MGM coming into tune, then a rise into a warm chord as the letters appear, as the reveal (user). Round and smooth, neither sharp nor too soft (user). Leaving early fades it out at once.
- Headless Chrome: in time with the reveal, silent before the first click or key, plays after a rest, stops when left early; on a 375 x 812 touch screen the first tap starts it part-way and later taps play it whole. No script errors, build passes. Measured only, nobody has judged it by ear yet. Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded.

## 2026-12-27 · Logo sound: more like code

- The Morse signs are separate beeps with silence between them, each on one steady note (user: more code-like, still round). They ran into one another before. The reveal at the end is the same.
- Headless Chrome, hover at 1440 x 900 and taps at 375 x 812; no script errors, build passes. Measured, not judged by ear. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Play: air around the binoculars

- Soft moving air for as long as the wall is enlarged, and a light whoosh while dragging it (user); at random and in an endless loop (user).
- Headless Chrome, both ears measured: click in and out, drag both ways, two-finger pinch at 375 x 812, leaving for Work while enlarged. It fades each time and nothing is left running. No script errors, build passes. With reduced motion the wall scrolls by itself, so there is no whoosh there.
- Measured, not judged by ear. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Play: softer drag whoosh

- The whoosh while dragging is a quarter as strong (`rushVolume` 4.5 to 1.5, then 25% less again, 1.125; user), swells more slowly and brightens less (user: too strong). The air itself is the same.
- Measured in headless Chrome, not judged by ear. Build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Play: quieter dial

- The dial's clicks are 25% quieter, zooming in and out (user; `loud` of `dial` in `scripts/make-lens-sounds.mjs`, .3 to .225, both files made again). The leather, lens click, air and drag whoosh are the same.
- Measured, not judged by ear. Build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: the prompt is inside Get in touch

- "Get in touch" turns into "Click to copy" on hover or keyboard focus and into "Copied" with the tick on a click; the line under the button is gone (user). The gradient stroke, glow, widening and tick are the same.
- Headless Chrome at 1440 x 900 (hover, click, leaving, keyboard) and 375 x 812 (tap). No script errors, build passes. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: social links under Get in touch

- Instagram, X, LinkedIn and Behance moved from under the strip to right under Get in touch (user). Their 44px touch targets no longer add to the space around them.
- Headless Chrome, with touch on the small ones: 1440 x 900, 1366 x 650, 768 x 1024, 375 x 812, 320 x 568, 812 x 375, 740 x 360 and 667 x 375. Nothing overlaps, no sideways scrolling, no script errors, build passes. Get in touch goes back to its own words after a tap. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: words slide through Get in touch, links underlined on hover only

- The words change by a masked slide upwards instead of a fade, in .3s (first .45s; user: 50% faster), and the capsule resizes with them; it was far too wide around "Copied" (user). The space on both sides is equal all the way (user).
- The tick stands 4px from "Copied" instead of 9px (user; `--tick` is its 18px plus that space).
- No blue focus ring after a mouse click: it showed where the browser refuses the newer way of copying. The keyboard still gets it.
- The social links' line shows only under the one pointed at (user).
- The bio says since 2021, not 2020, and names launch videos beside motion branding and showreels (user).
- Headless Chrome at 1440 x 900 and 375 x 812 (touch), with the animation stopped part-way to measure both sides. No script errors, build passes. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: the user's photos in the strip

- 19 photos and the "animation is my pasion" clip replace the 10 grey boxes. Each is cropped tightly to the user (user: only the necessary part): 16:9, at most 1920px wide, without the place and camera details. White borders on two of them are cut off.
- Crime Master Motion: title and face, no credits at the bottom (user). They are taller than a 16:9 card, so the poster stands whole in the middle with a soft copy of itself at the sides. Design for Today's Generation: the user alone.
- `addSlices()` now copies a `<picture>` with what is in it. Tiny copies of the photos show until the real ones arrive.
- Headless Chrome at 1440 x 900, also with reduced motion, and 375 x 812: all 20 cards and their slices load, bend and stop well, no sideways scrolling, no errors, build passes. The layout is unchanged, so tablet was not checked. Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. Copies from before: `F:\mographman webiste revamp\backups\*-before-me-photos-2026-12-27.*`.

## 2026-12-27 · Me: buttons midway under the strip

- Play, Work and Me have the same space above them, up to the strip, as below them, down to the end of the screen (user). It is measured from the strip itself, so it holds on every screen; on phones held sideways, where the strip stands beside the words, it is measured from the words, which reach lower.
- Headless Chrome, space above / below: 1440 x 900 45.5 / 45.5, 1920 x 1080 56.9 / 57.5, 1366 x 650 41.5 / 41.5, 768 x 1024 73 / 73, 375 x 812 53.8 / 54, 320 x 568 21.5 / 21.5, sideways 812 x 375 17 / 16.5 and 667 x 375 15 / 14.5. The same after going to Work and back and when Me is opened directly. No script errors, build passes. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: cards in the shape of their picture

- Crime Master Motion has no blurred sides any more (user): its card is upright and shows the whole poster but the credits at the bottom. The portrait to its left is zoomed out to the whole square photo (user: awkwardly close up). The cold coffee, left of the black and white street photo, now shows the glass (user).
- The photo with the drawing is out of the strip (user). The original is still in `Me media`.
- Cards on Me may differ in width; the gaps stay 10px and every card stops in the middle of the screen.
- Headless Chrome at 1440 x 900, 768 x 1024 and 375 x 812, and 1366 x 650 with reduced motion: arrow keys once round the whole loop, wheel, mouse drag, resizing, going to Work and Play and back. Each card stops exactly in the middle, gaps 10px at rest, all of one height, the strip always fills the screen. No script errors, build passes. Not tried with a finger on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. Copies from before: `F:\mographman webiste revamp\backups\*-before-me-shapes-2026-12-27.*`.

## 2026-12-27 · Me: three more whole photos, the clip in the middle

- The flower, suit and blue-green photos are no longer cropped: each card has the shape of its photo (user). The flower is upright, the other two square.
- The "animation is my pasion" clip is in the middle whenever Me is opened, also when coming back (user); the strip used to stay where it was left. The order round the loop is the same.
- Headless Chrome at 1440 x 900, 768 x 1024, 375 x 812, and 1366 x 650 with reduced motion: from Work, Play, a project, the browser's forward button and a direct link, each after scrolling away. Cards stop in the middle, gaps 10px at rest. No script errors, build passes. Not tried on a real phone or tablet, nor in Safari or Firefox. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: the window photo in full

- The black and white photo by the window is no longer cropped; its card is upright, in the shape of the photo (user).
- Headless Chrome at 1440 x 900, 768 x 1024, 375 x 812, and 1366 x 650 with reduced motion: it stops in the middle, gaps 10px. No script errors, build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: two more photos

- Added, whole and at 16:9 (user): the playing field, between Crime Master Motion and the white T-shirt, and the beach with shells, between the cold coffee and the black and white street. They are kept apart as both show the same shirt. The user's pasted copies (2000px wide) are saved as `playing-field.jpg` and `beach-shells.jpg` in `Me media`.
- The descriptions for screen readers no longer say "his".
- Headless Chrome at 1440 x 900, 768 x 1024, 375 x 812, and 1366 x 650 with reduced motion: once round the loop, both stop in the middle, gaps 10px, the clip still in the middle on opening. No script errors, build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: playing field cropped

- The playing field photo shows only the user's face and body (user), in an upright card. The part used is 616 x 754px of the pasted copy, so it may look a little soft on large sharp screens; the camera original would help.
- Headless Chrome at 1440 x 900, 768 x 1024, 375 x 812, and 1366 x 650 with reduced motion: it stops in the middle, gaps 10px. No script errors, build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: playing field back to 16:9

- The crop around the user's face and body is now 16:9 instead of upright; crops keep to 16:9 from now on (user). The part used is 1067px wide, so it may look a little soft on large sharp screens.
- Headless Chrome at 1440 x 900, 768 x 1024, 375 x 812, and 1366 x 650 with reduced motion: it stops in the middle, gaps 10px. No script errors, build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · Me: motorbike photo

- Added whole, in an upright 3:4 card (user), between the rooftop and the balcony, away from the other night photo. The pasted copy (1500 x 2000) is saved as `motorbike.jpg` in `Me media`.
- Headless Chrome at 1440 x 900, 768 x 1024, 375 x 812, and 1366 x 650 with reduced motion: it stops in the middle, gaps 10px, the clip still in the middle on opening. No script errors, build passes. Local only: not committed, pushed or uploaded.

## 2026-12-27 · All moves between views: no break

### All views

- User: Work to Me and back must feel like the strip itself moves down a little and up again, with no break, and the same for every move on the site. Before, the strip jumped about 150px in a single frame at the swap (248px sideways on a phone held sideways), Play changed size in one frame, and going into a project left the screen empty for a moment.
- Work, Play and Me: position and size now follow one smooth path over the whole move, both ways. Projects: the view being left and the one coming in move together, one right behind the other.
- Less stutter: only the pictures a move passes are loaded during it, and the swap itself does far less work.

### Me

- The made pictures are at most 1920 x 1080 now. The "animation is my pasion" clip holds only what moves in each frame, as unpacking it held up the move for a tenth of a second; its white page is one even white.

### Verification and release

- Headless Chrome, position and size recorded at every frame. 1440 x 900 and 375 x 812: all moves between Work, Play, Me and a project, both ways. 768 x 1024, 1920 x 1080 and 320 x 568: Me, Play, Work, project. 812 x 375: Me, project and turning back. No jump at any swap (at most about 3px a frame sideways moves up or down), no overlap, no empty frame.
- Also: turning back part-way, the wheel taking over, a project left part-way down, a project opened from a side card, back and forward, reduced motion. No script errors, build passes.
- Open: the first time Play or a project opens after loading the page, single frames can still take 0.1 to 0.2s while its media loads; after that moves run at 60 frames a second but for an odd frame. Not tried on a real phone or tablet, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. Copies from before: `F:\mographman webiste revamp\backups\*-before-seamless-moves-2026-12-27.*`.

## 2026-12-27 · Published to mographman.com

### Release

- The user asked to publish. 57 media files uploaded to R2 (none replaced or deleted), work committed (`454b961`), pushed, and merged into `main` through pull request 3 (`9483c27`). Vercel published it within a minute. No change to the domain or DNS: the domain is registered at Squarespace and points at Vercel.
- To go back: Vercel, Deployments, Instant Rollback. The old site's media is still on R2.

### Verification

- Preview: all 14 pages and the files they name load; Work, Play, Me and a project at 1440 x 900, Work and Me at 375 x 812, Work at 768 x 1024. No console errors.
- Headless Chrome, 1440 x 900, on the same build: moves between Work, Play and Me at 55 to 61 frames a second, longest single frame 109 ms (first move to Play), no script errors.
- Live: every page answers, old addresses included; mographman.com leads to www.mographman.com.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Live `homepage.js`: fetched uncompressed with curl, 4 of 12 downloads stalled part-way; compressed, as browsers ask for it, 0 of 12, and 12 of 12 were quick in the browser. Cause not found, seen from the user's connection only. Give curl a time limit when checking.

## 2026-12-27 · Media address: Cloudflare prepared, nothing switched

- A custom address for R2 needs the domain's DNS at Cloudflare, in the account that holds the bucket (`media.` alone needs their Business plan). `mographman.com` is added there on the Free plan (user) and is "pending". The domain stays registered at Squarespace.
- All 12 records of Squarespace are in Cloudflare with the same values: A, `www`, `_domainconnect`, five Google MX, two Google and two Vercel TXT. All are "DNS only"; Cloudflare had set three to "Proxied". Keep them so: the site goes straight to Vercel. Two extras were turned off when adding it: changing robots.txt and sharing site insights.
- Verified: both Cloudflare nameservers answer the same as the current ones for all 12 records. For the public nothing changed: old nameservers, DNSSEC on, site up.
- Steps left, each with the user's yes: 1. DNSSEC off at Squarespace, then wait a day (with it on, the switch can take site and email down). 2. Compare the records again, then nameservers at Squarespace to `asa.ns.cloudflare.com` and `damon.ns.cloudflare.com` (up to 48 hours). 3. Check site and email both ways; DNSSEC on again through Cloudflare. 4. R2 bucket, Settings, Custom Domains: `media.mographman.com`. 5. Check all files there, then `PUBLIC_MEDIA_URL` in Vercel and `.env`, preview, publish. Keep `r2.dev` on while a rollback may be needed.
- Until the switch, a DNS change at Squarespace must be made in Cloudflare as well.
- The domain has no SPF or DMARC record, and no DKIM was found; Cloudflare recommends SPF and DMARC against fake mail in its name. Not added: not asked for.

## 2026-12-27 · Media address: DNSSEC off

- Turned off at Squarespace on the user's yes, at about 21:38 India time. The .com registry dropped it at once. Nameservers, records and email settings are untouched.
- **Side effect, not foreseen:** Squarespace stopped signing at the same moment, while DNS services may remember for up to 24 hours that the domain should be signed. Until then some of them reject it, so some visitors and mail may not get through. Lookups that failed within the first minute or so: Google 8, 7, then 16 of 24; Cloudflare 4, 0, then 1 of 24. All were right with the DNSSEC check left out.
- Do not turn DNSSEC on again to mend it: new keys may not match what is remembered. It ends by itself by about 21:40 on 2026-12-28. Google's https://dns.google/cache (type DS) should clear it sooner; it has a robot check, so the user has to do it.
- When DNSSEC goes on again at Cloudflare and is ever to be turned off, remove the DS record at the registrar first and wait a day before the signing stops.
- The user cleared Google's cache (type DS). At 21:40 no lookup failed any more, 0 of 24 at Google and 0 of 24 at Cloudflare; Quad9 and OpenDNS answer too. Other providers may still reject the domain until about 21:40 on 2026-12-28. Next: check again then, compare the records, and only then the nameservers, with the user's yes.

## 2026-12-27 · Opening animation, drifting strip, pictures that load again

### All pages

- New opening with the logo (user), as under Start here. No scrollbar and no sideways shift during it. The warm-up of the graphics now waits until it is over.
- Pictures that fail load again. A view's title no longer gets a blue focus box.

### Work

- The strip drifts when left alone; the hovered card glides to the middle (user). Coming back from Play or Me it stands exactly where it was left, also between two cards.

### Me

- A friend of the user saw no photos in Chrome on Android, on 4G (screenshot). Every photo request had failed. Reproduced by refusing each photo once: the published site then never shows any of the 22, the new code shows all. All 22 loaded here from the live site. Why they failed on that phone is not known; the likely cause is the `r2.dev` address, which limits traffic. If that network blocks the address, loading again does not help: only the move to `media.mographman.com` does.

### Throttle test

- This build, media from R2, Chrome as an Android phone, an empty cache. Seconds until the page is open / until everything on the first screen is loaded:
  - 4G (9 Mbps): Work 4.5 / 2.3, Play 4.2 / 9.9, Me 3.9 / 3.6, Dropbox 3.9 / 2.1.
  - Slow 4G (1.4 Mbps): Work 8.1 / 12.2, Play 6.2 / one of seven clips after 25, Me 5.9 / 21.9, Dropbox 5.6 / 10.8.
  - 3G (.4 Mbps): Work 14.1 / 41.9, Me 14.3 / none after 42.
- Nothing refused or failed. 57 to 60 frames a second, but for Work on 4G: about 25 for the first moment after opening, longest frame .3s, while the graphics warm up.

### Verification and release

- Headless Chrome. Opening: 1440 x 900 (Work and a project), 768 x 1024 and 375 x 812 (Work), 375 x 812 (Play), 812 x 375 (Me): in the exact middle, no jump at the end, fold and rise within .01 of each other. Drift and hover at 1440 x 900: sides, leaving mid-glide, wheel, click on a glided card, back, turning a move round, keyboard. Touch at 375 x 812: finger down, tap, swipe. Reduced motion. No script errors, build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox.
- Open: the drift starts 1.5 to 3s after the page opens, as it waits for the warm-up. Smaller photos for phones: see the last entry.
- Local only: not committed or pushed. No new media. Copies from before: `F:\mographman webiste revamp\backups\*-before-idle-drift-2026-12-27.js` and `*-before-loader-2026-12-27.*`.

## 2026-12-27 · Opening: tighter easing, drift from the start

- The rise and the fold of the logo are 25% tighter (user). The drift runs at full speed from the first moment the page shows (user); this replaces the wait of 1.5 to 3s in the entry before.
- That wait was for `warmUp()`. Run together, a browser's first visit drifted at 40 frames a second with pauses up to .27s; now 60 and none. The cost: going to Play on a first visit without having hovered a card or scrolled, that first move runs at about 23 frames a second instead of 37; after a hover 39.
- Headless Chrome, 1440 x 900: fold and rise within .01 of each other. Hover, wheel, touch (375 x 812), keyboard, view changes and reduced motion tried again. Build passes. Not tried on a real phone, nor in Safari or Firefox.
- Local only: not committed or pushed, waiting for the user's review.

## 2026-12-27 · Smaller photos for phones

### Work, Me

- 30 of 32 photos have a phone copy: 4.6 MB in all became 2.1 MB. Each was compared with the original at the size a phone shows it: 39 to 46 dB, no difference to the eye. Crime Master and blue-green keep the original, as no copy was good enough. The moving clip on Me (437 KB) is unchanged and now the heaviest thing there.
- The upload script reads srcset addresses too, and knows AVIF.

### Verification and release

- Headless Chrome, pictures served from this computer at a slowed speed, seconds until the photos on the first screen are there, before > now. Slow 4G: Work 8.8 > 6.8, Me 22.8 > 16.0. 3G: Work 24.3 > 14.1. On 4G now: Work 1.4, Me 2.4.
- 390 x 844 takes the copies; 768 x 1024 and 1440 x 900 the originals; no photo loaded in both sizes. With AVIF refused, all 33 pictures still showed. Build passes. Not tried on a real phone.
- Play's clips: see the last entry.
- Local only: not committed, pushed or uploaded.

## 2026-12-27 · Published: opening, drift, phone photos

- On the user's yes, everything in the three entries before: 30 phone photos uploaded to R2 (all checked, none replaced), commit `13ec645`, pull request 4, merged into `main` as `4595c61`; live within a minute.
- Live site in headless Chrome: Work 11 of 11 and Me 22 of 22 photos at 390 x 844 (phone copies), 768 x 1024 and 1440 x 900 (originals). Opening and drift at 60 frames a second. On simulated 4G the first photos are there after 1.4s on Work and 2.3s on Me.
- Not tried on a real phone, nor in Safari or Firefox. To go back: Vercel, Deployments, Instant Rollback.
- `media:upload` said "Sign in first" although signed in: the sign-in had run out and `npx wrangler whoami` renewed it.

## 2026-12-27 · Published: lighter Play clips for phones

### Play

- 37 clips have a 480 copy and 24 also a 720 one (short side); a copy less than 15% lighter is not used. All clips together, on a phone: 64.2 MB became 29.0 MB on small screens, 44.8 MB on large sharp ones. Showreel 10.1 MB: 2.9 or 5.1.
- Five keep what they had, as no copy was lighter at the same quality: monk-animation-yt, first, alpinestar-2, group2-1, saurabh-victim-card (4.7 MB, the heaviest left).
- Enlarged, a clip with too few pixels loads a sharper file on top, as before. A missing copy falls back to the original.
- The first set was thrown away: stalking had frayed colour edges. Now crf 24 at most and six steps more quality for colour.

### Verification and release

- Every copy measured against its original: brightness VMAF 96 or more, colour 43 dB or more (was 35 for disc1-loop-music). One frame of each of the 37 seen next to its original: the same.
- Headless Chrome, 412 x 915, files from this computer at a slowed speed. 4G: the 7 clips on screen ready after 5.6s (was 8.3). Slow 4G: after 36s (was none at 38s). Work strip tests (drift, hover, touch, keyboard, reduced motion) pass.
- Live: 61 files uploaded to R2 and checked, pull request 5, merge `9f4231a`. 361 x 720 and 412 x 915 take the copies; 768 x 1024 and 1440 x 900 don't; all clips on screen play at all four, also enlarged. On simulated 4G they are ready after 6.0s.
- Not tried on a real phone, nor in Safari or Firefox. To go back: Vercel, Deployments, Instant Rollback.

## 2026-12-28 · Me: free scroll and drift; mobile speed analysis

### Me

- Let go of, the strip keeps its speed (at most 7 cards a second) and slows down into the drift, from either direction. A finger or the mouse button catches it. Let go of while still, it waits .6s, then drifts.
- Hover, opening on the first photo, arrow keys and wheel as on Work. Turned back half-way through a move, the strip stays exactly where it was.
- With reduced motion there is no drift and a drag snaps to a photo, as before.
- Headless Chrome, 1440 x 900, 390 x 844, 768 x 1024, 812 x 375: fling both ways, catch, still release, hover, wheel, keys, moves to Work and Play and back, resize, reduced motion: pass, 60 frames a second, longest frame 29ms. Build passes. Not tried on a real phone, nor in Safari or Firefox.
- Local only: not committed or pushed. Backup of the script: `F:\mographman webiste revamp\backups\homepage-before-me-drift-2026-12-28.js`.

### Mobile speed (nothing changed)

- User's PageSpeed: 87 mobile, 94 desktop. Lighthouse here, mobile: live 76, a local build 72 and 78. The main loss is the largest picture (the Dropbox thumbnail): 4.7 to 6.4s.
- Tried on throwaway copies of the page, media from R2, score (two runs where two are given): Google Analytics 6s after load 76; only the first picture preloaded 78; styles in the page 75; those three 87, 86; and the other Work thumbnails after the first one 95, 94 (largest picture 2.7s). Font preload removed as well: no gain (94, 95). Media from the site's own address too: 99, 99, the best case, as a subdomain still needs its own connection.
- Also found: `showreel-2025-thumb-close.avif` is 370 KB, about ten times the others, and preloaded; on Work the page goes on to fetch Me's first photos (a 427 KB clip, `blue-green.webp` 208 KB) and Play's stills in the background, 3.2 MB in all; `r2.dev` speaks only HTTP/1.1, so six files at a time; `grain.png` could be 19 KB lighter; script and styles are not minified or kept by browsers (`max-age=0`).

## 2026-12-28 · Faster loading, on phones above all

### All pages

- Fixes 1 to 6 of the analysis above, as in "Start here". The opening still waits for Work's neighbouring thumbnails, at most 2.5s.
- Visitors who leave without a touch before Analytics has come are not counted.

### Pictures

- Showreel thumbnail for phones 370 > 112 KB, compared by eye, grain kept; new name (`-q85`), as browsers keep the old one for a year. The old one is still on R2, unused once this is live.
- The moving clip on Me for phones 426 > 322 KB, same 66 frames and timing. Smaller sizes were tried and measured too far from the original.
- `phone-photos.json` now says which copy belongs to which picture.

### Verification and release

- Lighthouse, same computer, before > now: mobile 73 > 96 and 97 (first download 3.2 > 0.5 MB, largest picture 5.5 > 2.4 to 2.7s), desktop 90 > 95. PageSpeed's own numbers may differ by some points.
- Slow 4G, first screen ready: Work 4.3s (6.8 on 27 December), Me 8.7s (16.0). Play's 7 clips not all there after 38s, no better than before (36s).
- Headless Chrome, 390 x 844, 768 x 1024, 1440 x 900: opened on Work, Play, Me and a project, and moved between them at once: every picture and clip on screen there. Work and Me strip tests, reduced motion, and every photo refused once: pass. At 400 kbit/s the page opens clean, with blurred previews until photos arrive.
- Not tried on a real phone, nor in Safari or Firefox.
- Local only: not committed, pushed or uploaded. Files from before: `F:\mographman webiste revamp\backups\before-mobile-speed-2026-12-28\` (they include the new Me strip).

## 2026-12-28 · Published: faster loading, Me's free scroll and drift

- On the user's yes, the two entries before: 2 pictures uploaded to R2 and checked, pull request 6, merged into `main` as `e89a611`.
- Live, Lighthouse here: mobile 93 and 92 (76 before), desktop 96. The largest picture takes 3.0 to 3.3s on mobile, against 2.4 to 2.7s in the local test; what is left is mostly the connection to `r2.dev`, which the move to `media.mographman.com` should shorten.
- Live in headless Chrome, 390 x 844, 768 x 1024, 1440 x 900: opened on Work, Play, Me and a project, and moved between them: all pictures and clips on screen there. Only on a phone, Me touched the moment Work opens still had 2 of 20 photos on their way after 1.7s.
- Not tried on a real phone, nor in Safari or Firefox. To go back: Vercel, Deployments, Instant Rollback.

## 2026-12-28 · Media address: domain checked at 02:15, nothing switched

- 12 public DNS services (Google, Cloudflare, Quad9, OpenDNS, AdGuard and others) answered 16 of 16 lookups each. The .com registry has no DNSSEC for the domain; the nameservers are still Google's (Squarespace).
- Records compared again, old nameservers with both Cloudflare ones: site, `www`, email and TXT the same. Only `_domainconnect` answers a TXT question differently: Cloudflare puts its own there. It is for automatic setup tools; neither site nor email uses it.
- `media.mographman.com` does not exist yet, as expected. Site up at both addresses.
- Internet providers' own DNS can't be tested from here and may remember the old DNSSEC until about 21:40 on 2026-12-28. Next, after that and with the user's yes: the nameservers.

## 2026-12-28 · Me: four photos out, the white T-shirt photo zoomed out

### Me

- Out of the strip (user): the pink room, the shoes, the balcony profile and the noodles. 17 photos and the clip are left, in the same order. The originals are still in `Me media`, the made files still in `images/me/` and `images/phone/me/`.
- The white T-shirt photo was too zoomed in (user: some room at the top). The crop is still 16:9 but takes 67% of the width instead of 47%, with room above the head. New name, `workshop-wide`, as browsers keep the old one for a year; phone copy and tiny copy made too.

### Verification and release

- Local page opened on Me at desktop size: the four are gone, the new crop loads, no broken picture, no script errors. Build passes. Tablet and phone sizes not checked, as it is a small change.
- Local only: not committed, pushed or uploaded. `workshop-wide` (two files) has to go to R2 before the push. Once live, the old `workshop` and the four removed photos are leftovers on R2: ask before deleting them.

## 2026-12-28 · Published: four photos out, the white T-shirt photo zoomed out

- On the user's yes, the entry before: 2 pictures uploaded to R2 and compared byte for byte, pull request 7, merged into `main` as `c8e2d65`.
- Live on mographman.com, one desktop size: 18 cards on Me, the four gone, the new crop loads from R2, no broken picture, no script errors.
- Left over on R2: the old `workshop` and the four removed photos, with their phone copies. Ask before deleting them.

## 2026-12-28 · Get in touch moves into the bottom bar

### All pages

- Get in touch stands right after the Me button (user), on Work, Play, Me and projects, as they share the bar. It works as before (Click to copy, Copied with the tick, stroke and glow), and fills on hover like its neighbours.
- The other three buttons stand still while its words change. Four buttons fit on phones by narrower buttons up to 480px, 16px words below 390px and 14px below 360px.

### Me

- The social links follow the words directly; the room this frees goes to the space around the strip.

### Verification and release

- Headless Chrome, 1440 x 900, 1366 x 650, 768 x 1024, 412 x 915, 390 x 844, 375 x 667, 360 x 720, 320 x 568, 812 x 375, 667 x 375: gaps 10px, nothing wider than the screen, copying works by click and tap and the words come back, Work and Play opened from Me with the bar in place, no script errors. Seen by eye on desktop, tablet and phones both ways up. Build passes.
- Not tried on a real phone or tablet, nor in Safari or Firefox. One project (Dropbox) opened directly at one desktop size only.
- Local only: not committed or pushed, for the user to review. No new media.

## 2026-12-28 · Published: Get in touch in the bottom bar

- On the user's yes, the entry before: pull request 8, merged into `main` as `63af86c`. No new media.
- Live in headless Chrome, 1440 x 900, 768 x 1024, 390 x 844: the same measures as on the local copy on Me, Work and Play, copying works by click and tap, no script errors.
- Not tried on a real phone or tablet, nor in Safari or Firefox. To go back: Vercel, Deployments, Instant Rollback.

## 2026-12-28 · Play: two pictures out

### Play

- Glowing ring and The last pour, the cup, are out of the wall (user). The clip The last pour, which ends on the same cup, and the picture with its title stay. 42 clips and 5 pictures are left, in the same order; the files are still in `images/play/`.

### Verification and release

- Local copy at 1024 x 768: 47 pieces in two rows of nearly the same length, neither picture left, none broken, no script errors. Build passes. Other sizes not checked, as it is a small change.
- Local only: not committed or pushed. No new media. Once live, the two files are leftovers on R2, like the old `workshop` and the four photos from Me: ask before deleting them.

## 2026-12-28 · Published: two pictures off Play

- On the user's yes, the entry before: pull request 9, merged into `main` as `c2f9858`. No new media.
- Live in headless Chrome, 1440 x 900, 768 x 1024, 390 x 844: Play opens after 4.8 to 5.7s, 47 pieces, both pictures gone, the clip The last pour still there, clips playing, no picture broken, no script errors. The app's own browser pane stayed on the logo, as it drew one frame a second; not a fault of the site.
- To go back: Vercel, Deployments, Instant Rollback.

## 2026-12-28 · Media address: nameservers switched to Cloudflare

- At 22:50, 24 hours after DNSSEC went off, the check passed again. The user saved `asa.ns.cloudflare.com` and `damon.ns.cloudflare.com` at Squarespace at 23:11; the .com registry had them within a minute.
- At 23:12, 10 public DNS services: 5 use the new nameservers, 5 still the old ones; site, mail (5 Google MX) and TXT right at all 10. Site up. The rest can take up to 48 hours. Email itself not tested: the user has to send one each way.
- To go back: Squarespace's own nameservers on the same page. Leave the records there as they are for now.
- Steps left, each with the user's yes: 1. `media.mographman.com` on the R2 bucket. 2. All files checked there, then `PUBLIC_MEDIA_URL` in Vercel and `.env`, the user reviews, publish; `r2.dev` stays on for a rollback. 3. DNSSEC on again through Cloudflare, once the switch has spread (after 48 hours).

## 2026-12-28 · Media address: media.mographman.com connected, site not switched

- On the user's yes: Cloudflare marked the domain active at 23:21; `media.mographman.com` connected to the bucket `ayush-portfolio-media` (`npx wrangler r2 bucket domain add`), TLS 1.2 or newer, certificate active. `r2.dev` stays on.
- All 702 files the site names: same size, type and ETag at both addresses, one-year caching, parts of clips (range requests) work. Cloudflare keeps copies near the visitor (first request MISS, then HIT; r2.dev has no such cache) and serves HTTP/2.
- Review copy: a build of the current site with `PUBLIC_MEDIA_URL=https://media.mographman.com`, served at http://localhost:4330 from the session's scratch folder. Nothing in `.env`, Vercel or the code changed; no `r2.dev` address is left in that build.
- Lighthouse on that copy, mobile: 96 and 98 (live with r2.dev, the night before: 93 and 92; local against live, so only roughly comparable).
- Headless Chrome, 390 x 844, 768 x 1024, 1440 x 900: opened on Work, Play, Me and a project, moves between them, reduced motion: all pictures and clips on screen there. At 1440 the long run stopped twice part-way (right after going back to Work from Play, and on the next Play), cause not found; the remaining steps passed apart, and Play, Work and reopening passed 3 of 3 here and 3 of 3 on the live site, equally fast.
- Not tried on a real phone, nor in Safari or Firefox. Email not tested by the user yet.
- Next, on the user's yes: `PUBLIC_MEDIA_URL` in Vercel and `.env`, publish, check live. DNSSEC through Cloudflare after 48 hours.

## 2026-12-28 · Published: media from media.mographman.com

- On the user's yes. Vercel no longer takes new values for a "Secret" whose name starts with `PUBLIC_`, nor lets its type change, so both `PUBLIC_MEDIA_URL` entries (Preview, Production) were deleted and added again as "Config" with the new address. `.env` has it too. Pull request 10, merged into `main` as `62c3a90`; no site code changed.
- Preview first: 702 files named at the new address, none at `r2.dev`. Live: the same on every page the home page links to.
- Live, Lighthouse here: mobile 93 and 96 (92 and 93 the night before), desktop 97 (96). Largest picture on mobile 3.0 and 2.6s (3.0 and 3.3).
- Live in headless Chrome, 390 x 844, 768 x 1024, 1440 x 900, the whole run each time: Work, Play, Me, a project, moves between them, reduced motion: all pictures and clips on screen there. Only on a phone, on the first move to Play, 2 of 7 clips were still on their way after 2.6s.
- Not tried on a real phone, nor in Safari or Firefox.
- To go back: `PUBLIC_MEDIA_URL` in Vercel to `https://pub-0b1762c31a494027813dae8191e5ff1a.r2.dev` and redeploy, or at once with Vercel, Deployments, Instant Rollback.

## 2026-12-30 · Social video: "MGM Post" in After Effects

- Built by script in the user's open project, from storyboard frames 9, 14, 12, 11, 13, 16, 15, 17 in Figma. 27 layers, no precomps, 1080 x 1080, 24 fps, work area 13.0s. No site code changed.
- Music: the user's screen recording from its first sound, 17 dB louder: `C:\Work\Personal\MGM\audio\mgm-post-music.wav`. The recording holds only 13.06s, so the video ends on the bar line at 13.0s and loops there, not at 14 or 15s.
- Grid 5 x 9 (storyboard 4 x 8; user: odd counts, a key in the exact middle). Six keys, one per vocal sound (A to F, F in the middle). Beat drop 9.30s: MGM keys become wheels; 10.23 one wheel; 10.70 capsule; 11.63 mographman.com.
- Between 7 and 9s the music repeats one sound, so there the presses go to keys not yet revealed: each press shows one more MGM.
- Each key's `Lit`, `Press` and `Spin` controls sit on its "pad + controls" layer; ring, symbols and size follow. Markers on the music layer name every hit.
- Checked in the render: 33 presses, at most 37 ms from their sound, 11 ms on average; key frames of every scene looked at. Not checked by ear, nor posted anywhere.
- Figma connector hit the plan's call limit: only frames 14 and 16 were seen as pictures, the others through their layout data.
- Copy of the project from before: `C:\Work\Personal\MGM\backup\MGM loader (before MGM Post).aep`.
- Open: the user's review. Rights for the song on social media are the user's to check.

## 2026-12-30 · Social video: second version, after the user's review

- The story (user): the presses are guesses at a password; each MGM is a key cracked; with all six in, the beat changes and the discs play.
- The other keys stay at full strength while the MGM keys are circles; they go at the cut to the single wheel (user).
- Key presses use the website's click effect (`flashStroke()`, `#nav-glow`; user): on in 40 ms, 90% at .32s, gone at 1s, one turn a second, a new press starts it over. Two glow layers a key, `near` and `wide`. A key with MGM keeps its ring (`Stay lit`), only the glow fades.
- Each MGM press first scrambles the symbols for a third of a second, then MGM appears (user: short, a little noticeable). The last is in at 9.0s.
- MGM keys turn into circles one after another in random order, C E B F A D, 2 frames apart, the first on the beat at 9.30s, all done by 9.96s (user).
- No scale pulses or overshoot from the circles to the end (user). Circles, single wheel and capsule turn at half the first version's speed (user).
- 39 layers, all editable. Render checked by frames; 33 presses at most 37 ms from their sound. Not checked by ear.
- Preview `C:\Work\Personal\MGM\renders\MGM Post v2.mp4`; the first version of the project is `backup\MGM loader (MGM Post v1).aep`.
- Open: the user's review.

## 2026-12-30 · Social video: third version

- Replaces the jump cut (user): the five outer circles go only up, down, left or right into the middle one, order C E B A D, 2 frames apart. Each takes 9 frames; the last arrives on the kick at 10.25s. The middle circle grows a little at each arrival, then to 92 px; it is the single wheel from there, at the same angle.
- Unlit buttons blink twice and vanish one by one in random order, 9.33s to 10.2s (user). The grid is now one group per key with its own opacity keys, no longer repeaters; the cover layer is gone.
- Key glow is the website's `#nav-glow`: four blurs of the coloured stroke, added at .7 exposure, scaled from the 39 px button to the 80 px key, then 25% wider (user). Layers `KEYS website glow 1` to `4b`, all fed by the comp `MGM Post key strokes (glow source)`.
- Tried and dropped: Deep Glow 2 (user). A gradient layer style is painted after effects, so the halo got its own off-centre gradient. Blurring a nested comp of coloured strokes avoids that.
- 31 layers. Render checked by frames; 33 presses at most 37 ms from their sound. Not checked by ear, nor side by side with the live website.
- Preview `C:\Work\Personal\MGM\renders\MGM Post v3.mp4`; the second version of the project is `backup\MGM loader (MGM Post v2).aep`.
- Open: the user's review.

## 2026-12-30 · Social video: 15-second version

- In this session, work only in `C:\Work\Personal\MGM\MGM loader.aep` and keep these notes; touch no other files (user).
- Exactly 15s, 360 frames (user). The recording is silent after about 13s, so one bar is repeated, joined at 12.08s and 13.94s, with a .12s fade at the end. The comp uses `audio\mgm-post-music-15s.wav`: keep it.
- Unlit buttons open maze paths; the circles turn through them and never pass over a button still showing (user). Last arrival on the kick at 11.63s.
- No motion blur anywhere (user). Circles stretch along their direction only while fast, then snap back; each move starts fast and lands slowly (user). `Stretch` slider on each key's pad layer.
- Circles blend into the centre one, no visible overlap and not liquid (user): layer `CIRCLES merge`, slider `Merge softness`, fed by the comp `MGM Post circles (merge source)`.
- The address decodes with straight cuts, no scaling or fading (user). Complete at 13.1s, held to the end.
- 32 layers. Checked: no circle touches a visible button or another moving circle in any frame; 33 presses at most 37 ms from their sound. Not checked by ear, above all the two music joins.
- No video exported of this version. The project before it is `backup\MGM loader (MGM Post v3).aep`.
- After Effects warns when a script arrives while another runs: send one at a time.
- Open: the user's review, then the export.

## 2026-12-30 · Social video: press and gradient speed

- The gradient turns at one speed, 20.2 degrees a frame, from the centre circle through the capsule and mographman.com to the last frame (user). It used to drop to about 2.
- Key presses shrink 12%, was 7% (user). Down on the hit, held about 2 frames, released without a bounce; `Press depth %` slider on each key's pad layer.
- Test render checked: 33 presses still at most 37 ms from their sound. No video exported.
- Opening presses (before MGM) scramble their symbols for up to 16 frames while the key is lit, about every 2 frames, at least two symbols changing each time (user: decoding more prominent there). A new press on the same key starts it again. The MGM keys keep their short 8-frame decode: a longer one with letters cutting in one by one was tried and undone (user).
- Exported at the user's request: `C:\Work\Personal\MGM\renders\MGM Post v4.mp4`, 1080x1080, 24 fps, 15s. Before it, fixed the first key starting already pressed in frame 0. Sound lines up with the music file to 0 ms.
- Open: the user listens to the music joins at 12.1s and 13.9s, then posts it.

## 2026-12-30 · DNSSEC on through Cloudflare

- 48 hours after the nameserver switch, all 10 DNS services checked used the new nameservers. The user enabled DNSSEC at Cloudflare; both nameservers sign every record, and the DS worked out from their key matches Cloudflare's own (key tag 2371, algorithm 13, digest type 2).
- The user saved the DS record at Squarespace at about 23:36; the .com registry has the same values.
- It went in about 20 minutes sooner than advised, so Cloudflare's public DNS failed a few lookups (site, media, mail, TXT) while it remembered unsigned answers. From 23:39, 12 services, 288 lookups a round, three rounds in a row: none failed. Cloudflare and Google report the site and media addresses as verified. Site, a project page and a media file load.
- Not checked: internet providers' own DNS; email itself (only its records).

## 2026-12-31 · Email and phones tested by the user

- After the move to Cloudflare, the new media address and DNSSEC, the user reports that email and the site on phones both work. Phone models and browsers not named. Nothing is open on the domain or media move.

## 2027-01-02 · Spinning favicon, "Email copied"

### Every page

- The favicon is the logo's gradient disc instead of "as" (user), also as the icon on a phone's home screen, there on the site's black. In the tab it turns with the logo on computers.
- Get in touch says "Email copied" after a click, was "Copied" (user). Everything else about it is the same. At full size the longer words ran off the right edge on phones (by 6 to 13px at 320 to 390px wide), so under 430px wide they are 16% smaller and the tick 14px.

### Verification

- Chrome on Windows: the icon seen turning in the tab; 60 frames a second with it, no script errors.
- The copied button measured at 320, 360, 375, 390, 412, 430 and 1366px wide in headless Chrome: on the screen at all of them, 7.5px or more from the edge.
- Not tried: Firefox, Safari (may show the icon still), a real phone or tablet. In a light tab the disc's white part is hard to see.

### Release

- Published at the user's request on 2027-01-02, with no new media for R2.
- Open: the picture shown when the site is shared (`og-image.png`) is still the old cream one.

## 2027-01-02 · Favicon stands still

- Every page: the turning favicon is out (user: it lagged in Brave; only the still gradient disc). `src/scripts/spinning-favicon.js` is deleted; the icon files are unchanged.
- Verification: the live site was tried in Edge and as an Android phone (emulated): "Email copied" shows and stays on the screen, no script errors. Firefox, Safari and a real phone not tried: neither browser is installed on this computer.
- Checked in the build: no script changes the icon any more, and its four links are as before.
- Release: published at the user's request on 2027-01-02, with no new media for R2.
