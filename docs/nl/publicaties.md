---
title: "Publicaties op de CLARIAH-website"
subtitle: "Hoe we impact zichtbaar maken: faciliteiten als bron, CLARIAH als aggregator"
---

# Samenvatting

De publicatielijst is voor CLARIAH een van de belangrijkste bewijzen van impact. We onderscheiden twee soorten:

- **About the infrastructure**: publicaties over CLARIAH en de faciliteiten zelf (ontwerp, ontwikkeling,
  evaluatie, onderwijs).
- **Research enabled by CLARIAH**: onderzoek dat een CLARIAH-faciliteit gebruikte of met een CLARIAH-grant is
  gefinancierd.

De tweede soort telt het zwaarst. Hij is ook het moeilijkst te vinden, want een tool wordt meestal ergens in de
methodesectie genoemd, niet in de titel. Daarom leggen we de verantwoordelijkheid waar de kennis zit:

1. **Faciliteiten houden zelf hun publicatielijst bij** en publiceren die op een vaste plek, in een eenvoudig
   gedeeld formaat.
2. **CLARIAH voegt samen en vult aan**: met eigen zoekopdrachten (CLARIAH in titel of samenvatting, de
   grantnummers) en met eigen besluiten.
3. **Elke publicatie draagt haar herkomst en status mee**: waar is ze gevonden, en heeft iemand gecontroleerd dat
   ze erbij hoort?

Dit is hetzelfde model als bij de faciliteitsbeschrijvingen (Facility Profiles). Net als die beschrijving kan het
bijhouden van de publicatielijst onderdeel worden van de afspraken met de faciliteiten.

Naast publicaties maakt CLARIAH veel ander werk: presentaties, posters, lesmateriaal, rapporten, software. Die staan
op de website apart, onder *Presentations, teaching & other outputs*, zodat ze het aantal publicaties niet
opblazen.

# 1. Waar publicaties al staan

Er is geen apart CLARIAH-register nodig waarin onderzoekers hun publicaties nog een keer invoeren. Publicaties
worden al vastgelegd: door universiteiten in hun onderzoeksinformatiesysteem (zoals Pure), door uitgevers bij
Crossref, en van daaruit in open databanken als OpenAIRE en OpenAlex. Dubbel invoeren werkt bovendien niet lang. De
Zotero-groep van CLARIAH-PLUS laat dat zien: die werd bijgehouden zolang een werkpakket ervoor zorgde, en staat stil
sinds het project afliep.

Wat CLARIAH moet weten is niet *dat* een publicatie bestaat, maar *dat CLARIAH haar mogelijk maakte*. Die koppeling
moet in de publicatie zelf zitten, zodat ze automatisch te vinden is. Per soort werk is er een plek die al bestaat:

| Soort werk | Waar het al staat | Hoe CLARIAH het vindt |
|---|---|---|
| Wetenschappelijke publicaties | Pure en andere universitaire systemen; via Crossref en OpenAIRE in OpenAlex | zoekopdrachten op het grantnummer in de financieringsgegevens, en op CLARIAH of de faciliteit in de tekst |
| Onderzoek dat een faciliteit gebruikte | de faciliteit kent haar gebruikers | de publicatielijst van de faciliteit |
| Werk zonder uitgever: rapporten, presentaties, posters, lesmateriaal, software | **Zenodo**, in de CLARIAH-community | de community wordt rechtstreeks uitgelezen; alles daarin hoort per definitie bij CLARIAH |

Van partners en onderzoekers vragen we daarom drie dingen, en geen nieuw register:

1. **Goed vermelden.** Noem het grantnummer in de financieringsgegevens bij het indienen van een artikel, zodat het
   in Crossref en OpenAIRE terechtkomt, en gebruik de aanbevolen citatie van de faciliteit. Dan vinden de
   zoekopdrachten het vanzelf. Wordt een publicatie in Pure gekoppeld aan het CLARIAH-project met het
   NWO-grantnummer, dan kan die koppeling ook OpenAIRE bereiken; dat is per universiteit na te gaan.
2. **Werk zonder uitgever op Zenodo zetten**, in de CLARIAH-community. Het krijgt daar een DOI, en is daardoor
   vindbaar en citeerbaar.
3. **Faciliteiten houden hun eigen lijst bij**, zoals de Media Suite nu doet.

