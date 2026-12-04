# CLARIAH-NL website

Website of CLARIAH-NL, the national digital infrastructure for the Arts and Humanities in the Netherlands.
Built with [Astro](https://astro.build) and published on GitHub Pages.

## Adding content

- **News item:** copy `src/content/news/_template.md` to a new file, fill in the fields, put the photo in `public/images/news/`.
- **Event:** copy `src/content/events/_template.md`. Use `organiser: partner` for events by partners; they appear under "From our partners".
- **Person on the Organisation page:** add a file to `src/content/people/`.
- **Fellow:** copy `src/content/fellows/_template.md`.
- **Project:** copy `src/content/projects/_template.md`. Label news and events with `projects: [project-id]` to show them on the project page.
- **Core facility:** copy `src/content/facilities/_template.md`.
- **Organisation:** copy `src/content/organisations/_template.yaml`.

Commit and push to `main`; the site is rebuilt automatically within a few minutes.

## Running locally

```bash
npm install
npm run dev
```

See `docs/data-model.md` for all fields and how the content is published as structured data (`/api/`, `/llms.txt`).
