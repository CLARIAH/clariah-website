---
title: "Het datamodel van de CLARIAH-website"
subtitle: "Waarom we het zo hebben ingericht, en hoe het aansluit op AI-assistenten en MCP"
---

## Samenvatting

De nieuwe CLARIAH-website is niet in de eerste plaats een verzameling webpagina's. Het is een **gestructureerde,
openbare beschrijving van CLARIAH**: faciliteiten, projecten, organisaties, mensen, events, nieuws, calls en
publicaties, met de verbanden daartussen. De webpagina's zijn één van de dingen die we daaruit genereren. Uit
dezelfde bron komen ook:

- gestructureerde data voor zoekmachines;
- een open API;
- tekstversies voor taalmodellen;
- een MCP-server waarmee iedere AI-assistent vragen over CLARIAH kan beantwoorden.

Voor de core facilities werkt de website als overzicht dat de faciliteiten zelf voeden: elke faciliteit beschrijft
zichzelf, en de website voegt die beschrijvingen samen. Zo delen de deelnemers de verantwoordelijkheid voor de
informatie, net als voor de faciliteiten zelf.

De keuzes in het model komen voort uit één uitgangspunt: **elk feit wordt één keer vastgelegd, met een vaste
identiteit en in een gangbare woordenschat, zodat mensen en machines er hetzelfde uit kunnen halen.** In dit document
lichten we de keuzes toe, de aansluiting op AI en MCP, en de afwegingen en open punten.

## 1. Uitgangspunt: één bron, veel uitvoer

Op de oude WordPress-site was informatie vooral pagina-tekst. Wie host de Media Suite, bij welk project hoort een
event, wie zit in de Management Board: dat stond in lopende tekst, vaak op meerdere plekken, en raakte uit de pas.

Nu staat ieder ding precies één keer in een eigen record, met velden en verwijzingen. Uit die records worden bij elke
build vijf soorten uitvoer gemaakt:

| Uitvoer | Voor wie |
|---|---|
| Webpagina's | bezoekers |
| JSON-LD (schema.org) in elke pagina | zoekmachines en AI-crawlers |
| `/api/*.json` (schema.org JSON-LD) | andere systemen, kennisgrafen, aggregatoren |
| `/llms.txt` en `/llms-full.txt` | taalmodellen (de llmstxt.org-conventie) |
| De CLARIAH MCP-server | AI-assistenten (Claude, ChatGPT, Lumo, …) |

Omdat alles uit dezelfde bron komt, kan een AI-assistent niet iets anders zeggen dan de website, en hoeft niemand
gegevens twee keer bij te houden.

## 2. De belangrijkste keuzes

### 2.1 Tekstbestanden in Git, geen database

Elk record is een klein Markdown-bestand met gestructureerde velden. Die bestanden staan in Git en een statische
sitegenerator (Astro) bouwt de website.

- **Versiebeheer en herkomst:** elke wijziging is een commit, met wie, wanneer en wat. Fouten zijn altijd terug te
  draaien. Voor een informatiebron waar AI-systemen op leunen is die herleidbaarheid belangrijk.
- **Robuust en goedkoop:** een statische site heeft geen database of server die gehackt of onderhouden moet worden.
- **Toegankelijk voor redacteuren:** via Pages CMS bewerken redacteuren dezelfde bestanden met gewone formulieren.
  Elke keer dat ze opslaan wordt een commit. Er is geen apart systeem met een eigen kopie van de data.

### 2.2 schema.org als woordenschat

Veldnamen en uitvoer volgen schema.org, bijvoorbeeld `Organization`, `Person`, `ResearchProject`, `Event`,
`NewsArticle`, `Grant`, `SoftwareApplication` en `Dataset`.

- Zoekmachines en taalmodellen kennen schema.org al. Ze hoeven geen CLARIAH-specifiek formaat te leren.
- Het NDE Datasetregister en veel erfgoed- en onderzoekssystemen gebruiken het ook.
- Waar schema.org tekortschiet, voegen we een beperkt aantal CLARIAH-termen toe (`clariah:ResearchEnvironment`,
  `clariah:InfrastructureService`). Die komen uit de vocabulaire van de Media Suite-kennisbank, zodat beide
  systemen dezelfde taal spreken.
- Afbeeldingen naar andere formaten zijn vastgelegd voor later: CERIF/Pure/NARCIS, DCAT-AP en de SSH Open Marketplace.

### 2.3 Persistente identifiers en stabiele `@id`'s

- Externe identifiers waar ze bestaan: **ROR** voor organisaties, **ORCID** voor personen, **DOI** voor publicaties,
  **RAiD** en NWO-dossiernummers voor projecten.