Zotero blijft welkom voor groepen die er graag mee werken: de website leest bestaande groepen mee. Maar het is geen
plek die we van partners vragen bij te houden.

# 2. Bronnen, en één lijst om te controleren

| Wat | Wie | Waar |
|---|---|---|
| Lijsten van faciliteiten | elke kernfaciliteit, voor zichzelf | een *CLARIAH Publication List* op een vaste URL |
| De CLARIAH-community op Zenodo | wie werk zonder uitgever deelt; een curator van CLARIAH accepteert het | <https://zenodo.org/communities/clariah> |
| Zoekopdrachten van CLARIAH | CLARIAH-coördinatie | in Pages CMS: *Publications → Search settings* |
| De publicaties zelf, één per regel | CLARIAH-coördinatie beoordeelt ze | in Pages CMS: *Publications → All publications* |

Daarnaast leest de website bestaande CLARIAH-groepen in Zotero mee. Staat daar iets in dat geen CLARIAH-werk is,
bijvoorbeeld literatuur die de groep verzamelde, dan kan het worden uitgesloten (`exclude` in
`src/data/publication-zotero-groups.json`, met de reden).

Wat uit de Zenodo-community komt, telt als **gecontroleerd**: een curator van CLARIAH heeft het geaccepteerd. Het
soort werk neemt de website over van Zenodo (presentatie, lesmateriaal, rapport, …).

**Elke nacht** draait er een zoekronde. Die haalt de lijsten van de faciliteiten op en voert de zoekopdrachten uit,
en haalt dubbelingen weg (op DOI, anders op titel). Elke nieuwe vondst wordt een regel in Pages CMS, met de
zoekopdracht waarmee hij gevonden is. In Pages CMS staat ook een knop **Harvest now**, waarmee een teamlid dezelfde
zoekronde meteen start.

Het team beoordeelt in Pages CMS: openklikken, *belongs here* of *does not belong here* kiezen, opslaan. De website
leest die regels rechtstreeks. Een beoordeling staat daardoor na een paar minuten op de site, zonder dat er opnieuw
gezocht hoeft te worden. Dezelfde regels voeden het blok *Publications* op elke faciliteitpagina, de open API en de
CLARIAH-connector voor AI-assistenten.

## Publicaties en ander werk

Elke regel heeft een **Type of output**. Artikelen, conferentiebijdragen, boeken en hoofdstukken, proefschriften,
preprints, rapporten en reviews zijn **publicaties**. Presentaties, posters, lesmateriaal, software, datasets,
video's, blogposts, webpagina's, media-optredens en voorstellen zijn **ander werk**. Op de website staan ze onder
twee tabs, elk met eigen aantallen, grafiek en citaties. Het type komt uit de bron (OpenAlex, OpenAIRE, Zenodo,
Zotero) en is in Pages CMS aan te passen. Een regel zonder type, zoals vaak in de lijst van een faciliteit, telt als
publicatie.

# 3. Gecontroleerd of nog niet: de status

| Status | Betekenis | Op de site |
|---|---|---|
| Checked | gecontroleerd door een faciliteit of door CLARIAH | ja, met label *Checked* |
| Rejected | gecontroleerd, hoort er niet bij | nee, maar blijft bewaard |
| Not yet checked | automatisch gevonden door een zoekopdracht die direct mag tonen | ja, met label *Not yet checked* |
| To check | gevonden door een zoekopdracht die eerst gecontroleerd moet worden | nee, wacht in Pages CMS |

Een paar regels:

- **Een beoordeling door een teamlid gaat altijd voor**, en wordt door de zoekronde nooit teruggedraaid. Daarna gaat
  het oordeel van een faciliteit voor.
- **Afgewezen publicaties blijven staan**, met de status *does not belong here*. Anders brengt de volgende zoekronde
  ze terug. De Media Suite doet dit al zo.
- **Gecontroleerd is vast.** Een nieuwe zoekronde verandert nooit iets aan een gecontroleerde publicatie.
- **Een mislukte zoekopdracht verandert niets.** Valt een databank een nacht uit, dan blijft alles staan; op de site
  staat bij die zoekopdracht "last run failed".

## Terugwerkend controleren

