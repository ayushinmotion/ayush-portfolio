/* EDIT PROJECTS HERE
   One entry per project. This file feeds the homepage previews and every
   project detail page at /projects/<slug>/.

   Fields:
   - title, slug, shortDescription, role, year, type, tools, overview
   - links: [{ label, url }] -- empty urls and "#" are hidden
   - coverImage: default homepage/detail image
   - images: full project visual stack; supports image objects or card objects
   - cursorLabel: fallback hover label for project visuals
   - previousProject, nextProject: slugs of the neighbouring projects

   Image object:
   { src, alt, aspect, label }

   Card object:
   { card: 'wordmark'|'display', text, aspect, label }

   aspect: '43' | '34' | '45' | '11' | '169' (default) | '21' | '31', or the size, as '2000 / 1228'

   A project opens as side-scrolling rows, in the order of images. Between the media there can be:
   { intro: true }: where the title, overview and links go. They come first if this is left out.
   { heading, text }: a text panel. A blank line starts a new paragraph. `links: [{ text, url }]` makes words links.
   { text }: a short title

   HOME_PROJECTS and GRID_PROJECTS set which projects show on home and in Show all projects,
   and their order.

   HOME_STRIP controls the homepage media grid rhythm:
   wide = full-width 16:9 row, half = one cell in a two-column row.
   Pattern: 1-col → 2-col → 1-col → 2-col → 1-col
*/

export const HOME_PROJECTS = ['showreel-2025', 'dropbox', 'space', 'berger-paints', 'animated-reels', 'karan-showreel', 'adrush', 'livsain', 'trisecure', 'm11-studio', 'logo-animations']

export const GRID_PROJECTS = [
  'berger-paints',
  'dropbox',
  'showreel-2025',
  'space',
  'animated-reels',
  'karan-showreel',
  'trisecure',
  'logo-animations',
]

export const HOME_STRIP = [
  // 1-col — 16:9 showreel
  {
    slug: 'showreel-2025',
    layout: 'wide',
    type: 'video',
    src: 'videos/showreel-2025/showreel-2025-home-hq.mp4',
    poster: 'images/home-posters/showreel-2025-hq.webp',
    aspect: '169',
    alt: 'Showreel 2025 video',
    label: 'Showreel 2025 - Video',
  },
  // 2-col — portrait reels
  {
    slug: 'animated-reels',
    layout: 'half',
    type: 'video',
    src: 'videos/animated-reels/01-burnout-home-hq.mp4',
    poster: 'images/home-posters/animated-reels-hq.webp',
    aspect: '11',
    alt: 'Burnout animated reel',
    label: 'Animated Reels - Burnout Reel',
  },
  {
    slug: 'cred',
    layout: 'half',
    type: 'video',
    src: 'videos/cred/cred-animation-reel-home-hq.mp4',
    poster: 'images/home-posters/cred-hq.webp',
    aspect: '11',
    alt: 'Cred animation reel',
    label: 'Cred - Animation Reel',
  },
  // 1-col — 16:9
  {
    slug: 'dropbox',
    layout: 'wide',
    type: 'video',
    src: 'videos/dropbox/dropbox-reel-home-hq.mp4',
    poster: 'images/home-posters/dropbox-hq.webp',
    aspect: '169',
    alt: 'Dropbox keynote motion reel',
    label: 'Dropbox - Reel',
  },
  // 2-col — square logos
  {
    slug: 'logo-animations',
    layout: 'half',
    type: 'video',
    src: 'videos/logo-animations/luc-san-home-hq.mp4',
    poster: 'images/home-posters/logo-luc-san-hq.webp',
    aspect: '11',
    alt: 'Luc San logo animation',
    label: 'Logo Animations - Luc San',
  },
  {
    slug: 'logo-animations',
    layout: 'half',
    type: 'video',
    src: 'videos/logo-animations/smoothbot-home-hq.mp4',
    poster: 'images/home-posters/logo-smoothbot-hq.webp',
    aspect: '11',
    alt: 'Smoothbot logomark animation',
    label: 'Logo Animations - Smoothbot',
  },
  // 1-col — 16:9
  {
    slug: 'space',
    layout: 'wide',
    type: 'video',
    src: 'videos/space/space-video-home-hq.mp4',
    poster: 'images/home-posters/space-hq.webp',
    aspect: '169',
    alt: 'Into Space promotional animation',
    label: 'Space - Video',
  },
  // 2-col — exploration
  {
    slug: 'exploration',
    layout: 'half',
    type: 'video',
    src: 'videos/exploration/arya-home-hq.mp4',
    poster: 'images/home-posters/exploration-arya-hq.webp',
    aspect: '11',
    alt: 'Arya type exploration',
    label: 'Exploration - Arya',
  },
  {
    slug: 'exploration',
    layout: 'half',
    type: 'video',
    src: 'videos/exploration/the-last-pour-home-hq.mp4',
    poster: 'images/home-posters/exploration-last-pour-hq.webp',
    aspect: '11',
    alt: 'The Last Pour',
    label: 'Exploration - The Last Pour',
  },
]

// One animated reel: its number, title and description, and the film with its own player.
const reel = (number, heading, text, file, poster = file) => ({
  reel: { number, heading, text },
  type: 'video',
  src: `videos/animated-reels/${file}.mp4`,
  poster: `images/animated-reels/${poster}.webp`,
  label: `Animated Reels - ${heading} Reel`,
})