- Elk record krijgt een eigen, stabiele `@id` op `https://clariah.nl/…`, ook nu de preview nog op GitHub Pages
  draait. Een identifier verandert dus niet als de website verhuist. Dat is belangrijk zodra een kennisgraaf, chatbot
  of MCP-client die identifiers opslaat.
- Later kan een `w3id.org/clariah/`-namespace daarnaar doorverwijzen. Die delen we met de Media Suite-kennisbank.

### 2.4 Getypeerde verwijzingen

Records verwijzen naar elkaar via een id, bijvoorbeeld:

- een project naar zijn programma, financier, partners, werkgebieden en faciliteiten;
- een faciliteit naar haar hosts;
- een event of nieuwsbericht naar projecten.

De build controleert elke verwijzing. Een tikfout of een ontbrekend record breekt de build in plaats van een dode
link op te leveren. Daardoor is de graaf van verbanden betrouwbaar genoeg om machines er vragen over te laten
beantwoorden, zoals "welke faciliteiten horen bij SSHOC-NL?" of "welke events zijn er voor de Macroscope?".

### 2.5 Twee repositories: register en website

| | CLARIAH-register | Website |
|---|---|---|
| Inhoud | stamgegevens: organisaties, personen, projecten, werkgebieden, core facilities, labs | nieuws, verhalen, events, calls, fellows, publicaties |
| Karakter | verandert weinig, wordt door meerdere systemen gebruikt | verandert vaak, vooral voor de website |
| Bewaking | JSON Schema plus een validatie bij elke wijziging | controle bij de build |

**Labs** zijn de lokale knooppunten uit Roadmap-thema B (*an organised landscape, local and national*): digital humanities-labs en -centra bij universiteiten en
instituten. Ze staan in het register, maar zijn bewust geen core facility: ze hebben geen SLA en horen bij hun
faculteit of instituut. Op de website staan ze met een kaart onder *Labs near you*, en bij een faciliteit waarmee ze
werken.

**Publicaties** staan als één bestand per publicatie in de website, met herkomst en status (gecontroleerd of niet).
Faciliteiten houden hun eigen lijst bij; CLARIAH voegt samen en vult aan. Zie het aparte document *Publicaties op de
CLARIAH-website*.

De stamgegevens moeten de huidige website kunnen overleven. Ze worden ook gelezen door andere afnemers: de MCP-server,
de kennisbank van de Media Suite, en later mogelijk portfolio- of rapportagetools. De JSON Schemas van het register
worden gegenereerd uit de definitie in de website, zodat elk veld maar één definitie heeft.

### 2.6 Levenscyclus en herkomst

Voor projecten, werkgebieden en faciliteiten:

- **`status`** (`draft`, `active`, `deprecated` of `retired`): alleen `active` en `deprecated` worden getoond, en
  `deprecated` krijgt een vermelding dat het niet meer actueel is.
- **`last_reviewed`**, gepubliceerd als `dateModified`: hiermee kan een AI-systeem de actualiteit van een antwoord
  wegen en verouderde informatie herkennen.
- **`sources`**: interne herkomst, bijvoorbeeld "SSHOC-NL-aanvraag (2021)". Dit veld wordt **nooit gepubliceerd**.

Deze levenscyclus is dezelfde als in de contentstrategie van de Media Suite-kennisbank.

### 2.7 Faciliteiten: drie lagen, en de aanbieder is auteur

Een core facility beschrijven we op drie lagen, elk met een eigen gezaghebbende bron:

| Laag | Bron | Register |
|---|---|---|
| Software | de ontwikkelaars (`codemeta.json`) | tools.clariah.nl |
| Data en collecties | de collectiebeheerder | NDE Datasetregister |
| **Faciliteit** (de dienst die onderzoekers gebruiken) | **de faciliteit zelf** | het **CLARIAH Facility Profile** |

Een Facility Profile is een klein JSON-LD-document dat een faciliteit zelf publiceert. De website haalt het elke nacht
op in plaats van de tekst over te typen. Daarbij gelden drie regels:

- **Signaleren, niet corrigeren:** wijkt de website af van het profiel, dan wordt dat gemeld, niet overschreven.
- **Verouderingsbeleid:** is een profiel langer dan zes maanden niet herzien, of is de bron onbereikbaar, dan toont de
  website een melding. Na 90 dagen zonder succesvolle oogst valt de site terug op de eigen beschrijving.
- **Gecontroleerde vocabulaires:** onderzoeksactiviteiten volgen TaDiRaH, toegangsniveaus het EU-vocabulaire voor
  toegangsrechten (DCAT-AP).