We werken de achterstand jaar voor jaar af. Per bron houden we bij tot en met welk jaar alles gecontroleerd is
(`complete_through`; voor CLARIAH in *Search settings*). Zodra dat zover is, kan de site ook zeggen "alles tot en met 2023 is gecontroleerd". Recente
jaren blijven open: nieuwe vondsten komen erbij als *Not yet checked* tot iemand ze bekijkt. Een oude publicatie die
later opduikt, gaat eerst langs een mens.

Tijdens de inhaalslag blijven ongecontroleerde publicaties van alle jaren zichtbaar, met hun label. Wie alleen
gecontroleerde publicaties wil zien, vinkt *Checked only* aan.

# 4. Zoekopdrachten als data

Een zoekopdracht is geen verborgen code in een script, maar een gegeven dat iedereen kan lezen en de redactie in
het CMS kan aanpassen. Per zoekopdracht staat vast:

- de database: OpenAlex, OpenAIRE, Semantic Scholar of CORE;
- waar gezocht wordt: titel of samenvatting, volledige tekst, financieringsgegevens (grantnummer), of overal;
- de zoektermen;
- of alleen resultaten met een Nederlandse connectie tellen;
- de standaardcategorie (about of enabled) en eventueel de faciliteit;
- of treffers **direct** op de site komen (als *Not yet checked*) of **pas na controle**.

Alleen een zoekopdracht met *direct* koppelt haar faciliteit aan wat ze vindt. Een zoekopdracht *na controle*, zoals
"Nederlab in de volledige tekst", levert alleen kandidaten op: dat een faciliteit ergens genoemd wordt, betekent niet
dat het onderzoek haar gebruikte. Ook als zo'n publicatie om een andere reden op de site komt, krijgt ze dus geen
faciliteitslabel. Dat zet een teamlid zo nodig zelf in Pages CMS.

Onder *How this list is made* staat voor elke zoekopdracht hoeveel treffers ze heeft, met een link die dezelfde
zoekopdracht opnieuw uitvoert in de open API van de database. De lijst is daardoor reproduceerbaar: practice what
you preach. Dezelfde informatie staat als data in `/api/publication-sources.json`, en de geschiedenis van elke
wijziging staat in Git.

## De vier databases

| Database | Sterk in | Aandachtspunt |
|---|---|---|
| OpenAlex | breed; doorzoekt ook volledige teksten en financieringsgegevens | volledige tekst alleen van een deel van de publicaties |
| OpenAIRE | koppeling publicatie en project (NWO), Nederlandse repositories (opvolger van NARCIS) | metadata soms onvolledig (geen DOI) |
| Semantic Scholar | goede dekking informatica en taaltechnologie | strenge limiet zonder API-sleutel |
| CORE | open access-volledige teksten uit repositories | API-sleutel nodig |

Alle vier zijn ook voor CLARIAH relevant, maar elke database levert eigen ruis. Daarom staan OpenAlex en OpenAIRE
voor de grantnummers op *direct tonen*, en Semantic Scholar, CORE en de zoekopdrachten op volledige tekst op *na
controle*.

## Wat de eerste run liet zien (december 2026)

| Zoekopdracht | Treffers | Keuze |
|---|---|---|
| CLARIAH in titel of samenvatting, Nederlandse connectie | 242 → 44 | direct |
| CLARIAH-PLUS-grant: financieringsgegevens / volledige tekst / OpenAIRE | 21 / 17 / 20 | direct |
| Macroscope-grant | 4 | direct |
| SSHOC-NL-grant | 48 | na controle: vooral sociaalwetenschappelijk onderzoek van ODISSEI |
| CLARIAH in de volledige tekst | 2150 | na controle |
| Nederlab in de volledige tekst | 102 | na controle |
| "Media Suite" in de volledige tekst | 495 | niet gebruikt: veel andere "media suites"; de Media Suite houdt een eigen lijst bij |

Na de eerste run staan er 90 publicaties op de site, waarvan 29 gecontroleerd (de lijst van de Media Suite). Met
Zotero erbij zijn het er ruim 450.

# 5. Pilot: de Media Suite

De Media Suite had al een eigen pijplijn (`mediasuite-publication-search`). Die zoekt in dezelfde vier databases;
een medewerker beoordeelt elke vondst, en alle besluiten worden bewaard. Tot nu toe: 74 beoordeeld, 29 relevant.

Aanpassingen:

