---
title: "Handleiding CLARIAH-website"
subtitle: "Voor redacteuren: hoe de website in elkaar zit en hoe je iets aanpast"
---

Deze handleiding is voor collega's die de CLARIAH-website bijhouden, zonder technische kennis. Je leest hoe de website
in elkaar zit, hoe je iets toevoegt of wijzigt, en wat je beter aan de beheerder kunt vragen.

Deze handleiding staat ook online, altijd in de laatste versie: op de website onder `/handleiding/`, met een PDF- en
Word-versie.

> **Let op:** de website draait nog als *preview* op
> <https://clariah.github.io/clariah-website/>. Zoekmachines vinden die versie niet, en bovenaan staat een
> balk "Preview". Alles wat je nu aanpast, gaat straks mee naar clariah.nl. Screenshots van het
> bewerkingsprogramma volgen zodra het is ingericht.

## 1. Hoe de website in elkaar zit

### Alles staat in tekstbestanden, niet in een database

De oude website draaide op WordPress. De nieuwe website werkt anders: elk nieuwsbericht, elk event en elke persoon is
een eigen tekstbestandje. Die bestanden staan op GitHub, een plek waar alle versies bewaard blijven. Na elke
wijziging bouwt GitHub de website automatisch opnieuw op. Na een paar minuten staat je wijziging online.

Je hoeft die bestanden niet zelf te openen. Je werkt in **Pages CMS**, een bewerkingsprogramma in de browser met
gewone invulformulieren (zie hoofdstuk 2).

### Twee "kasten": de website en het register

De informatie staat op twee plekken. In Pages CMS zie je ze als twee aparte omgevingen.

| | **Website** (`clariah-website`) | **Register** (`clariah-registry`) |
|---|---|---|
| Wat | wat vaak verandert | vaste gegevens over CLARIAH |
| Inhoud | nieuws, verhalen, events, funding calls, key documents, publicaties, fellows | mensen, organisaties en partners, projecten, werkgebieden, core facilities, labs |
| Wanneer zichtbaar | binnen een paar minuten na opslaan | na **Publish website** (een paar minuten), anders uiterlijk de volgende ochtend |

Waarom twee kasten? De gegevens in het register worden ook door andere systemen gebruikt dan de website, zoals de
CLARIAH-connector voor AI-assistenten. Zo hoeven we ze maar op één plek bij te houden.

### Wat automatisch gebeurt

- **Events** verschuiven vanzelf van "Upcoming" naar "Past" zodra de datum voorbij is.
- **Funding calls** verdwijnen vanzelf van de website na de deadline.
- **Nieuws en events met een projectlabel** verschijnen vanzelf ook op de pagina van dat project.
- De **sidebar** (rechts op de homepage) toont vanzelf de eerstvolgende events en het laatste nieuws.
- Elke nacht wordt de hele website opnieuw opgebouwd. Daarbij gaan ook wijzigingen in het register online, als je
  ze nog niet zelf hebt gepubliceerd.
- **Links naar andere websites** openen vanzelf in een nieuw venster.

### Wat je niet in Pages CMS aanpast

Sommige pagina's hebben een vaste opbouw. Wijzigingen daarin vraag je aan de beheerder (zie hoofdstuk 9):

- de homepage, About, Strategy, Learn, Summer School, Resources en de privacypagina;
- het menu;
- het archief van de nieuwsbrief;
- het ophalen van publicaties zelf. Wel kun je publicaties goed- of afkeuren en de zoekopdrachten aanpassen; zie
  hoofdstuk 6.

## 2. Aan de slag met Pages CMS

1. Je krijgt een uitnodiging per e-mail van Pages CMS.
2. Klik op de link in de e-mail, of ga naar <https://app.pagescms.org> en log in. Een GitHub-account is niet nodig.
3. Je ziet de twee omgevingen: **clariah-website** en **clariah-registry**. Kies de omgeving waarin je iets wilt
   aanpassen (zie de tabel hierboven).