De Media Suite is de pilot. Het profiel kan ook aangeven of een faciliteit een eigen assistent of MCP-server heeft
(zie 3.5).

### 2.8 Alleen openbare informatie

- **Geen persoonlijke contactgegevens.** Het enige contactadres is info@clariah.nl. Namen zijn gestructureerd
  vastgelegd (titel, voornaam, achternaam, ORCID), maar zonder e-mail of telefoonnummer.
- **Geen interne planningsdetails.** Projectteksten zijn indicatief: geen KPI's, budgetten of deliverables uit
  taakplannen of aanvragen.
- **Interne en besloten events** staan wel in de agenda, met een expliciet label (`audience`: `public`, `invitation`
  of `internal`). Zo kan ook een AI-assistent ze als zodanig benoemen of weglaten.

Dit is een bewuste keuze. Alles wat in het model staat, kan via de API en de MCP in AI-antwoorden terechtkomen.

## 3. Aansluiting op AI en MCP

### 3.1 Vier lagen van machineleesbaarheid

| Laag | Wat het doet | Wie gebruikt het |
|---|---|---|
| JSON-LD in elke pagina | beschrijft wat er op de pagina staat | zoekmachines; AI-assistenten die het web doorzoeken |
| `/llms.txt`, `/llms-full.txt` | CLARIAH als platte tekst | taalmodellen die een site lezen; retrieval-indexen |
| `/api/*.json` | alle records, met verwijzingen als `@id`'s | kennisgrafen, aggregatoren, de MCP-server |
| MCP-server | vraaggerichte tools bovenop de API | AI-assistenten van gebruikers |

De eerste drie lagen zijn statisch en kosten niets extra. De MCP-server is de enige laag die een draaiende server
nodig heeft.

### 3.2 Waarom MCP en geen eigen chatbot

Het Model Context Protocol (MCP) is een open standaard waarmee een AI-assistent externe bronnen en tools kan
gebruiken. Een eigen CLARIAH-chatbot zou betekenen:

- zelf een taalmodel kiezen, betalen en beheren;
- zelf een interface bouwen;
- gebruikers naar nog een plek sturen.

Met MCP gebruiken onderzoekers **de assistent die ze al gebruiken**, zoals Claude, ChatGPT, Lumo of Le Chat, of de
assistent in hun ontwikkelomgeving. Die assistent krijgt dan betrouwbare, actuele CLARIAH-informatie met links naar
de bronpagina's. CLARIAH levert de kennis, de gebruiker kiest het model.

### 3.3 De CLARIAH MCP-server

- **Alleen lezen, publiek, zonder inlog:** de server bevat geen persoonsgegevens en kan niets wijzigen.
- **Geen eigen data:** hij leest de gepubliceerde API en `llms.txt`, en bewaart die 15 minuten. Hij is daarmee altijd
  precies zo actueel als de laatste build van de website. Er is geen synchronisatie die mis kan gaan.
- **Tien tools:**
  - `about_clariah`: overzicht van CLARIAH;
  - `search`: zoeken in alles;
  - `get_details`: het volledige record van één item;
  - `find_facilities`: op onderzoeksactiviteit en toegangsniveau;
  - `list_events`: inclusief het label voor interne events;
  - `list_news`, `list_projects`, `list_funding_calls`, `list_people` en `list_publications`.
- **Antwoorden met bron:** elke uitkomst bevat de URL van de pagina, zodat de assistent kan verwijzen.
- **Geen afhankelijkheden:** de server draait als serverless function (nu Cloudflare Workers, voor de test), als
  container (straks SURF Managed Kubernetes), of lokaal.

Dat de MCP-server zonder aanpassingen aan het model kon worden gebouwd, is de toets van het ontwerp. Alle tools zijn
filters en zoekacties op velden die er al waren: activiteiten, toegang, verwijzingen naar projecten en het
`audience`-label.

### 3.4 Lezen en schrijven: twee servers, één bron

| | CLARIAH MCP | Pages CMS MCP |
|---|---|---|
| Voor | iedereen | redacteuren |
| Toegang | publiek, alleen lezen | inloggen, eigen repo-rechten |
| Doet | vragen beantwoorden | records aanmaken en wijzigen |

Beide werken op dezelfde Git-repositories. Een wijziging via Pages CMS, in het formulier of via een assistent,
wordt een commit. De website wordt opnieuw gebouwd, en de CLARIAH MCP geeft de nieuwe informatie. We bouwen dus geen
eigen schrijflaag met rechtenbeheer: Pages CMS doet dat al.