export const PROJECTS = [
  {
    title: 'Showreel 2025',
    slug: 'showreel-2025',
    thumb: 'images/home-posters/showreel-2025-thumb.webp',
    categories: ['Showreel'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#bdc6b2', '#74a788', '#c1cab0'],
    shortDescription: 'A motion design reel collecting brand, type, and visual system work.',
    role: 'Motion Design, Art Direction',
    year: '2025',
    type: 'Personal',
    tools: 'After Effects, Cinema 4D, Premiere Pro',
    // From the user's Behance page: only the title, description, credits and main video.
    plain: true,
    overview:
      'It\'s been a very lucky year for me personally and professionally. I got a chance to work for brands I never thought of in my dreams. Getting serious this year to expand my vision and bring little diversity in my motion design work, learn new tools and upskill ASAP.\n\nThanks to all the people who trusted in me and special thanks to my homies Hue.man who always was there for me whenever I needed and I cherish the sweet and sour moments I shared with you till date.\n\nHappy new year to everyone who is reading this, I hope that 2026 will bring more peace in our life.',
    overviewLinks: [{ text: 'Hue.man', url: 'https://www.behance.net/wearehueman' }],
    credits: [
      { role: 'Motion Design', name: 'Ayush Sharma' },
      { role: 'Music', name: 'KOAD - dirty' },
    ],
    links: [],
    coverImage: {
      type: 'video',
      src: 'videos/showreel-2025/showreel-2025-home-hq.mp4',
      poster: 'images/home-posters/showreel-2025-title.webp',
      alt: 'Showreel 2025 video',
      aspect: '169',
      label: 'Showreel 2025 - Video',
    },
    images: [{ film: true, type: 'video', src: 'videos/showreel-2025/showreel-2025.mp4', poster: 'images/home-posters/showreel-2025-hq.webp', aspect: '43', label: 'Showreel 2025' }],
    cursorLabel: 'Showreel 2025 - Detail',
    previousProject: 'berger-paints',
    nextProject: 'animated-reels',
  },
  {
    title: 'Animated Reels',
    slug: 'animated-reels',
    thumb: 'images/home-posters/animated-reels-thumb.webp',
    categories: ['Animated videos'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#e5dde0', '#d4e1fa', '#efe7ed'],
    shortDescription: 'Instagram reel animations for rightbrainedhuman.',
    role: 'Motion Design, Editing',
    year: '2022-2023',
    type: 'Client',
    tools: 'After Effects, Premiere Pro',
    overview:
      'I started working with Apeksha in 2022 and created a series of Instagram reels for rightbrainedhumans.com over the course of a year. She helped with frame design for the animations, and the project taught me a lot about sound design, editing, and shaping motion work with a clearer point of view.\n\nThrough that collaboration and a later mentorship session, she helped me see where my portfolio could diversify into different areas of motion design.',
    testimonial: {
      quote:
        'Ayush Sharma is my go to motion designer and I highly recommend to contact him for any type of motion graphic work!',
      author: 'Apeksha Gupta',
      photo: 'images/animated-reels/apeksha-gupta.webp',
    },
    links: [{ label: 'rightbrainedhumans.com', url: 'https://www.instagram.com/rightbrainedhuman/?hl=en' }],
    coverImage: {
      type: 'video',
      src: 'videos/animated-reels/01-burnout-home-hq.mp4',
      poster: 'images/home-posters/animated-reels-hq.webp',
      alt: 'Burnout animated reel',
      aspect: '9 / 16',
      label: 'Animated Reels - Burnout Reel',
    },
    scope: '10 animated reels and sound design.',
    credits: [
      { role: 'Client', name: 'Apeksha Gupta (Right\u00a0Brained\u00a0Human)' },
      { role: 'Animation and sound design', name: 'Ayush Sharma' },
      { role: 'Project presentation', name: 'Siddique', url: 'https://www.behance.net/siddiquemotion' },
    ],
    // Titles and descriptions are from https://www.behance.net/gallery/198949941/Animated-Reels
    images: [
      reel(1, 'Burn out', 'Creativity is the first thing to go when mind and body are exhausted. Stop ignoring the signs. Stay creative.',
        '01-burnout'),
      reel(2, 'Finding ideas', 'Finding ideas can be a daunting task, but not when you are looking in the right places. Watch this one to see some interesting places I found for you to start looking for ideas.',
        '02-ideas-sound', '02-ideas'),
      reel(3, 'Skill of the future: creativity', '“You’re a creator, a problem solver, a generous leader who is making things better by producing a new way forward.” — Seth Godin',
        '03-creativity'),
      reel(4, 'Overwhelm', 'Do you have creative overload? Can’t keep up with all your brilliant ideas.',
        '04-too-many-ideas'),
      reel(5, 'What is originality?', 'Everything is original, yet nothing is.',
        '05-originality'),
      reel(6, 'Looking for validation?', 'Prioritize excellence, success will follow.',
        '06-validation'),
      reel(7, 'Money balance', 'Prioritize excellence, success will follow.',
        '07-money-balance'),
      reel(8, 'Client: biggest advocate', '100% of my design business has been made through client referrals. I spent zero on any kind of marketing and just focused on delivering good work and fostering good relationships. Results: a seven figure path breaking revenue in just 3 years.',
        '08-clients-sound', '08-clients'),
      reel(9, 'Goldilocks zone', 'This may be why you procrastinate or can’t focus!',
        '09-goldilocks-zone-sound', '09-goldilocks-zone'),
      reel(10, 'Creativity equation', 'Too many ideas that lack priority get overwhelming. Constant worrying, coupled with no action, will not lead to anything. Shortlisted ideas that can be executed will result in deep work.',
        '10-equation'),
    ],
    cursorLabel: 'Animated Reels - Detail',
    previousProject: 'berger-paints',
    nextProject: 'dropbox',
  },
  {
    title: 'Animation for Dropbox Keynote',
    slug: 'dropbox',
    // The user's still, 1920 x 1080, on home and in Show all projects.
    thumb: 'images/home-posters/dropbox-thumb.webp',
    categories: ['Animated videos'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#0b0809', '#170f0c', '#0c0909'],
    shortDescription: 'Motion graphics for a live Dropbox keynote on craft and quality.',
    role: 'Motion Design',
    year: '2024',
    type: 'Client',
    tools: 'After Effects, Premiere Pro',
    // From the user's Behance page: only the title, description, credits and main video.
    plain: true,
    overview:
      'I recently had the opportunity to create motion graphics for a live Dropbox keynote event, under the creative direction of Charmie Shah. This was my first experience working on a keynote event, and I explored several new tools and plugins during the process.\n\nIn this talk, Alastair Simpson, Dropbox\'s VP of Design, shares the cultural transformation his team underwent over the past year. He discusses how a movement focused on enhancing craftsmanship and quality has reshaped their approach to design. Alastair highlights both the challenges and triumphs of this journey, showcasing the creative solutions that propelled their progress. Through practical insights and real-world examples, you\'ll see how the team\'s commitment to quality has made a tangible impact on Dropbox\'s products.',
    overviewLinks: [{ text: 'Alastair Simpson', url: 'https://www.linkedin.com/in/alastairsimpson/' }],
    credits: [
      { role: 'Creative Direction', name: 'Charmie Shah', url: 'https://www.charmieshah.com/' },
      { role: 'Motion Design', name: 'Ayush Sharma' },
      { role: 'Music', name: 'Aminé - CANTU ft. MadeinTYO (Instrumental)' },
    ],
    links: [],
    coverImage: {
      type: 'video',
      src: 'videos/dropbox/dropbox-reel-home-hq.mp4',
      poster: 'images/home-posters/dropbox-hq.webp',
      alt: 'Dropbox keynote motion reel',
      aspect: '169',
      label: 'Dropbox - Reel',
    },
    images: [
      { film: true, type: 'video', src: 'videos/dropbox/dropbox-reel.mp4', poster: 'images/dropbox/dropbox-reel-poster.png', aspect: '169', label: 'Animation for Dropbox Keynote' },
      // The user wants these kept here, unlike on the other one-video projects.
      { src: 'images/dropbox/keynote-event/2.jpg', alt: 'Alastair Simpson on the keynote stage with the curiosity, exposure and vulnerability slide', layout: 'full', aspect: '3 / 2', label: 'Dropbox - Keynote Event' },
      { src: 'images/dropbox/posting-gifs/3.gif', alt: 'Dropbox keynote posting animation 3', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { type: 'video', src: 'images/dropbox/posting-gifs/4.mp4', alt: 'Dropbox keynote posting animation 4', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/5.gif', alt: 'Dropbox keynote posting animation 5', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/6.gif', alt: 'Dropbox keynote posting animation 6', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/7.gif', alt: 'Dropbox keynote posting animation 7', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/8.gif', alt: 'Dropbox keynote posting animation 8', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/9.gif', alt: 'Dropbox keynote posting animation 9', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { type: 'video', src: 'images/dropbox/posting-gifs/10.mp4', alt: 'Dropbox keynote posting animation 10', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/11.gif', alt: 'Dropbox keynote posting animation 11', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/12.gif', alt: 'Dropbox keynote posting animation 12', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/13.gif', alt: 'Dropbox keynote posting animation 13', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/keynote-event/14.jpg', alt: 'Alastair Simpson speaking about taste at the Dropbox keynote', layout: 'full', aspect: '3 / 2', label: 'Dropbox - Keynote Event' },
      { src: 'images/dropbox/posting-gifs/15.gif', alt: 'Dropbox keynote posting animation 15', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/16.gif', alt: 'Dropbox keynote posting animation 16', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/17.gif', alt: 'Dropbox keynote posting animation 17', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/18.gif', alt: 'Dropbox keynote posting animation 18', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/19.gif', alt: 'Dropbox keynote posting animation 19', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/20.gif', alt: 'Dropbox keynote posting animation 20', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/21.gif', alt: 'Dropbox keynote posting animation 21', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/22.gif', alt: 'Dropbox keynote posting animation 22', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/23.gif', alt: 'Dropbox keynote posting animation 23', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/24.gif', alt: 'Dropbox keynote posting animation 24', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/25.gif', alt: 'Dropbox keynote posting animation 25', layout: 'half', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/26.gif', alt: 'Dropbox keynote posting animation 26', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/posting-gifs/27.gif', alt: 'Dropbox keynote posting animation 27', layout: 'full', aspect: '169', label: 'Dropbox - Posting Gif' },
      { src: 'images/dropbox/keynote-event/28.jpg', alt: 'Wide view of the keynote venue during the Dropbox talk', layout: 'full', aspect: '3 / 2', label: 'Dropbox - Keynote Event' },
    ],
    cursorLabel: 'Dropbox - Detail',
    previousProject: 'animated-reels',
    nextProject: 'cred',
  },
  {
    title: 'Cred',
    slug: 'cred',
    categories: ['Animated videos'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#111414', '#131716', '#141615'],
    shortDescription: 'Motion branding animations for cred.',
    role: 'Motion Design',
    year: '2025',
    type: 'Client',
    tools: 'After Effects, Premiere Pro',
    overview:
      'Motion branding work for cred. Antichaos is a fast, type-led piece, and the animation reel collects short motion explorations from the collaboration. Both are cut for vertical viewing and kept deliberately short.',
    links: [],
    coverImage: {
      type: 'video',
      src: 'videos/cred/cred-animation-reel-home-hq.mp4',
      poster: 'images/home-posters/cred-hq.webp',
      alt: 'Cred animation reel',
      aspect: '9 / 16',
      label: 'Cred - Animation Reel',
    },
    images: [
      { text: 'antichaos', label: 'Cred - Antichaos' },
      {
        type: 'video',
        src: 'videos/cred/antichaos.mp4',
        alt: 'Antichaos animation for cred',
        aspect: '9 / 16',
        label: 'Cred - Antichaos Reel',
        controls: true,
        showTime: true,
        pauseOnOverlayClick: true,
      },
      { text: 'animation reel', label: 'Cred - Animation Reel' },
      {
        type: 'video',
        src: 'videos/cred/cred-animation-reel.mp4',
        alt: 'Cred animation reel',
        aspect: '9 / 16',
        label: 'Cred - Animation Reel',
        controls: true,
        showTime: true,
        pauseOnOverlayClick: true,
      },
    ],
    cursorLabel: 'Cred - Detail',
    previousProject: 'dropbox',
    nextProject: 'space',
  },
  {
    title: 'IntoSpace - Motion Video',
    slug: 'space',
    // The user's still, 1920 x 1080, on home and in Show all projects.
    thumb: 'images/home-posters/space-thumb.webp',
    categories: ['Animated videos'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#ffffff', '#fefefe', '#ffffff'],
    shortDescription: 'Promotional animation for Into Space, a Web3 prediction marketplace.',
    role: 'Motion Design, Storyboarding',
    year: '2025',
    type: 'Client',
    tools: 'After Effects, Illustrator',
    // From the user's Behance page: only the title, description, credits and main video.
    plain: true,
    overview:
      'I created a short animated video for Into Space, a Web3 marketplace, to help grow their brand awareness on Twitter. The video explains how users can place bids and use "leverage" to increase their trading profits while staying secure.\n\nMy goal was to take these complex crypto features and turn them into a simple, visual story that anyone can understand. I handled the entire process, from the initial storyboard and design to the final motion graphics.',
    overviewLinks: [{ text: 'Into Space', url: 'https://into.space/' }],
    credits: [
      { role: 'Creative Direction', name: 'Vortex Films', url: 'https://vortexfilms.in/' },
      {
        role: 'Motion Design',
        name: 'Ayush, Tushar',
        nameLinks: [{ text: 'Tushar', url: 'https://www.instagram.com/tusk3rz_' }],
      },
      { role: 'Music', name: 'COMË N GO' },
    ],
    links: [],
    coverImage: {
      type: 'video',
      src: 'videos/space/space-video-home-hq.mp4',
      poster: 'images/home-posters/space-hq.webp',
      alt: 'Into Space promotional animation',
      aspect: '169',
      label: 'Space - Video',
    },
    images: [{ film: true, type: 'video', src: 'videos/space/space-video.mp4', poster: 'images/home-posters/space-hq.webp', aspect: '169', label: 'IntoSpace - Motion Video' }],
    cursorLabel: 'Space - Detail',
    previousProject: 'cred',
    nextProject: 'logo-animations',
  },
  {
    title: 'Logo Animations',
    slug: 'logo-animations',
    thumb: 'images/home-posters/logo-animations-thumb.webp',
    categories: ['Logo animation'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#386eeb', '#7c9ae1', '#4874dc'],
    shortDescription: 'Logo reveals, motion marks, and identity loops across brands and startups.',
    role: 'Motion Design',
    year: '2020-2025',
    type: 'Client',
    tools: 'After Effects, Cinema 4D, Illustrator',
    overview:
      'A collection of logo animations and motion marks built for brands, startups, and esports teams. The work spans playful reveals, 3D mesh transitions, loading loops, and social-first square formats — each tuned to the identity it represents.',
    links: [],
    coverImage: {
      type: 'video',
      src: 'videos/logo-animations/clickup-logo-animation.mp4',
      poster: 'images/home-posters/logo-animations.jpg',
      alt: 'ClickUp logo animation',
      aspect: '169',
      label: 'Logo Animations - ClickUp',
    },
    // The media fills the page from side to side, in even columns (ProjectTiles.astro).
    wall: true,
    images: [
      // Every logo animation from the six Behance volumes, in reading order across the wall.
      { type: 'video', src: 'videos/logo-animations/adobe-logo-animation.mp4', alt: 'Adobe logo animation', aspect: '169', label: 'Logo Animations - Adobe' },
      { type: 'video', src: 'videos/logo-animations/aim-logo-animation-mp4.mp4', alt: 'AIM logo animation', aspect: '11', label: 'Logo Animations - AIM' },
      { type: 'video', src: 'videos/logo-animations/adrush-logo-animation.mp4', alt: 'Adrush logo animation', aspect: '169', label: 'Logo Animations - Adrush' },
      { type: 'video', src: 'videos/logo-animations/all-zupit-clean.mp4', alt: 'All Zupit logo animation', aspect: '169', label: 'Logo Animations - All Zupit' },
      { type: 'video', src: 'videos/logo-animations/mpl.mp4', alt: 'MPL logo animation', aspect: '169', label: 'Logo Animations - MPL' },
      { type: 'video', src: 'videos/logo-animations/space-logo.mp4', alt: 'Space logo animation', aspect: '21', label: 'Logo Animations - Space' },
      { type: 'video', src: 'videos/logo-animations/clickup-logo-animation.mp4', alt: 'ClickUp logo animation', aspect: '169', label: 'Logo Animations - ClickUp' },
      { type: 'video', src: 'videos/logo-animations/silks-logo-animation-mp4.mp4', alt: 'Silks logo animation', aspect: '169', label: 'Logo Animations - Silks' },
      { type: 'video', src: 'videos/logo-animations/alpinestar-post.mp4', alt: 'Alpinestar logo animation', aspect: '11', label: 'Logo Animations - Alpinestar' },
      { type: 'video', src: 'videos/logo-animations/gaming-akhada-logo-animation.mp4', alt: 'Gaming Akhada logo animation', aspect: '169', label: 'Logo Animations - Gaming Akhada' },
      { type: 'video', src: 'videos/logo-animations/jdm-junkies.mp4', alt: 'JDM Junkies logo animation', aspect: '169', label: 'Logo Animations - JDM Junkies' },
      { type: 'video', src: 'videos/logo-animations/sparked-logo-animation.mp4', alt: 'Sparked logo animation', aspect: '21', label: 'Logo Animations - Sparked' },
      { type: 'video', src: 'videos/logo-animations/gray-pattern-logo-animation-mp4.mp4', alt: 'Gray Pattern logo animation', aspect: '169', label: 'Logo Animations - Gray Pattern' },
      { type: 'video', src: 'videos/logo-animations/ibm-logo-animation.mp4', alt: 'IBM logo animation', aspect: '169', label: 'Logo Animations - IBM' },
      { type: 'video', src: 'videos/logo-animations/smoothbot-logomark-animation-black-bg.mp4', alt: 'Smoothbot logomark animation', aspect: '11', label: 'Logo Animations - Smoothbot' },
      { type: 'video', src: 'videos/logo-animations/innargi-logo-animation-final.mp4', alt: 'Innargi logo animation', aspect: '169', label: 'Logo Animations - Innargi' },
      { type: 'video', src: 'videos/logo-animations/tint-studio.mp4', alt: 'Tint Studio logo animation', aspect: '169', label: 'Logo Animations - Tint Studio' },
      { type: 'video', src: 'videos/logo-animations/speed-logo-animation.mp4', alt: 'Speed logo animation', aspect: '21', label: 'Logo Animations - Speed' },
      { type: 'video', src: 'videos/logo-animations/kyp-fifa-esports-club-logo-animation-mp4.mp4', alt: 'KYP FIFA Esports Club logo animation', aspect: '169', label: 'Logo Animations - KYP FIFA Esports Club' },
      { type: 'video', src: 'videos/logo-animations/m11-studio-logo-animation.mp4', alt: 'M11 Studio logo animation', aspect: '169', label: 'Logo Animations - M11 Studio' },
      { type: 'video', src: 'videos/logo-animations/viking-esports-logo-animation-mp4.mp4', alt: 'Viking Esports logo animation', aspect: '169', label: 'Logo Animations - Viking Esports' },
      { type: 'video', src: 'videos/logo-animations/twitter-logo-animation-5.mp4', alt: 'Twitter logo animation', aspect: '11', label: 'Logo Animations - Twitter' },
      { type: 'video', src: 'videos/logo-animations/k-star.mp4', alt: 'K-star logo animation', aspect: '169', label: 'Logo Animations - K-star' },
      { type: 'video', src: 'videos/logo-animations/voiceflow-logo-animation.mp4', alt: 'Voiceflow logo animation', aspect: '169', label: 'Logo Animations - Voiceflow' },
      { type: 'video', src: 'videos/logo-animations/sword-shield-logo-animation.mp4', alt: 'Sword & Shield logo animation', aspect: '21', label: 'Logo Animations - Sword & Shield' },
      { type: 'video', src: 'videos/logo-animations/wildflower-logo-animation.mp4', alt: 'Wildflower logo animation', aspect: '169', label: 'Logo Animations - Wildflower' },
      { type: 'video', src: 'videos/logo-animations/grid-logo-animation.mp4', alt: 'Grid logo animation', aspect: '169', label: 'Logo Animations - Grid' },
      { type: 'video', src: 'videos/logo-animations/we-think.mp4', alt: 'We Think logo animation', aspect: '43', label: 'Logo Animations - We Think' },
      { type: 'video', src: 'videos/logo-animations/rise.mp4', alt: 'Rise logo animation', aspect: '169', label: 'Logo Animations - Rise' },
      { type: 'video', src: 'videos/logo-animations/livsain-logo-animation.mp4', alt: 'Livsain logo animation', aspect: '169', label: 'Logo Animations - Livsain' },
      { type: 'video', src: 'videos/logo-animations/ayushinmotion.mp4', alt: 'Ayushinmotion logo animation', aspect: '21', label: 'Logo Animations - Ayushinmotion' },
      { type: 'video', src: 'videos/logo-animations/loading-animation.mp4', alt: 'Threads logo animation', aspect: '169', label: 'Logo Animations - Threads' },
      { type: 'video', src: 'videos/logo-animations/ping-logo-animation.mp4', alt: 'Ping logo animation', aspect: '169', label: 'Logo Animations - Ping' },
      { type: 'video', src: 'videos/logo-animations/prospeer-logo-animation-2.mp4', alt: 'Prospeer logo animation', aspect: '169', label: 'Logo Animations - Prospeer' },
      { type: 'video', src: 'videos/logo-animations/quantum-leaf.mp4', alt: 'Quantum Leaf logo animation', aspect: '169', label: 'Logo Animations - Quantum Leaf' },
      { type: 'video', src: 'videos/logo-animations/safehouse-logo-animation.mp4', alt: 'Safehouse logo animation', aspect: '169', label: 'Logo Animations - Safehouse' },
      { type: 'video', src: 'videos/logo-animations/dc-cargo-mall.mp4', alt: 'DC Cargo Mall logo animation', aspect: '169', label: 'Logo Animations - DC Cargo Mall' },
      { type: 'video', src: 'videos/logo-animations/tseries-mp4.mp4', alt: 'T-Series logo animation', aspect: '1920 / 1046', label: 'Logo Animations - T-Series' },
    ],
    cursorLabel: 'Logo Animations - Detail',
    previousProject: 'space',
    nextProject: 'berger-paints',
  },
  {
    title: 'Exploration',
    slug: 'exploration',
    categories: ['Animated videos'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#cee2d6', '#cde2d8', '#cfe1d6'],
    shortDescription: 'Personal motion studies across type, loops, and visual experiments.',
    role: 'Motion Design',
    year: '2023-2025',
    type: 'Personal',
    tools: 'After Effects, Cinema 4D, Illustrator',
    overview:
      'A set of personal explorations spanning type experiments, logo loops, and short visual studies. These pieces were made to try ideas freely — rhythm, texture, and form — outside of client briefs.',
    links: [],
    coverImage: {
      type: 'video',
      src: 'videos/exploration/arya-home-hq.mp4',
      poster: 'images/home-posters/exploration-arya-hq.webp',
      alt: 'Arya type exploration',
      aspect: '11',
      label: 'Exploration - Arya',
    },
    images: [
      // Squares paired in two columns
      { type: 'video', src: 'videos/exploration/arya-type-exploration.mp4', poster: 'images/exploration/arya-type-exploration.jpg', alt: 'Arya type exploration', layout: 'half', aspect: '11', label: 'Exploration - Arya', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/the-last-pour.mp4', poster: 'images/exploration/the-last-pour.jpg', alt: 'The Last Pour', layout: 'half', aspect: '11', label: 'Exploration - The Last Pour', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/all-comp.mp4', poster: 'images/exploration/all-comp.jpg', alt: 'All Comp', layout: 'half', aspect: '11', label: 'Exploration - All Comp', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/disc1-loop-music.mp4', poster: 'images/exploration/disc1-loop-music.jpg', alt: 'Disc1 loop music', layout: 'half', aspect: '11', label: 'Exploration - Disc1', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/heart-brain.mp4', poster: 'images/exploration/heart-brain.jpg', alt: 'Heart and brain', layout: 'half', aspect: '11', label: 'Exploration - Heart & Brain', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/heat-waves.mp4', poster: 'images/exploration/heat-waves.jpg', alt: 'Heat waves', layout: 'half', aspect: '11', label: 'Exploration - Heat Waves', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/hotwheels.mp4', poster: 'images/exploration/hotwheels.jpg', alt: 'Hotwheels', layout: 'half', aspect: '11', label: 'Exploration - Hotwheels', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/road-to-heaven.mp4', poster: 'images/exploration/road-to-heaven.jpg', alt: 'Road to heaven', layout: 'half', aspect: '11', label: 'Exploration - Road to Heaven', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/stalking.mp4', poster: 'images/exploration/stalking.jpg', alt: 'Stalking', layout: 'half', aspect: '11', label: 'Exploration - Stalking', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/directionless-wondering.mp4', poster: 'images/exploration/directionless-wondering.jpg', alt: 'Directionless wondering', layout: 'half', aspect: '11', label: 'Exploration - Directionless Wondering', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/mtv-logo-post.mp4', poster: 'images/exploration/mtv-logo-post.jpg', alt: 'MTV logo post', layout: 'half', aspect: '11', label: 'Exploration - MTV', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/tga-logo-animation.mp4', poster: 'images/exploration/tga-logo-animation.jpg', alt: 'TGA logo animation', layout: 'half', aspect: '11', label: 'Exploration - TGA', controls: true, showTime: true, pauseOnOverlayClick: true },
      // 4:5 portraits paired
      { type: 'video', src: 'videos/exploration/endless-road.mp4', poster: 'images/exploration/endless-road.jpg', alt: 'Endless road', layout: 'half', aspect: '45', label: 'Exploration - Endless Road', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/corrupted-mind.mp4', poster: 'images/exploration/corrupted-mind.jpg', alt: 'Corrupted mind', layout: 'half', aspect: '45', label: 'Exploration - Corrupted Mind', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/prateek-100k.mp4', poster: 'images/exploration/prateek-100k.jpg', alt: 'Prateek 100k animation', layout: 'half', aspect: '45', label: 'Exploration - Prateek 100k', controls: true, showTime: true, pauseOnOverlayClick: true },
      { type: 'video', src: 'videos/exploration/transformer.mp4', poster: 'images/exploration/transformer.jpg', alt: 'Transformer', layout: 'half', aspect: '45', label: 'Exploration - Transformer', controls: true, showTime: true, pauseOnOverlayClick: true },
    ],
    cursorLabel: 'Exploration - Detail',
    previousProject: 'logo-animations',
    nextProject: 'berger-paints',
  },
  {
    title: 'Berger Paints',
    slug: 'berger-paints',
    // The user's still, 1920 x 1080, on home and in Show all projects.
    thumb: 'images/home-posters/berger-paints-thumb.webp',
    categories: ['Motion branding'],
    // Left, middle and right colour of the cover, for the home page glow.
    glow: ['#ffffff', '#fefefe', '#ffffff'],
    shortDescription:
      'Visual identity redesign for Berger Paints — modernizing the brand while holding onto its heritage of quality and reliability.',
    role: 'Visual Identity, Motion and 3D Animation',
    year: '2025',
    type: 'Case Study',
    tools: 'Illustrator, After Effects, Photoshop',
    overview:
      'The Berger Paints Visual Identity Redesign is a case study focused on transforming and modernizing the brand’s visual presence. The work reimagines aesthetic elements and applications to refine Berger Paints’ identity — capturing the brand’s essence while raising its visual appeal, elevating product presentation, and positioning the brand for growth in a competitive market.',
    credits: [
      {
        role: 'Branding & Identity Redesign',
        name: 'Prateek Sharma, Harsh Bika',
        nameLinks: [
          { text: 'Prateek Sharma', url: 'https://www.behance.net/layoutguy' },
          { text: 'Harsh Bika', url: 'https://www.behance.net/hrshbika' },
        ],
      },
      { role: '2D Animation', name: 'Ayush Sharma' },
      {
        role: '3D Design & Animation',
        name: 'Saurabh Shrimali',
        url: 'https://www.behance.net/saurabhvisuals',
      },
    ],
    links: [{ label: 'View full project here', url: 'https://www.behance.net/gallery/203789997/Berger-Paints-Redesign-Case-Study' }],
    coverImage: {
      type: 'video',
      src: 'videos/berger-paints/04.mp4',
      poster: 'images/berger-paints/04-poster.webp',
      alt: 'Berger Paints visual identity motion',
      aspect: '169',
      label: 'Berger Paints',
    },
    images: [
      {
        type: 'video',
        src: 'videos/berger-paints/04.mp4',
        poster: 'images/berger-paints/04-poster.webp',
        alt: 'Berger Paints visual identity motion',
        aspect: '169',
        label: 'Berger Paints',
        controls: true,
        showTime: true,
        pauseOnOverlayClick: true,
      },
      // From here on, the Behance project in its own order (user, 2026-12-25). Its opening text and film are at the top of the page.
      { src: 'images/berger-paints/behance-00.webp', alt: 'Four redesigned Berger Paints buckets on coloured blocks', layout: 'full', aspect: '1644 / 1080', label: 'Berger Paints' },
      {
        heading: 'About Berger Paints™',
        text:
          'Founded in 1923, Berger Paints is a leading name in the paint industry, renowned for its quality and innovation. Over the decades, the company has evolved from its origins to become a major player in both residential and industrial markets. Berger Paints is celebrated for its advanced technologies and sustainable practices, offering high-performance, eco-friendly products. Its success is reflected in its durable, vibrant paints and numerous industry accolades. By adapting to market trends, Berger Paints upholds a strong reputation for excellence and remains dedicated to meeting the evolving needs of its diverse clientele.',
      },
      { src: 'images/berger-paints/behance-04.webp', alt: 'A hand rolling blue paint, with the words Paint your Imagination', layout: 'full', aspect: '1920 / 830', label: 'Berger Paints' },
      {
        heading: 'Why Redesign?',
        text:
          'The primary purpose of our redesign is to attract a new audience while reestablishing Berger Paints’ core values in line with today’s customer expectations. This redesign aims to uphold the brand’s traditional values of quality and reliability, infusing a modern aesthetic that resonates with contemporary tastes.\n\nBy merging heritage with innovation, the redesign refreshes Berger Paints’ visual identity and engages a new market segment. This modern look is designed to shift customer perceptions, enhancing the brand’s appeal and relevance in today’s competitive landscape and fostering a deeper connection with a broader audience.',
      },
      { type: 'video', src: 'videos/berger-paints/logo-colours.mp4', poster: 'images/berger-paints/logo-colours-poster.webp', alt: 'Why redesign, written by hand', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-07.webp', alt: 'The original Berger logo', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/story.mp4', poster: 'images/berger-paints/story-poster.webp', alt: 'Berger Paints storyboard animation', layout: 'full', aspect: '1600 / 900', label: 'Berger Paints' },
      {
        heading: 'Brand Essence',
        text:
          'Berger Paints’ brand essence is built on quality, innovation, and reliability. It reflects a commitment to enhancing surfaces with exceptional, durable products while advancing paint technology and offering eco-friendly solutions.\n\nThe essence is also about understanding customer needs and providing a diverse palette of colors and finishes. This combination of tradition and modernity establishes Berger Paints as a trusted partner in creating spaces with enduring beauty and performance.',
      },
      { type: 'video', src: 'videos/berger-paints/logo-construction.mp4', poster: 'images/berger-paints/logo-construction-poster.webp', alt: 'How the new logo is constructed', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-11.webp', alt: 'The original logo beside the redesign', layout: 'full', aspect: '1920 / 960', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/new-logo.mp4', poster: 'images/berger-paints/new-logo-poster.webp', alt: 'The new Berger Paints logo design', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      {
        heading: 'The Redesign',
        text:
          'In our redesign, we drew major inspiration from Berger Paints’ existing logo while introducing fresh elements. The updated symbol is simplified for greater ease of recall and legibility, ensuring adaptability across various brand applications. The design incorporates motifs such as the sunrise and a peacock spreading its wings, symbolizing growth, renewal, and a dynamic connection with the audience.',
      },
      { src: 'images/berger-paints/behance-14.webp', alt: 'The new Berger Paints logo on a wall', layout: 'full', aspect: '2000 / 1126', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/logo-animation.mp4', poster: 'images/berger-paints/logo-animation-poster.webp', alt: 'The new logo in motion', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      {
        heading: 'Colors',
        text:
          'The new color palette retains the original hues but features more saturated and modern tones. This update provides a refreshed, contemporary feel, enhancing the brand’s visual impact while respecting its heritage. The updated colors aim to evoke vibrancy and relevance, making the brand more engaging.',
      },
      {
        heading: 'Typography',
        text:
          'Typography has been meticulously designed for legibility and versatility, ensuring clear readability at various scales, from large signage to small print. This focus on typographic precision supports diverse brand uses and enhances overall brand consistency and effectiveness.',
      },
      { src: 'images/berger-paints/behance-17.webp', alt: 'Paint colour cards', layout: 'full', aspect: '2000 / 1334', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-18.webp', alt: 'Business cards', layout: 'full', aspect: '2000 / 1376', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-19.webp', alt: 'Letterheads, cards and envelope', layout: 'full', aspect: '2000 / 1754', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-20.webp', alt: 'Letterhead and business cards', layout: 'full', aspect: '2000 / 1334', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-21.webp', alt: 'Colour catalogue cover', layout: 'full', aspect: '2000 / 1264', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-22.webp', alt: 'Create serene spaces with Berger Paints', layout: 'full', aspect: '1920 / 698', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/bucket-5.mp4', poster: 'images/berger-paints/bucket-5-poster.webp', alt: 'Paint buckets falling', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-24.webp', alt: 'Three framed posters', layout: 'full', aspect: '2000 / 1316', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-25a.webp', alt: 'Poster with a vase', layout: 'half', aspect: '1200 / 1806', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-25b.webp', alt: 'Framed poster, Paint your Imagination', layout: 'half', aspect: '1200 / 1806', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/bucket-2.mp4', poster: 'images/berger-paints/bucket-2-poster.webp', alt: 'A paint bucket in motion', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/wall-mockup.mp4', poster: 'images/berger-paints/wall-mockup-poster.webp', alt: 'Wall and poster designs', layout: 'full', aspect: '1920 / 960', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-28.webp', alt: 'Berger Paints delivery truck', layout: 'full', aspect: '2000 / 1404', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-29a.webp', alt: 'Wall lettering, Create Serene Spaces', layout: 'half', aspect: '1400 / 1400', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-29b.webp', alt: 'Purple paint bucket on a chair', layout: 'half', aspect: '1400 / 1400', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/bucket-4.mp4', poster: 'images/berger-paints/bucket-4-poster.webp', alt: 'A paint bucket in motion', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-31.webp', alt: 'Street billboard', layout: 'full', aspect: '2000 / 1334', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-32a.webp', alt: 'Poster with brushes and paint', layout: 'half', aspect: '1200 / 1806', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-32b.webp', alt: 'Room painted pink and blue', layout: 'half', aspect: '1200 / 1806', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/bucket-3.mp4', poster: 'images/berger-paints/bucket-3-poster.webp', alt: 'A paint bucket in motion', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-34.webp', alt: 'The Chroma Oasis shop sign', layout: 'full', aspect: '2000 / 1202', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/bucket-1.mp4', poster: 'images/berger-paints/bucket-1-poster.webp', alt: 'A paint bucket in motion', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-36a.webp', alt: 'Blue paint bucket on tiles', layout: 'half', aspect: '1200 / 1200', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-36b.webp', alt: 'Red bucket on a pile of blue ones', layout: 'half', aspect: '1080 / 1080', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/phone-stories.mp4', poster: 'images/berger-paints/phone-stories-poster.webp', alt: 'Story posts on a phone', layout: 'full', aspect: '1920 / 914', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/instagram-post.mp4', poster: 'images/berger-paints/instagram-post-poster.webp', alt: 'Instagram posts', layout: 'half', aspect: '1080 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-38b.webp', alt: 'Instagram profile on a phone', layout: 'half', aspect: '1400 / 1400', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/bucket-0.mp4', poster: 'images/berger-paints/bucket-0-poster.webp', alt: 'Paint buckets in motion', layout: 'full', aspect: '1920 / 1080', label: 'Berger Paints' },
      { src: 'images/berger-paints/behance-40.webp', alt: 'Billboard in a hallway', layout: 'full', aspect: '2000 / 1500', label: 'Berger Paints' },
      { type: 'video', src: 'videos/berger-paints/thank-you.mp4', poster: 'images/berger-paints/thank-you-poster.webp', alt: 'Thank you', layout: 'full', aspect: '1920 / 540', label: 'Berger Paints' },
    ],
    cursorLabel: 'Berger Paints - Detail',
    previousProject: 'logo-animations',
    nextProject: 'animated-reels',
  },
  {
    title: 'Karan\'s Showreel',
    slug: 'karan-showreel',
    thumb: 'images/home-posters/karan-showreel-thumb.webp',
    categories: ['Showreel'],
    shortDescription: 'A showreel for Karan Pal Singh.',
    role: 'Motion Design',
    year: '2024',
    type: 'Client',
    // All of the text is from the user's Behance page.
    plain: true,
    overview:
      'Making a showreel is a lot of fun, and I recently did one for one of my clients, Mr. Karan Pal Singh. He contacted me after receiving a suggestion from one of my design friends, and I assisted him in creating an incredible showreel to display his work on his website.\n\nRecently, I collaborated with my client Karan Pal Singh to create a showreel highlighting his work since moving from India to Canada.\n\nIt was a difficult work for me to animate over 20 images, logos, and type designs, but I finished it; thanks to Karan for cooperating with me and offering important feedback during the process.',
    overviewLinks: [{ text: 'Karan Pal Singh', url: 'https://www.linkedin.com/in/karanpal25/', once: true }],
    credits: [
      { role: 'Client', name: 'Karan Pal Singh' },
      { role: 'Motion Design', name: 'Ayush Sharma' },
      { role: 'Music', name: 'Street style · Rattlesnake', url: 'https://motionarray.com/royalty-free-music/street-style-2065001/' },
    ],
    links: [{ label: 'View full project here', url: 'https://www.behance.net/gallery/198849745/Karans-Showreel' }],
    coverImage: {
      type: 'video',
      src: 'videos/karan-showreel/karan-showreel-home-hq.mp4',
      poster: 'images/home-posters/karan-showreel-1920.webp',
      alt: 'Karan showreel',
      aspect: '169',
      label: 'Karan Showreel - Video',
    },
    images: [
      { film: true, type: 'video', src: 'videos/karan-showreel/karan-showreel.mp4', poster: 'images/home-posters/karan-showreel-1920.webp', aspect: '169', label: 'Karan\'s Showreel' },
      // From here on, the Behance project in its own order (user, 2026-12-25). Its description and film are at the top.
      { type: 'video', src: 'videos/karan-showreel/behance-00.mp4', poster: 'images/karan-showreel/behance-00-poster.webp', alt: 'Karan’s logo animation', layout: 'full', aspect: '1920 / 540', label: 'Karan’s Showreel' },
      {
        heading: 'About Client',
        text:
          'A visual designer specializing in brand design and creating immersive experiences for brands and businesses. Karan specializes in creating art direction that educates, engages, and entertains the target audience. Bright pop culture aesthetics inspire the art direction, including typography, illustration, and pattern design\n\nFor the last few months, I have been working with my client Karan Pal Singh to craft a showreel that captures the work that he has done and has been doing since he moved from his home country of India to Canada.',
        links: [{ text: 'Karan Pal Singh', url: 'https://www.linkedin.com/in/karanpal25/' }],
      },
      {
        heading: 'Projects in Focus',
        text:
          'Branding: Britvic Mixers, Plush For Her done at Rasta\n\nCreative Director: Kuber Chopra\n\nType Loop: Karan’s personal type explorations\n\nIllustration Project done for City of Kingston',
        links: [{ text: 'Rasta', url: 'https://www.linkedin.com/company/rasta/' }, { text: 'Kuber Chopra', url: 'https://www.linkedin.com/in/kuberchopra/' }, { text: 'Karan’s', url: 'https://www.linkedin.com/in/karanpal25/' }, { text: 'City of Kingston', url: 'https://www.linkedin.com/company/city-of-kingston/' }],
      },
      { type: 'video', src: 'videos/karan-showreel/behance-01.mp4', poster: 'images/karan-showreel/behance-01-poster.webp', alt: 'Britvic bottle among lemon slices', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-02.mp4', poster: 'images/karan-showreel/behance-02-poster.webp', alt: 'Goa lettering', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-03.mp4', poster: 'images/karan-showreel/behance-03-poster.webp', alt: 'Goa and Napoli drink posters', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-04.mp4', poster: 'images/karan-showreel/behance-04-poster.webp', alt: 'Dancers in bright colours', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-05.mp4', poster: 'images/karan-showreel/behance-05-poster.webp', alt: 'Illustrated posters for the City of Kingston', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-06.mp4', poster: 'images/karan-showreel/behance-06-poster.webp', alt: 'A logo of joined drops', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-07.mp4', poster: 'images/karan-showreel/behance-07-poster.webp', alt: 'The letter K logo', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-08.mp4', poster: 'images/karan-showreel/behance-08-poster.webp', alt: 'A pixel face', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-09.mp4', poster: 'images/karan-showreel/behance-09-poster.webp', alt: 'Bold black type', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-10.mp4', poster: 'images/karan-showreel/behance-10-poster.webp', alt: 'Kingston lettering with an eye', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-11.mp4', poster: 'images/karan-showreel/behance-11-poster.webp', alt: 'Matrix lettering', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-12.mp4', poster: 'images/karan-showreel/behance-12-poster.webp', alt: 'A golden line logo', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-13.mp4', poster: 'images/karan-showreel/behance-13-poster.webp', alt: 'A coloured line logo', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-14.mp4', poster: 'images/karan-showreel/behance-14-poster.webp', alt: 'A red brick building in autumn', layout: 'half', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      { type: 'video', src: 'videos/karan-showreel/behance-15.mp4', poster: 'images/karan-showreel/behance-15-poster.webp', alt: 'Illustrated playing cards', layout: 'full', aspect: '1920 / 1080', label: 'Karan’s Showreel' },
      {
        heading: 'Goal of the project',
        text:
          'We wanted to capture the essence of Karan’s work and make it a compelling showreel to showcase his design in an animated way on his website.',
      },
      {
        quote: {
          quote: 'I had the pleasure of collaborating with Ayush to create a showreel that perfectly encapsulates my work from the past four years.',
          more: 'He brought my vision to life with remarkable precision. Ayush’s clear and organized approach made the entire process smooth and efficient, even though we were in different time zones.\n\nHis attention to detail, seamless transitions, and excellent music choices truly impressed me. I highly recommend Ayush for any project you have in mind.',
          author: 'Karan Pal Singh, Visual Designer, Illustrator',
          photo: 'images/karan-showreel/karan-pal-singh.webp',
        },
      },
      {
        heading: 'Book a call if you want to discuss a project!',
        text:
          'Follow me on: Instagram | LinkedIn | Twitter',
        links: [{ text: 'Book a call', url: 'https://cal.com/mographman/30min' }, { text: 'Instagram', url: 'https://www.instagram.com/mographman/' }, { text: 'LinkedIn', url: 'https://www.linkedin.com/in/mographman/' }, { text: 'Twitter', url: 'https://twitter.com/mographman' }],
      },
    ],
    cursorLabel: 'Karan Showreel - Detail',
    previousProject: 'animated-reels',
    nextProject: 'adrush',
  },
  {
    title: 'Adrush',
    slug: 'adrush',
    thumb: 'images/home-posters/adrush-thumb.webp',
    categories: ['Logo animation'],
    // All of the text is the user's own, from the Behance project.
    shortDescription: 'Sportswear & Apparel',
    role: 'Motion Design',
    year: '2022',
    overview:
      'In more than 60 countries, Adrush’s goal is to encourage people to lead a healthy lifestyle through physical activity. It has been the goal of the Adrush shoes development team from the beginning to produce models that are comfortable, light, and flexible.\n\nIn addition to shoes, Adrush offers a broad range of sports apparel, including sportswear, apparel and merchandise.',
    wholeText: true,
    credits: [
      { role: 'Brand Design & Art Direction', name: 'Prateek Sharma', url: 'https://www.behance.net/layoutguy' },
      { role: 'Motion Design', name: 'Ayush Sharma' },
    ],
    type: 'Personal',
    links: [{ label: 'View full project here', url: 'https://www.behance.net/gallery/155837195/Adrush' }],
    coverImage: {
      type: 'video',
      src: 'videos/logo-animations/adrush-logo-animation.mp4',
      poster: 'images/home-posters/adrush-1920.webp',
      alt: 'Adrush logo animation',
      aspect: '169',
      label: 'Adrush - Logo Animation',
    },
    images: [
      { film: true, type: 'video', silent: true, src: 'videos/logo-animations/adrush-logo-animation.mp4', poster: 'images/home-posters/adrush-1920.webp', alt: 'Adrush logo animation', layout: 'full', aspect: '169', label: 'Adrush - Logo Animation' },
      // From here on, the Behance project in its own order (user, 2026-12-25). Its logo animation is the film above.
      { src: 'images/adrush/behance-00.webp', alt: 'An athlete from behind in an Adrush sports top', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-01.webp', alt: 'Running track with the Adrush logo and the brand introduction', layout: 'full', aspect: '1920 / 1542', label: 'Adrush' },
      { text: 'Discipline, Perseverance, Respect, Teambuilding' },
      { src: 'images/adrush/behance-03.webp', alt: 'Adrush brand overview board', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-05.webp', alt: 'Adrush logo clear space', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/logo-grid.mp4', poster: 'images/adrush/logo-grid-poster.webp', alt: 'The Adrush logo drawn on its grid', layout: 'full', aspect: '1920 / 480', label: 'Adrush' },
      { src: 'images/adrush/behance-07.webp', alt: 'Adrush colours: green, smoke, concrete and white', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/typeface.mp4', poster: 'images/adrush/typeface-poster.webp', alt: 'The Adrush typeface, Action Sans', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-09.webp', alt: 'A runner in an Adrush top in the park', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-10.webp', alt: 'The Adrush logo, white on black', layout: 'full', aspect: '1920 / 848', label: 'Adrush' },
      { src: 'images/adrush/behance-11.webp', alt: 'Adrush brand book in an open binder', layout: 'full', aspect: '1920 / 968', label: 'Adrush' },
      { src: 'images/adrush/behance-12.webp', alt: 'Adrush envelopes in sunlight', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-13.webp', alt: 'Adrush invoice, cards and envelopes', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-14.webp', alt: 'Adrush business cards on wooden planks', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-15.webp', alt: 'Printed Adrush sheets reading Defining Rules', layout: 'full', aspect: '1920 / 1368', label: 'Adrush' },
      { src: 'images/adrush/behance-16.webp', alt: 'An Adrush poster on the ground in tree shade', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-17.webp', alt: 'Adrush packaging in striped shadow', layout: 'full', aspect: '1920 / 1188', label: 'Adrush' },
      { src: 'images/adrush/behance-18.webp', alt: 'Six Adrush clothing tags', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-19.webp', alt: 'An Adrush label sewn into fabric', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-20.webp', alt: 'An athlete in an Adrush vest doing pull-ups', layout: 'full', aspect: '1920 / 1116', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/posts.mp4', poster: 'images/adrush/posts-poster.webp', alt: 'Adrush social posts sliding by', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-22.webp', alt: 'The Adrush social profile on a phone', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-23.webp', alt: 'A new collection story on a phone beside a laptop', layout: 'full', aspect: '1920 / 976', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/stories.mp4', poster: 'images/adrush/stories-poster.webp', alt: 'Three animated Adrush stories on phones', layout: 'full', aspect: '1920 / 848', label: 'Adrush' },
      { src: 'images/adrush/behance-25.webp', alt: 'A sale story on a phone', layout: 'full', aspect: '1920 / 1320', label: 'Adrush' },
      { src: 'images/adrush/behance-26.webp', alt: 'Adrush profile and banner designs', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-27.webp', alt: 'Three Adrush posters on green', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-28.webp', alt: 'The Adrush shop on a tablet', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/animated-poster.mp4', poster: 'images/adrush/animated-poster-poster.webp', alt: 'An animated Adrush poster', layout: 'full', aspect: '1920 / 1080', label: 'Adrush' },
      { src: 'images/adrush/behance-30.webp', alt: 'An Adrush shoe poster on a street', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { row: [
        { src: 'images/adrush/behance-31.webp', alt: 'A green Adrush sign on a wall', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
        { src: 'images/adrush/behance-32.webp', alt: 'An Adrush water bottle', layout: 'full', aspect: '600 / 758', label: 'Adrush' },
      ] },
      { src: 'images/adrush/behance-33.webp', alt: 'Adrush packing tape in white and green', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-34.webp', alt: 'A person carrying an Adrush tote bag', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-35.webp', alt: 'An Adrush street poster beside a fence', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-36.webp', alt: 'An Adrush billboard on a tiled wall', layout: 'full', aspect: '1920 / 1124', label: 'Adrush' },
      { src: 'images/adrush/behance-37.webp', alt: 'An Adrush tote bag on asphalt', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/bus-stop.mp4', poster: 'images/adrush/bus-stop-poster.webp', alt: 'An animated Adrush poster at a bus stop', layout: 'full', aspect: '1920 / 1348', label: 'Adrush' },
      { src: 'images/adrush/behance-39.webp', alt: 'A framed Adrush poster', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
      { src: 'images/adrush/behance-40.webp', alt: 'A green Adrush billboard on a brick wall', layout: 'full', aspect: '1920 / 1218', label: 'Adrush' },
      { type: 'video', src: 'videos/adrush/street-poster.mp4', poster: 'images/adrush/street-poster-poster.webp', alt: 'An animated Adrush street poster at night', layout: 'full', aspect: '1920 / 1348', label: 'Adrush' },
      { src: 'images/adrush/behance-42.webp', alt: 'An Adrush light box on a concrete block', layout: 'full', aspect: '1920 / 1320', label: 'Adrush' },
      { src: 'images/adrush/behance-43.webp', alt: 'Two Adrush billboards side by side', layout: 'full', aspect: '1920 / 1280', label: 'Adrush' },
    ],
    cursorLabel: 'Adrush - Detail',
    previousProject: 'karan-showreel',
    nextProject: 'livsain',
  },
  {
    title: 'Livsain',
    slug: 'livsain',
    thumb: 'images/home-posters/livsain-thumb.webp',
    categories: ['Logo animation'],
    shortDescription: 'Where care comes first.',
    role: 'Motion Design',
    type: 'Personal',
    // The user's own text from the Behance project, with its grammar slips corrected (user, 2026-12-25).
    year: '2022',
    overview:
      'Since the first outbreak in December 2019, COVID-19 has destroyed millions of lives and occupations of the entire population. On the bright side, the global pandemic has made people more aware of the quality of their own lives. Oftentimes, people ignore regular medical tests, which serve as a preventative measure.\n\nThat inspiration led to the birth of Livsain Diagnostics™ - a diagnostics center and pathology lab located in Ranchi, Jharkhand. They provide all kinds of urine, blood, stool, semen, tissue and sputum tests. Additionally, they offer COVID-19 and RT-PCR tests. Home delivery of the test results is one of their primary objectives. Using simple and recognizable shapes, we created an identity that is solid, has emotion, and is easily recognizable.',
    wholeText: true,
    scope: 'Brand Identity & Design System',
    duration: 'January 2022 – March 2022',
    credits: [
      { role: 'Motion Design', name: 'Ayush Sharma' },
      { role: 'Client', name: 'Vishal Singh' },
      { role: 'Project Management', name: 'Bishwarup Mandal', nameLinks: [{ text: 'Bishwarup Mandal', url: 'https://www.behance.net/bishwamandal' }] },
      { role: 'Creative Direction', name: 'Prateek Sharma & Bishwarup Mandal', nameLinks: [{ text: 'Prateek Sharma', url: 'https://www.behance.net/layoutguy' }, { text: 'Bishwarup Mandal', url: 'https://www.behance.net/bishwamandal' }] },
      { role: 'Identity Design', name: 'Bishwarup Mandal', nameLinks: [{ text: 'Bishwarup Mandal', url: 'https://www.behance.net/bishwamandal' }] },
      { role: 'Graphic Design', name: 'Prateek Sharma', nameLinks: [{ text: 'Prateek Sharma', url: 'https://www.behance.net/layoutguy' }] },
    ],
    links: [{ label: 'View full project here', url: 'https://www.behance.net/gallery/151713325/Livsain-Diagnostics-Identity-Design' }],
    coverImage: {
      type: 'video',
      src: 'videos/livsain/livsain-home-hq.mp4',
      poster: 'images/home-posters/livsain-1920.webp',
      alt: 'Livsain logo animation',
      aspect: '169',
      label: 'Livsain - Logo Animation',
    },
    images: [
      { film: true, type: 'video', src: 'videos/livsain/livsain-film.mp4', poster: 'images/livsain/livsain-film-poster.webp', alt: 'Livsain Diagnostics identity film', layout: 'full', aspect: '169', label: 'Livsain Diagnostics' },
      // From here on, the Behance project in its own order (user, 2026-12-25). Its opening text, film and credits are at the top.
      { src: 'images/livsain/behance-00.webp', alt: 'The Livsain Diagnostics sign on a building', layout: 'full', aspect: '1920 / 1066', label: 'Livsain' },
      { src: 'images/livsain/behance-03.webp', alt: 'Pencil sketches of the Livsain symbol', layout: 'full', aspect: '1920 / 1396', label: 'Livsain' },
      { type: 'video', src: 'videos/livsain/attributes.mp4', poster: 'images/livsain/attributes-poster.webp', alt: 'Icons for the five Livsain attributes: Clean, Friendly, Character, Modern and Efficient', layout: 'full', aspect: '1920 / 780', label: 'Livsain' },
      {
        heading: 'Brand Attributes',
        text:
          'Livsain is an all-in-one diagnostics center that applies all the latest technologies to improve human wellbeing. Livsain’s tests and solutions aim to secure precious lives with the slogan “Where Care Comes First”. In Livsain, we strive to enrich the customer experience and help them “Feel More”. Each of Livsain’s tests is designed to deliver the attributes of Clean, Friendly, Character, Modern, and Efficient.',
      },
      { src: 'images/livsain/behance-06.webp', alt: 'The Livsain logo drawn on its grid', layout: 'full', aspect: '1400 / 778', label: 'Livsain' },
      { src: 'images/livsain/behance-07.webp', alt: 'The Livsain Diagnostics logo in green', layout: 'full', aspect: '1920 / 1066', label: 'Livsain' },
      { type: 'video', src: 'videos/livsain/logo-colours.mp4', poster: 'images/livsain/logo-colours-poster.webp', alt: 'The Livsain logo animating across its brand colours', layout: 'full', aspect: '1920 / 1080', label: 'Livsain' },
      { src: 'images/livsain/behance-09.webp', alt: 'The Livsain symbol construction and app icon', layout: 'full', aspect: '1920 / 1066', label: 'Livsain' },
      { type: 'video', src: 'videos/livsain/patterns.mp4', poster: 'images/livsain/patterns-poster.webp', alt: 'Two moving patterns made from the Livsain symbol', layout: 'full', aspect: '1920 / 1080', label: 'Livsain' },
      {
        heading: 'Color Palette',
        text:
          'In addition to the soothing, clean, and peaceful shades of green, we added a bit of vibrant character to it. Raisin Black and the White Cream balance out the overall colors. Each color shows a different attribute of the brand. The Primary Colors consist of the Light Sea Green, and Jungle Green whereas the Secondary Colors are the Flame, and Slate Blue. Each color has its proper usage percentage.',
      },
      { type: 'video', src: 'videos/livsain/colours.mp4', poster: 'images/livsain/colours-poster.webp', alt: 'The Livsain colours filling the screen in turn', layout: 'full', aspect: '1920 / 1080', label: 'Livsain' },
      {
        heading: 'Typography',
        text:
          'Typography is the art and technique of arranging type to make written language legible, readable and appealing when displayed. In Livsain Diagnostics, keeping the brand attributes intact we have chosen DIN, which is a handsome sans serif typeface in the grotesque style. It was designed in 1995 by Albert-Jan Pool, based on DIN-Mittelschrift and DIN-Engschrift, as defined in the German standard DIN 1451.',
      },
      { src: 'images/livsain/behance-14.webp', alt: 'The D-Din typeface in regular and bold', layout: 'full', aspect: '1920 / 2560', label: 'Livsain' },
      {
        heading: 'Stationery',
        text:
          'We optimize and integrate the concept of minimalism in the design of Livsain’s Stationery. The logomark with the Logotype, which accounts for a portion of the design, is easy to recognize and display in a variety of sizes and angles as it can be used as a design element. We also make good use of negative space, typography, and colors to stimulate the brand attributes that the customers are looking for.',
      },
      { src: 'images/livsain/behance-16.webp', alt: 'Livsain folder, letterhead, cards and envelope', layout: 'full', aspect: '1920 / 1276', label: 'Livsain' },
      { src: 'images/livsain/behance-17.webp', alt: 'Livsain stationery laid out on grey', layout: 'full', aspect: '1920 / 1280', label: 'Livsain' },
      { src: 'images/livsain/behance-18.webp', alt: 'The Livsain brand book', layout: 'full', aspect: '1920 / 1050', label: 'Livsain' },
      { src: 'images/livsain/behance-19.webp', alt: 'A Livsain poster with a quote about laughter and sleep', layout: 'full', aspect: '1920 / 1280', label: 'Livsain' },
      { src: 'images/livsain/behance-20.webp', alt: 'Livsain identity cards on lanyards', layout: 'full', aspect: '1920 / 1440', label: 'Livsain' },
      {
        heading: 'Online Interactions',
        text:
          'A consistent design applies across all of our website/app UI. Our focus is optimally on providing a user-friendly experience and making it easy to make the changes we need.',
      },
      { src: 'images/livsain/behance-22.webp', alt: 'The Livsain app icon on a phone and in the app store', layout: 'full', aspect: '1920 / 1156', label: 'Livsain' },
      { src: 'images/livsain/behance-23.webp', alt: 'Three screens of the Livsain app', layout: 'full', aspect: '1920 / 1080', label: 'Livsain' },
      { src: 'images/livsain/behance-24.webp', alt: 'The Livsain Twitter profile', layout: 'full', aspect: '1920 / 1834', label: 'Livsain' },
      { src: 'images/livsain/behance-25.webp', alt: 'Three Livsain social posts', layout: 'full', aspect: '1400 / 778', label: 'Livsain' },
      {
        heading: 'Posters & Billboards',
        text:
          'Inspired by the concept, the posters and billboards give attention to the key elements such as logo, slogan, product images, typography, and colors, making good use of negative space.',
      },
      { src: 'images/livsain/behance-27.webp', alt: 'A roadside Livsain billboard with two hands holding a heart', layout: 'full', aspect: '1920 / 1280', label: 'Livsain' },
      { type: 'video', src: 'videos/livsain/bus-stop.mp4', poster: 'images/livsain/bus-stop-poster.webp', alt: 'An animated Livsain pattern on a bus stop poster', layout: 'full', aspect: '1920 / 1280', label: 'Livsain' },
      { src: 'images/livsain/behance-29.webp', alt: 'Livsain room signs on glass doors', layout: 'full', aspect: '1920 / 1066', label: 'Livsain' },
      { type: 'video', src: 'videos/livsain/billboard.mp4', poster: 'images/livsain/billboard-poster.webp', alt: 'An animated Livsain pattern on a poster at night', layout: 'full', aspect: '1706 / 1000', label: 'Livsain' },
      { src: 'images/livsain/behance-31.webp', alt: 'A Livsain billboard above station seats', layout: 'full', aspect: '1920 / 1336', label: 'Livsain' },
      { type: 'video', src: 'videos/livsain/thank-you.mp4', poster: 'images/livsain/thank-you-poster.webp', alt: 'Thank you for your time', layout: 'full', aspect: '1920 / 480', label: 'Livsain' },
    ],
    cursorLabel: 'Livsain - Detail',
    previousProject: 'adrush',
    nextProject: 'm11-studio',
  },
  {
    title: 'M11 Studio',
    slug: 'm11-studio',
    thumb: 'images/home-posters/m11-studio-thumb.webp',
    categories: ['Logo animation'],
    shortDescription: 'Architecture & Infrastructure',
    role: 'Motion Design',
    type: 'Personal',
    year: '2022',
    // All of the text is the user's own, word for word from the Behance project.
    overview:
      'M11 Studio is a multi-disciplined design firm offering residential and commercial architecture, interior, and landscape design. For over 15 years we have enjoyed working with our clients to create their perfect homes. We are passionate about excellence in every aspect of our work this evident in the care we take in executing your project exactly as planned by combining our passion for design with our talent for innovation, we aim to enrich the lives of our clients wherever they may be. Our services are not just things - they’re the soul of your home, business, or place of work. And both parties win because we get you to your vision faster.',
    credits: [
      { role: 'Brand Design & Art Direction', name: 'Aditya Ojha', url: 'https://www.behance.net/AdityaOjhaDesigns' },
      { role: 'Motion Design', name: 'Ayush Sharma' },
    ],
    links: [{ label: 'View full project here', url: 'https://www.behance.net/gallery/172186955/M11-Studio-Branding' }],
    coverImage: {
      type: 'video',
      src: 'videos/logo-animations/m11-studio-logo-animation.mp4',
      poster: 'images/home-posters/m11-studio-1920.webp',
      alt: 'M11 Studio logo animation',
      aspect: '169',
      label: 'M11 Studio - Logo Animation',
    },
    images: [
      { film: true, silent: true, type: 'video', src: 'videos/m11-studio/film.mp4', poster: 'images/m11-studio/film-poster.webp', alt: 'M11 Studio opening film', layout: 'full', aspect: '169', label: 'M11 Studio' },
      // From here on, the Behance project in its own order (user, 2026-12-25). Its opening film and text are at the top.
      { src: 'images/m11-studio/behance-02.webp', alt: 'A designer using a VR headset at a desk with plans', layout: 'full', aspect: '1683 / 948', label: 'M11 Studio' },
      {
        heading: 'Challenge',
        text:
          'As the company looks to expand its operations and services, it needed to develop a new brand strategy that would allow it to communicate its values and innovative solutions to customers, build trust, and create a strong culture. The challenge, then, is to create a brand strategy that can reach more people and communicate the company’s values effectively.',
      },
      { src: 'images/m11-studio/behance-04.webp', alt: 'Innovative, trustworthy, committed, creative, collaborative, sustainable', layout: 'full', aspect: '1920 / 920', label: 'M11 Studio' },
      {
        heading: 'Solution',
        text:
          'After a comprehensive analysis of the brand’s internal and external standing, competition, and social and cultural context, we created a human-centric brand that would connect its values to customers, and so we created a brand that was values-based, customer-centric, and focused on building better infrastructure. We also implemented a stronger online presence and social media strategy, as well as improved offline marketing and advertisement to support the brand.',
      },
      { src: 'images/m11-studio/behance-06.webp', alt: 'What, how and why M11 Studio works', layout: 'full', aspect: '1920 / 968', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-07a.webp', alt: 'Brand mission: creating unique, beautiful residential buildings and commercial spaces', layout: 'half', aspect: '1400 / 926', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-07b.webp', alt: 'Brand vision: to create better infrastructure where everyone can live happily and peacefully', layout: 'half', aspect: '1400 / 926', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-08.webp', alt: 'M11 Studio brand positioning', layout: 'full', aspect: '1920 / 886', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/brand-values.mp4', poster: 'images/m11-studio/brand-values-poster.webp', alt: 'The four M11 Studio brand values', layout: 'full', aspect: '1920 / 1254', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-10.webp', alt: 'Building Better Infrastructure', layout: 'full', aspect: '1440 / 408', label: 'M11 Studio' },
      {
        heading: 'Brand Logo',
        text:
          'The M11 Studio logo was created by fusing geometric shapes with the brand’s initials. These shapes not only symbolize buildings and architectural designs but also give the logo a modern, clean look. The logo type was crafted using the sans-serif font Creato Display, and to ensure consistency, the shape of the number 11 was adjusted to complement the logo.',
      },
      { type: 'video', src: 'videos/logo-animations/m11-studio-logo-animation.mp4', poster: 'images/home-posters/m11-studio-1920.webp', alt: 'M11 Studio logo animation', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-13.webp', alt: 'The M11 Studio logo', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/logo-grid.mp4', poster: 'images/m11-studio/logo-grid-poster.webp', alt: 'The M11 Studio logo drawn on its grid', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/logo-colours.mp4', poster: 'images/m11-studio/logo-colours-poster.webp', alt: 'The M11 symbol in the brand colours', layout: 'full', aspect: '1920 / 960', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-16.webp', alt: 'The M11 Studio sign on a building', layout: 'full', aspect: '1440 / 1008', label: 'M11 Studio' },
      {
        heading: 'Typography',
        text:
          'Creato Display - This font is a modern sans serif with a geometric touch. It shows a clean, minimalist, elegant, warmth, quirky, yet still purposed to be versatile and easy to read. Perfectly suited for graphic design and any display use. It could easily work for web, signage, corporate as well as for editorial design.',
      },
      { type: 'video', src: 'videos/m11-studio/typeface.mp4', poster: 'images/m11-studio/typeface-poster.webp', alt: 'Creato Display moving through its weights', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      {
        heading: 'Colors',
        text:
          'The M11 Studio brand identity uses split complementary palettes, which create a feeling of technology, innovation and energy. The main place take cyan blue tints and shades to create a high energy effect while maintaining a sense of calmness. Also, the brand shows environmental awareness through its use of green color palettes. Yellow is used as accent colors to support the greens and bring variety and liveliness to the palette.',
      },
      { src: 'images/m11-studio/behance-20.webp', alt: 'The M11 Studio colour palette', layout: 'full', aspect: '1920 / 878', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-21.webp', alt: 'M11 Studio stationery on black', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-22.webp', alt: 'M11 Studio folder, invoice, cards and envelope', layout: 'full', aspect: '1920 / 1150', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-23.webp', alt: 'A stack of M11 Studio business cards', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { row: [
        { src: 'images/m11-studio/behance-24a.webp', alt: 'An M11 Studio invoice in shadow', layout: 'full', aspect: '1400 / 1658', label: 'M11 Studio' },
        { src: 'images/m11-studio/behance-24b.webp', alt: 'An M11 Studio letterhead', layout: 'full', aspect: '1400 / 1658', label: 'M11 Studio' },
      ] },
      {
        heading: 'Pattern',
        text:
          'The pattern is a fundamental component of M11 Studio’s brand identity, designed using the sharp edges of the logo to create a unique and visually appealing motif. This pattern plays a crucial role in the brand’s communication strategy, as it effectively represents the concept of architectural progress and process. Through the use of animation, the pattern is dynamically showcased to demonstrate the brand’s commitment to innovative and forward-thinking design solutions.',
      },
      { type: 'video', src: 'videos/m11-studio/pattern.mp4', poster: 'images/m11-studio/pattern-poster.webp', alt: 'The M11 Studio patterns moving', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-27.webp', alt: 'Building Better Infrastructure above the brand pattern', layout: 'full', aspect: '1920 / 1084', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-28.webp', alt: 'Three M11 Studio report covers', layout: 'full', aspect: '1920 / 920', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-29.webp', alt: 'M11 Studio business cards on wood', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-30.webp', alt: 'An open M11 Studio brochure', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-31.webp', alt: 'An M11 Studio tote bag', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-32.webp', alt: 'Six M11 Studio social posts', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/posts.mp4', poster: 'images/m11-studio/posts-poster.webp', alt: 'M11 Studio social posts changing', layout: 'half', aspect: '1920 / 1920', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-33b.webp', alt: 'The M11 Studio profile on a phone', layout: 'half', aspect: '1400 / 1400', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/stories.mp4', poster: 'images/m11-studio/stories-poster.webp', alt: 'Three M11 Studio stories on phones', layout: 'full', aspect: '1920 / 1080', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-35.webp', alt: 'The M11 Studio website on a laptop', layout: 'full', aspect: '1920 / 1320', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-36.webp', alt: 'The M11 Studio website on its layout grid', layout: 'full', aspect: '1920 / 1212', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-37.webp', alt: 'The M11 Studio website pages', layout: 'full', aspect: '1920 / 2318', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/street-poster.mp4', poster: 'images/m11-studio/street-poster-poster.webp', alt: 'An animated M11 Studio street poster at night', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-39.webp', alt: 'An M11 Studio street poster by day', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/metro.mp4', poster: 'images/m11-studio/metro-poster.webp', alt: 'An M11 Studio screen in a dark metro', layout: 'full', aspect: '1920 / 1258', label: 'M11 Studio' },
      { src: 'images/m11-studio/behance-41.webp', alt: 'An M11 Studio billboard beside a train', layout: 'full', aspect: '1920 / 1280', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/station.mp4', poster: 'images/m11-studio/station-poster.webp', alt: 'An M11 Studio screen in a station', layout: 'full', aspect: '1920 / 1290', label: 'M11 Studio' },
      { type: 'video', src: 'videos/m11-studio/thank-you.mp4', poster: 'images/m11-studio/thank-you-poster.webp', alt: 'Thank you for your time', layout: 'full', aspect: '1440 / 486', label: 'M11 Studio' },
    ],
    cursorLabel: 'M11 Studio - Detail',
    previousProject: 'livsain',
    nextProject: 'trisecure',
  },
  {
    title: 'Trisecure',
    slug: 'trisecure',
    thumb: 'images/home-posters/trisecure-thumb.webp',
    categories: ['Motion branding'],
    shortDescription: 'Security & Privacy',
    // For search engines and shared links.
    description: 'Visual identity and motion design for Trisecure, a cybersecurity firm.',
    role: 'Motion Design',
    year: '2024',
    type: 'Personal',
    tools: 'After Effects',
    overview:
      'TriSecure is a leading cybersecurity firm committed to protecting digital environments with advanced solutions. Our mission is to innovate security measures that inspire trust and exceed expectations. We serve small to large enterprises and government agencies, offering robust cybersecurity frameworks tailored to safeguarding data integrity and privacy.\n\nTriSecure stands for reliability, integrity, and resilience, delivering cutting-edge technology to mitigate cyber threats effectively. Our brand essence revolves around security, innovation, and trust, ensuring comprehensive protection in an ever-evolving digital landscape.',
    wholeText: true,
    scope: 'Brand design & development',
    credits: [
      { role: 'Brand Design & Art Direction', name: 'Harsh Bika', url: 'https://www.behance.net/hrshbika' },
      { role: 'Motion Design', name: 'Ayush Sharma' },
    ],
    links: [{ label: 'View full project here', url: 'https://www.behance.net/gallery/202577279/Trisecure-Visual-Identity-Design' }],
    coverImage: {
      type: 'video',
      src: 'videos/trisecure/trisecure-home-hq.mp4',
      poster: 'images/home-posters/trisecure-1920.webp',
      alt: 'Trisecure logo animation',
      aspect: '169',
      label: 'Trisecure - Logo Animation',
    },
    images: [
      { type: 'video', src: 'videos/trisecure/film-hq.mp4', alt: 'Trisecure visual identity film', layout: 'full', aspect: '169', label: 'Trisecure - Film', poster: 'images/trisecure/film-poster.webp', controls: true, showTime: true, pauseOnOverlayClick: true },
      // From here on, the Behance project in its own order (user, 2026-12-25). Its film and opening text are at the top; its last tall image is in three parts.
      { type: 'video', src: 'videos/trisecure/brand-attributes-hq.mp4', poster: 'images/trisecure/brand-attributes-poster.webp', alt: 'Animated brand attributes', layout: 'full', aspect: '1920 / 1080', label: 'Trisecure - Brand Attributes' },
      {
        heading: 'Brand Attributes',
        text:
          'TriSecure embodies innovation, trust, and excellence, leading the cybersecurity industry with cutting-edge technology and a commitment to safeguarding digital environments. Our integrity and professionalism build strong client relationships, ensuring transparent and reliable protection. Resilience is at the core of our solutions, designed to withstand and recover from evolving cyber threats. With a client-centric approach, we tailor our services to meet the unique needs of each client, providing personalized and effective security. TriSecure\'s proactive stance anticipates potential threats, delivering superior results and peace of mind.',
      },
      { type: 'video', src: 'videos/trisecure/logo-animation-hq.mp4', poster: 'images/trisecure/logo-animation-poster.webp', alt: 'Trisecure logo animation', layout: 'full', aspect: '1920 / 1080', label: 'Trisecure - Logo Animation' },
      { src: 'images/trisecure/behance-05.webp', alt: 'Clear space around the Trisecure logo', layout: 'full', aspect: '1920 / 1180', label: 'Trisecure - Clear Space' },
      { type: 'video', src: 'videos/trisecure/logo-grid-hq.mp4', poster: 'images/trisecure/logo-grid-poster.webp', alt: 'Animated construction of the Trisecure logo', layout: 'full', aspect: '1920 / 1080', label: 'Trisecure - Logo Grid' },
      {
        heading: 'Colour Composition',
        text:
          'TriSecure\'s brand identity leverages a carefully selected color scheme to embody our values of innovation, trust, and professionalism.\n\nKlein Blue symbolizes reliability and modernity, making it ideal for our primary color.\n\nMikado Yellow adds energy and optimism, highlighting our innovative spirit.\n\nEerie Black introduces sophistication and authority, grounding the vibrant hues, while White ensures clarity and balance, enhancing readability.\n\nThis dynamic combination reflects TriSecure\'s commitment to cutting-edge cybersecurity solutions and trustworthy service.',
      },
      { src: 'images/trisecure/behance-08.webp', alt: 'Trisecure colour palette of blue, yellow, black and white', layout: 'full', aspect: '1920 / 1462', label: 'Trisecure - Colour Palette' },
      { src: 'images/trisecure/behance-09.webp', alt: 'Trisecure logo on blue, yellow, white and black', layout: 'full', aspect: '1920 / 1320', label: 'Trisecure - Colour Treatment' },
      {
        heading: 'Typeface Selection',
        text:
          'Helvetica Now Display serves as our primary typeface, offering a modern, clean, and highly readable design that aligns perfectly with our cutting-edge technology and commitment to transparency. Its timeless appeal and versatility make it an ideal choice for headings and prominent text, ensuring clarity and impact in our communications.\n\nAeonik Mono VF is used as the secondary typeface, providing a distinctive, tech-inspired aesthetic that enhances the futuristic and precise nature of our brand. The monospaced design of Aeonik Mono VF evokes a sense of technical accuracy and sophistication, making it apt for detailed information and supporting text. Together, these typefaces create a cohesive and visually compelling identity that reinforces TriSecure\'s position as a leader in the cybersecurity industry.',
      },
      { type: 'video', src: 'videos/trisecure/typeface-hq.mp4', poster: 'images/trisecure/typeface-poster.webp', alt: 'Animated typeface specimen of Helvetica Now Display', layout: 'full', aspect: '1920 / 1080', label: 'Trisecure - Typeface' },
      { src: 'images/trisecure/behance-12.webp', alt: 'Trisecure business cards laid out in a grid', layout: 'full', aspect: '1920 / 1280', label: 'Trisecure - Business Cards' },
      { src: 'images/trisecure/behance-13.webp', alt: 'Six Trisecure business card designs', layout: 'full', aspect: '1920 / 1142', label: 'Trisecure - Business Cards' },
      { src: 'images/trisecure/behance-14.webp', alt: 'Trisecure annual report in a blue slipcase', layout: 'full', aspect: '1920 / 1320', label: 'Trisecure - Annual Report' },
      { src: 'images/trisecure/behance-15.webp', alt: 'Trisecure letterhead in a ring binder', layout: 'full', aspect: '1920 / 1320', label: 'Trisecure - Binder' },
      { src: 'images/trisecure/behance-16.webp', alt: 'Trisecure letterhead and its grid', layout: 'full', aspect: '1920 / 1246', label: 'Trisecure - Stationery' },
      {
        heading: 'UI Design',
        text:
          'The TriSecure UI was designed with a simplistic approach to ensure easy navigation. Clear mockups and a grid system are provided below to enhance understanding. Additionally, we refined our color usage to create a distinct visual hierarchy, improving user comprehension.',
      },
      { src: 'images/trisecure/behance-18.webp', alt: 'Trisecure app icon on a phone', layout: 'full', aspect: '1920 / 1094', label: 'Trisecure - App Icon' },
      { type: 'video', src: 'videos/trisecure/app-screens-hq.mp4', poster: 'images/trisecure/app-screens-poster.webp', alt: 'Animated Trisecure mobile app screens', layout: 'full', aspect: '1736 / 842', label: 'Trisecure - App Screens' },
      { src: 'images/trisecure/behance-20.webp', alt: 'Trisecure mobile app screens with their layout grid', layout: 'full', aspect: '1737 / 950', label: 'Trisecure - App Grid' },
      { src: 'images/trisecure/behance-21a.webp', alt: 'Trisecure website on a laptop', layout: 'full', aspect: '1737 / 1384', label: 'Trisecure - Website' },
      { src: 'images/trisecure/behance-21b.webp', alt: 'Trisecure website with its layout grid', layout: 'full', aspect: '1737 / 1026', label: 'Trisecure - Website Grid' },
      { src: 'images/trisecure/behance-21c.webp', alt: 'Three Trisecure social posts', layout: 'full', aspect: '1737 / 640', label: 'Trisecure - Social Posts' },
      { type: 'video', src: 'videos/trisecure/thank-you-hq.mp4', poster: 'images/trisecure/thank-you-poster.webp', alt: 'Thanks for viewing', layout: 'full', aspect: '1400 / 320', label: 'Trisecure - Thanks For Viewing' },
    ],
    cursorLabel: 'Trisecure - Detail',
    previousProject: 'm11-studio',
    nextProject: 'logo-animations',
  },
]

