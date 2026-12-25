# nocturea.com

> The website of Nocturea, an independent design studio. Static, and ships zero
> JavaScript.

Built with [Bun](https://bun.sh) 1.5 and [Vento](https://vento.js.org)
(`ventojs`), through a single `build.mjs` script. Every page is plain HTML and
CSS, generated ahead of time; even the hover previews on the work page are
CSS-only, with a self-hosted Bun SMTP contact endpoint (/api/contact),
which receives the contact form.

## Contents

- [Getting started](#getting-started)
- [Layout](#layout)
- [Editing](#editing)
- [Design system](#design-system)
- [URLs](#urls)
- [Deploying](#deploying)
- [Support](#support)
- [License](#license)

## Getting started

Requires Bun 1.5 or later (`bun --version`).

```sh
git clone https://github.com/Simon256px/nocturea.com.git
cd nocturea.com
bun install
bun run build
```

| Command         | What it does                                  |
| --------------- | --------------------------------------------- |
| `bun install`   | Installs the only dependency, `ventojs`       |
| `bun run build` | Builds the production site into `_site/`      |

The build takes a few milliseconds and rewrites `_site/` from scratch. There is
no bundled dev server: open `_site/` with any static file server, for instance
`bunx serve _site`, and re-run `bun run build` after each change.

## Layout

```
build.mjs           Static build: Vento templates, front matter, _site/
package.json        Bun scripts and the `ventojs` dependency
bun.lock            Locked dependencies (CI installs with --frozen-lockfile)
src/
  _data.yml         Nav, footer, copyright, OG image: shared by every page
  _data/
    projects.js     The project list; drives /work.html and every case page
  _includes/
    layouts/
      base.vto      The page shell: head, header, footer
      case.vto      The case study template
  index.vto         Accueil (français, servi à la racine /)
  work.vto          Projets
  services.vto      Services et tarifs
  about.vto         À propos
  contact.vto       Contact (formulaire /api/contact)
  404.vto           Page introuvable
  en/               English pages (served under /en/), same layouts
  styles.css        All styles
  js/, fonts/       Browser scripts and self-hosted fonts
  public/           Static files, copied as-is
_site/              Build output. Generated: never edit, never commit.
```

## Languages

French is the default language and lives at the site root (`/`, `/work.html`, …); English lives under `/en/`. The language switch and the `hreflang` / canonical tags are driven by `enUrl` and `frUrl` in `build.mjs`. Each case study has a French address (`/work/<slug>.html`) and an English address (`/en/work/<slug>.html`). French copy lives in `src/_data/projects.fr.js`. Old `/fr/*.html` addresses are kept as tiny meta-refresh redirects.

## Editing

**A page** — edit the matching `src/*.vto`. Everything above the second `---` is
front matter:

| Key           | Purpose                                                                |
| ------------- | ---------------------------------------------------------------------- |
| `title`       | `<title>` and the OG/Twitter title                                     |
| `description` | Meta description and OG description                                    |
| `active`      | Which nav item is highlighted (`work`, `services`, `about`, `contact`) |
| `styles`      | Optional page-scoped CSS, injected into that page's `<head>`           |

**Nav, footer or copyright year** — edit `src/_data.yml` once; it applies to
every page. The same `nav` list renders both the header and the footer.

**Projects** — edit `src/_data/projects.js`, one object per project, and the
matching French entry in `src/_data/projects.fr.js`. A new entry adds a row to
`/work.html` and `/en/work.html`, a card on the home page (first three only) and
a case study at `/work/<slug>.html` and `/en/work/<slug>.html`.

Project media live in `src/public/shots` as WebP. Flat UI captures go out
lossless, which beats both PNG and lossy WebP and leaves type untouched:

```sh
ffmpeg -i shot.png -c:v libwebp -lossless 1 -compression_level 6 src/public/shots/shot.webp
```

Photographic shots are the exception: lossless has nothing to exploit in a
photograph, so those go out lossy instead:

```sh
ffmpeg -i shot.png -c:v libwebp -quality 92 src/public/shots/shot.webp
```

Every media entry carries a `ratio` of `"width/height"`, which the templates
turn into `width` and `height` attributes so nothing shifts while it loads. Each
project also has a `stage`: the colour its media are matted on, plus the frame
border and shadow. In the gallery, `raised: true` drops a figure 72 px so the
grid reads as a spread rather than a table.

**Styles** — `src/global.css`, organised top-down: tokens, base, layout
primitives, typography, then one block per part of the site.

> After changing `global.css` or `public/external/nocturea-mark.svg`, bump
> `assetVersion` in `src/_data.yml`. Both keep the same filename across changes
> and are cached heuristically by browsers, favicons for far longer. Without the
> bump, returning visitors keep the old file.

## Design system

|         |                                                           |
| ------- | --------------------------------------------------------- |
| Surface | `#09090a`, one step lighter at `#101012` for frames       |
| Rules   | `#1a1a1c`                                                 |
| Text    | `#eae7e2`, dimmed through `#a8a49d`, `#88857f`, `#57544f` |
| Accent  | `#ff6a3d` (hover `#ff8b66`), the only colour on the site  |
| Type    | Archivo, 200 for text and 900 for display                 |

Everything is a rule, a gap or a letter-spacing. No shadows, no radii, no second
accent.

The hover preview on `/work.html` is CSS-only: `:has()` on the row index reveals
the matching panel, and the panels are stacked in a single grid cell so the
column never resizes.

## URLs

Pretty URLs are deliberately off: `build.mjs` writes `/about.html`, not
`/about/index.html`. Case studies are the one nested path,
`/work/<slug>.html` in French and `/en/work/<slug>.html` in English.

## Deploying

Production is nginx on Fedora serving the static files from `/srv/nocturea`; no
Bun process runs on the server.

Every push to `main` deploys automatically through GitHub Actions
([`deploy.yml`](.github/workflows/deploy.yml)): checkout, `bun install
--frozen-lockfile`, `bun run build`, then `rsync --delete` of `_site/` to the
server over SSH. The workflow can also be re-run by hand from the Actions tab
(`workflow_dispatch`). It reads its SSH credentials from the repository secrets
`VPS_SSH_KEY`, `VPS_HOST` and `VPS_USER`.

To deploy by hand instead:

```sh
bun run build
rsync -avz --delete --rsync-path="sudo rsync" _site/ <server>:/srv/nocturea/
ssh <server> 'sudo chcon -R -t httpd_sys_content_t /srv/nocturea'
```

SELinux is enforcing: files that reach `/srv/nocturea` without the
`httpd_sys_content_t` label make nginx return 404 on every page. If that ever
happens, the `chcon` above fixes it.

`nginx.conf.example` is a proposal: it adds caching and gzip that the live vhost
does not have, and assumes a `/var/www` root. Reconcile the two before copying
it over a running config.

## Support

If you like the studio's work, you can support it at
[ko-fi.com/simon256px](https://ko-fi.com/simon256px).

## License

The site's code is released under the [MIT License](LICENSE).