### 3.5 Federatie: CLARIAH-laag en faciliteitslaag

De Media Suite-kennisbank (RAG plus een SPARQL-kennisgraaf) beschrijft de Media Suite tot op het niveau van
componenten en workflows. Het websitemodel is bewust de **laag daarboven**:

- dezelfde klassen en vocabulaires: `clariah:ResearchEnvironment`, TaDiRaH, EU-toegangsrechten, dezelfde levenscyclus;
- de faciliteit in het register verwijst met `sameAs` naar de URI in de kennisbank;
- het Facility Profile kan een MCP-server of assistent van de faciliteit adverteren (`clariah:mcpServer`).

Een assistent kan dus beginnen bij de CLARIAH MCP ("welke faciliteit past bij mijn onderzoek?") en voor details
doorgaan naar de MCP of assistent van die faciliteit ("hoe maak ik een werkruimte aan in de Media Suite?"). Omgekeerd
kan de pijplijn van de kennisbank deze website inlezen als bron. Dan beantwoordt één assistent vragen over CLARIAH én
over de Media Suite in detail.

### 3.6 Kiezen en vinden

Of een AI-assistent goede CLARIAH-antwoorden geeft, hangt af van twee stappen:

1. **Kiezen:** gebruikt de assistent de connector? Dat bepaalt de beschrijving van de server en de tools, die de
   assistent bij elk gesprek leest.
2. **Vinden:** wat komt er terug? Dat hangt af van de rijkdom van de data (trefwoorden, activiteiten, collecties in de
   Facility Profiles) en van de zoekfunctie.

Allebei stellen we bij op basis van echt gebruik, niet vooraf.

## 4. Afwegingen en beperkingen

- **Zoeken is nu op trefwoorden.** Nederlandse vragen werken doordat de assistent ze naar Engelse zoektermen vertaalt
  (dat staat in de instructies van de server). Zoeken op betekenis (embeddings) kan later, zonder het model te
  veranderen.
- **schema.org is soms grof.** Rollen zoals "Co-PI namens CLARIAH" of "consortiumtrekker" zijn uitgedrukt met
  `OrganizationRole`. Dat werkt, maar niet elk systeem begrijpt het. De CLARIAH-termen houden we bewust beperkt.
- **Geen volwaardige kennisgraaf (nog).** De API is JSON-LD en kan dus direct in een triple store worden geladen, maar
  we draaien zelf geen SPARQL-endpoint. Dat ligt meer voor de hand op het niveau van de gecombineerde kennisbank.
- **Engelstalig.** Het model kan later meertaligheid ondersteunen. Nu is alleen de content Engels.
- **Wijzigingen in het register gaan niet vanzelf direct online.** Een redacteur publiceert ze met de knop *Publish
  website* in Pages CMS (een workflow in het register die de website-build start, met een token dat alleen dat mag);
  anders gaan ze mee met de nachtelijke build.
- **Hosting.** De website is statisch en kan overal draaien. Alleen de MCP-server heeft een host nodig.

## 5. Volgende stappen

1. **Productie:**
   - de MCP-server naar SURF Managed Kubernetes;
   - de repositories naar de CLARIAH-GitHub-organisatie;
   - een eigen namespace (bijvoorbeeld `mcp.clariah.nl`, en `w3id.org/clariah/` voor identifiers).
2. **Vindbaarheid van de MCP:**
   - vermelding in de MCP-registers (de officiële MCP Registry en andere directories);
   - een `.well-known`-verwijzing op clariah.nl.
3. **Fine-tuning na gebruik:**
   - de beschrijvingen van de server en de tools;
   - labs en verhalen toevoegen aan de MCP-server (ze staan al in de API en in `llms.txt`);
   - de zoekfunctie;
   - verrijking van de faciliteitsdata via de Facility Profiles.
4. **Uitbreiding van het model:**
   - een collectie `workflows` voor werkstromen tussen faciliteiten (bijvoorbeeld Media Suite → SANE → Zenodo);
   - publicaties koppelen aan personen via ORCID (herkomst en status per publicatie zijn er al);
   - datasets als eigen bron;
   - statistieken ("CLARIAH in numbers") uit dezelfde data.
5. **Facility Profiles uitrollen:**
   - de Media Suite naar productie bij Beeld & Geluid;
   - daarna SANE (SURF) en Delpher (KB), en vervolgens de andere core facilities.

---

*Technische details: `docs/data-model.md`, `docs/facility-profile/` en `mcp/README.md` in de website-repository, en
de README van het CLARIAH-register.*