- De pijplijn schrijft nu ook `clariah-publications.json` in het gedeelde formaat: relevant → *verified*, niet
  relevant → *rejected*, met datum en de zoekopdracht waarmee de publicatie gevonden is.
- Bij het beoordelen is er een extra keuze: *relevant, over de Media Suite zelf* (about), naast *relevant,
  onderzoek met de Media Suite* (enabled). Bij eerdere besluiten is de categorie afgeleid: "Media Suite" in de titel
  geldt als about. Die indeling verdient een controle.

Nog te doen, en mee te nemen in de overgang naar productie bij Beeld & Geluid:

- **Vaste URL.** De lijst moet op een vaste, publieke URL staan, bijvoorbeeld in de B&G-repository of op de
  Media Suite-website. Daarna zetten we die URL in het register (*Core facilities → Media Suite → Publication list
  URL*) of in het Facility Profile (`clariah:publications`). Tot die tijd gebruikt de zoekronde de laatst
  opgehaalde kopie, die we met de hand verversen.
- **Vaste ritme.** Bijvoorbeeld maandelijks zoeken en beoordelen.
- **Afbakening `complete_through`.** Vastleggen tot welk jaar alles beoordeeld is.

# 6. Faciliteiten citeerbaar maken

Zoeken op de naam van een tool in volledige teksten blijft een benadering. Exact tellen kan pas als onderzoekers een
vaste identifier citeren. Mogelijkheden, van snel naar grondig:

1. **Een citeerbare publicatie over de faciliteit** (tool- of datapaper) als aanbevolen citatie. Snel te regelen,
   en OpenAlex telt citaties ernaar. De Media Suite heeft kandidaten op Zenodo, zoals *CLARIAH Media Suite: from
   2014 to 2024*.
2. **Software-DOI** via de koppeling tussen GitHub en Zenodo: één *concept DOI* voor alle versies, plus een
   `CITATION.cff` in de repository, zodat GitHub *Cite this repository* toont. Geschikt voor faciliteiten met open
   broncode.
3. **Service-DOI bij DataCite**: DataCite kent het resourcetype *Service*. Nationale dienstencatalogi gebruiken
   het al: er zijn er zo'n 570. Eén DOI per faciliteit, met de host als uitgever, aangevraagd via een
   DataCite-lid zoals DANS of 4TU. Dit past het best bij een faciliteit als dienst.
4. **re3data-DOI** voor datarepositories. Beeld & Geluid, Huygens ING en de DANS Data Stations hebben er al een.
5. **RRID** (Research Resource Identifier): de standaard in de levenswetenschappen voor tools en kernfaciliteiten,
   geciteerd in methodesecties. In de geesteswetenschappen nog weinig gebruikt.

**Advies.**

- Op korte termijn: per kernfaciliteit een aanbevolen citatie (optie 1 of 2).
- Op langere termijn: een DataCite-service-DOI per kernfaciliteit (optie 3), te regelen als CLARIAH-brede
  afspraak.
- In alle gevallen:
  - komt er een *How to cite* op de faciliteitpagina;
  - komt de identifier in het Facility Profile (veld `citation`);
  - voegen we een zoekopdracht toe die citaties naar die identifier telt.

De drie NWO-grants (CLARIAH-PLUS, SSHOC-NL, Macroscope) hebben al een Crossref-grant-DOI (10.61686/…). Die staan bij
de projecten.

# 7. Citaties

Hoe vaak een publicatie wordt geciteerd, is na het aantal publicaties het sterkste getal voor impact. De harvester
haalt het daarom elke nacht op bij **OpenAlex**, voor elke publicatie die op de site staat en voor de items met een
DOI in de Zotero-groep. Dat kost vrijwel niets: één verzoek per 50 publicaties.

Wat er op de site staat:

- bij elke publicatie **Cited 12×**, met een link naar de citerende publicaties in OpenAlex;
- boven de grafiek het **totaal** voor wat je geselecteerd hebt (soort, faciliteit, alleen gecontroleerd);
- een grafiek **citaties per jaar** naast publicaties per jaar. Die telt de citaties die in een jaar zijn
  *ontvangen* (het jaar van de citerende publicatie), niet het jaar van verschijnen: een artikel uit 2022 dat in 2026
  wordt geciteerd, telt mee in 2026. Klik op een jaar om te zien welke publicaties toen zijn geciteerd, het meest
  geciteerd bovenaan (link: `/publications/?cited=2026`);
