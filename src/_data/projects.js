// The project list. It feeds three places at build time:
//
//   /work.html            the full list plus the hover preview
//   /index.html           the first three, as cards
//   /work/<slug>.html     the French case study
//   /en/work/<slug>.html  the English case study
//
// Add an entry here and its case page appears on the next build.
//
// Screenshots live in src/public/shots as lossless WebP. Each one carries its
// own `ratio` ("width/height") so the browser reserves the right box before
// the image arrives and nothing shifts on load.
//
// `stage` is the presentation around a screenshot: the colour it is matted
// on, the frame border and the drop shadow. It is per project, because a
// dark web app and a white desktop app do not sit well on the same backdrop.
//
// Order is commercial, not chronological. The first three cards on the home
// page are the ones a founder, a venue or a studio should see first.

import french from "./projects.fr.js";

const projects = [
  {
    name: "Zikenstock",
    client: "Festival Zikenstock",
    kind: "Festival website",
    year: "2026",
    summary:
      "The site for the nineteenth edition of an alternative-rock festival: one page, nineteen bands, three nights, and one thing asked of the visitor — take a ticket.",
    context:
      "Zikenstock is a volunteer-run alternative-rock festival held in the cattle market of Le Cateau-Cambrésis. Nineteenth edition, three days in May, nineteen punk, oi!, ska and hardcore bands, free camping and free entry under twelve. Ticketing belongs to two resellers, Placeminute and Ronce Records: the site takes no money, it makes the case. That constraint set the structure. Since the transaction ends somewhere else, the page has one job — carry a cold visitor to the outbound click certain they have seen everything: the line-up, the times, the price, the place, what is included. One page, eight sections, no navigation to learn.",
    // The two shots carrying photography are lossy WebP at quality 92; the
    // flat sections stay lossless. Losslessly encoded, the home shot alone is
    // 776 kB, which is six times the whole page around it.
    //
    // The preview is cut to the 4/3 of its box rather than fitted inside it.
    // The window capture is 1.84 wide, so containing it left a black band
    // above and below. This one runs from the header down to the end of the
    // hero strip, with the page's own #0b0a0a extended by 166px to reach 4/3.
    image: "/public/shots/zk-page-home-4x3.webp",
    imageRatio: "1752/1314",
    hero: {
      src: "/public/shots/zk-page-home.webp",
      ratio: "1752/954",
      url: "zikenstock.fr",
    },
    stage: {
      bg: "#0b0a0a",
      shadow: "0 40px 120px rgba(0, 0, 0, .6)",
      border: "1px solid #241a17",
    },
    reasons: [
      {
        title: "One page, not a site",
        body:
          "A festival is decided in a single visit. Splitting the line-up, the schedule and the prices across three pages adds two chances to give up between wanting to go and paying. Everything sits in one vertical column, and the menu does not navigate — it scrolls. Six anchors: artists, schedule, tickets, gallery, information, shop.",
      },
      {
        title: "The poster is text",
        body:
          "The nineteen names are set in decreasing sizes, from Krav Boca down to Oi Boys: the hierarchy of the poster reads at a glance, and every name stays selectable, copyable and indexable. A festival whose line-up is a JPEG is a festival nobody finds while searching for The Toy Dolls in the north of France.",
      },
      {
        title: "Three days visible at the same time",
        body:
          "The schedule has no day picker. Friday, Saturday and Sunday are three columns side by side, each band on its real slot, from 15h00 to 01h45. That is exactly the comparison a festival-goer makes before choosing between a 29 € day ticket and the 69 € three-day pass; hiding it behind a tab hides the argument for the pass.",
      },
      {
        title: "The price arrives with what it contains",
        body:
          "The three tiers — 29 €, 49 €, 69 € — sit in three cards that each repeat the same four lines: days covered, free under twelve, food and bar on site, free camping. The repetition is deliberate. Nobody scrolls back up to read the small print on another card, and the three-day pass carries its “Le + malin” tag without having to explain it.",
      },
      {
        title: "The exit to the ticket shop is announced",
        body:
          "The buy button says what is about to happen: Acheter un billet — Placeminute, dès 29 €. Both resellers are named at the foot of the ticket section and again in the footer. A disguised outbound link costs trust at the exact moment trust is worth most; an announced one costs nothing.",
      },
      {
        title: "The photographs do the work text cannot",
        body:
          "The feel of a punk festival is not described, it is shown. Yann Plastic Bertrand's prints from previous editions open the page as a tilted collage and come back full-frame further down, credited. No generic imagery and no stock crowd: only Zikenstock.",
      },
      {
        title: "The practical questions, in the order they are asked",
        body:
          "Four numbered cards close the page: camping, children, merch, getting there. These are the four objections left once the line-up has been accepted. The last one gives the exact address, avenue du Maréchal De Lattre De Tassigny, with the landmark that actually helps on the ground — next to the vehicle inspection centre — and a link to the map.",
      },
      {
        title: "Quiet on the surface, loud in the detail",
        body:
          "Near-black, one red, a condensed face for the headings. The scrolling banner of what is included, the grain of the prints and the offsets of the collage carry the energy; everything else holds still, so that nineteen names and their start times stay readable on a phone, in the street.",
      },
    ],
    deliverables: [
      "One-page festival site, six anchors, art direction and build",
      "Line-up of nineteen bands set as type, hierarchy by size",
      "Three-day schedule at half-hour precision, all of it visible at once",
      "Three ticket tiers with their inclusions and an announced exit to Placeminute and Ronce Records",
      "Credited gallery of the previous editions",
      "Four practical cards — free camping, free under twelve, merch, directions and map",
      "Shop announced as coming soon, ready to open without a rebuild",
    ],
    tiles: [
      {
        label: "nineteen names, hierarchy by size",
        src: "/public/shots/zk-detail-affiche.webp",
        ratio: "1752/674",
        bg: "#e5341f",
      },
      {
        label: "three days side by side, real slots",
        src: "/public/shots/zk-detail-programme.webp",
        ratio: "1752/716",
        bg: "#0b0a0a",
      },
    ],
    gallery: [
      {
        label: "Tickets — 29 €, 49 €, 69 €, inclusions repeated",
        src: "/public/shots/zk-section-billets.webp",
        ratio: "1752/620",
        url: "zikenstock.fr/#billets",
        bg: "#efe9df",
        raised: false,
      },
      {
        label: "Practical information — camping, children, merch, access",
        src: "/public/shots/zk-section-infos.webp",
        ratio: "1752/486",
        url: "zikenstock.fr/#infos",
        bg: "#efe9df",
        raised: true,
      },
      {
        label: "Shop announced, resellers repeated in the footer",
        src: "/public/shots/zk-section-boutique.webp",
        ratio: "1752/830",
        url: "zikenstock.fr/#boutique",
        bg: "#0b0a0a",
        raised: false,
      },
    ],
  },
  {
    name: "Halle Saint-Clair",
    client: "Concept study",
    kind: "Identity + venue website",
    year: "2026",
    duration: "Concept, two weeks",
    summary:
      "A concept identity and site for an independent hall: the name set at poster scale, the next date on a full oxide column, and a programme where the date is the title.",
    context:
      "This is a concept study, not a commissioned client. The brief is the one an independent venue actually has: a former dye works in Roubaix, 140 seats, a winter of readings and seated concerts, and a visitor who needs the next date, the price and the door before anything else. The earlier, quieter draft — warm paper, a small plan, a polite table — could have belonged to any cultural template. This version treats the hall as a poster. The name is set at a scale that crops against the plan, the next evening occupies a full-height oxide column, and the six dates run as an index along the foot of the page.",
    image: "/public/shots/hsc-home.webp",
    imageRatio: "3200/2000",
    hero: {
      src: "/public/shots/hsc-home.webp",
      ratio: "3200/2000",
      url: "halle-saint-clair.example",
    },
    stage: {
      bg: "#120e0c",
      shadow: "0 40px 120px rgba(0, 0, 0, .65)",
      border: "1px solid #3a2c26",
    },
    reasons: [
      {
        title: "The name is the poster",
        body:
          "HALLE is set large enough to collide with the plan of the nave. Saint-Clair sits under it in oxide. A venue that already has a room does not need a lyre, a spotlight or a script: the word and the plan are the mark.",
      },
      {
        title: "Oxide is a column, not a highlight",
        body:
          "The next date occupies a full-height band of oxide red. Day, month, title, hour, price and door time stay in that column, readable before the visitor scrolls. Night is the ground. Paper is reserved for the printed sheet.",
      },
      {
        title: "The date is the title",
        body:
          "The programme is not a calendar and not a quiet table. Each evening is a row whose date is set at the same scale as a poster numeral. The next reading takes the oxide row, so the hierarchy is the colour of the night that matters now.",
      },
      {
        title: "Visit answers the last objections",
        body:
          "The address is set as large as the name. Tram stop, walking time, hours and access sit under it. The oxide panel states the two facts left once someone has decided to come: the cloakroom is free, and no drink is compulsory.",
      },
      {
        title: "The printed sheet uses the same scale",
        body:
          "The reading poster keeps the oxide column, the monumental date and the same condensed face. Identity here is not a logo dropped onto a template: the sheet and the page share one system, including the phone layout.",
      },
    ],
    deliverables: [
      "Mark: hall plan and oxide slit, with a night plate",
      "Palette: Night, Paper, Oxide, Dust",
      "Wordmark and programme poster",
      "Site: home, programme index, visit, and a phone layout",
      "Written as a concept study, not a live client delivery",
    ],
    tiles: [
      {
        label: "the hall, reduced to a rectangle and a slit",
        src: "/public/shots/hsc-mark.webp",
        ratio: "2400/1800",
        bg: "#120e0c",
      },
      {
        label: "night, oxide, paper, dust",
        src: "/public/shots/hsc-palette.webp",
        ratio: "2400/1800",
        bg: "#120e0c",
      },
    ],
    gallery: [
      {
        label: "Programme — the date is the title",
        src: "/public/shots/hsc-programme.webp",
        ratio: "3200/2000",
        url: "halle-saint-clair.example/programme",
        bg: "#120e0c",
        raised: false,
      },
      {
        label: "Visit — the address, then the last objections",
        src: "/public/shots/hsc-visit.webp",
        ratio: "3200/2000",
        url: "halle-saint-clair.example/venir",
        bg: "#120e0c",
        raised: true,
      },
      {
        label: "Reading poster — oxide column, same scale",
        src: "/public/shots/hsc-poster.webp",
        ratio: "2400/1800",
        bg: "#f3e6d2",
        raised: false,
        framed: false,
      },
      {
        label: "Home on a phone — name, then the next date",
        src: "/public/shots/hsc-mobile.webp",
        ratio: "780/1688",
        bg: "#120e0c",
        raised: true,
        framed: false,
      },
    ],
  },
  {
    name: "Marchal",
    client: "Concept study",
    kind: "Identity + practice website",
    year: "2026",
    duration: "Concept, two weeks",
    summary:
      "A concept identity and site for a seven-person architecture practice: the current project name crosses the plan, and the photographs stay out.",
    context:
      "This is a concept study, not a commissioned client. The brief is a B2B practice that already has buildings and does not need a mood film. A quieter dossier — serif sentence, olive index, warm paper — still looked like a well-mannered architecture template. This version puts the plan on a drawing grid, sets the project name at a scale that crosses the drawing, and keeps the four facts in a card pinned to the sheet. Ultramarine marks the current year and nothing else.",
    image: "/public/shots/marchal-home.webp",
    imageRatio: "3200/2000",
    hero: {
      src: "/public/shots/marchal-home.webp",
      ratio: "3200/2000",
      url: "marchal.example",
    },
    stage: {
      bg: "#e4e2db",
      shadow: "18px 18px 0 #101010",
      border: "1px solid #101010",
    },
    reasons: [
      {
        title: "The plan is the home page",
        body:
          "A practice is hired on its buildings, and a building is a plan before it is a photograph. The home page opens on Maison des archives drawn on a grid, with the name set across the sheet. The other years wait in a rail and a footer index.",
      },
      {
        title: "A project opens on a plan",
        body:
          "The project page is a black drawing field and a paper column. The note and the four facts — place, surface, programme, status — sit beside the plan, not under a hero photograph.",
      },
      {
        title: "One grotesque, one ultramarine",
        body:
          "The name is a heavy grotesque, cropped by the sheet. A serif carries the note. Ultramarine appears on the current year, the door of the plan, and the second line of the title. Nothing else is coloured.",
      },
      {
        title: "Stationery follows the site",
        body:
          "The card repeats the same sentence as the home page: the dossier before the image. A practice that sends a PDF and a URL should not look like two different offices.",
      },
      {
        title: "Written for a decision-maker",
        body:
          "The reader is a mayor's office, a developer, or another architect. They need to know what was built, where, and at what scale. The site is organised around those four facts.",
      },
    ],
    deliverables: [
      "Wordmark and monogram plate",
      "Practice site: position, project index, project page",
      "Plan-first project layout with four facts",
      "Stationery card in the same system",
      "Written as a concept study, not a live client delivery",
    ],
    tiles: [
      {
        label: "monogram, the plan reduced to a letter",
        src: "/public/shots/marchal-mark.webp",
        ratio: "2400/1800",
        bg: "#101010",
      },
      {
        label: "stationery — the dossier before the image",
        src: "/public/shots/marchal-card.webp",
        ratio: "2400/1800",
        bg: "#cfcbc2",
      },
    ],
    gallery: [
      {
        label: "Maison des archives — plan, note, four facts",
        src: "/public/shots/marchal-project.webp",
        ratio: "3200/2000",
        url: "marchal.example/maison-des-archives",
        bg: "#101010",
        raised: false,
      },
      {
        label: "Home on a phone — name, plan, four facts",
        src: "/public/shots/marchal-mobile.webp",
        ratio: "780/1688",
        bg: "#e4e2db",
        raised: true,
        framed: false,
      },
    ],
  },
  {
    name: "Keel",
    client: "Concept study",
    kind: "Identity + product landing",
    year: "2026",
    duration: "Concept, two weeks",
    summary:
      "A concept identity and landing page for a status console: the first screen is the incident, set as one word, with the board beside it.",
    context:
      "This is a concept study, not a commissioned client. The brief is a small product team that needs a public status page and a quiet on-call board. A dark landing with a headline and a neat board still looked like a competent SaaS template. This version makes the incident the page. DOWN is set at billboard scale, the sentence under it says what is actually true, and the service board fills the rest of the first screen. Yellow marks slow. Red marks down. Nothing else is branded.",
    image: "/public/shots/keel-home.webp",
    imageRatio: "3200/2000",
    hero: {
      src: "/public/shots/keel-home.webp",
      ratio: "3200/2000",
      url: "keel.example",
    },
    stage: {
      bg: "#050607",
      shadow: "0 40px 120px rgba(0, 0, 0, .65)",
      border: "1px solid #242824",
    },
    reasons: [
      {
        title: "The incident is the first screen",
        body:
          "The landing does not describe a dashboard that lives somewhere else. DOWN is the headline, because that is the state a customer needs. The board beside it lists every service, with up, slow and down at the same size.",
      },
      {
        title: "Yellow means look now",
        body:
          "Yellow is reserved for a slow service and the incident kicker. Red is reserved for down. Neither colour is a brand wash. The page can show an outage without becoming a traffic light.",
      },
      {
        title: "Three surfaces, named plainly",
        body:
          "Public page, on-call board, quiet alerts. Each card says what the surface does and what it refuses. No icon set, no 'empower your workflow'.",
      },
      {
        title: "An incident is a timeline",
        body:
          "Incident 184 is four lines: the health check failed, the public page changed, the rollback started, the pager was named. A status product is trusted when the history is readable, not when the illustration is clever.",
      },
      {
        title: "The public page is a sentence",
        body:
          "status.keel.dev opens on 'All systems, except docs.' Customers do not need a chart. They need to know whether to wait or to write.",
      },
    ],
    deliverables: [
      "Wordmark and dark identity plate",
      "Landing page where the incident and the live board share the first screen",
      "Public status page, written as a sentence",
      "On-call board and incident timeline",
      "Written as a concept study, not a live client delivery",
    ],
    tiles: [
      {
        label: "wordmark — a keel, one tick",
        src: "/public/shots/keel-mark.webp",
        ratio: "2400/1800",
        bg: "#050607",
      },
      {
        label: "public page — all systems, except docs",
        src: "/public/shots/keel-public.webp",
        ratio: "2400/1800",
        bg: "#050607",
      },
    ],
    gallery: [
      {
        label: "Incident 184 — four lines, one open outage",
        src: "/public/shots/keel-features.webp",
        ratio: "3200/2000",
        url: "keel.example/incidents/184",
        bg: "#050607",
        raised: false,
      },
      {
        label: "Home on a phone — the state, then the board",
        src: "/public/shots/keel-mobile.webp",
        ratio: "780/1688",
        bg: "#050607",
        raised: true,
        framed: false,
      },
    ],
  },
  {
    name: "Nocturea",
    client: "Nocturea — in-house",
    kind: "Identity + website",
    year: "2026",
    duration: "In-house, ongoing",
    summary:
      "The studio's own identity and site: a night ground, one red accent, a particle wordmark, and a static build that presents the offer without a template.",
    context:
      "Nocturea is an independent studio for websites and visual identities. The current site replaces an earlier Minecraft-facing version whose green module grid no longer matched the work. The rebuild keeps the mark — a dome, a quarter and a spark — and puts it on a night ground with one red accent. French is served at the root, English under /en/. The production output is static files from Bun and Vento; the contact form posts to a self-hosted endpoint. The identity guidelines that used to sit as a separate project now live here, because a studio site and its mark are one system.",
    // The live site paints a particle field and a constellation behind every
    // page. Lossless WebP has nothing to exploit in that noise: the home shot
    // alone was 1.1 MB. These five captures go out lossy at quality 92.
    image: "/public/shots/noc-home.webp",
    imageRatio: "1600/1000",
    hero: {
      src: "/public/shots/noc-home.webp",
      ratio: "1600/1000",
      url: "nocturea.com",
    },
    stage: {
      bg: "#0A0A0C",
      shadow: "0 40px 120px rgba(0, 0, 0, .6)",
      border: "1px solid #1e1e21",
    },
    reasons: [
      {
        title: "The mark stayed; the system around it changed",
        body:
          "The dome, the quarter and the spark are still generated from one module and one inscribed radius. What changed is the ground: night and ink, with a single red as the only accent. The mark still inverts cleanly; the site no longer borrows the vocabulary of a game.",
      },
      {
        title: "A wordmark made of particles",
        body:
          "The home page does not set NOCTUREA as a static heading. The letters are a field of particles that hold their shape until the pointer blows through them. The sentence under the field states the offer in one line: websites and identities for brands that refuse to look like everyone else.",
      },
      {
        title: "The offer is priced in the open",
        body:
          "Identity from 600 €, a website from 1 500 €, hosting quoted with the site. The services page is a list of deliverables and a starting price, not a funnel. A visitor who cannot afford the work can leave without a call.",
      },
      {
        title: "French at the root, English beside it",
        body:
          "The default language is French. English lives under /en/, with hreflang and a language switch in the header. Each case study has both addresses, so a French visitor reads the reasoning in French.",
      },
      {
        title: "One module still generates every edge",
        body:
          "A 68-unit square and the R34 circle inscribed in it produce the dome, the ground line and the quadrant. Clearspace is a quarter of the mark's width. Below 24 px the spark is dropped rather than allowed to fill in. Those rules moved from a separate identity project into this one.",
      },
      {
        title: "Static files, one contact endpoint",
        body:
          "Pages are HTML and CSS generated ahead of time. The hover preview on the work page is CSS-only. The contact form posts to /api/contact on the same host. Nothing on the public site needs a client-side framework.",
      },
    ],
    deliverables: [
      "Mark and night visual system, one red accent",
      "Particle wordmark and generative night ground",
      "French and English studio site on Bun and Vento",
      "Services, about, work and contact, prices in the open",
      "Mark guidelines: construction, clearspace, minimum size",
      "Self-hosted contact endpoint and nginx deployment",
    ],
    tiles: [
      {
        label: "the mark on night",
        src: "/public/shots/noc-id-mark.svg",
        ratio: "1200/900",
        bg: "#0A0A0C",
      },
      {
        label: "one module, one inscribed radius",
        src: "/public/shots/noc-id-construction.svg",
        ratio: "1000/1000",
        bg: "#0A0A0C",
      },
    ],
    gallery: [
      {
        label: "Work — the list and the hover preview",
        src: "/public/shots/noc-work.webp",
        ratio: "1600/1000",
        url: "nocturea.com/work.html",
        bg: "#0A0A0C",
        raised: false,
      },
      {
        label: "Services — identity, website, hosting",
        src: "/public/shots/noc-services.webp",
        ratio: "1600/1089",
        url: "nocturea.com/services.html",
        bg: "#0A0A0C",
        raised: true,
      },
      {
        label: "About — a studio of one",
        src: "/public/shots/noc-about.webp",
        ratio: "1600/1089",
        url: "nocturea.com/about.html",
        bg: "#0A0A0C",
        raised: false,
      },
      {
        label: "Contact — three questions, a written reply",
        src: "/public/shots/noc-contact.webp",
        ratio: "1600/1089",
        url: "nocturea.com/contact.html",
        bg: "#0A0A0C",
        raised: true,
      },
      {
        label: "Clearspace, a quarter of the mark width",
        src: "/public/shots/noc-id-clearspace.svg",
        ratio: "1000/1000",
        bg: "#0A0A0C",
        raised: false,
        framed: false,
      },
      {
        label: "Night, Ink, Accent, Surface",
        src: "/public/shots/noc-id-palette.svg",
        ratio: "1200/420",
        bg: "#121216",
        raised: true,
        framed: false,
      },
    ],
  },
  {
    name: "CNRS//FLUX",
    client: "In-house",
    kind: "News aggregator",
    year: "2026",
    duration: "In-house, ongoing",
    summary:
      "A scientific-news aggregator that collects 22 public RSS feeds from 20 organisations every thirty minutes and makes several thousand articles searchable in one night console.",
    context:
      "Research news in France is scattered across institutional feeds and science media — CNRS Le Journal, Inserm, CEA, CERN, ESA, Futura, The Conversation, Reporterre, Vert and others — each with its own site and none with a shared index. CNRS//FLUX collects 22 public feeds from 20 organisations on a thirty-minute schedule, deduplicates them in SQLite, and serves one searchable list. The current interface left the earlier phosphor-green terminal: it now uses the same night ground, particle title and mono labels as the studio's other recent sites, with cyan and red reserved for the wordmark. The stack remains Bun: Hono for server rendering and the API, bun:sqlite for storage, Bun.cron for the collection.",
    // Same noise as the studio site: particle title, constellation, grain.
    // The home and sources captures are lossy WebP at quality 92; the flatter
    // telemetry panel stays lossless.
    image: "/public/shots/cf-home.webp",
    imageRatio: "1600/1000",
    hero: {
      src: "/public/shots/cf-home.webp",
      ratio: "1600/1000",
      url: "flux.simoncourtois.com",
    },
    stage: {
      bg: "#0A0A0C",
      shadow: "0 40px 120px rgba(0, 0, 0, .65)",
      border: "1px solid #1e1e21",
    },
    reasons: [
      {
        title: "The title is a field, the index is a list",
        body:
          "The home page opens on CNRS // FLUX drawn as particles, then states the offer: French and European research news, collected continuously, searchable and filterable. The articles themselves sit below, as cards with a source, a date, a photograph when the feed provides one, and a link out.",
      },
      {
        title: "Telemetry before the feed",
        body:
          "Four figures sit between the title and the list: articles indexed, feeds tracked, feeds in error, last sync. A collector that hides its failures is a collector nobody trusts. The error count is shown in red, at the same size as the rest.",
      },
      {
        title: "Search and five facets",
        body:
          "The list can be narrowed by text, by journal or national source, by organisation, by feed and by theme. A query for climat returns a few hundred articles rather than the whole index. Reset is a single control.",
      },
      {
        title: "The sources page tells the truth",
        body:
          "Twenty organisations and twenty-two feeds are listed with article counts, last sync, and the error when a feed returns 404, 403 or a timeout. Disabled organisations stay visible as a future extension, not as silent holes.",
      },
      {
        title: "Deduplication belongs in the key",
        body:
          "The primary key is a SHA-256 hash of the item's guid or link, and inserts are atomic, so re-reading a feed cannot create a second copy. Date-ordered keys give reverse-chronological traversal for free.",
      },
      {
        title: "One registry to extend the network",
        body:
          "Adding a feed is one entry in sources.ts — collector, API and filters pick it up on their own. The sources dashboard then shows its collection status next to the others, error state included.",
      },
    ],
    deliverables: [
      "Night interface with particle wordmark, FR/EN",
      "Collector telemetry: indexed articles, feeds, errors, last sync",
      "Search console: full-text query and five facets",
      "Sources dashboard: counts, sync times and error states",
      "Hono API: articles, sources, stats, manual collection",
    ],
    tiles: [
      {
        label: "telemetry — indexed, tracked, in error, last sync",
        src: "/public/shots/cf-telemetry.webp",
        ratio: "1600/1000",
        bg: "#0A0A0C",
      },
      {
        label: "search for climat, facets still in place",
        src: "/public/shots/cf-search.webp",
        ratio: "1600/1000",
        bg: "#0A0A0C",
      },
    ],
    gallery: [
      {
        label: "Article cards — source, date, photograph, outbound link",
        src: "/public/shots/cf-articles.webp",
        ratio: "1600/1000",
        url: "flux.simoncourtois.com",
        bg: "#0A0A0C",
        raised: false,
      },
      {
        label: "Sources — 20 organisations, 22 feeds, errors visible",
        src: "/public/shots/cf-sources.webp",
        ratio: "1440/1575",
        url: "flux.simoncourtois.com/sources",
        bg: "#0A0A0C",
        raised: true,
      },
    ],
  },
  {
    name: "MontLivre",
    client: "In-house",
    kind: "Desktop reading app",
    year: "2026",
    duration: "In-house, ongoing",
    summary:
      "A Windows e-book reader rebuilt from a 122 MB Electron app into a 4.16 MB Tauri shell, with a Swiss-poster interface that stops at the edge of the page you read.",
    context:
      "Version 1 was 6,926 lines of Electron carrying its own layout engine and a 122 MB installer. Version 2 hands reading to foliate-js and the shell to Tauri 2, which rides the WebView2 already on every Windows machine: 3,626 lines, a 4.16 MB installer, around 30 MB of memory at rest. It reads EPUB, MOBI, AZW3, FB2 and CBZ, works offline, asks for no account and sends nothing anywhere.",
    // Cut to the preview's own 4/3 rather than letting CSS crop the window
    // capture: the library grid runs past the bottom of that capture, so any
    // crop of it slices a row of covers. This one ends on a clean line after
    // the first row, with the app's own background extended to fill 4/3.
    image: "/public/shots/ml-page-library-4x3.webp",
    imageRatio: "840/630",
    hero: {
      src: "/public/shots/ml-page-library.webp",
      ratio: "838/540",
      url: "MontLivre 2.3.5 — Bibliothèque",
    },
    stage: {
      bg: "#e1e1e1",
      shadow: "18px 18px 0 #000000",
      border: "1px solid #000000",
    },
    reasons: [
      {
        title: "Three rules hold the whole interface",
        body:
          "No rounded corners, no blurred shadows, one bright colour on screen at a time. Shadows are solid offsets, rules are hairlines, and the palette — Yolk, Ochre, Violet, Moss on Coal, Ash and Cloud — never runs two accents at once. The result is a typographic poster you can operate.",
      },
      {
        title: "The reading page gets none of it",
        body:
          "Every decoration stops at the chrome. The page itself is a serif on paper: no accent, no shadow, no shape. The interface is allowed a personality precisely because the book is not asked to share it.",
      },
      {
        title: "Covers are generated, not defaulted",
        body:
          "A book with no cover does not get a grey rectangle. Colour, shape and tilt come from a hash of the title, so the poster is stable across launches and no two neighbours look alike — the shelf reads as a shelf rather than a spreadsheet.",
      },
      {
        title: "Resume that survives a change of type size",
        body:
          "Position is stored as a CFI, not a scroll offset. Change the text size, the margins or the number of pages, and the book still opens exactly where it was left.",
      },
      {
        title: "No bundler, no Node",
        body:
          "The front end is HTML, CSS and native ES modules served as they are written; the only toolchain is Rust. Nothing between the source and the running app means nothing to debug between them either.",
      },
      {
        title: "The front end holds no keys",
        body:
          "It has no filesystem permission at all. It passes identifiers, and store.rs turns them into paths under the application data folder — imported books are copied there rather than referenced in place.",
      },
    ],
    deliverables: [
      "Visual system: Archivo display, Literata for reading, four accents",
      "Y2K shape set and square-cut icon set, inline SVG",
      "Four screens: library, reader, annotations, settings",
      "Generated cover system, hashed from the title",
      "Tauri 2 shell, signed in-app updates, 4.16 MB installer",
    ],
    tiles: [
      {
        label: "generated covers, hashed from the title",
        src: "/public/shots/ml-detail-covers.webp",
        ratio: "760/520",
        bg: "#e1e1e1",
      },
      {
        label: "highlight in ochre, on paper",
        src: "/public/shots/ml-detail-highlight.webp",
        ratio: "760/520",
        bg: "#000000",
      },
    ],
    gallery: [
      {
        label: "Reader",
        src: "/public/shots/ml-page-reader.webp",
        ratio: "838/540",
        url: "MontLivre — Lecture",
        bg: "#ff5500",
        raised: false,
      },
      {
        label: "Annotations",
        src: "/public/shots/ml-page-notes.webp",
        ratio: "838/540",
        url: "MontLivre — Annotations",
        bg: "#e1e1e1",
        raised: true,
      },
      {
        label: "Settings",
        src: "/public/shots/ml-page-settings.webp",
        ratio: "838/540",
        url: "MontLivre — Réglages",
        bg: "#7d00ff",
        raised: false,
      },
    ],
  },
];