4. Links staat een menu met de onderdelen (News, Events, People, …). Klik op een onderdeel en je ziet alle items.
   Je kunt zoeken en sorteren.

**Belangrijk: opslaan is publiceren.** Er is geen concept-stand voor nieuws en events. Zodra je op **Save** klikt,
staat je wijziging binnen een paar minuten online. Schrijf langere teksten daarom eerst in een gewoon document en
plak ze pas in Pages CMS als ze klaar zijn.

Elke wijziging wordt bewaard, met jouw naam en het tijdstip. Niets gaat verloren: de beheerder kan altijd een
eerdere versie terugzetten.

## 3. Een nieuwsbericht plaatsen

Omgeving: **clariah-website** → **News** → **Add an entry**.

| Veld | Wat vul je in |
|---|---|
| **Title** (verplicht) | De kop van het bericht. |
| **Date** (verplicht) | De publicatiedatum. Het nieuwste bericht staat bovenaan. |
| **Short description** | Eén of twee zinnen. Die verschijnen in het overzicht en in de sidebar. |
| **Author** | Naam van de schrijver (mag leeg blijven). |
| **Photo** | Upload een foto (zie hoofdstuk 8). |
| **Photo description** | Beschrijf kort wat er op de foto staat, voor mensen die een schermlezer gebruiken. |
| **Project labels** | Hoort het bericht bij een project? Vul de korte naam in, bijvoorbeeld `sshoc-nl` of `macroscope`. Het bericht verschijnt dan ook op die projectpagina. De korte naam staat in het webadres van de projectpagina: `…/projects/sshoc-nl/`. |
| **Tags** | Trefwoorden (optioneel). |
| **LinkedIn text** | Optioneel: een tekst voor een LinkedIn-bericht. Die staat niet op de website, maar wel bij het bericht, zodat je hem makkelijk terugvindt. |
| **Text** | De tekst van het bericht. Je kunt koppen, vetgedrukte tekst, lijstjes, links en afbeeldingen gebruiken. |

Klik op **Save**. Controleer na een paar minuten het bericht op de website.

### Een verhaal plaatsen (Stories)

Verhalen zijn interviews en portretten uit de hele community: van onderzoekers die met de infrastructuur werken, en
van mensen die eraan bouwen of hem coördineren. Omgeving: **clariah-website** → **Stories** → **Add an entry**.

| Veld | Wat vul je in |
|---|---|
| **Title** (verplicht) | Kort en uitnodigend, bijvoorbeeld een citaat. |
| **Date**, **Teaser** (verplicht) | Publicatiedatum, en één of twee zinnen voor het overzicht. |
| **Perspective** (verplicht) | *Works with the infrastructure* of *Builds or coordinates the infrastructure*. |
| **Who**, **Role** | Naam van de geïnterviewde, en functie en organisatie. |
| **Photo**, **Photo description** | Een portret of foto, met toestemming. |
| **Video link** | Optioneel: een YouTube- of Vimeo-link. De video laadt pas als iemand op afspelen klikt. |
| **Core facilities in this story** | Bijvoorbeeld `media-suite`. Het verhaal linkt dan naar de faciliteit. |
| **Text** | Het interview of portret. |

Vraag altijd toestemming voor de tekst en de foto's voordat je publiceert. Zodra er een verhaal is, verschijnen de
nieuwste twee op de homepage.

## 4. Een event aanmaken

Omgeving: **clariah-website** → **Events** → **Add an entry**.

