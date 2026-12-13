# CLARIAH-NL website

Website of CLARIAH-NL, the national digital infrastructure for the Arts and Humanities in the Netherlands.
Built with [Astro](https://astro.build) and published on GitHub Pages.

## Adding content

- **News item:** copy `src/content/news/_template.md` to a new file, fill in the fields, put the photo in `public/images/news/`.
- **Event:** copy `src/content/events/_template.md`. Use `organiser: partner` for events by partners; they appear under "From our partners".
- **Fellow:** copy `src/content/fellows/_template.md`.
- Label news and events with `projects: [project-id]` to show them on the project page.

**People, projects, organisations, work areas and core facilities** are not in this repository: they live in the
[CLARIAH registry](https://github.com/CLARIAH/clariah-registry) (`data/<collection>/`, with templates and a
validation check). The website reads the registry at build time, so a change there appears on the site after the
next nightly build (or run the workflow by hand).

Commit and push to `main`; the site is rebuilt automatically within a few minutes.

## Running locally

```bash
git clone https://github.com/CLARIAH/clariah-registry ../clariah-registry
ln -s ../clariah-registry registry   # the website expects the registry at ./registry
npm install
npm run dev
```

See `docs/data-model.md` for all fields and how the content is published as structured data (`/api/`, `/llms.txt`).

## Use of AI

This repository was developed with the help of generative AI: Anthropic's Claude (through Claude Code) for writing,
reviewing and deploying code, for structuring the available information according to the data model, and for turning
it into web pages and ready-to-use documentation; Google's Gemini for code review. Both were used under the
enterprise licences of the Netherlands Institute for Sound & Vision; under these licences, the information entered is
not used to train the models. The ideas, requirements and content come from
CLARIAH-NL. Commits made with AI assistance carry a
`Co-Authored-By: Claude` line. Changes are checked by the build (which validates all content against its schema), the
registry validation, the MCP tests and an automated accessibility check (`npm run a11y`, WCAG 2.2 AA); the published content is reviewed by the CLARIAH-NL team. CLARIAH-NL is
responsible for the code and the published information, in line with the transparency principle of the
[Netherlands Code of Conduct for Research Integrity](https://www.universiteitenvannederland.nl/en/research-integrity). On the website: *About this website* (`/about/website/`).

## Licence

Code: [MIT](LICENSE). Texts and data: [CC BY 4.0](LICENSE-CONTENT), except logos, photos and images, which belong to
their owners.
