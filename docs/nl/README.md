# Documentatie (Nederlands)

De Markdown-bestanden in deze map zijn de enige bron. Bij elke deploy maakt `scripts/build_docs.sh` er een PDF- en
een Word-versie van, onder `/docs/` op de website:

| Document | Voor wie | Online |
|---|---|---|
| `handleiding.md` | redacteuren, zonder technische kennis | `/handleiding/` (webpagina, niet in het menu en niet vindbaar voor zoekmachines), `/docs/handleiding.pdf`, `/docs/handleiding.docx` |
| `publicaties.md` | coördinatieteam, faciliteiten | `/docs/publicaties.pdf`, `/docs/publicaties.docx` |
| `datamodel-en-ai.md` | de meer ingewijde lezer | `/docs/datamodel-en-ai.pdf`, `/docs/datamodel-en-ai.docx` |

Deze repository is openbaar. Interne strategie (bijvoorbeeld de uitwerking van de conceptroadmap en de afspraken per
faciliteit in de SLA's) hoort hier niet in; die staat in een interne versie buiten de repository.

Wijzig je iets aan Pages CMS, het datamodel of een werkwijze, pas dan in dezelfde commit het bijbehorende document
aan. Technische documentatie (Engels) staat in `docs/` (datamodel, Facility Profile, publicaties).

Lokaal bouwen: `scripts/build_docs.sh` (pandoc en XeLaTeX nodig; instellingen in `pdf.yaml`).