| Veld | Wat vul je in |
|---|---|
| **Title** (verplicht) | Naam van het event. |
| **Start date** (verplicht) | De (eerste) dag. |
| **End date** | Alleen bij events van meerdere dagen. |
| **Time** | Bijvoorbeeld `13:00–17:00`. |
| **Location** | Naam en plaats van de locatie. |
| **Online event** | Aanvinken als het online is. |
| **Organiser** (verplicht) | **CLARIAH-NL** voor eigen events. **Partner** voor events van anderen: die staan apart onder "From our partners". |
| **Who can attend** | **Open to all**, **By invitation**, of **Internal** (alleen voor CLARIAH- of projectleden). Bij de laatste twee krijgt het event een duidelijk label. |
| **Audience note** | Optioneel: voor wie precies, bijvoorbeeld "PDI-SSH project teams". |
| **Organiser name** | Bij partner-events: de naam van de organisator. |
| **Categories** | Bijvoorbeeld Workshop, Conference, Webinar. |
| **Project labels** | Zie bij nieuws: het event verschijnt dan ook op de projectpagina. |
| **Short description** | Eén of twee zinnen voor het overzicht en de sidebar. |
| **Image** en **Image description** | Optioneel, zie hoofdstuk 8. |
| **Registration link** | Er verschijnt dan een knop "Register". |
| **Event website** | Optioneel. |
| **Programme** | Optioneel: het programma, als tijdschema. Zie hieronder. |
| **Description** | Uitleg over het event. |

**Een programma invullen.** Voeg per onderdeel een regel toe onder **Programme**: **Time** (bijvoorbeeld
`13:30–14:15`, of `All day`), **Kind** (plenary, parallel session, demo session, break, other) en **Title**.
Optioneel: **Label** (vervangt de soort, bijvoorbeeld "Keynote" of "Demo session 1"), **Room**, **Moderator**,
**Speakers** (naam, organisatie, titel van de bijdrage), **Abstract** en **Outline**. Onderdelen met dezelfde tijd
direct na elkaar verschijnen naast elkaar als parallelle sessies. Vul **Section** in om een nieuw dagdeel te beginnen,
zoals "Afternoon: open programme", met eventueel een **Section note** ("Open to all; registration is free").
Bezoekers klikken een sessie open voor abstract, sprekers en opzet. Bij de Summer School verschijnt het programma
van de komende editie ook op de Summer School-pagina.

Na de datum verschuift het event vanzelf naar "Past events". Je hoeft het niet te verwijderen: oude events blijven
bewaard als archief.

### Foto's achteraf

Na afloop kun je foto's toevoegen bij **Photos afterwards**: per foto de afbeelding, een korte beschrijving en
eventueel een bijschrift. Ze verschijnen onder het event. Gebruik alleen foto's van mensen die ermee instemden dat
ze gepubliceerd worden; zet dat vooraf in de aanmelding voor het event.

## 5. Een funding call toevoegen

Omgeving: **clariah-website** → **Funding calls** → **Add an entry**.

- **Title**, **Funder** en **Call website** zijn verplicht.
- **Kind**: infrastructure, research, education of network.
- **Opens** en **Deadline**: na de deadline verdwijnt de call vanzelf van de website. Is er nog geen datum? Laat de
  deadline leeg en vul **Expected** in, bijvoorbeeld "voorjaar 2027".
- **Why relevant for CLARIAH** (verplicht): in één of twee zinnen waarom deze call interessant is voor onze
  gemeenschap.
- **CLARIAH can help**: aangevinkt betekent dat onderzoekers bij ons terechtkunnen voor ondersteuning bij hun
  aanvraag.

### Key documents