- op elke faciliteitspagina het totaal voor die faciliteit;
- als open data: `/api/publication-citations.json`.

Elke week wordt een momentopname bewaard (`src/data/publication-citations-history.csv`), zodat we later de groei
kunnen laten zien. Een publicatie die twee keer op de lijst staat, telt één keer mee.

Twee kanttekeningen:

- **OpenAlex telt anders dan Google Scholar**: meestal lager, en anders dan Scopus of Web of Science. Het voordeel is
  dat OpenAlex open is: iedereen kan de telling controleren.
- **Zonder DOI geen telling.** In december 2026 had maar 64 van de 411 items in de Zotero-groep een DOI. Dat ligt
  vooral aan wat erin staat: 221 presentaties, 36 blogposts en tientallen webpagina's, video's en software, die
  zelden een DOI hebben. Van de 37 tijdschriftartikelen had 22 een DOI.
- **Let op wat er in een bron staat.** In de Zotero-groep stond ook literatuur die de groep verzamelde. Eén boek uit
  2002, ruim 1.000 keer geciteerd, verdubbelde bijna het totaal. Het is uitgesloten; zo'n controle hoort bij elke
  nieuwe bron.

Eerste meting (8 december 2026): de publicaties en het andere werk op de site zijn samen bijna 500 keer geciteerd,
gemeten over 90 titels die OpenAlex kent.

**ODISSEI** houdt met een eigen *citations tracker* hetzelfde bij voor de publicaties in hun Zotero-groep, ook via
OpenAlex. Wij houden onze eigen lijst bij, maar twee dingen zijn het overnemen waard: ODISSEI laat ontbrekende DOI's
voorstellen door OpenAlex, die een mens eerst bevestigt voordat ze in Zotero worden gezet (met een logboek van elke
wijziging); en ze publiceren lijsten met items zonder DOI en mogelijke dubbelingen. Bij publicaties die door
SSHOC-NL zijn gefinancierd, is afstemming verstandig: die tellen beide infrastructuren mee.

# 8. Wie doet wat

| Rol | Taak |
|---|---|
| Kernfaciliteit | eigen lijst bijhouden en publiceren; vondsten beoordelen; `complete_through` bijwerken; aanbevolen citatie publiceren |
| CLARIAH-coördinatie | zoekopdrachten beheren; kandidaten beoordelen die niet bij één faciliteit horen; besluiten vastleggen; inhaalslag per jaar |
| Onderzoekers | grantnummer in de financieringsgegevens en de faciliteit in de acknowledgements, met de aanbevolen citatie; werk zonder uitgever op Zenodo in de CLARIAH-community |
| Zenodo-curator (CLARIAH) | aanvragen voor de community beoordelen |
| Website (automatisch) | samenvoegen, herkomst bijhouden, tonen, open data |

# 9. Volgende stappen

1. **Ervaring opdoen met beoordelen in Pages CMS.** Blijkt openklikken per publicatie te omslachtig, dan kan er
   later een eigen controlepagina bij, met kleuren en vinkjes per regel.
2. **Media Suite naar productie** bij B&G, met een vaste URL voor de lijst.
3. **Andere kernfaciliteiten uitnodigen**, te beginnen met de faciliteiten die al iets bijhouden (Nederlab,
   Delpher, SANE).
4. **API-sleutels** voor OpenAlex, Semantic Scholar en CORE, als geheimen in GitHub. Zonder sleutel is het gratis
   dagbudget van OpenAlex na een paar volledige zoekrondes op.
5. **Citeerbaarheid**: afspraak over een aanbevolen citatie per faciliteit, en verkennen van een DataCite-service-DOI.
6. **Statistieken**: aantallen en citaties per jaar, per soort en per faciliteit voor de statistiekpagina en voor
   rapportages; de groei van citaties uit de wekelijkse momentopnamen.
7. **DOI's aanvullen in Zotero** voor de artikelen die er nog geen hebben, eventueel met voorstellen uit OpenAlex
   die een mens bevestigt (zoals ODISSEI doet).
8. **Partners informeren** over de drie vragen uit hoofdstuk 1, en nagaan bij één universiteit of een koppeling in
   Pure aan het CLARIAH-project OpenAIRE bereikt.

Technische specificatie: `docs/publications/README.md` in de website-repository.