/** "CNRS//FLUX" -> "cnrs-flux", "Ren'ai" -> "renai". ASCII only. */
function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    // Apostrophes close a word rather than break it: pops, not pop-s.
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** 0 -> "01". The numbering used down the left of every list on the site. */
function ordinal(index) {
  return String(index + 1).padStart(2, "0");
}

/** "909/1475" -> {w: 909, h: 1475}, so <img> can carry width and height. */
function dimensions(ratio) {
  const [w, h] = String(ratio).split("/").map(Number);
  return { w, h };
}

/** The shape of the preview box on /work.html. */
const PREVIEW_RATIO = 4 / 3;

// Everything the templates need is precomputed here, so the templates stay
// free of logic. `next` is stored as plain fields rather than a reference to
// the next project, to keep this data serialisable.
export default projects.map((project, index) => {
  const next = projects[(index + 1) % projects.length];
  const shot = dimensions(project.imageRatio);
  const slug = slugify(project.name);
  const fr = french[slug];
  if (!fr) throw new Error(`Missing French copy for ${slug}`);
  if (fr.tiles.length !== project.tiles.length || fr.gallery.length !== project.gallery.length) {
    throw new Error(`French labels do not match the media of ${slug}`);
  }
  if (fr.reasons.length !== project.reasons.length || fr.deliverables.length !== project.deliverables.length) {
    throw new Error(`French case copy does not match the English case of ${slug}`);
  }

  return {
    ...project,
    slug,
    num: ordinal(index),
    url: `/en/work/${slug}.html`,
    urlFr: `/work/${slug}.html`,
    urlEn: `/en/work/${slug}.html`,
    fr,
    // Screens get the window chrome; photography opts out with framed: false.
    framed: project.framed !== false,
    image: {
      src: project.image,
      ...shot,
      // Every preview is shown in the same 4/3 box. Cropping to it would cut
      // the left and right edges off a wider screenshot, so those are fitted
      // whole and the spare height is matted in the project's stage colour.
      // Square and tall ones are cropped from the top instead, where the head
      // of a page or an app window is.
      fit: shot.w / shot.h > PREVIEW_RATIO ? "contain" : "cover",
      // Where a cropped preview takes its window from. The head of a page is
      // at the top; a photograph usually has its subject lower.
      position: project.imagePosition ?? "top center",
    },
    hero: { ...project.hero, ...dimensions(project.hero.ratio) },
    tiles: project.tiles.map((tile) => ({
      ...tile,
      ...dimensions(tile.ratio),
    })),
    gallery: project.gallery.map((item) => ({
      ...item,
      ...dimensions(item.ratio),
      framed: (item.framed ?? project.framed) !== false,
    })),
    // One column reads better than a lonely half-width figure.
    galleryWide: project.gallery.length === 1,
    reasons: project.reasons.map((reason, i) => ({
      ...reason,
      num: ordinal(i),
    })),
    deliverables: project.deliverables.map((label, i) => ({
      label,
      num: ordinal(i),
    })),
    nextName: next.name,
    nextUrl: `/en/work/${slugify(next.name)}.html`,
    nextUrlFr: `/work/${slugify(next.name)}.html`,
  };
});