Omgeving: **clariah-website** → **Key documents**. Hier staan de documenten die vastleggen waar CLARIAH heen gaat en
wat het verwacht van software, diensten en infrastructuur: de roadmaps en de requirements (pagina */about/documents/*, onder About).
Rapporten en deliverables horen hier niet; die gaan naar de CLARIAH-community op Zenodo.

- Het document zelf blijft waar het wordt bijgehouden (GitHub, Zenodo); de website beschrijft het en linkt ernaar.
  Vul **Read online** en/of **PDF** in. Staat het document op Zenodo, vul dan bij **DOI** de DOI van *Cite all
  versions* in (de concept-DOI): die wijst altijd naar de nieuwste versie.
- **Section**: Strategy of Requirements. **For whom**: voor wie het document bedoeld is.
- **Status**: *Coming* (nog niet af), *Current*, of *Earlier document* als een nieuwer document het opvolgt. Zet in
  **Note** welk document dat is.

## 6. Publicaties controleren

Elke nacht zoekt de website automatisch naar nieuwe publicaties: in de lijsten die kernfaciliteiten zelf bijhouden
(nu de Media Suite) en in open databanken (OpenAlex, OpenAIRE, Semantic Scholar, CORE). Elke vondst wordt een eigen
regel in Pages CMS. Jij beoordeelt of hij erbij hoort. Achtergrond: het document *Publicaties op de CLARIAH-website*.

Omgeving: **clariah-website** → **Publications** → **All publications**.

### Wat de status betekent

| Status | Op de website? | Wat moet je doen? |
|---|---|---|
| *To check (not on the website yet)* | nee | beoordelen |
| *To check (on the website as "not yet checked")* | ja, met label **Not yet checked** | beoordelen |
| *Checked: belongs here* | ja, met label **Checked** | niets |
| *Checked: does not belong here* | nee | niets |

De lijst staat gesorteerd op status, met de te controleren publicaties bovenaan. Klik op **Status** of **Year**
bovenaan de lijst om anders te sorteren; met het zoekveld zoek je op titel, auteur of DOI.

### Een publicatie beoordelen

1. Klik de publicatie aan. Via de link (**Link** of **DOI**) kun je hem bekijken.
2. Kies bij **Status**: *Checked: belongs here* of *Checked: does not belong here*.
3. Pas zo nodig **Kind** aan: *About the infrastructure* (over CLARIAH of een tool zelf) of *Research enabled by
   CLARIAH* (onderzoek dat een CLARIAH-faciliteit gebruikte).
4. Vul bij **Facilities used** de gebruikte faciliteit in als die er nog niet staat, bijvoorbeeld `media-suite`.
5. Klik op **Save**. Na een paar minuten staat de wijziging op de website.

**Checked on** en **Checked by** worden automatisch ingevuld. Een beslissing van jou wordt nooit door de
automatische zoekronde teruggedraaid.

Verwijder geen publicaties die er niet bij horen, maar kies *does not belong here*. Zo weet de zoekronde dat hij
niet terug moet komen.

### Een publicatie toevoegen die ontbreekt

Klik op **Add a publication**, vul ten minste **Title**, **Year**, **DOI** of **Link** in, en kies een status. Of
vraag de onderzoeker hoe de publicatie CLARIAH vermeldt: met het grantnummer in de financieringsgegevens en de
faciliteit in de acknowledgements vinden de zoekopdrachten haar vanzelf.

Een **presentatie, poster, rapport of lesmateriaal** zonder uitgever hoort op Zenodo, in de CLARIAH-community
(<https://zenodo.org/communities/clariah>). Daar krijgt het een DOI. Een curator van CLARIAH accepteert het, en de
website neemt het de volgende nacht over, als gecontroleerd.

### Publicaties en ander werk

De pagina Publications heeft twee tabs: **Publications** en **Presentations, teaching & other outputs**. Welke tab,
bepaalt het veld **Type of output**. Staat iets onder de verkeerde tab, bijvoorbeeld een artikel als "Other", pas
dan het type aan. Een regel zonder type telt als publicatie.

Citaties (**Cited 12×** bij een publicatie) haalt de website elke nacht zelf op bij OpenAlex. Daar hoef je niets
voor te doen.

### Nu zoeken in plaats van vannacht

Klik in **All publications** op de knop **Harvest now**. Het zoeken duurt een paar minuten; daarna verschijnen de
nieuwe vondsten in de lijst en wordt de website bijgewerkt. Je ziet de voortgang onder de knop.

### Zoekinstellingen

Omgeving: **Publications** → **Search settings**.

- **All checked up to and including (year)**: vul een jaar in zodra alle publicaties tot en met dat jaar
  gecontroleerd zijn. De website meldt dat dan.
- **Searches**: de zoekopdrachten zelf. Wijzig ze alleen in overleg. Een zoekopdracht met *On the website at once*
  en veel ruis zet meteen veel verkeerde publicaties op de site.

## 7. Het register: mensen, partners, projecten

Omgeving: **clariah-registry**. Opslaan zet een wijziging nog niet op de website. Dat gebeurt pas als de website
opnieuw wordt opgebouwd.

### Publiceren: de knop Publish website

Je kunt eerst rustig meerdere wijzigingen doen, bijvoorbeeld een persoon met foto en een nieuw project. Klaar? Klik
dan in de zijbalk van clariah-registry op **Publish website** en bevestig met **Publish**. Zie je de knop niet,
herlaad Pages CMS dan.

Wat er gebeurt:

1. Eerst wordt het register gecontroleerd, bijvoorbeeld of elke verwijzing naar een organisatie of project klopt.
2. Daarna wordt de website opnieuw opgebouwd, met alle wijzigingen sinds de vorige keer, ook die van collega's.
3. Na ongeveer drie minuten staat alles online. Pages CMS laat zien dat het bezig is en of het gelukt is.

Mislukt het, dan klopt er meestal iets niet in de invoer, bijvoorbeeld een verwijzing naar een project dat niet
bestaat. De foutmelding staat bij de knop. Kom je er niet uit, neem dan contact op met de beheerder.

Vergeet je te publiceren, dan gaan je wijzigingen uiterlijk de volgende ochtend online, met de nachtelijke build.

### Een persoon toevoegen of wijzigen (People)

| Veld | Wat vul je in |
|---|---|
| **Title** | Optioneel, bijvoorbeeld "Prof. dr." of "Dr.". |
| **First name** en **Last name** | Achternaam met tussenvoegsel: "van der Deure". |
| **Role in CLARIAH** | De rol in gewone taal, zonder afkortingen. |
| **Group** | In welk blok de persoon staat op de pagina Organisation: Supervisory Board, Management Board, European Coordination, Coordination Team, of **Former member** (oud-leden). |
| **Organisation** | Kies uit de lijst. Staat de organisatie er niet in? Voeg haar eerst toe (zie hieronder). |
| **Affiliation** | De tekst die op de website verschijnt, bijvoorbeeld "Universiteit Leiden & Instituut voor de Nederlandse Taal". |
| **ORCID** | Het volledige webadres, bijvoorbeeld `https://orcid.org/0000-0002-1825-0097`. Verplicht voor onderzoekers. Zoek het op via <https://orcid.org>. |
| **Photo** | Vierkant, minimaal 300 pixels. |
| **Projects** | De projecten waarin de persoon actief is. |
| **Order within group** | De volgorde binnen het blok: 1 staat bovenaan. |
| **Short description** | Eén tot drie zinnen in gewone taal. |

**Iemand vertrekt?** Verwijder de persoon niet. Zet de **Group** op **Former member** en vul **Period** in,
bijvoorbeeld "2019–2024".

### Een organisatie of partner toevoegen (Organisations)

- **Name** en **Website** zijn verplicht.
- **Abbreviation**: de korte naam in kleine letters, zonder spaties, bijvoorbeeld `kb`. Die naam wordt ook de
  bestandsnaam en kun je later niet meer wijzigen.
- **ROR**: het internationale nummer van de organisatie. Zoek het op via <https://ror.org> en plak het volledige
  webadres.
- **CLARIAH-NL partner**: aanvinken als de organisatie op de pagina Partners moet staan.
- **CLARIN centres**: alleen invullen als de organisatie een CLARIN-centrum heeft, zoals vermeld in het
  [CLARIN Centre Registry](https://centres.clarin.eu): het type (B, C of K), de naam als die anders is dan die van de
  organisatie, en de pagina van het centrum in dat register. Vink **Shared centre** aan bij een gedeeld centrum
  dat vanuit het buitenland wordt geleid en waarin de organisatie partner is (zoals CLARIN-ELEXIS bij het INT). De
  centra staan op de pagina Core facilities, onder Finding data and tools.

### Een lab of centrum toevoegen (Labs)

Labs en centra voor digital humanities bij universiteiten en instituten staan op de pagina **Labs near you**, met
een kaart. Omgeving: **clariah-registry** → **Labs**.

- **Name**, **Kind**, **Part of** (de universiteit of het instituut), **City**.
- **Latitude** en **Longitude**: de plek op de kaart. Zoek het adres op openstreetmap.org, klik met de rechtermuisknop
  en kies *Show address*; de twee getallen staan bovenaan.
- **Summary**, **What researchers can do**, **Offers**: in de taal van een onderzoeker.
- **Works with (core facilities)**: het lab verschijnt dan ook bij die faciliteit, onder *Help nearby*.
- **Contact page**: een contactpagina, nooit een persoonlijk mailadres.

### Projecten, werkgebieden en core facilities

Deze teksten zijn inhoudelijk gevoeliger. Overleg met de beheerder voordat je ze wijzigt. Twee velden zijn
belangrijk:

- **Publication status**: **Draft** wordt niet getoond, **Active** wel. **Deprecated** wordt getoond met de
  vermelding dat het oud is. **Retired** wordt niet meer getoond.
- **Internal sources (not published)**: hier kun je noteren waar een tekst op gebaseerd is. Dit veld komt nooit op
  de website. Interne documenten zelf, zoals taakplannen, aanvragen en position papers, horen niet op de website.

## 8. Afbeeldingen

- Upload afbeeldingen via het veld **Photo** of **Image**, of via **Media** in het menu van Pages CMS.
- Maak foto's **niet breder dan 1600 pixels**. Grotere foto's maken de website traag. Op een Mac verklein je een foto
  in Voorvertoning met *Extra → Pas grootte aan*.
- Geef de foto een duidelijke bestandsnaam, bijvoorbeeld `summer-school-2026.jpg`.
- Vul altijd de **beschrijving** in. Die is er voor mensen die een schermlezer gebruiken.
- Gebruik alleen foto's waarvoor we toestemming hebben, en vermeld de fotograaf als dat gevraagd wordt.
- **Portretfoto's** (People): vierkant, ongeveer 600 × 600 pixels is genoeg. Een foto rechtstreeks van een telefoon
  of fotograaf is vaak 5 MB of meer; verklein hem eerst.
- **Verkeerde foto geüpload?** Kies of upload de goede. De oude blijft in **Media** staan, ook als hij nergens meer
  wordt gebruikt. Verwijder hem daar, of vraag de beheerder om op te ruimen.

## 9. Afspraken

- **Taal:** de website is Engelstalig.
- **Geen persoonlijke e-mailadressen of telefoonnummers**, nergens op de website, ook niet in teksten van nieuws of
  events. Het enige contactadres is **info@clariah.nl**.
- **Schrijf in gewone taal**, en vermijd afkortingen of leg ze uit: veel bezoekers kennen CLARIAH niet.
- **Interne informatie** hoort niet op de website: geen budgetten, KPI's of details uit aanvragen en taakplannen.
  Interne bijeenkomsten mogen wel in de agenda, met het label **Internal**.
- **Verwijder geen oude events of nieuwsberichten**: ze vormen samen het archief.
- **Bezoekstatistieken** staan in GoatCounter (<https://clariah.goatcounter.com>, toegang via de beheerder): welke
  pagina's bezocht worden, waar bezoekers vandaan komen, en hoe vaak er wordt doorgeklikt naar faciliteiten en
  documenten worden gedownload. Er wordt alleen geteld op clariah.nl, niet op de preview; zonder cookies en zonder
  persoonsgegevens.

### Vaste korte adressen

Voor flyers, dia's en mails zijn er korte adressen die altijd naar de juiste pagina leiden, ook als die later
verhuist: **clariah.nl/summer-school/** (Summer School) en **clariah.nl/edu/** (onderwijs). Oude adressen van de
vorige website, zoals clariah.nl/organisation/ of clariah.nl/?page_id=151, sturen automatisch door naar de nieuwe
pagina. Een nieuw kort adres of een verhuisde pagina regelt de beheerder (`src/data/redirects.ts`).

## 10. Als er iets misgaat

Onderaan elke pagina van de website staat het versienummer, bijvoorbeeld *Website v0.6.0*. Deze handleiding draagt
hetzelfde nummer bovenaan. Noem dat nummer als je de beheerder een probleem meldt, en kijk bij twijfel of je
handleiding bij de versie van de website hoort: de nieuwste staat altijd online onder `/handleiding/`.

| Probleem | Wat te doen |
|---|---|
| Mijn wijziging staat er na tien minuten nog niet | Bij het register: heb je op **Publish website** geklikt? Zonder die klik staat een wijziging er pas de volgende ochtend. Bij nieuws, events, calls en fellows: vernieuw de pagina in je browser (Cmd+Shift+R). Helpt dat niet, neem dan contact op met de beheerder. Soms klopt er iets niet in de invoer, bijvoorbeeld een projectlabel dat niet bestaat, en wordt de website niet opnieuw opgebouwd. |
| **Publish website** geeft een foutmelding over `WEBSITE_DEPLOY_TOKEN` | Het toegangsbewijs waarmee het register de website mag bijwerken is verlopen. Vraag de beheerder het te vernieuwen. Tot die tijd gaan wijzigingen in het register 's nachts online. |
| Ik heb per ongeluk iets verwijderd of overschreven | Geen paniek. Alles wordt bewaard en de beheerder kan de vorige versie terugzetten. |
| Een veld of keuze ontbreekt | Vraag de beheerder: de formulieren zijn aan te passen. |
| Een pagina met vaste opbouw moet anders | Vraag de beheerder (zie hoofdstuk 1). |

**Beheerder:** CLARIAH-coördinatieteam, via **info@clariah.nl**.

## Bijlage: waar staat wat

| Op de website | Waar je het aanpast |
|---|---|
| News | clariah-website → News |
| Events (eigen en van partners) | clariah-website → Events |
| Funding calls | clariah-website → Funding calls |
| Key documents (roadmaps, requirements) | clariah-website → Key documents |
| Fellows | clariah-website → Fellows |
| Organisation (besturen, team) | clariah-registry → People |
| Partners | clariah-registry → Organisations (vinkje "CLARIAH-NL partner") |
| Projects en projectpagina's | clariah-registry → Projects (na overleg) |
| Work areas | clariah-registry → Work areas (na overleg) |
| Core facilities | clariah-registry → Core facilities (na overleg) |
| Labs near you | clariah-registry → Labs |
| Wijzigingen in het register publiceren | clariah-registry → zijbalk → Publish website |
| Stories | clariah-website → Stories |
| Foto's bij een event | clariah-website → Events → Photos afterwards |
| Publications: beoordelen, toevoegen, Harvest now | clariah-website → Publications → All publications |
| Publications: zoekopdrachten | clariah-website → Publications → Search settings (in overleg) |
| Presentaties, posters, rapporten, lesmateriaal | Zenodo, community CLARIAH (verschijnt vanzelf onder *Presentations, teaching & other outputs*) |
| Publications van een faciliteit | de lijst van die faciliteit (nu: Media Suite) |
| Homepage, About, Strategy, Learn, menu | via de beheerder |
