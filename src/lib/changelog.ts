export interface ChangelogEntry {
  version: string;
  date: string;
  added?: string[];
  changed?: string[];
  fixed?: string[];
  added_bs?: string[];
  changed_bs?: string[];
  fixed_bs?: string[];
}

/**
 * Structured changelog data.
 * Keep this in sync with CHANGELOG.md at the repo root.
 * Add a new entry here whenever a user-visible change ships.
 * For Bosnian translations add the _bs variants alongside each array.
 */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "3.39.0",
    date: "2026-12-24",
    changed: [
      "FerroScale has a new font. Barlow, the lettering of road signs and machine plates, replaces the three it used before, everywhere: words, titles and figures. Digits still line up in columns, and every Bosnian letter is there",
      "The phone is made of soft cards. The answer card shows the steel you are weighing, drawn as cut bars beside the figure, with the price and Breakdown as two full-size buttons under it; today's tape draws each line's section, and the line you are on waits on its own tray with Add. The command bar works as before",
      "On the phone, the breakdown keeps its figures and its order, but weight and cost are each a card, with the total on a tray instead of between ruled lines",
      "Projects on the phone are cards: the job's steel drawn, what it is made of as one bar, its status, a pill when it is due soon or late, its weight and its value. Client, sort and category are pills in one row, and Select picks several jobs at once",
      "A project's page on the phone opens on one card with the steel, the price, where the money goes (material, labour, paint and extras, markup), and weight, items and markup. The bill of material is one card with each section drawn, and the field for the next item stays at the foot of the screen. Print quote is at the top of the page; inserting an assembly is under ···",
      "Customers on the phone are cards with what is open against what they have ever ordered. A customer's page has their numbers, jobs, quote defaults and details in a card each; Archive and Delete are under ···",
      "Saved parts on the phone are drawn tiles, two to a row, pinned ones first. Tap one to load it; edit, add to a project and the rest are on the tile",
      "Tape, Saved, Projects and Customers are four tabs by name at the top of the phone's library. Inside a project or a customer, Back goes up to the list instead of closing the library",
      "On the computer every page has the same soft cards. Home keeps the layout you know, command bar on top, the answer and today's session on the left and the breakdown on the right, with the steel drawn beside the figure",
      "Projects on the computer open as a list with the picked job beside it: its steel, value, weight, margin and status, and Open project. Cards and board are still there. A project's page starts with the steel, the price and where the money goes, then the bill of material with each section drawn, and the field for the next item stays at the foot",
      "Customers on the computer are rows with their jobs drawn beside the name, and a customer opens on a page of its own: numbers, jobs, quote defaults and details",
      "Saved on the computer shows drawn tiles with the picked part open beside them. The old table is still there as Compact view",
      "Painting and paint no longer count twice. On a project, the Painting line is what the customer pays, and Paint needed shows the kilograms to buy for each coat and takes their cost off what you keep. Bill paint separately adds the paint to the price again; it stays on for projects that already had coats, so their totals do not change",
    ],
    fixed: [
      "On an iPhone, tapping a field in a project, a customer or Settings no longer zooms the page in",
      "FerroScale on the Home Screen of an iPhone with iOS 26 or 27 no longer leaves an empty strip at the bottom, and the top is no longer blurred under the clock. iOS reads one of the settings only when the icon is added: if the top still looks blurred after the update, back up or sync first, then add FerroScale to the Home Screen again",
    ],
    changed_bs: [
      "FerroScale ima novi font. Barlow, slova s putokaza i natpisnih pločica na mašinama, zamjenjuje tri dosadašnja, svugdje: u tekstu, naslovima i brojevima. Cifre se i dalje slažu u kolone, a tu su i sva naša slova",
      "Telefon je sada složen od mekih kartica. Kartica s odgovorom crta čelik koji mjerite, kao odrezane šipke pored broja, a ispod su cijena i Razrada kao dva velika dugmeta; današnja traka crta presjek svake linije, a linija na kojoj ste čeka na svojoj podlozi s dugmetom Dodaj. Komandna traka radi kao i prije",
      "Na telefonu razrada zadržava iste brojeve i redoslijed, ali su težina i cijena svaka na svojoj kartici, a zbir je na podlozi umjesto između linija",
      "Projekti su na telefonu kartice: nacrtan čelik, od čega je posao sastavljen u jednoj traci, status, oznaka kad je rok blizu ili je prošao, težina i vrijednost. Klijent, redoslijed i kategorija su u jednom redu, a Označi bira više poslova odjednom",
      "Stranica projekta na telefonu počinje jednom karticom: čelik, cijena, na šta ide novac (materijal, rad, boja i dodatno, marža) te težina, stavke i marža. Specifikacija je jedna kartica s nacrtanim presjecima, a polje za sljedeću stavku stoji na dnu ekrana. Štampanje ponude je na vrhu stranice, a ubacivanje sklopa pod ···",
      "Kupci su na telefonu kartice na kojima se vidi koliko je otvoreno od svega što su ikad naručili. Stranica kupca ima brojeve, poslove, postavke ponude i podatke, svako na svojoj kartici; arhiviranje i brisanje su pod ···",
      "Sačuvani dijelovi su na telefonu nacrtane pločice, dvije u redu, prikačeni prvi. Dodir učitava dio, a uređivanje, dodavanje u projekat i ostalo su na samoj pločici",
      "Traka, Sačuvano, Projekti i Kupci su četiri imenovana taba na vrhu biblioteke na telefonu. Unutar projekta ili kupca, Nazad vraća na listu umjesto da zatvori biblioteku",
      "Na računaru sve stranice imaju iste meke kartice. Početna zadržava raspored na koji ste navikli, komandna traka gore, odgovor i današnja sesija lijevo, detalji desno, a pored broja je nacrtan čelik",
      "Projekti se na računaru otvaraju kao lista, a pored nje je izabrani posao: čelik, vrijednost, težina, marža, status i dugme Otvori projekat. Kartice i tabla su i dalje tu. Stranica projekta počinje čelikom, cijenom i pregledom na šta ide novac, zatim ide specifikacija s nacrtanim presjecima, a polje za sljedeću stavku stoji na dnu",
      "Kupci su na računaru redovi s nacrtanim poslovima pored imena, a svaki kupac ima svoju stranicu: brojevi, poslovi, postavke ponude i podaci",
      "Sačuvano na računaru prikazuje nacrtane pločice, a pored njih je otvoren izabrani dio. Stara tabela je i dalje tu kao kompaktni prikaz",
      "Farbanje i boja se više ne računaju dvaput. Na projektu je stavka Farbanje ono što kupac plaća, a Potrebna boja pokazuje koliko kilograma treba kupiti za svaki sloj i njen trošak umanjuje ono što vama ostaje. Naplati boju posebno ponovo dodaje boju u cijenu; ostaje uključeno na projektima koji su već imali slojeve, pa se njihovi iznosi ne mijenjaju",
    ],
    fixed_bs: [
      "Na iPhoneu dodir na polje u projektu, kod kupca ili u Postavkama više ne zumira stranicu",
      "FerroScale na početnom ekranu iPhonea s iOS-om 26 ili 27 više ne ostavlja praznu traku na dnu, a vrh više nije zamućen ispod sata. iOS jednu od postavki čita samo kad se ikona doda: ako je vrh i nakon ažuriranja zamućen, prvo napravite sigurnosnu kopiju ili sinhronizujte, pa ponovo dodajte FerroScale na početni ekran",
    ],
  },
  {
    version: "3.38.1",
    date: "2026-12-24",
    changed: [
      "While you type on the phone, the suggestions get more room and are easier to read: the answer card steps aside until the line has an answer (the list's heading already names the profile), the rows are a little tighter, sizes and their kg/m are larger, and the first suggestion, the one Enter picks, is outlined",
    ],
    fixed: [
      "On an iPhone with FerroScale on the Home Screen, the command bar sits right on the keyboard again. The app did not notice the keyboard there (iOS shrinks the whole page along with it), so an empty strip the height of the home bar stayed under the bar and pushed the suggestions off the screen",
      "On the phone, the new-version and offline banners sit under the status bar instead of behind it, where an installed iPhone app blurred them under the clock and Update now could not be tapped",
    ],
    changed_bs: [
      "Dok kucate na telefonu, prijedlozi imaju više mjesta i lakše se čitaju: kartica s odgovorom se skloni dok linija nema odgovor (naslov liste već kaže profil), redovi su malo niži, veličine i njihovi kg/m su veći, a prvi prijedlog, onaj koji bira Enter, je uokviren",
    ],
    fixed_bs: [
      "Na iPhoneu, kad je FerroScale na početnom ekranu, komandna traka ponovo stoji odmah na tastaturi. Aplikacija tamo nije primjećivala tastaturu (iOS s njom smanji cijelu stranicu), pa je ispod trake ostajao prazan pojas visine donje trake i gurao prijedloge s ekrana",
      "Na telefonu baneri za novu verziju i offline rad stoje ispod statusne trake, a ne iza nje, gdje ih je instalirana aplikacija na iPhoneu zamutila ispod sata i Ažuriraj sada se nije moglo pritisnuti",
    ],
  },
  {
    version: "3.38.0",
    date: "2026-12-22",
    added: [
      "A job's price is a list of cost lines: galvanizing or painting by kg or m², labour by kg or by hour, cutting per piece, welding per metre, transport as a fixed sum, consumables as a % of the steel, a discount as a % of everything. Each line takes what the customer pays and, if you want, what it costs you, a minimum charge, extra weight (for a galvanizer who weighs after zinc) and which assemblies it covers. The quantity comes from the job (its kg, m² of surface, metres and pieces) and can be typed over. Older jobs keep their totals: labour hours and extras show as lines",
      "Rates & presets in Settings: your price list of services, job presets (Supply only, Fabricated + painted, Fabricated + galvanized, Duplex) that a new job starts from, the preset new jobs use, and a default VAT for quotes. A customer can have a preset of their own, and New project shows which one the job is priced with",
      "A job's quote reads Steel, Work and services, Net, VAT and Total, with what you pay out, what you keep and the price per kg. Save the quote as an option (A, B, C) to weigh galvanized against painted side by side, then use the one the customer picks",
      "Compare weighs every pinned size at your line's length and pieces (or As typed), with Iy, Wel,y and Wel,z against your line from the catalogue, and says in one sentence which lighter section is at least as stiff and strong, with a warning when its weak axis is much weaker. Try next to adds the size down, the size up and the lightest beam that holds",
      "Compare has no page or tab of its own any more: it sits at the foot of the breakdown, on the desk and in the phone's breakdown. The line in the bar is the base, and each pinned size is a card against it: drawn to scale over your line's outline, its weight and price, HOLDS or TOO WEAK, and Use in bar. Pin the line (⌘↵, or Pin under the breakdown), change the bar, and the pin stays to weigh the new line against. Use in bar swaps a card into the bar and pins the line it replaced; on an assembly it swaps only that item. Hide folds it to one line",
      "Your lines: what you weigh again and again (Often, with how many times), then your newest lines with when you logged them (Recent), and everything by day with a search one tap further. On the phone it is the first tab of the library, opening on today's session drawn like the desk's tape — profile, length × pieces and weight apart, a running total, → Project and Clear — with Often and every day under Everything, by day; on the desk, Your lines on the session tape opens Often and every day at once. Both are there before anything is logged today — on the phone, the clock in the top bar. It keeps 200 lines instead of 50",
      "Click the big result figure on the desk, or hold it on the phone, to copy the answer as one line — HEA 120 · S235JR · 6m × 2 pcs = 238.7 kg · € 286.44 — ready to paste into a message. A tap on the phone still opens the breakdown",
    ],
    changed: [
      "The printed quote shows customer prices only: items at their selling price, services at what the customer pays, Net, VAT and Total, and the options when there are several. Markup and shop rates no longer print, and the quote is in Bosnian when the app is",
      "The desk's answer card is simpler, like the phone's: the kg/m · per piece · total run strip and the length and quantity steppers are gone (the chips in the bar edit in place, and the breakdown has the rest), and + for another item sits beside Copy summary",
      "On the phone, the formula under the answer has a line of its own and wraps instead of being cut off, in ink rather than blue",
      "A job's page on the phone has a Quote tab with the pricing",
      "The calculator reads like a command palette. On the phone the answer is a rounded card with Breakdown one tap away and ··· for the other actions, and under it is today's tape: the lines you added, the line you're on with Add right on it, and the total after Add. Suggestions are one clean list, the bar is just a rounded field, with the whole width for your line, and the top bar shows the tape and its total. On the desk the bar and the answer are rounded cards, the answer figure is in the accent, and every action for the line is in one list that opens with ⌘J (Ctrl+J). Cool greys replace the warm paper, in graphite when dark",
      "A new app icon: a steel beam hanging from a crane hook, in terracotta with no tile behind it. Installed on a phone it sits on paper, and the launch screen is the mark alone on paper",
      "Upgraded the visual system to a Swiss Precision Instrument pairing (Geist, JetBrains Mono, Instrument Serif with full Bosnian diacritics), sharpened drafting-ground vs elevated spec-sheet contrast, and added Blueprint Ink SVG dimension callouts on a dot-grid drafting mat",
      "Redesigned the desktop calculator workspace: upgraded the icon rail to 66px with mono micro-labels and a 2.5px terracotta active edge, framed the answer on an elevated 2px datum-ruled spec sheet (dropping the redundant WEIGHT/PRICE toggle in favour of tapping the paired secondary metric) with an integrated 3-cell telemetry strip and inline length/quantity steppers, and turned today's session tape into a double-ruled accounting ledger",
      "On the desk, the lighter | current | heavier size switch under the profile drawing is gone, as it already was on the phone. The next size up and down are in Nearby sizes with the rest",
      "On mobile, replaced the custom on-screen keypad and token-chip box with a bottom-docked command bar for the phone's own keyboard (a 16px text input with cut-list paste). The screen is now today's tape: logged lines stack up like an adding-machine roll with a double-ruled total, and the line you are typing sits at its foot, right above the input, with Add to tape as its one main action, Save beside it and the rest under ···. It also says what the tape will read once the line is added. While typing, the tape shrinks to its newest line and a single accessory row of chips plus + and @ (the two operators the letter keyboard lacks) rides above the keyboard",
      "The session — its running total, Save as project and Clear — is today's lines. Older ones stay in your lines, and ↑ on the desk walks back through all of them",
      "The history keeps calculations, not keystrokes: a line that only finishes the one you logged a moment ago (hea120 6m, then hea120 6m x2) replaces it, and the same line typed with different spacing or capitals is kept once",
      "Every page now has its own link-preview card in the app's day style — a mono kicker, the page's name in the serif, one line of detail, a single ridgeline and its address — in English and Bosnian. Before, FAQ, Formula QA, Contact and the workspace tabs all previewed as the calculator's card",
      "Project cards show their quote build-up — material, labour, extras and paint — a yield figure from the cut list, and \"N items · updated …\" at the foot, and sit in wider columns. A margin set below your default is called out on the card. The select box and menu appear when you hover or focus a card",
    ],
    fixed: [
      "Only Add puts a line on today's tape — ↵ or the Add button on the desk, Add on the phone. Clearing the line (Esc, ⌘K, ×, New calculation), saving it to the library or adding it to an assembly used to log it too, so a line you were only checking ended up in the day's total. Adding a line that is already on today's tape again now says so instead of counting it twice",
      "Compare reads the same way on the phone and the desk. The phone read the columns against the heaviest, so the same sizes showed different percentages",
      "On the phone, a line loaded back from today's tape is no longer counted twice in the total after Add, and it opens with the caret at its end",
      "The jobs count on Projects says \"1 job\" and is translated",
      "Menus that open over the page (a row's menu, the token stepper) use the app's colours instead of the warm paper of the rest of the site",
      "The library sheet on the phone is titled after its open tab instead of Parts on every tab",
      "Fixed the command input, chips and operator keys showing in the sans font instead of mono, and titles falling back to the sans font instead of the serif",
      "Restoring a backup, or pulling changes from Google Drive, now shows up immediately. Projects, customers, parts, compare, the session tape and the price book used to load once and ignore what was written to storage afterwards, so a restore only appeared after a refresh",
      "Google Drive sync no longer stops on a large project (a job with a few dozen lines could fail to upload), and a library of more than 100 records now reaches a new device whole instead of only its first 100",
      "A project's CSV export puts the totals under the right columns — the weight under Total Weight, the cost under Grand Total — and a name with a comma in it no longer shifts the cells after it",
      "A backup file records the app version it was made with (it always said 3.22.0) and now carries the Section properties setting",
      "Update now on the new-version banner reloads the app; it used to do nothing once the update had installed itself",
      "A first visit on a device set to dark mode opens dark, without a flash of the light theme",
      "The FAQ, Contact and Formula QA pages state their own address to search engines instead of pointing at the home page",
      "Links without a language in them — ferroscale…/saved, /projects, a bare share link — now open the app instead of a missing page, and a first visit opens in the browser's language. The language redirect had never been switched on; only the home, FAQ and Contact addresses were covered",
      "Changing the sync passphrase now uploads everything again. It cleared Google Drive and then sent back only what had changed since the last sync, so the rest was missing on other devices",
      "A first Google Drive sync of a big library goes up in batches and keeps what it has sent, instead of one request that could time out and send nothing",
      "Saved entries from older versions no longer upload to Google Drive on every sync",
      "Replacing your data from a backup now also replaces it on your other synced devices. Entries the backup did not have came back from Drive, and older ones in it lost to the copy on Drive",
      "At the 20-project or 500-customer limit, a new project or customer says so instead of seeming to be made and then vanishing — including a project started from an assembly or from the session tape, which ignored the limit. Inserting an assembly stops at a project's 50 lines",
      "The contact form, sent offline, says it could not be sent. It used to say the message was queued, but the queued copy could not get through",
      "Shared links to the FAQ, Contact and Formula QA pages preview as those pages, not as the home page",
      "The cut plan names unnamed pieces in Bosnian too",
      "Security fixes from code scanning: Google Drive sync checks a file's ID before using it, the contact form removes tags safely, and the Drive sign-in page escapes what it writes into its script. Next.js is updated for its security advisories",
    ],
    added_bs: [
      "Cijena posla je lista stavki troška: cinčanje ili farbanje po kg ili m², rad po kg ili po satu, rezanje po komadu, varenje po metru, prevoz kao fiksan iznos, potrošni materijal kao % čelika, popust kao % svega. Svaka stavka ima cijenu za kupca i, po želji, vaš trošak, minimalni iznos, dodatnu težinu (za cinčaonu koja vaga nakon cinka) i sklopove na koje se odnosi. Količina dolazi iz posla (kg, m² površine, metri i komadi) i može se prepisati. Stariji poslovi zadržavaju iznose: sati rada i dodaci prikazuju se kao stavke",
      "Cijene i predlošci u Postavkama: vaš cjenovnik usluga, predlošci posla (Samo materijal, Izrada + farbanje, Izrada + cinčanje, Dupleks) od kojih novi posao počinje, predložak za nove poslove i zadani PDV na ponudama. Kupac može imati svoj predložak, a Novi projekat pokazuje kojim se posao cijeni",
      "Ponuda posla prikazuje Čelik, Rad i usluge, Neto, PDV i Ukupno, uz ono što plaćate, ono što vam ostaje i cijenu po kg. Sačuvajte ponudu kao opciju (A, B, C) da uporedite cinčano i farbano jedno pored drugog, pa primijenite onu koju kupac izabere",
      "Poređenje vaga svaku zakačenu veličinu na dužini i broju komada vaše linije (ili Kako je upisano), s Iy, Wel,y i Wel,z prema vašoj liniji iz kataloga, i jednom rečenicom kaže koji je lakši profil barem jednako krut i jak, s upozorenjem kad mu je slaba osa mnogo slabija. Probajte pored dodaje veličinu manje, veličinu više i najlakši nosač koji drži",
      "Poređenje više nema svoju stranicu ni karticu: stoji na dnu razrade, na desktopu i u razradi na telefonu. Linija u traci je osnova, a svaka zakačena veličina je kartica prema njoj: nacrtana u mjerilu preko obrisa vaše linije, s težinom i cijenom, oznakom DRŽI ili PRESLAB i dugmetom Stavi u traku. Zakačite liniju (⌘↵ ili Zakači ispod razrade), promijenite traku, i zakačena ostaje da se nova linija vaga prema njoj. Stavi u traku prebacuje karticu u traku i zakači liniju koju je zamijenila; na sklopu mijenja samo tu stavku. Sakrij je skuplja u jedan red",
      "Vaše linije: ono što mjerite iznova (Često, s brojem puta), zatim najnovije linije s vremenom upisa (Nedavno), a sve po danima s pretragom jedan dodir dalje. Na telefonu je to prva kartica biblioteke, koja počinje današnjom sesijom kao traka na desktopu — profil, dužina × komadi i težina odvojeno, tekući zbir, → Projekat i Očisti — a Često i svi dani pod Sve, po danima; na desktopu, Vaše linije na traci sesije otvaraju Često i sve dane odjednom. Oboje je dostupno i kad danas još ništa nije upisano — na telefonu, sat u gornjoj traci. Čuva 200 linija umjesto 50",
      "Kliknite veliki rezultat na desktopu, ili ga zadržite na telefonu, da kopirate odgovor u jednom redu — HEA 120 · S235JR · 6m × 2 kom = 238.7 kg · € 286.44 — spreman za poruku. Dodir na telefonu i dalje otvara detalje",
    ],
    changed_bs: [
      "Štampana ponuda prikazuje samo cijene za kupca: stavke po prodajnoj cijeni, usluge po onome što kupac plaća, Neto, PDV i Ukupno, i opcije kad ih je više. Marža i cijene radionice se više ne štampaju, a ponuda je na bosanskom kad je i aplikacija",
      "Kartica s rezultatom na desktopu je jednostavnija, kao na telefonu: traka kg/m · po komadu · ukupna dužina i koračnici dužine i količine su uklonjeni (oznake u traci se uređuju na mjestu, a razrada ima ostalo), a + za još jednu stavku je pored Kopiraj sažetak",
      "Na telefonu formula ispod rezultata ima svoj red i prelama se umjesto da bude odsječena, u crnoj boji umjesto plave",
      "Stranica posla na telefonu ima karticu Ponuda s cijenama",
      "Kalkulator sada izgleda kao komandna paleta. Na telefonu je odgovor zaobljena kartica sa Razradom na jedan dodir i ··· za ostale radnje, a ispod nje je današnja traka: linije koje ste dodali, trenutna linija sa dugmetom Dodaj na njoj i zbir nakon Dodaj. Prijedlozi su jedna čista lista, traka je samo zaobljeno polje, cijelom širinom za vašu liniju, a gornja traka prikazuje traku sesije i njen zbir. Na desktopu su traka i odgovor zaobljene kartice, broj odgovora je u boji naglaska, a sve radnje za liniju su u jednoj listi koja se otvara sa ⌘J (Ctrl+J). Hladne sive nijanse zamjenjuju topli papir, u grafitnoj kad je tamno",
      "Nova ikona aplikacije: čelični nosač obješen o kuku dizalice, u boji terakote bez pozadine. Instalirana na telefonu stoji na papirnoj podlozi, a početni ekran je samo znak na papiru",
      "Unaprijeđen vizuelni sistem u švicarski stil preciznog instrumenta (Geist, JetBrains Mono, Instrument Serif sa punom podrškom za naša slova), pojačan kontrast između podloge i kartice rezultata te dodate plave tehničke kote na tačkastoj mreži za crteže presjeka",
      "Redizajniran desktop radni prostor: bočna traka proširena na 66px sa kratkim oznakama i terakota ivicom aktivne stavke, rezultat smješten na istaknutu karticu sa 2px linijom zaglavlja (bez suvišnog MASA/CIJENA prekidača — dodir na sporednu vrijednost mijenja prikaz), objedinjen 3-kolonski pregled parametara sa koracima za dužinu i količinu, a današnja traka oblikovana kao računovodstvena tabela sa duplom linijom zbira",
      "Na desktopu je uklonjen prekidač lakša | trenutna | teža dimenzija ispod crteža profila, kao što je već bio na telefonu. Sljedeća manja i veća dimenzija su u Sličnim dimenzijama s ostalima",
      "Na telefonu su prilagođena tastatura i polje s karticama zamijenjeni komandnom trakom na dnu za sistemsku tastaturu (16px tekstualno polje s lijepljenjem liste rezanja). Ekran je sada današnja traka: dodate linije slažu se kao traka računske mašine s dvostruko podvučenim zbirom, a linija koju kucate stoji na njenom dnu, odmah iznad polja, s jednom glavnom radnjom Dodaj na traku, Sačuvaj pored nje i ostalim pod ···. Pokazuje i koliko će traka iznositi kad se linija doda. Dok kucate, traka se sažima na najnoviju liniju, a iznad tastature je jedan red prijedloga uz + i @ (dva operatora kojih nema na tastaturi sa slovima)",
      "Sesija — njen tekući zbir, Sačuvaj kao projekat i Očisti — su današnje linije. Starije ostaju u vašim linijama, a ↑ na desktopu ide kroz sve",
      "Historija čuva izračune, ne pritiske tipki: linija koja samo dovršava onu upisanu maloprije (hea120 6m, pa hea120 6m x2) je zamjenjuje, a ista linija upisana s drugačijim razmacima ili velikim slovima čuva se jednom",
      "Svaka stranica sada ima vlastitu karticu za pregled linka u dnevnom stilu aplikacije — mono oznaka, naziv stranice u serifu, jedan red detalja, jedna linija grebena i adresa — na engleskom i bosanskom. Prije su FAQ, Provjera formula, Kontakt i kartice radnog prostora imali karticu kalkulatora",
      "Kartice projekata prikazuju sastav ponude — materijal, rad, dodatke i boju — iskorištenje iz liste rezanja i „N stavki · ažurirano …” pri dnu, u širim kolonama. Marža postavljena ispod zadane ističe se na kartici. Okvir za odabir i meni pojavljuju se kad pređete mišem ili fokusirate karticu",
    ],
    fixed_bs: [
      "Samo Dodaj stavlja red na današnju traku — ↵ ili dugme Dodaj na desktopu, Dodaj na telefonu. Brisanje reda (Esc, ⌘K, ×, Novi izračun), spremanje u biblioteku ili dodavanje u sklop ranije su ga također bilježili, pa je red koji ste samo provjeravali završavao u dnevnom zbiru. Ponovno dodavanje reda koji je već na današnjoj traci sada to kaže umjesto da ga broji dvaput",
      "Poređenje se čita isto na telefonu i na desktopu. Telefon je kolone čitao prema najtežoj, pa su iste veličine pokazivale različite procente",
      "Na telefonu se red vraćen iz današnje trake više ne broji dvaput u ukupnom iznosu nakon Dodaj, i otvara se s kursorom na kraju",
      "Broj poslova na Projektima kaže \"1 posao\" i preveden je",
      "Meniji koji se otvaraju preko stranice (meni reda, koračnik oznake) koriste boje aplikacije umjesto toplog papira ostatka stranice",
      "Lista biblioteke na telefonu nosi naziv otvorene kartice umjesto Dijelovi na svakoj kartici",
      "Ispravljeno: komandno polje, prijedlozi i tipke operatora prikazivali su se u običnom fontu umjesto mono, a naslovi u običnom umjesto serifnog",
      "Vraćanje sigurnosne kopije ili povlačenje promjena s Google Drivea sada se odmah vidi. Projekti, kupci, dijelovi, poređenje, traka sesije i cjenovnik su se učitavali jednom i ignorisali kasnije upise, pa se vraćanje pojavilo tek nakon osvježavanja",
      "Google Drive sinhronizacija više ne staje na velikom projektu (posao s nekoliko desetina stavki nije se mogao poslati), a biblioteka s više od 100 zapisa sada stiže na novi uređaj cijela, a ne samo prvih 100",
      "CSV izvoz projekta stavlja zbirove pod prave kolone — masu pod Ukupnu masu, cijenu pod Ukupno — a naziv sa zarezom više ne pomjera ćelije iza sebe",
      "Sigurnosna kopija bilježi verziju aplikacije kojom je napravljena (uvijek je pisalo 3.22.0) i sada sadrži postavku Svojstva presjeka",
      "Ažuriraj sada na traci nove verzije ponovo učitava aplikaciju; ranije nije radilo ništa kada bi se ažuriranje samo instaliralo",
      "Prva posjeta na uređaju u tamnom načinu otvara se tamna, bez bljeska svijetle teme",
      "Stranice FAQ, Kontakt i Provjera formula navode pretraživačima vlastitu adresu umjesto početne stranice",
      "Linkovi bez jezika u adresi — ferroscale…/saved, /projects, goli link za dijeljenje — sada otvaraju aplikaciju umjesto nepostojeće stranice, a prva posjeta otvara se na jeziku preglednika. Preusmjeravanje po jeziku nikad nije bilo uključeno; pokrivene su bile samo početna, FAQ i Kontakt",
      "Promjena lozinke za sinhronizaciju sada ponovo šalje sve. Brisala je Google Drive pa vraćala samo ono što se promijenilo od zadnje sinhronizacije, pa je ostatak nedostajao na drugim uređajima",
      "Prva Google Drive sinhronizacija velike biblioteke ide u dijelovima i čuva ono što je poslano, umjesto jednog zahtjeva koji je mogao isteći i ne poslati ništa",
      "Sačuvani unosi iz starijih verzija više se ne šalju na Google Drive pri svakoj sinhronizaciji",
      "Zamjena podataka iz sigurnosne kopije sada ih zamjenjuje i na drugim sinhronizovanim uređajima. Unosi kojih nije bilo u kopiji vraćali su se s Drivea, a stariji iz kopije gubili su od verzije na Driveu",
      "Na granici od 20 projekata ili 500 kupaca, novi projekat ili kupac to kaže umjesto da se naizgled napravi pa nestane — uključujući projekat iz sklopa ili iz trake sesije, koji su granicu zanemarivali. Umetanje sklopa staje na 50 stavki projekta",
      "Kontakt forma poslana bez mreže kaže da nije poslana. Ranije je pisalo da je poruka u redu čekanja, ali sačuvana kopija nije mogla proći",
      "Podijeljeni linkovi na FAQ, Kontakt i Provjeru formula prikazuju te stranice, a ne početnu",
      "Plan rezanja imenuje neimenovane komade i na bosanskom",
      "Sigurnosne ispravke iz skeniranja koda: sinhronizacija s Google Driveom provjerava ID datoteke prije nego što ga upotrijebi, kontakt forma sigurno uklanja oznake, a stranica za prijavu na Drive sigurno upisuje podatke u svoju skriptu. Next.js je ažuriran zbog sigurnosnih upozorenja",
    ],
  },
  {
    version: "3.37.0",
    date: "2026-10-08",
    added: [
      "Customers are records of their own. Every client already typed on a project becomes a customer, and the projects that named it are linked to it. A customer keeps a contact person, phone, email, notes and a default margin, syncs to Google Drive and travels in backups",
      "A Customers tab on the rail (on the phone, a Customers side in the library's Projects tab): each customer with their lifetime value, jobs and what is still open or overdue, and a page with their details, a default margin for new quotes, every job they have had and + New project. Customers with jobs are archived rather than deleted",
      "A project's client is a link to its customer — in the quote peek and above the project page — and the client field on a project suggests your customers as you type",
      "New project is one dialog in two steps. First, how it starts: blank, from an assembly in your library (scaled by a multiplier), a copy of a past job, or a pasted bar list (profile, length in mm, quantity — or lines as you type them in the calculator). Then its name, customer and due date, with a preview of the quote beside it. Typing a customer that does not exist yet adds it, the customer's margin fills in the quote, and the name suggests itself — \"Railing, Marko Group\" — until you type one",
    ],
    changed: [
      "The separate From assembly button on Projects is now a starting point inside New project, and + New project on a customer's page opens the same dialog with them filled in",
    ],
    added_bs: [
      "Kupci su sada zasebni zapisi. Svaki klijent već upisan na projektu postaje kupac, a projekti koji ga navode povezuju se s njim. Kupac čuva kontakt osobu, telefon, e-mail, bilješke i zadanu maržu, sinhronizuje se na Google Drive i ide u sigurnosne kopije",
      "Kartica Kupci na traci (na telefonu, strana Kupci u kartici Projekti biblioteke): svaki kupac s ukupnom vrijednošću, poslovima i onim što je još otvoreno ili kasni, te stranica s podacima, zadanom maržom za nove ponude, svim poslovima i + Novi projekat. Kupci s poslovima se arhiviraju umjesto brisanja",
      "Klijent projekta je veza na kupca — u pregledu ponude i iznad stranice projekta — a polje klijenta na projektu nudi vaše kupce dok kucate",
      "Novi projekat je jedan dijalog u dva koraka. Prvo, kako počinje: prazan, iz sklopa u biblioteci (pomnožen po potrebi), kao kopija starog posla ili iz zalijepljene liste šipki (profil, dužina u mm, količina — ili redovi kakve kucate u kalkulatoru). Zatim naziv, kupac i rok, s pregledom ponude pored. Upisani kupac koji još ne postoji se dodaje, marža kupca se upisuje u ponudu, a naziv se sam predlaže — „Ograda, Marko Group” — dok ne upišete svoj",
    ],
    changed_bs: [
      "Posebno dugme Iz sklopa na Projektima sada je početak unutar Novog projekta, a + Novi projekat na stranici kupca otvara isti dijalog s već upisanim kupcem",
    ],
  },
  {
    version: "3.36.0",
    date: "2026-10-08",
    added: [
      "Projects opens as cards, a board or a list, chosen in the header and remembered per device. A card shows what the job is made of (a strip of its profile families by weight), its quote, weight, margin, items and due date, with a terracotta rule on top when it is late or due within three days",
      "Projects have three new statuses — In progress, On hold and Completed — beside Draft, Quoted and Archived. The board has a column for each and a card moves between them by dragging, or by Move to… in its ⋯ menu. Completed jobs stay listed but no longer count in the totals or the attention row",
      "The list view adds a row of things needing attention (overdue, due within 3 days, quoted with no markup, empty drafts) and a quote peek beside the rows: material, labour, extras, paint and the quoted total, with Open, Print quote and Duplicate",
    ],
    changed: [
      "The client rail on Projects became a row of client chips above the jobs, with the sort control beside it, and the fourth total is now the average markup instead of the number of clients",
    ],
    added_bs: [
      "Projekti se otvaraju kao kartice, ploča ili lista, po izboru u zaglavlju (pamti se po uređaju). Kartica prikazuje od čega se posao sastoji (traka porodica profila po težini), ponudu, težinu, maržu, stavke i rok, s terakota linijom na vrhu kad kasni ili rok ističe za tri dana",
      "Projekti imaju tri nova statusa — U radu, Na čekanju i Završeno — uz Nacrt, Ponuđeno i Arhivirano. Ploča ima kolonu za svaki, a kartica se premješta povlačenjem ili preko Premjesti u… u ⋯ meniju. Završeni poslovi ostaju na listi, ali se ne ubrajaju u zbirove ni u red pažnje",
      "Lista dodaje red onoga što traži pažnju (kasni, rok u 3 dana, ponuđeno bez marže, prazni nacrti) i pregled ponude pored redova: materijal, rad, dodatno, farba i ukupna ponuda, uz Otvori, Štampaj ponudu i Dupliciraj",
    ],
    changed_bs: [
      "Traka klijenata na Projektima postala je red čipova iznad poslova, a sortiranje je pored njih; četvrti zbir je sada prosječna marža umjesto broja klijenata",
    ],
  },
  {
    version: "3.35.0",
    date: "2026-10-01",
    added: [
      "A project opens on its bill of material, grouped the way it is bought: every cut of one section and grade sits under one stock line — UPN 200, L 50×50×5, chequered plate 5 mm — with its pieces, metres (m² for plate), weight and cost, and what to buy beside it (1 × 12m, 2 × 6m). Each cut keeps its note and a count you can edit. An assembly is named once — on the stock line when all its cuts belong to it, on each cut only where a line mixes assemblies, and nowhere when the whole project is one. The grouping by assembly, with its add, scale and save actions, is the next tab",
      "A row of totals under the project name: weight, items, stock lines and paint surface",
      "Clearing the command line shows a 5-second Undo in the toast, so a line you wiped by mistake comes back with one tap",
    ],
    changed: [
      "Everything on top of the material is entered on the quote itself. The rail beside the bill of material builds the total line by line — material, markup %, labour as hours × rate, extras, paint coats — with each line's inputs on that line, so what it adds and the total move as you type. The separate labour & extras and painting cards are gone; on the phone the quote is the Details tab",
      "A project's markup is set on its quote, next to what it adds, instead of behind Edit details",
      "A cut's note sits on its own line instead of under it, and the word Note only shows on the row you point at or are typing in. In the By assembly view a row no longer repeats the assembly it sits under, and an assembly's Add, Scale and Save to library buttons show on the heading you point at (they are always in its ⋯ menu)",
    ],
    fixed: [
      "Emptying the labour hours of a project sets them to zero. Before, the field cleared but the old hours stayed in the total",
      "Expense categories (hardware, transport, finishing, other) are translated; they were English in Bosnian too",
      "On the phone the command bar follows what you type: the caret stays at the right edge as the line grows, instead of the bar sitting on the first numbers while the caret ran off the screen — most noticeable when typing several items joined with +",
      "Typing + folds the item before it into one chip straight away, so the bar shows the new item while you type its first word. Before, the old item stayed spelled out until the new one had a whole word",
    ],
    added_bs: [
      "Projekat se otvara na specifikaciji materijala, grupisanoj onako kako se kupuje: svaki rez istog presjeka i kvaliteta stoji pod jednom stavkom — UPN 200, L 50×50×5, rebrasti lim 5 mm — s komadima, metrima (m² za lim), težinom i cijenom, a pored nje šta kupiti (1 × 12m, 2 × 6m). Svaki rez zadržava napomenu i količinu koja se može mijenjati. Sklop se navodi jednom — na stavci kad svi njeni rezovi pripadaju njemu, na svakom rezu samo kad stavka miješa sklopove, i nigdje kad je cijeli projekat jedan sklop. Grupisanje po sklopovima, s dodavanjem, skaliranjem i spremanjem, je sljedeći tab",
      "Red ukupnih vrijednosti ispod naziva projekta: težina, stavke, stavke materijala i površina za boju",
      "Brisanje reda komandne linije prikazuje Vrati na 5 sekundi u obavijesti, pa se red koji je slučajno obrisan vrati jednim dodirom",
    ],
    changed_bs: [
      "Sve što ide preko materijala unosi se na samoj ponudi. Traka pored specifikacije gradi ukupni iznos red po red — materijal, marža %, rad kao sati × satnica, dodatni troškovi, slojevi boje — a polja svakog reda su na tom redu, pa se ono što dodaje i ukupni iznos mijenjaju dok kucate. Zasebne kartice za rad i dodatne troškove i za farbanje više ne postoje; na telefonu je ponuda tab Detalji",
      "Marža projekta postavlja se na ponudi, pored iznosa koji dodaje, umjesto iza Uredi detalje",
      "Bilješka reza stoji u istom redu umjesto ispod njega, a riječ Bilješka se vidi samo u redu na kojem je pokazivač ili u koji kucate. U prikazu Po sklopovima red više ne ponavlja sklop pod kojim stoji, a dugmad Dodaj, Skaliraj i Sačuvaj u biblioteku sklopa vide se na naslovu na koji pokažete (uvijek su u njegovom ⋯ meniju)",
    ],
    fixed_bs: [
      "Brisanje radnih sati projekta postavlja ih na nulu. Ranije se polje praznilo, a stari sati su ostajali u ukupnom iznosu",
      "Vrste troškova (okovi i vijci, prevoz, završna obrada, ostalo) su prevedene; i na bosanskom su bile na engleskom",
      "Na telefonu traka za unos prati ono što kucate: kursor ostaje na desnom rubu dok red raste, umjesto da traka stoji na prvim brojevima dok kursor bježi s ekrana — najviše se primijetilo pri kucanju više stavki spojenih s +",
      "Kucanje + odmah sklapa prethodnu stavku u jedan čip, pa traka pokazuje novu stavku dok kucate njenu prvu riječ. Ranije je stara stavka ostajala raspisana dok nova nije imala cijelu riječ",
    ],
  },
  {
    version: "3.34.0",
    date: "2026-09-28",
    added: [
      "The empty screen opens on one whole line taken apart — hea120 · 6m · x2 · s355 · @2.50/kg, each word labelled profile, length, pieces, grade, price — so a first visit shows what the bar reads before anything is typed. Tap it to load the line and see the answer. The profile tiles follow it, as the other way in",
      "The empty command bar cycles through example lines — a beam, a box section, an angle counted in words, a plate, a bar with its own rate — instead of one line that disappeared on the first keystroke. It holds still when reduced motion is on. The phone's bar shows them too; before, it had no example at all",
      "The bar reads Bosnian: cijev, kutijasti, lim, ploča, flah, plosnati, šipka, okrugli, kvadrat, ugaonik, rebrasti lim, kvadratna/pravougaona/okrugla cijev, u profil — with or without č, š, đ — and inox, prohrom, aluminij for the grade. hea120 6 metara 2 komada counts two",
      "English names read as one profile: square tube, rectangular tube, round tube, box section, flat bar, round bar, square bar, angle iron, expanded metal. A tube, cijev or box takes its shape from its size — three sides is box section, square when two match; two is round — and a bar with one size is round, with two flat",
      "Words that carry nothing — of, long, nosač, dužina, profil, a lone x — are dropped instead of failing the line",
      "In Bosnian the empty bar's examples are said in Bosnian (cijev 40x40x3 6m 10 kom, lim 2mm 1000x2000)",
    ],
    changed: [
      "The phone has one keyboard: letters with a number row on top. It no longer switches to a number pad by itself — which it did the moment the letters so far made a profile name, so t (a tee) and l (an angle) threw you onto numbers in the middle of tube, tee, lim and square. Tweak opens the same keyboard, and Done returns to the action bar",
    ],
    fixed: [
      "A count written in words at the end of the line is counted before the space after it: hea120 6m 2 pieces, 2 kom and qty 2 weighed one piece until another key was pressed, with nothing saying so. hea120 6 metres likewise read as 6 mm",
      "More of the ways people write a line are read: a glued count (2pcs, 4kom), a count first (2x hea120 6m), qty 2, and commas between words (hea 120, 6 m, 2 pcs)",
      "tube 40x40x3 is read as square box section and tube 60x40x3 as rectangular; tube with two dimensions stays round. Before, every tube was read as a pipe and three dimensions were rejected",
      "A size typed after a space — shs 40x, hea 12 — gets the same standard-size chips as shs40x and hea12, instead of the whole list or none",
      "A plate can be written thickness first: plate 10x200x300 is 10 mm thick, not rejected as 300 mm. The smallest side is taken as the thickness wherever it is written",
      "Word order no longer matters when the profile and its size are typed apart: hea 6m 120, 120 hea 6m, 40x40x3 cijev 6m and 2000x1000 lim 5mm all read. A size typed on its own used to be cut into a number and two quantities",
      "A sheet or plate can be typed thickness first or last, apart from its size: sht5 2000x1000, lim 5 2000x1000, plt 2000x1000 5mm. While it is still being typed in parts it no longer shows an error",
      "The FAQ's Try and Open in app links now load lines the calculator reads. Nine of nineteen used spellings it never had — tub100x50x4, hex24, sht5 2000x1000, exp2 — and opened on an error. Hex bar, which the calculator has no profile for, and tees past T 60 no longer offer a link",
      "hea 6000 120 reads as HEA 120, 6000 mm, and a glued hea6000 is no longer split into HEA 600 and a length of 0",
      "Size chips for cijev, tube, box and bar offer every shape they can mean — box and round tube sizes together",
      "On a short phone (375×667 and smaller) the command line slid under the keyboard once a line was typed, so you typed without seeing it. The answer above now scrolls instead, and the suggestions and the line stay docked on the keys",
    ],
    added_bs: [
      "Prazan ekran počinje jednom cijelom linijom rastavljenom na dijelove — hea120 · 6m · x2 · s355 · @2.50/kg, svaka riječ s oznakom profil, dužina, komada, kvalitet, cijena — pa prva posjeta pokazuje šta traka čita prije nego što išta upišete. Dodirnite je da učitate liniju i vidite rezultat. Pločice profila dolaze iza nje, kao drugi način",
      "Prazna komandna traka smjenjuje primjere — nosač, kutijasti profil, ugaonik s komadima riječima, ploču, šipku s vlastitom cijenom — umjesto jedne linije koja je nestajala na prvi pritisak tipke. Miruje kad je uključeno smanjeno kretanje. Traka na telefonu ih sada prikazuje; ranije nije imala nijedan primjer",
      "Traka čita bosanski: cijev, kutijasti, lim, ploča, flah, plosnati, šipka, okrugli, kvadrat, ugaonik, rebrasti lim, kvadratna/pravougaona/okrugla cijev, u profil — sa ili bez č, š, đ — te inox, prohrom, aluminij za kvalitet. hea120 6 metara 2 komada računa dva komada",
      "Engleski nazivi čitaju se kao jedan profil: square tube, rectangular tube, round tube, box section, flat bar, round bar, square bar, angle iron, expanded metal. Tube, cijev ili box uzima oblik iz dimenzije — tri stranice su kutijasti profil, kvadratni kad su dvije iste; dvije su okrugla cijev — a bar s jednom dimenzijom je okrugli, s dvije plosnati",
      "Riječi koje ništa ne nose — of, long, nosač, dužina, profil, samo x — se izostavljaju umjesto da ruše liniju",
      "Na bosanskom primjeri u praznoj traci su na bosanskom (cijev 40x40x3 6m 10 kom, lim 2mm 1000x2000)",
    ],
    changed_bs: [
      "Telefon ima jednu tastaturu: slova s redom brojeva na vrhu. Više se sama ne prebacuje na numeričku — što je radila čim bi slova činila naziv profila, pa su t (T profil) i l (ugaonik) prebacivali na brojeve usred riječi tube, tee, lim i square. Mijenjaj otvara istu tastaturu, a Gotovo vraća traku s akcijama",
    ],
    fixed_bs: [
      "Količina napisana riječima na kraju linije računa se i prije razmaka iza nje: hea120 6m 2 pieces, 2 kom i qty 2 računali su jedan komad dok se ne pritisne druga tipka, bez ikakve poruke. Isto tako hea120 6 metres čitalo se kao 6 mm",
      "Čita se više načina na koje se linija piše: spojena količina (2pcs, 4kom), količina na početku (2x hea120 6m), qty 2 i zarezi između riječi (hea 120, 6 m, 2 kom)",
      "tube 40x40x3 čita se kao kvadratni kutijasti profil, a tube 60x40x3 kao pravougaoni; tube s dvije dimenzije ostaje okrugla cijev. Ranije se svaki tube čitao kao cijev i tri dimenzije su odbijane",
      "Dimenzija upisana nakon razmaka — shs 40x, hea 12 — dobija iste čipove standardnih dimenzija kao shs40x i hea12, umjesto cijele liste ili nijedne",
      "Ploča se može napisati s debljinom na početku: plate 10x200x300 je debela 10 mm, a ne odbijena kao 300 mm. Najmanja stranica uzima se kao debljina gdje god da je napisana",
      "Redoslijed više nije bitan kad su profil i dimenzija upisani odvojeno: hea 6m 120, 120 hea 6m, 40x40x3 cijev 6m i 2000x1000 lim 5mm se čitaju. Dimenzija upisana zasebno ranije se sjekla na broj i dvije količine",
      "Lim ili ploča može se upisati s debljinom na početku ili na kraju, odvojeno od dimenzije: sht5 2000x1000, lim 5 2000x1000, plt 2000x1000 5mm. Dok se još upisuje u dijelovima više ne prikazuje grešku",
      "Linkovi Isprobaj i Otvori u aplikaciji u FAQ-u sada učitavaju linije koje kalkulator čita. Devet od devetnaest koristilo je zapis koji nikad nije postojao — tub100x50x4, hex24, sht5 2000x1000, exp2 — i otvaralo se s greškom. Šestougaona šipka, za koju kalkulator nema profil, i T profili iznad T 60 više ne nude link",
      "hea 6000 120 čita se kao HEA 120, 6000 mm, a spojeni hea6000 se više ne dijeli na HEA 600 i dužinu 0",
      "Čipovi dimenzija za cijev, tube, box i bar nude sve oblike koje mogu značiti — kutijaste i okrugle cijevi zajedno",
      "Na kratkom telefonu (375×667 i manjem) komandna linija je nakon unosa klizila ispod tastature, pa se kucalo naslijepo. Rezultat iznad se sada pomjera, a prijedlozi i linija ostaju odmah iznad tipki",
    ],
  },
  {
    version: "3.33.0",
    date: "2026-09-25",
    added: [
      "EN 10056-1 angles as catalogue sizes: 173 equal and unequal angles, L 20×20×3 to L 300×300×35. Typing a rolled size — l50x5, l50x50x5, l60x40x5 or l40x60x5 — weighs it from the catalogue area, root and toe radii included, and the drawing shows the real radii. Any other size (l47x33x4) and aluminium angles keep the leg formula",
      "Standard sizes as you type: while the size is still open (shs40x, hea1, l50x, chs48) the chips complete it from the standard table — EN 10219-2 and EN 10210-2 hollow sections, EN 10060 round bar, the EN 10056-1 angles, the EN profile tables, and a merchant's stock list for flat and square bar, sheet and plate — each with its kg/m",
      "A steel size typed by hand that is not in those tables gets a quiet Non-standard mark beside the result, and the breakdown says which tables it is missing from and offers the nearest standard sizes in one tap (SHS 45×45×3 → 50×50×3, 40×40×3). A sheet or plate keeps its piece and only changes gauge. Sizes beyond a table's range, and stainless and aluminium, get no mark",
      "Nearby sizes under the breakdown now come from the same sourced tables",
    ],
    fixed: [
      "Steel angles read about 1% light: the leg formula leaves out the material in the root fillet. L 50×50×5 now weighs 3.77 kg/m, as the catalogue prints, instead of 3.73",
    ],
    added_bs: [
      "EN 10056-1 ugaonici kao kataloške dimenzije: 173 jednakokraka i raznokraka ugaonika, od L 20×20×3 do L 300×300×35. Unos valjane dimenzije — l50x5, l50x50x5, l60x40x5 ili l40x60x5 — računa masu iz kataloške površine, s radijusima korijena i krakova, a crtež prikazuje stvarne radijuse. Svaka druga dimenzija (l47x33x4) i aluminijski ugaonici i dalje se računaju formulom krakova",
      "Standardne dimenzije dok kucate: dok je dimenzija još otvorena (shs40x, hea1, l50x, chs48) čipovi je dopunjuju iz standardne tabele — šuplji profili EN 10219-2 i EN 10210-2, okrugli čelik EN 10060, ugaonici EN 10056-1, EN tabele profila i lager-lista trgovca za plosnati i kvadratni čelik, lim i ploču — svaka s kg/m",
      "Čelična dimenzija unesena ručno koje nema u tim tabelama dobija diskretnu oznaku Nestandardno pored rezultata, a obračun kaže u kojim tabelama nedostaje i nudi najbliže standardne dimenzije jednim dodirom (SHS 45×45×3 → 50×50×3, 40×40×3). Lim ili ploča zadržava komad i mijenja samo debljinu. Dimenzije izvan opsega tabele, te nehrđajući čelik i aluminij, ne dobijaju oznaku",
      "Slične dimenzije ispod obračuna sada dolaze iz istih tabela s izvorima",
    ],
    fixed_bs: [
      "Čelični ugaonici su bili oko 1% lakši: formula krakova izostavlja materijal u zaobljenju korijena. L 50×50×5 sada ima 3,77 kg/m, kao u katalogu, umjesto 3,73",
    ],
  },
  {
    version: "3.32.0",
    date: "2026-09-25",
    changed: [
      "The bill of material groups parts the way the stock is bought: one profile and size with its cut lengths listed under it (L 45×45×5 — 4500 mm, 740 mm × 2), with the group's pieces, metres, weight and cost summed; sheet goods by thickness — Plate 10 mm, Sheet 5 mm — with each piece's width × length. Different grades stay apart. Weight by part and the part tabs follow the groups: every L 45×45×5 sits under one tab, with a row under it to pick the cut",
      "On the desk the answer column and the breakdown now share the width and shrink together, instead of the breakdown keeping a fixed width and squeezing the left side. The part sheet keeps its drawing beside the ledger on narrower windows, and the drawing is smaller in the phone sheet so the figures start higher",
    ],
    fixed: [
      "A token of an earlier item on a + line can be edited: tap the item, tap the token and it opens for editing in place (Enter keeps it, Esc cancels, empty removes it). Before, the token only moved to the end of its item and nothing became editable",
      "A + added by mistake can be taken back: backspace on the empty item removes it, the + before an empty item has its own ×, and every finished item's chip has an × that removes the whole item",
      "A click on the empty space of the desk command line no longer edits its first chip",
    ],
    changed_bs: [
      "Specifikacija materijala grupiše dijelove onako kako se materijal nabavlja: isti profil i dimenzija s dužinama rezanja ispod (L 45×45×5 — 4500 mm, 740 mm × 2), sa zbirom komada, metara, težine i cijene grupe; limovi i ploče po debljini — Ploča 10 mm, Lim 5 mm — sa širinom × dužinom svakog komada. Različiti kvaliteti ostaju odvojeni. Masa po dijelu i kartice dijelova prate grupe: svaki L 45×45×5 je pod jednom karticom, s redom ispod za izbor dužine",
      "Na desktopu kolona s rezultatom i obračun dijele širinu i smanjuju se zajedno, umjesto da obračun zadrži fiksnu širinu i stisne lijevu stranu. List dijela zadržava crtež pored tabele i na užim prozorima, a crtež je manji na telefonu pa brojevi počinju više",
    ],
    fixed_bs: [
      "Token ranije stavke u liniji s + može se urediti: dodirnite stavku, pa token i on se otvara za uređivanje na mjestu (Enter potvrđuje, Esc odustaje, prazno uklanja). Ranije se token samo pomjerao na kraj stavke i ništa se nije moglo urediti",
      "Greškom dodan + može se vratiti: backspace na praznoj stavci je uklanja, + ispred prazne stavke ima svoj ×, a čip svake završene stavke ima × koji uklanja cijelu stavku",
      "Klik na prazan dio komandne linije na desktopu više ne uređuje njen prvi čip",
    ],
  },
  {
    version: "3.31.0",
    date: "2026-09-24",
    changed: [
      "The breakdown is a ledger sheet. On the desk it takes most of the page and starts right under the command line — the suggestions move to the head of the answer column. The drawing, section properties and nearby sizes sit on the left; weight and cost share one table on the right, the group the headline shows first",
      "Every figure that scales with quantity shows one piece beside all of them (length, weight, subtotal, waste, VAT, total, mass band, sell price), and a basis column says what it was multiplied from: area × density for mass per metre, kg/m × length for the weight, weight × rate for the subtotal. A single piece keeps one column",
      "A multi-item line opens on a bill of material: length, pieces, kg/m, kg per piece, weight, share of the weight and cost for every part, one ruled total for both, the weight split by part and the cost built up from material, waste and VAT. A strip of tabs above it — Assembly, then each part — opens any part directly, and arrows step between parts",
      "The phone's breakdown is the same sheet in one column: no Weight/Cost tabs, the basis under each label, and the bill of material with weight over cost for each part",
    ],
    fixed: [
      "An unfinished part in an assembly's breakdown reads \"Unfinished item\" instead of a raw translation key",
    ],
    changed_bs: [
      "Obračun je sada list knjige. Na desktopu zauzima veći dio stranice i počinje odmah ispod komandne linije — prijedlozi prelaze na vrh kolone s rezultatom. Crtež, statičke karakteristike i slični profili su lijevo; težina i cijena dijele jednu tabelu desno, s grupom koju pokazuje glavni broj na vrhu",
      "Svaka vrijednost koja zavisi od količine prikazana je za jedan komad pored svih (dužina, težina, međuzbir, otpad, PDV, ukupno, raspon mase, prodajna cijena), a kolona osnove kaže od čega je izračunata: površina × gustoća za masu po metru, kg/m × dužina za težinu, masa × cijena za međuzbir. Jedan komad zadržava jednu kolonu",
      "Linija s više stavki otvara specifikaciju materijala: dužina, komadi, kg/m, kg po komadu, težina, udio u težini i cijena za svaki dio, jedan podvučen zbir za obje, masa po dijelu i struktura cijene: materijal, otpad i PDV. Traka kartica iznad — Sklop, pa svaki dio — otvara bilo koji dio direktno, a strelice prelaze između dijelova",
      "Obračun na telefonu je isti list u jednoj koloni: bez kartica Težina/Cijena, osnova ispod svake oznake, a specifikacija materijala prikazuje težinu iznad cijene za svaki dio",
    ],
    fixed_bs: [
      "Nedovršen dio u obračunu sklopa prikazuje \"Nedovršena stavka\" umjesto sirovog ključa prijevoda",
    ],
  },
  {
    version: "3.30.0",
    date: "2026-09-23",
    added: [
      "Section properties for every standard size (129): Iy, Wel,y, Wpl,y and iy on the strong axis, the same on the weak axis, folded under \"Section properties\" in the breakdown on the phone and the workspace — off by default, turned on in Settings › Calculation. Every figure is transcribed from a named table — the ArcelorMittal Sections and Merchant Bars 2024-1 catalogue for IPE, IPN, HEA, HEB, HEM, UPN and UPE, a DIN EN 10055 table for tees — and the breakdown names the source and page. Radii of gyration are derived as √(I/A) rather than copied, because the catalogue truncates them",
    ],
    changed: [
      "The breakdown is two ledgers, Weight and Cost, each ending in a ruled total — the same on the phone and in the desk's rail. It opens on whichever figure the headline shows",
      "On a multi-item line the breakdown lists the parts: what each weighs or costs, its share of the weight, and a ruled total for the whole. A part opens into its own ledger; on the desk a Whole assembly / Part switch does the same",
      "Where the numbers come from — section area, density, formula, the standard and dataset — is folded under \"How it's calculated\" instead of sitting among the results",
      "The desk no longer repeats kg/m, per piece, total weight and total cost in a row under the headline. On a multi-item line that row described one part under a number that summed them all",
      "The cross-section drawing in the breakdown dimensions every standard section again — web tw, flange tf and root radius R on IPE, IPN, HEA, HEB, HEM, UPN and UPE — now that they come from the catalogue instead of estimated proportions. HEM sections are drawn at their true depth (an HE 100 M is 120 mm deep)",
    ],
    fixed: [
      "Removed nine tees that are not EN 10055 sections (T 45, T 70×7, T 80×8, T 90, T 100×10, T 110, T 120×12, T 130, T 140×14). The five standard tees, T 30 to T 60, remain. A saved part that used one of the nine keeps its stored weight but no longer loads into the command line",
    ],
    added_bs: [
      "Statičke karakteristike za svaki standardni profil (129): Iy, Wel,y, Wpl,y i iy za jaču osu, isto za slabiju, sklopljeno pod \"Statičke karakteristike\" u obračunu na telefonu i u radnom prostoru — isključeno po zadanom, uključuje se u Postavkama › Obračun. Svaka vrijednost je prepisana iz imenovane tabele — ArcelorMittal Sections and Merchant Bars 2024-1 za IPE, IPN, HEA, HEB, HEM, UPN i UPE, tabela DIN EN 10055 za T profile — a razrada navodi izvor i stranicu. Poluprečnici inercije se računaju kao √(I/A) umjesto da se prepisuju, jer ih katalog skraćuje",
    ],
    changed_bs: [
      "Obračun su dvije knjige, Težina i Cijena, svaka završava podvučenim zbirom — isto na telefonu i u desnoj koloni na desktopu. Otvara se na vrijednosti koju pokazuje glavni broj",
      "Na liniji s više stavki obračun navodi dijelove: koliko svaki teži ili košta, njegov udio u težini i podvučen zbir za cjelinu. Dio se otvara u vlastitu knjigu; na desktopu isto radi prekidač Cijeli sklop / Dio",
      "Odakle brojevi dolaze — površina presjeka, gustoća, formula, standard i skup podataka — sklopljeno je pod \"Kako je izračunato\" umjesto da stoji među rezultatima",
      "Desktop više ne ponavlja kg/m, po komadu, ukupnu težinu i ukupnu cijenu u redu ispod glavnog broja. Na liniji s više stavki taj red je opisivao jedan dio ispod broja koji ih sabira sve",
      "Crtež presjeka u razradi ponovo kotira svaki standardni profil — debljinu rebra tw, pojasa tf i radijus R na IPE, IPN, HEA, HEB, HEM, UPN i UPE — jer sada dolaze iz kataloga umjesto procijenjenih proporcija. HEM profili se crtaju u stvarnoj visini (HE 100 M je visok 120 mm)",
    ],
    fixed_bs: [
      "Uklonjeno devet T profila koji nisu presjeci po EN 10055 (T 45, T 70×7, T 80×8, T 90, T 100×10, T 110, T 120×12, T 130, T 140×14). Pet standardnih T profila, od T 30 do T 60, ostaje. Sačuvani dio s jednim od njih zadržava sačuvanu masu, ali se više ne učitava u komandnu liniju",
    ],
  },
  {
    version: "3.29.0",
    date: "2026-09-23",
    added: [
      "Sync runs by itself. It used to run only while Settings was open, so a part saved and closed stayed on that device until Settings was opened again; the engine now lives for the whole app — it syncs about a second after each change, when the app opens, when the tab comes back, when the network returns, and every three minutes while the tab is visible",
      "Shop defaults sync across devices: default rate and unit, currency, waste, VAT, default grade, margin, mass tolerance, length-unit fallback, headline number and paint defaults. Newer wins. A fresh device adopts what Drive holds; one you had already tuned keeps its own. Theme and haptics stay per device",
      "A small red mark on the Settings button when sync needs you — to sign in to Google again, or to enter the passphrase on this device. Settings then opens on the sync card. Syncing, offline and retrying stay silent",
    ],
    changed: [
      "The price book merges grade by grade across devices instead of the newer book replacing the other whole: change steel on the phone and stainless on the laptop and both rates survive. A rate you remove stays removed rather than coming back from a device that still had it",
      "The passphrase is typed into the sync card, twice on first connect, with a show toggle — not into a browser prompt. On a second device a wrong passphrase is caught before anything is merged, with a field to enter the right one; Drive is never overwritten from that screen",
      "The sync card says where things stand in words — \"Synced 4 minutes ago\", \"Offline — changes will sync when you're back online\" — instead of the last pull's timestamp",
    ],
    fixed: [
      "The sync passphrase is no longer stored in plain text. It used to sit in localStorage, readable by any script on the page and by anyone with the browser profile; it is now kept only as a non-extractable key in IndexedDB that the browser can use but never reveal. Existing devices convert on their next sync, with nothing to re-enter, and disconnecting forgets the key",
      "An expired or revoked Google sign-in asks you to sign in again instead of showing a raw token error on every attempt. Google's `invalid_grant` did not match the old check, so the app stayed \"connected\" and failed forever",
      "Network blips and Google outages retry on their own with backoff (30 s up to 15 min) instead of parking sync in an error state",
      "A Drive change cursor that expired no longer breaks every pull; the server lists the folder again and carries on",
      "Two open tabs no longer sync at the same moment and create duplicate Drive files for a new part, and an edit made while a sync was in flight is no longer left for the next one",
    ],
    added_bs: [
      "Sinhronizacija radi sama. Ranije je radila samo dok su Postavke bile otvorene, pa je sačuvan dio ostajao na tom uređaju dok se Postavke ponovo ne otvore; sada radi za cijelu aplikaciju — oko sekundu nakon svake promjene, pri otvaranju aplikacije, povratku na karticu, povratku mreže i svake tri minute dok je kartica vidljiva",
      "Postavke radionice se sinhronizuju između uređaja: zadana cijena i jedinica, valuta, otpad, PDV, zadani kvalitet, marža, tolerancija mase, zadana jedinica dužine, glavna brojka i zadane vrijednosti boje. Novije pobjeđuje. Novi uređaj preuzima ono što je na Driveu; onaj koji ste već podesili zadržava svoje. Tema i vibracija ostaju po uređaju",
      "Mala crvena oznaka na dugmetu Postavke kad sinhronizacija treba vas — ponovna prijava na Google ili unos lozinke na ovom uređaju. Postavke se tada otvaraju na kartici sinhronizacije. Sinhronizacija u toku, van mreže i ponovni pokušaji ostaju tihi",
    ],
    changed_bs: [
      "Cjenovnik se između uređaja spaja po kvalitetu umjesto da noviji cjenovnik zamijeni drugi u cijelosti: promijenite čelik na telefonu i inoks na laptopu i obje cijene ostaju. Uklonjena cijena ostaje uklonjena umjesto da se vrati s uređaja koji ju je još imao",
      "Lozinka se unosi u karticu sinhronizacije, dvaput pri prvom povezivanju, uz prikaz lozinke — ne u prozor preglednika. Na drugom uređaju pogrešna lozinka se otkrije prije ikakvog spajanja, uz polje za ispravnu; Drive se s tog ekrana nikad ne prepisuje",
      "Kartica sinhronizacije kaže stanje riječima — \"Sinhronizovano prije 4 minute\", \"Van mreže — promjene će se sinhronizovati kad se vratite na mrežu\" — umjesto vremena zadnjeg preuzimanja",
    ],
    fixed_bs: [
      "Lozinka za sinhronizaciju se više ne čuva kao običan tekst. Ranije je stajala u localStorage, čitljiva svakoj skripti na stranici i svakome s pristupom profilu preglednika; sada se čuva samo kao neizvoziv ključ u IndexedDB koji preglednik može koristiti, ali ga nikad ne otkriva. Postojeći uređaji se prebacuju pri sljedećoj sinhronizaciji bez ponovnog unosa, a prekid veze briše ključ",
      "Istekla ili opozvana Google prijava traži ponovnu prijavu umjesto sirove greške tokena pri svakom pokušaju. Googleov `invalid_grant` nije odgovarao staroj provjeri, pa je aplikacija ostajala \"povezana\" i zauvijek padala",
      "Prekidi mreže i ispadi Googlea se sami ponovo pokušavaju s odgodom (30 s do 15 min) umjesto da sinhronizaciju ostave u grešci",
      "Istekli Drive kursor promjena više ne ruši svako preuzimanje; server ponovo izlista folder i nastavlja",
      "Dvije otvorene kartice se više ne sinhronizuju istovremeno i ne prave duple Drive datoteke za novi dio, a izmjena napravljena tokom sinhronizacije više ne čeka sljedeću",
    ],
  },
  {
    version: "3.28.0",
    date: "2026-09-22",
    fixed: [
      "The page no longer reloads itself half a second after the first visit — and mid-session after every deploy. The service worker's first install fired `controllerchange`, and the handler reloaded unconditionally; it was meant only for a user-requested update, and now is",
      "The PWA banners (offline, update, ready) stack above the app instead of beside it. As flex-row siblings they squeezed the phone shell to 242 of 390 px for as long as they showed — permanently while offline. The five-second \"ready for offline\" notice floats over the top edge so nothing shifts under a pressed finger",
      "Hollow sections (SHS/RHS) follow EN 10219-2 corner geometry. The sharp-corner box formula overstated the catalog mass by 4–6% while citing EN 10219 as its reference — SHS 40×40×3 read 3.49 kg/m against a catalog 3.30, RHS 100×50×4 read 8.92 against 8.59. The formula label and the FAQ say what is subtracted and why",
      "Typing a decimal comma on the desktop bar no longer splits the line: `hea120 6,5m` became `hea120 6, 5m` and an \"Assembly · 2 parts\" that never computed, because the comma was read as a cut-list boundary at the keystroke before its next digit arrived. Pasted and shared lines had always worked",
      "Six standard sizes the QA benchmark had held back as unsettled are corrected against EN tables: IPN 120 (14.2 cm²), IPN 320 (77.7 cm²), HEM 140 (80.56 cm²), HEM 260 (219.6 cm²), T 30×4 (2.26 cm²), T 40×5 (3.77 cm²). All 138 EN sizes are now in the ≤0.5% gate; DATASET_VERSION 2026.09.3",
      "A token the parser dropped is named beside the result instead of only tinting its chip amber. `hea120 6m x2.5` priced one piece and said nothing about the `x2.5`; it now says \"Didn't understand x2.5\" under the figure, and the chip's tooltip carries the same note",
      "Section drawings no longer print solved proportions as dimensions. HEA 120 was labelled tf 8.4 / tw 5.6 / R8.8 against a catalog 8 / 5 / 12, and HEM 200 was drawn 200×200 when it is 220×206. HEA heights below 200 and every HEM outline now follow EN 10365; web, flange and fillet still shape the sketch but are unlabelled until the table values ship. Tees keep theirs (EN 10055: tf = tw = t, r₁ = t)",
      "A converted length no longer leaks floating point: `hea120 6ft` printed \"1.8288000000000002 m\". Lengths show at most three decimals, and kg/m rounds the same way the headline does — 14.915 kg/m read 14.92 kg in the hero and 14.91 kg/m under it",
      "Mobile discovery tiles: the profile codes measured 4.4:1 contrast on 18 chips (needs 4.5), one code sat at 9 px, and the Angle chip was 23 px wide. Codes are the secondary ink now, at 11 px, on chips at least 44×32",
      "The keypad's symbol keys have spoken names — ×, ., ↵ and the two unit keys read as \"multiplication sign\", \"return symbol\" and \"mm black down-pointing triangle\", and the hold-for-more menus were invisible to assistive tech. The suggestion strip is one focusable, labelled stop so a keyboard can scroll it",
    ],
    changed: [
      "Money that comes from the seeded €1.20/kg says so in weight mode too. The cell reads \"EST. COST @ €1.20/kg (DEFAULT)\" in the secondary ink, the equation line carries \"(default rate)\", and Copy summary appends it to the rate row — the qualifier used to appear in price mode only, so the default surface showed \"TOTAL COST € 286.44\" unasked",
      "The breakdown shows what makes a result traceable: section area, the formula, the standard it was read from and the dataset version — the engine had always returned them — plus a \"How is this calculated?\" link to the FAQ",
      "A bare number under 100 mm on a long product says how it was read and offers the metre form: `hea120 6` still computes 6 mm (millimetres stay the default unit), but the line now reads \"\\\"6\\\" read as 6 mm · Did you mean 6m?\"",
      "The workspace's empty state drops the four dashed cells and two disabled buttons that stood in for an answer, as the phone already did; the profile tiles take the room",
      "One whole-pixel type scale. Twenty-one arbitrary sizes including 9, 9.5, 10.5, 11.5, 12.5, 13.5 and 14.5 px collapse to 10–17 px; nothing renders under 10 px",
      "Letter-pad keys are 40 px tall (were 36); the number pad stays at 44",
      "The home page title names what the app is (\"Metal Weight & Price Calculator (EN profiles)\") instead of just the brand; /qa is in the sitemap; Saved, Projects and Settings — client-only shells — are noindex; the site sends nosniff, referrer, frame and permissions headers",
    ],
    fixed_bs: [
      "Stranica se više ne učitava ponovo pola sekunde nakon prve posjete — ni usred rada nakon svakog deploya. Prva instalacija service workera pokretala je `controllerchange`, a rukovalac je bezuslovno učitavao ponovo; bio je namijenjen samo ažuriranju na zahtjev korisnika, i sada to i jeste",
      "PWA baneri (offline, ažuriranje, spremno) slažu se iznad aplikacije umjesto pored nje. Kao flex-row susjedi stiskali su telefonsku ljusku na 242 od 390 px dok su bili vidljivi — trajno u offline režimu. Petosekundna obavijest \"spremno za offline\" lebdi preko gornjeg ruba pa se ništa ne pomiče pod pritisnutim prstom",
      "Šuplji profili (SHS/RHS) prate geometriju uglova po EN 10219-2. Formula s oštrim uglovima precjenjivala je katalošku masu za 4–6% dok je navodila EN 10219 kao referencu — SHS 40×40×3 pokazivao je 3,49 kg/m naspram kataloških 3,30, RHS 100×50×4 8,92 naspram 8,59. Oznaka formule i FAQ kažu šta se oduzima i zašto",
      "Kucanje decimalnog zareza u desktop traci više ne cijepa liniju: `hea120 6,5m` postajalo je `hea120 6, 5m` i \"Sklop · 2 dijela\" koji se nikad nije izračunao, jer je zarez pročitan kao granica liste rezanja prije nego što je stigla sljedeća cifra. Zalijepljene i podijeljene linije su uvijek radile",
      "Šest standardnih veličina koje je QA provjera držala kao neriješene ispravljeno je prema EN tablicama: IPN 120 (14,2 cm²), IPN 320 (77,7 cm²), HEM 140 (80,56 cm²), HEM 260 (219,6 cm²), T 30×4 (2,26 cm²), T 40×5 (3,77 cm²). Svih 138 EN veličina sada je unutar ≤0,5%; DATASET_VERSION 2026.09.3",
      "Token koji parser odbaci imenovan je pored rezultata, a ne samo obojen u žuto. `hea120 6m x2.5` obračunavao je jedan komad bez riječi o `x2.5`; sada ispod brojke stoji \"Nije razumljivo x2.5\", a čip nosi istu napomenu",
      "Crteži presjeka više ne ispisuju izračunate proporcije kao dimenzije. HEA 120 imao je oznake tf 8,4 / tw 5,6 / R8,8 naspram kataloških 8 / 5 / 12, a HEM 200 bio je nacrtan 200×200 dok je zapravo 220×206. Visine HEA ispod 200 i sve HEM konture sada prate EN 10365; rebro, pojas i zaobljenje i dalje oblikuju skicu, ali bez oznaka dok tablične vrijednosti ne stignu. T profili zadržavaju svoje (EN 10055: tf = tw = t, r₁ = t)",
      "Pretvorena dužina više ne propušta pokretni zarez: `hea120 6ft` ispisivao je \"1.8288000000000002 m\". Dužine imaju najviše tri decimale, a kg/m zaokružuje jednako kao glavna brojka — 14,915 kg/m čitalo se 14,92 kg gore i 14,91 kg/m ispod",
      "Mobilne pločice profila: kodovi su imali kontrast 4,4:1 na 18 čipova (potrebno 4,5), jedan kod je bio 9 px, a čip Angle širok 23 px. Kodovi su sada sekundarne boje, 11 px, na čipovima od najmanje 44×32",
      "Simbolni tasteri tastature imaju izgovorljiva imena — ×, ., ↵ i dva tastera jedinica čitala su se kao \"znak množenja\", \"simbol povratka\" i \"mm crni trokut\", a meniji na držanje bili su nevidljivi pomoćnoj tehnologiji. Traka prijedloga je jedna fokusabilna, označena stanica koju tastatura može pomicati",
    ],
    changed_bs: [
      "Novac koji dolazi iz zadanih 1,20 €/kg kaže to i u režimu mase. Polje glasi \"PROCJENA @ €1.20/kg (ZADANO)\" sekundarnom bojom, linija jednačine nosi \"(zadana cijena)\", a Kopiraj sažetak dodaje to u red cijene — oznaka se prije pojavljivala samo u režimu cijene, pa je zadani ekran pokazivao \"UKUPNA CIJENA € 286,44\" bez pitanja",
      "Detalji pokazuju ono što rezultat čini provjerljivim: površinu presjeka, formulu, standard iz kojeg je pročitana i verziju skupa podataka — motor ih je uvijek vraćao — plus link \"Kako se ovo računa?\" na FAQ",
      "Goli broj ispod 100 mm na dugom proizvodu kaže kako je pročitan i nudi metarski oblik: `hea120 6` i dalje računa 6 mm (milimetri ostaju zadana jedinica), ali linija sada glasi \"\\\"6\\\" pročitano kao 6 mm · Mislili ste 6m?\"",
      "Prazno stanje radnog prostora izbacuje četiri polja s crticama i dva onemogućena dugmeta koja su stajala umjesto odgovora, kao što je telefon već učinio; pločice profila dobijaju prostor",
      "Jedna skala pisma u cijelim pikselima. Dvadeset i jedna proizvoljna veličina uključujući 9, 9,5, 10,5, 11,5, 12,5, 13,5 i 14,5 px svodi se na 10–17 px; ništa se ne prikazuje ispod 10 px",
      "Tasteri slova visoki su 40 px (bili 36); numerička tastatura ostaje na 44",
      "Naslov početne stranice imenuje šta aplikacija jeste (\"Kalkulator mase i cijene metala (EN profili)\") umjesto samo brenda; /qa je u sitemapu; Sačuvano, Projekti i Postavke — samo klijentske ljuske — su noindex; sajt šalje nosniff, referrer, frame i permissions zaglavlja",
    ],
  },
  {
    version: "3.27.0",
    date: "2026-09-19",
    changed: [
      "Clean-slate discovery cards provide instant 1-tap access to all 20 profile options grouped by product family (Beams & Structural, Plates & Sheets including chequered plate CHQ, Tubes & Pipes, and Bars & Sections), with single-row monospace codes",
      "Editing a library entry is a button on its row, not an item in a menu, and it is called Edit. It was \"Rename, notes and tags\", then briefly \"Edit name, labour & hardware\" — both of them a list of fields where a verb belonged",
      "The entry editor fits a phone. The category select was showing \"Main Structure / G\", a hardware line gave its name about 90px and its price about the same, notes took a quarter of the screen before the fields a project reads came into view, and Save was below the fold. Category and labour get a row each, a cost line puts its name on one line and its price on the next, and Save and Cancel are pinned",
      "A library row on a phone puts its actions on a second line. Four of them beside a name left the name reading \"HEA …\"",
      "An assembly's labour hours and hardware are edited where its name is, and the menu that opens it says so. They used to live in a template manager buried inside a project; for a while after that they were behind an item called \"Rename, notes and tags\", which named none of them",
      "The mobile breakdown carries three controls instead of nine. It was three rows of buttons with \"Copy summary\" drawn twice, and both \"Save\" and \"+ Project\" leading to the same save control — which is now simply there, the same one the calculator has. Copy value, Share link, Compare and New moved into the overflow beside it",
      "Taking an assembly from the library to a project asks how many. It always added exactly one, while the project's own \"+ Assembly\" offered a count — the same act, two answers depending on which door you used",
      "Both doors now land the same way: one project item per cut, tagged with the assembly's name. From the library it used to arrive as a single rolled-up row whose cuts could not be edited",
      "The five standards that shipped with the app are gone. They were a template collection's built-ins, and keeping them meant a library that was never empty, no empty state to teach the Save button with, a \"Standards\" filter, a restore-all affordance and counts that had to be split in two to stay honest. The library holds what you put in it",
      "\"Template\" is not a word the app uses any more. There is one library, and the thing you take from it into a project is an assembly — the picker, the save dialog and every label say so",
      "The assembly picker knows which of its two jobs it is doing: \"Insert an assembly\" into the project you are in, or \"Start from an assembly\" when it is making one. In the second the name field names the project, which it used to collect and then ignore",
      "On a phone the save control takes the action row and the rest are icons. Four equal buttons left the one control with words on it about 60px to say them in, and \"Save\" came out as a bookmark and the letter S",
      "A pristine phone screen leads with the profile tiles. They used to queue below a hero full of placeholder dashes — a mode switch, a \"—\", a \"—/pc\" strip and four disabled buttons — which left them about enough room for their own heading",
      "One save control, not four. A bookmark toggle, an \"Add to project\" button and a \"Save to…\" item hidden in an overflow menu all looked like saving and all meant different things — and the phone arranged the same three differently again. There is one split button now, the same on both surfaces: it says in words what it will do (\"Add to Gate job\", or \"Save\"), and its caret opens everywhere else",
      "The destination picker is one list. It used to ask what kind of thing first — four rows, each with its own nested list — then which one: two steps on a phone, a rail beside a scroller on a desktop. Now every project and every library entry is in one flat list, newest first, one press to file. Type to filter, arrow keys and Enter to drive it, and the search field has focus when it opens",
      "The app remembers which job you are working out of. File something into a project and the calculator's primary action names that project until you file somewhere else — including after turning a session tape into one",
      "Parts, assemblies and templates are one library. A template was a multi-part saved entry in a store of its own, with its own picker and its own editor buried inside a project. Now an assembly in the library is what you drop into a project, and there is one place to rename, re-cost and delete one",
      "The material order is a tab of the project, beside Items and Cut plan. \"What do I need to buy\" was a chip inside the cut-plan tab — three levels down, behind a question it is not a sub-question of",
      "The session tape carries the same weight on both surfaces: the phone's ribbon has \"save as project\" on it rather than two taps inside a sheet, and opening the tape is the whole left side of the row",
      "The phone's navigation matches the workspace's. One bookmark glyph used to stand for Parts, Projects, Compare and the session tape at once",
      "The standards that ship with the app are in the library, under a chip of their own, rather than only inside a dialog inside a project. Removing one can be undone, which nothing offered before"
    ],
    added: [
      "Command bar prompt displays an orange profile shape glyph (including distinct U channel, I-beam, H-beam, and T shapes) matching the active profile",
      "The visual profile tiles are on the phone — the surface with no text field at all, and the one most likely to be held by someone who has never typed `hea120` in their life",
      "An assembly carries the trade, the labour hours and the hardware a project inherits from it, editable where the assembly itself is edited",
      "A `+`-joined line files every cut into a project. It used to file only the one being typed, so two thirds of a three-item line went missing without a word"
    ],
    fixed: [
      "Discovery tiles now enter clean profile aliases without trailing spaces so sizes and dimensions can be typed immediately",
      "The ⋯ on a library row announced itself with the entry's name, which is also what the row's own open button is called — two controls, one name, side by side",
      "A ⋯ menu opened while a scroll was still settling closed again the instant it appeared — which on a phone is what tapping one near the bottom of a sheet does. It follows its row now, and only closes when that row leaves the screen",
      "An assembly taken from the library to a project arrived without the labour hours, hardware costs and trade it carries. The project's own picker had always brought them",
      "Sending a saved part into a saved assembly appended whatever happened to be on the command bar instead of the part",
      "The end-to-end suite is green again. Fourteen tests — every accessibility scan among them — waited for a result on a screen that stopped seeding one in 3.26, so axe had not actually run on any surface since",
      "A multi-cut line saved from the picker was named after whichever cut the caret was on — \"hea140 3m + plt200x160x12 x2\" came out as \"Plate 200×160×12\". It is named after the cut that leads it now, plus how many more",
      "The assembly picker says what fills it when the library is empty, rather than opening blank",
      "The session row let its total draw over the button beside it on a phone, instead of giving way",
      "Assembly templates were never synced. The store marked itself dirty and uploaded nothing, so a template written on one device never reached another. They ride along with the library now",
      "Adding a cut to a saved part records that it is an assembly, so removing a part again does not quietly turn it back into a single part",
      "On a phone, opening a share link flashed the profile tiles for a frame before the line arrived",
      "The session ribbon grew as the tape filled, pushing the answer up the screen while you worked",
      "Overlays opened with focus on their close button — the one control nobody opens an overlay to use",
      "The end-to-end suite has been red since 3.26: nine tests waited for a result on a screen that stopped seeding one"
    ],
    changed_bs: [
      "Početne kartice profila pružaju brzi pristup za svih 20 profila grupisano po porodicama (nosači, limovi i ploče uključujući rebrasti lim CHQ, cijevi i šipke), sa kompaktnim jednorednim kodovima",
      "Uređivanje stavke biblioteke je dugme u njenom redu, ne stavka u meniju, i zove se Uredi",
      "Uređivač stavke sada stane na telefon: kategorija i sati rada dobijaju svaki svoj red, stavka troška ima naziv u jednom redu a cijenu u sljedećem, a Sačuvaj i Otkaži su prikvačeni",
      "Red biblioteke na telefonu stavlja svoje radnje u drugi red",
      "Sati rada i okov sklopa uređuju se tamo gdje i njegov naziv, a meni koji to otvara sada to i kaže",
      "Mobilni prikaz razrade nosi tri kontrole umjesto devet. Bila su tri reda dugmadi s „Kopiraj sažetak\" nacrtanim dvaput",
      "Prebacivanje sklopa iz biblioteke u projekat sada pita koliko komada. Prije je uvijek dodavalo tačno jedan, dok je „+ Sklop\" unutar projekta nudio količinu",
      "Oba puta sada završavaju isto: po jedna stavka projekta za svaki rez, označena nazivom sklopa",
      "Pet standarda koji su dolazili uz aplikaciju su uklonjeni. Biblioteka sadrži ono što u nju stavite",
      "„Šablon\" više nije riječ koju aplikacija koristi. Postoji jedna biblioteka, a ono što iz nje uzimate u projekat je sklop",
      "Izbornik sklopova zna koji od dva posla radi: „Ubaci sklop\" u otvoreni projekat ili „Počni od sklopa\" kada pravi novi. U drugom slučaju polje za naziv imenuje projekat",
      "Na telefonu kontrola za čuvanje zauzima red radnji, a ostalo su ikone. Četiri jednaka dugmeta ostavljala su jedinoj kontroli s riječima oko 60px, pa je „Sačuvaj\" ispalo kao oznaka i slovo S",
      "Prazan ekran telefona počinje pločicama profila. Prije su bile stisnute ispod zaglavlja punog praznih crtica",
      "Jedna kontrola za čuvanje umjesto četiri. Prekidač oznake, dugme „Dodaj u projekat\" i stavka „Sačuvaj u…\" skrivena u meniju — sve je izgledalo kao čuvanje i sve je značilo nešto drugo. Sada postoji jedno dugme, isto na oba ekrana: riječima kaže šta će uraditi („Dodaj u Kapija\" ili „Sačuvaj\"), a strelica otvara sve ostalo",
      "Izbor odredišta je jedna lista. Prije se prvo pitalo koja vrsta — četiri reda, svaki sa svojom ugniježđenom listom — pa tek onda koja tačno. Sada su svi projekti i sve stavke biblioteke u jednoj listi, najnovije prvo, jedan pritisak. Kucajte za filtriranje, strelice i Enter za kretanje",
      "Aplikacija pamti na kojem poslu radite. Nakon što nešto pošaljete u projekat, glavna akcija kalkulatora imenuje taj projekat dok ne pošaljete negdje drugdje",
      "Dijelovi, sklopovi i šabloni su jedna biblioteka. Šablon je bio višedijelna sačuvana stavka u vlastitom skladištu, sa vlastitim izborom i vlastitim uređivačem zakopanim u projektu",
      "Narudžba materijala je kartica projekta, uz Stavke i Plan rezanja, umjesto pločice unutar plana rezanja",
      "Traka sesije jednako je važna na oba ekrana: telefonska traka ima „sačuvaj kao projekat\" na sebi umjesto dva dodira unutar lista",
      "Navigacija na telefonu odgovara radnoj površini. Jedna ikona oznake je prije značila Dijelove, Projekte, Poređenje i traku sesije odjednom",
      "Standardi koji dolaze uz aplikaciju su u biblioteci, pod vlastitom pločicom, a ne samo unutar dijaloga u projektu. Uklanjanje se može poništiti"
    ],
    added_bs: [
      "Komandna linija prikazuje narandžastu ikonu profila (uključujući prepoznatljive U, I, H i T oblike) za aktivni profil",
      "Vizuelne pločice profila su na telefonu — ekranu koji uopšte nema tekstualno polje",
      "Sklop nosi djelatnost, sate rada i okov koje projekat nasljeđuje od njega, uredive tamo gdje se i sklop uređuje",
      "Linija spojena sa `+` šalje svaki rez u projekat. Prije je slala samo onaj koji se kuca"
    ],
    fixed_bs: [
      "Kartice profila unose čist alias bez razmaka na kraju kako bi se dimenzije mogle odmah unositi",
      "Dugme ⋯ u redu biblioteke predstavljalo se nazivom stavke, istim kojim se predstavlja i dugme za otvaranje tog reda",
      "Meni ⋯ otvoren dok se pomjeranje još smirivalo zatvarao bi se istog trena. Sada prati svoj red i zatvara se tek kada red napusti ekran",
      "Sklop prebačen iz biblioteke u projekat stizao je bez sati rada, troškova okova i djelatnosti koje nosi",
      "Slanje sačuvanog dijela u sačuvani sklop dodavalo je ono što je bilo u komandnoj traci umjesto samog dijela",
      "End-to-end testovi su ponovo zeleni. Četrnaest testova, među njima i svi testovi pristupačnosti, čekalo je rezultat na ekranu koji ga više ne postavlja",
      "Linija s više rezova sačuvana iz izbornika dobijala je naziv po rezu na kojem je bio kursor. Sada se imenuje po rezu koji je vodi, plus koliko ih još ima",
      "Dva ulaza u izbornik sklopova sakrivena su dok biblioteka nema nijedan sklop, umjesto da otvaraju prazan dijalog",
      "Red sesije je na telefonu dozvoljavao da ukupna težina prelazi preko dugmeta pored, umjesto da se skrati",
      "Šabloni sklopova se nikada nisu sinhronizovali — skladište se označavalo izmijenjenim, a ništa se nije slalo",
      "Dodavanje reza sačuvanom dijelu bilježi da je to sklop, pa ga uklanjanje dijela ne vraća tiho u običan dio",
      "Na telefonu je otvaranje dijeljene veze na trenutak prikazivalo pločice profila prije nego što stigne linija",
      "Traka sesije rasla je kako se punila i gurala odgovor prema vrhu ekrana",
      "Preklapajući prozori otvarali su se sa fokusom na dugmetu za zatvaranje",
      "End-to-end testovi bili su crveni od 3.26: devet testova čekalo je rezultat na ekranu koji ga više ne postavlja"
    ],
  },
  {
    version: "3.26.0",
    date: "2026-09-13",
    fixed: [
      "UPN 320 and UPE 300, 330, 360 and 400 were 7-15% light. Two independent checks — reconstruction from nominal EN dimensions, and published catalog mass — agreed against the stored figures, and a 12 m UPN 320 was being quoted 104 kg under",
      "The accuracy gate could not fail. For every EN profile its \"independent\" reference read the area straight back off the dataset it was checking, so a wrong catalog value passed forever. The reference is now published mass per metre, and the check covers 131 EN sizes instead of 8",
      "A pasted cut list lost every piece count. HEA120/6m/2 plus IPE200/4m/3 totalled 208.78 kg where the answer was 506.98 kg, and the line reported no problem — a bare number in the grammar is a length, and the quantity column was being read as a second one",
      "A comma-separated list quoted the wrong steel. In `hea120 6m x2, ipe200 4m x3` the quantity slot stayed open and the second item's x3 filled it, giving three HEA 120 and no IPE at all",
      "Every error blamed the profile size. A length or quantity out of range reported \"no such HEA 120 size\", sending you to edit the one token that was right",
      "Typing the app's own tee label back into it produced nonsense: `t100x100x10` read as size 100x10, length 0 and quantity 10",
      "`tube60.3x3.2` reported a mangled `No T size \"ube60.3x3.2\"` — any word starting with a profile letter was being read as that profile",
      "A quantity of 2.5 pieces was accepted and priced",
      "Paint area shared its rounding with cross-section area, so setting dimensions to whole numbers turned 0.75 m² into 1 m²",
      "A second rate on a line overrode the first, while a second length or grade was ignored — the same situation resolved two opposite ways",
      "On a phone, opening Parts, Projects or Settings by link showed the calculator instead, while the tab title said otherwise",
      "Muted text failed contrast in both themes, and the LIVE badge and two controls sat under the minimum readable and tappable sizes",
      "REFINE stayed in English in the Bosnian interface — the translation existed and was never reached",
      "Expanded metal cited a hydrogen-embrittlement testing standard, and corrugated sheet asked for cover width while its formula wanted developed width, understating mass by 5-15%",
      "Equal-leg angle parsing with two dimensions (`l50x5 6m`) previously assigned thickness to `legB`, causing geometry rejection. Now correctly sets equal legs `legA = 50`, `legB = 50`, `thickness = 5`",
      "Tee profile suggestion chip `100x11` corrected to EN 10055 standard catalog size `100x10`",
      "IPN 80 cross-section area updated to 758 mm² (catalog mass 5.95 kg/m per EN 10024 / DIN 1025-1); benchmark coverage updated and DATASET_VERSION bumped to 2026.09.2",
      "Breakdown rows preserve precision for small volumes in cubic metres (<0.001 m³) rather than truncating to 0.0000 m³",
      "Plates and sheets display mass per area (kg/m²) in breakdown and glance cards rather than linear mass per metre",
      "Mobile keypad Tweak pulls the active length token and clears it with a trailing space so typing immediately sets a new length instead of appending dead shadowed tokens",
      "Service Worker stale-while-revalidate fetch handler catches offline network failures and returns 503 instead of a null Promise causing TypeError",
      "Dark mode --muted-faint contrast lifted to #958f85 (>4.6:1 WCAG AA), token-chip delete touch target expanded, and hero breakdown button given accessible dialog attributes",
      "Template scaling multiplies piece counts rather than scaling cut lengths, preserving individual part lengths so the 1D cut optimizer nests parts accurately without oversized bar rejections",
      "Material orders, cut groups, and supplier RFQ exports distinguish cross-section dimensions (e.g. Angle 50x50x5, Flat Bar 40x5, SHS 40x40x3) instead of grouping distinct profiles under generic family labels"
    ],
    added: [
      "A note when a profile is not ordinary stock in the material you picked. Stainless EN sections are real but laser-welded to order, and aluminium is not rolled to steel section dimensions at all — both used to price as quietly as an S235 beam. Nothing is blocked: the mass is right either way, and the note points at the rate, which is where the real surprise is",
      "The decimal comma works everywhere. `hea120 6,5m` reads as 6.5 m — it used to fail silently while `@2,5/kg` worked",
      "The names people actually type now work: rd, round, pipe, tube, plate, sheet, flat, tee, angle — and al, alu and inox for the materials",
      "A phone can paste. The keypad shell had no text field at all, so a cut list or a query from a chat message could not be pasted on the device most likely to be holding one",
      "Shared links have a preview card, drawn in the app's own language with a worked example on it",
      "The QA page says how much of the dataset it actually covers, and names the sizes held back pending a catalog check",
      "Frequently Asked Questions (FAQ) guide for metal weight calculations with step-by-step formula explanations, workshop rules of thumb, cheatsheet, search, and an interactive calculation verifier",
      "Clean-slate onboarding with visual profile discovery tiles (Beams, Square Tubes, Rectangular Tubes, Round Pipes, Plates) enabling instant 3-tap calculations without typing, plus an optional 'Try demo' calculation chip",
      "Live mass preview feedback badge inside Project Detail's inline quick-add bar"
    ],
    changed: [
      "The headline figure is the weight until someone sets a rate. It used to open on a price computed from a placeholder rate nobody had entered, in the same type as the measured weight beside it — and when the money is shown on a placeholder rate, the rate is now printed beside it",
      "On a phone the answer sits in the upper third rather than pinned to the top, using the empty band that ran down a third of the screen",
      "The suggestion strip fades on the right, where it scrolls, instead of only at the bottom",
      "Token chips separate their delete from their edit, so the two are no longer flush",
      "Every screen has a heading outline — the app had none at all, which left a screen reader nothing to navigate by",
      "The cutting optimisers load when their tab opens rather than before your first calculation, taking 80 kB off the first load",
      "Streamlined calculator action bar: consolidated 7 fragmented buttons into 3 primary intents (Copy Summary, Favorite toggle, Add to Project) and a tidy overflow menu",
      "Simplified save destination workflow directly focusing on Project selection and creation when adding to projects",
      "Project Detail's '+ Add Item' button now directly focuses the inline command bar instead of inheriting or redirecting to the background calculator"
    ],
    fixed_bs: [
      "UPN 320 i UPE 300, 330, 360 i 400 bili su 7-15% lakši. Dvije nezavisne provjere — rekonstrukcija iz nominalnih EN dimenzija i objavljena kataloška masa — složile su se protiv pohranjenih vrijednosti; 12 m UPN 320 nudio se 104 kg ispod stvarne mase",
      "Provjera tačnosti nije mogla pasti. Za svaki EN profil njena \"nezavisna\" referenca čitala je površinu direktno iz istog skupa podataka koji provjerava, pa je pogrešna kataloška vrijednost prolazila zauvijek. Referenca je sada objavljena masa po metru, a provjera pokriva 131 EN dimenziju umjesto 8",
      "Zalijepljena lista rezanja gubila je sve količine. HEA120/6m/2 plus IPE200/4m/3 davalo je 208,78 kg umjesto 506,98 kg, bez ijedne poruke — goli broj u gramatici je dužina, a kolona količine čitala se kao druga dužina",
      "Lista odvojena zarezima davala je pogrešan rezultat. U `hea120 6m x2, ipe200 4m x3` mjesto za količinu ostajalo je prazno i popunjavao ga je x3 iz druge stavke, dajući tri HEA 120 i nijedan IPE",
      "Svaka greška optuživala je dimenziju profila. Dužina ili količina izvan opsega prijavljivala je \"nema takve HEA 120 dimenzije\", upućujući vas da mijenjate jedini ispravan token",
      "Kucanje vlastite oznake T profila davalo je besmislicu: `t100x100x10` čitalo se kao dimenzija 100x10, dužina 0 i količina 10",
      "`tube60.3x3.2` prijavljivao je izobličeno `Nema T dimenzije \"ube60.3x3.2\"` — svaka riječ koja počinje slovom profila čitala se kao taj profil",
      "Količina od 2,5 komada bila je prihvaćena i obračunata",
      "Površina za farbanje dijelila je zaokruživanje s površinom presjeka, pa je postavljanje dimenzija na cijele brojeve pretvaralo 0,75 m² u 1 m²",
      "Druga cijena u liniji poništavala je prvu, dok se druga dužina ili klasa ignorisala — ista situacija rješavana na dva suprotna načina",
      "Na telefonu je otvaranje Dijelova, Projekata ili Postavki preko linka prikazivalo kalkulator, dok je naslov kartice govorio drugačije",
      "Prigušeni tekst nije zadovoljavao kontrast ni u jednoj temi, a LIVE oznaka i dvije kontrole bile su ispod minimalne čitljive i dodirljive veličine",
      "REFINE je ostajao na engleskom u bosanskom sučelju — prijevod je postojao i nikad se nije koristio",
      "Expanded metal je citirao standard za ispitivanje vodikove krhkosti, a valoviti lim je tražio pokrivnu širinu dok mu formula traži razvijenu, umanjujući masu za 5-15%",
      "Parsiranje ugaonog profila sa dvije dimenzije (`l50x5 6m`) ranije je dodjeljivalo debljinu za `legB`; sada ispravno postavlja jednake krakove `legA = 50`, `legB = 50`, `thickness = 5`",
      "Čip prijedloga za T profil `100x11` ispravljen na EN 10055 standardnu katalošku dimenziju `100x10`",
      "Površina presjeka za IPN 80 usklađena na 758 mm² (kataloška masa 5,95 kg/m po EN 10024 / DIN 1025-1); pokrivenost provjere ažurirana i DATASET_VERSION podignut na 2026.09.2",
      "Redovi raščlanjivanja zadržavaju preciznost za male zapremine u kubnim metrima (<0,001 m³) umjesto zaokruživanja na 0,0000 m³",
      "Ploče i limovi prikazuju masu po površini (kg/m²) u raščlanjivanju i brzim karticama umjesto linearne mase po metru",
      "Tipka 'Mijenjaj' na mobilnoj tastaturi povlači token dužine tako da kucanje odmah postavlja novu dužinu umjesto dodavanja nevažećih tokena",
      "Service Worker stale-while-revalidate rukovalac hvata mrežne greške bez interneta i vraća 503 umjesto null Promise-a koji je izazivao TypeError",
      "Poboljšan kontrast --muted-faint u tamnoj temi na #958f85 (>4,6:1 WCAG AA), povećana dodirna površina za brisanje čipova, te dodane pristupačne oznake dijaloga na dugme rezultata",
      "Skaliranje šablona množi broj komada umjesto dužine reza, čuvajući stvarne dužine pojedinačnih dijelova tako da 1D optimizator rezanja tačno uklapa profile bez grešaka prevelike dužine",
      "Narudžbenice materijala, grupe rezanja i RFQ upiti dobavljačima jasno navode dimenzije poprečnog presjeka (npr. Ugaonik 50x50x5, Plosnati 40x5, SHS 40x40x3) umjesto spajanja različitih profila pod opće nazive porodica"
    ],
    added_bs: [
      "Napomena kada profil nije uobičajeno skladišni u materijalu koji ste izabrali. Nehrđajući EN profili postoje ali se lasersko vare po narudžbi, a aluminij se uopšte ne valja u dimenzije čeličnih profila — oboje se ranije obračunavalo jednako tiho kao S235 nosač. Ništa nije blokirano: masa je tačna u svakom slučaju, a napomena upućuje na cijenu, gdje je pravo iznenađenje",
      "Decimalni zarez radi svuda. `hea120 6,5m` čita se kao 6,5 m — ranije je tiho otkazivao dok je `@2,5/kg` radio",
      "Nazivi koje ljudi zaista kucaju sada rade: rd, round, pipe, tube, plate, sheet, flat, tee, angle — te al, alu i inox za materijale",
      "Telefon može zalijepiti. Tastatura na ekranu nije imala nikakvo tekstualno polje, pa se lista rezanja ili upit iz poruke nisu mogli zalijepiti na uređaju koji ih najčešće drži",
      "Podijeljeni linkovi imaju sličicu za pregled, nacrtanu jezikom same aplikacije, s primjerom na njoj",
      "QA stranica kaže koliki dio skupa podataka zaista pokriva i imenuje dimenzije koje čekaju provjeru u katalogu",
      "Sekcija često postavljanih pitanja (FAQ) o proračunu težine metala sa korak-po-korak formulama, radioničkim pravilima, brzim pregledom, pretragom i interaktivnim provjerivačem formula",
      "Početni ekran čistog unosa sa vizuelnim karticama profila (Nosači, Kvadratne cijevi, Pravougaone cijevi, Okrugle cijevi, Limovi) koji omogućava izračun u 3 dodira bez kucanja, uz diskretno dugme za isprobavanje demo izračuna",
      "Prikaz trenutne mase u traci brzog dodavanja unutar detalja projekta"
    ],
    changed_bs: [
      "Glavni broj je masa dok neko ne postavi cijenu. Ranije se otvarao na cijeni izračunatoj iz zadane vrijednosti koju niko nije unio, istim pismom kao izmjerena masa pored nje — a kada se novac prikazuje po zadanoj cijeni, ta cijena je sada ispisana uz njega",
      "Na telefonu odgovor stoji u gornjoj trećini umjesto prikovan za vrh, koristeći praznu traku koja je zauzimala trećinu ekrana",
      "Traka prijedloga blijedi desno, gdje se i pomiče, a ne samo pri dnu",
      "Čipovi odvajaju brisanje od uređivanja, pa dvije mete više nisu spojene",
      "Svaki ekran ima strukturu naslova — aplikacija ih nije imala nijedan, pa čitač ekrana nije imao po čemu se kretati",
      "Optimizatori rezanja učitavaju se kad se otvori njihova kartica, a ne prije prvog računanja, čime prvo učitavanje gubi 80 kB",
      "Pojednostavljena traka akcija kalkulatora: 7 razbacanih dugmadi objedinjeno u 3 jasne akcije (Kopiraj sažetak, Spremi/Favorit, Dodaj u projekt) uz uredan padajući meni",
      "Pojednostavljen proces spremanja sa direktnim fokusom na odabir i kreiranje projekta pri dodavanju stavki",
      "Dugme '+ Stavka' u detaljima projekta sada direktno fokusira polje za brzi unos umjesto nasljeđivanja ili preusmjeravanja na pozadinski kalkulator"
    ],
  },
  {
    version: "3.25.0",
    date: "2026-09-07",
    changed: [
      "A new look across the whole app: warm paper instead of white cards, hairline rules instead of borders and shadows, square corners everywhere, and every number set in a monospaced face with tabular figures so values stop shifting sideways as they change",
      "Terracotta is now the only colour, and it marks one thing per screen — the figure that is the answer. Costs, projects and compare are ink; filled buttons are ink too, so nothing competes with the result",
      "Navigation moved from a row of tabs across the top to a 56px icon rail down the left edge, giving the calculator back the band of height the tabs were using",
      "Every workspace view now opens with the same compact header: its name in a serif, its state beside it, its actions on the right",
      "The command line is drawn with an ink edge instead of an accent glow, on the phone and on the desktop",
      "Lists and settings shed their card frames — rows are divided by rules, and the calculator's glance figures and the projects pipeline read as one band rather than four boxes",
      "The workspace rail reads its counts aloud: a screen reader now hears \"Parts 5\" where before it heard only \"Parts\""
    ],
    fixed: [
      "Monospaced text lost its tabular figures and picked up label letter-spacing — a broken CSS rule had merged it into the one below it"
    ],
    changed_bs: [
      "Novi izgled cijele aplikacije: toplo papirnato umjesto bijelih kartica, tanke linije umjesto okvira i sjena, uglovi bez zaobljenja, i svaki broj u monospace pismu s tabularnim ciframa da vrijednosti ne skaču ustranu dok se mijenjaju",
      "Terakota je sada jedina boja i označava jednu stvar po ekranu — broj koji je odgovor. Cijene, projekti i poređenje su u tinti; popunjena dugmad također, pa ništa ne konkurira rezultatu",
      "Navigacija je s reda kartica na vrhu prešla na traku ikona širine 56px uz lijevu ivicu, čime kalkulator vraća visinu koju su kartice zauzimale",
      "Svaki prikaz radne površine sada otvara isto sažeto zaglavlje: naziv u serifnom pismu, stanje pored njega, akcije desno",
      "Komandna linija je iscrtana ivicom u tinti umjesto sjajem u naglasnoj boji, i na telefonu i na računaru",
      "Liste i postavke su izgubile okvire kartica — redovi su odvojeni linijama, a brojevi kalkulatora i pregled projekata čitaju se kao jedna traka umjesto četiri kutije",
      "Traka radne površine izgovara svoje brojače: čitač ekrana sada čuje \"Parts 5\" tamo gdje je prije čuo samo \"Parts\""
    ],
    fixed_bs: [
      "Monospace tekst je izgubio tabularne cifre i pokupio razmak slova namijenjen oznakama — pokvareno CSS pravilo spojilo ga je s pravilom ispod"
    ]
  },
  {
    version: "3.24.0",
    date: "2026-09-03",
    added: [
      "Manage mode for assembly templates: a Browse / Manage toggle in the templates dialog, listing your own templates and the built-in EN standards with an editor bound to the selected row",
      "Edit a saved template in place: rename, re-categorise, rewrite the description, add or remove component cuts, step piece counts, and edit labour hours and hardware cost lines",
      "Add a component by command: type a cut the way you would anywhere else in the app (plt 200x160x12 x2 s235) to append it to a template",
      "Remove and restore standard EN templates: take standards you never use out of the picker, with a per-item Restore and Restore all, kept across reloads",
      "Duplicate any template into an editable copy: built-in standards stay read-only, duplicating one gives you a copy you can change",
      "Undo on a delete: removing a template or a standard raises a toast with Undo",
      "Add parts to a saved assembly by typing a cut: the same inline field on the expanded Parts card, no trip through the calculator, and a multi-item line appends every item at once",
      "Parts and assemblies in one list: the Parts / Assemblies / History tabs are replaced by an All / Parts / Assemblies chip, so nothing jumps between tabs as you work on it",
      "Use and Project as buttons on every row: adding a saved part or assembly to a project no longer hides in a hover-only icon row",
      "Save asks where the line goes: one tap still bookmarks a new part, and the control beside it offers a new part, an existing part, a new assembly, an existing assembly, or straight onto a project",
      "Assemblies can hold a single part, so you can start one and grow it",
      "One overlay for the whole app: every dialog and sheet now shares a shell that owns the backdrop, focus trap, Escape, header and footer, in four sizes",
      "Saving and adding to a project are one step: the project list opens inside the same overlay, with a field to create one on the spot"
    ],
    changed: [
      "Overlays are centred on a desktop and slide up from the bottom on a phone, everywhere, instead of each dialog deciding for itself",
      "The rename sheet no longer opens itself after saving a multi-item line — naming sits beside the option that creates the thing",
      "History left the Parts surface — it repeated the calculator's session tape, which now has the clear-all the phone was missing"
    ],
    added_bs: [
      "Način uređivanja šablona sklopova: prekidač Pregled / Uredi u dijalogu šablona, sa listom vlastitih šablona i ugrađenih EN standarda te uređivačem vezanim za izabrani red",
      "Uređivanje sačuvanog šablona: preimenovanje, promjena kategorije i opisa, dodavanje i uklanjanje rezova, promjena broja komada te uređivanje radnih sati i stavki troška okova",
      "Dodavanje komponente komandom: upišite rez kao i svugdje u aplikaciji (plt 200x160x12 x2 s235) da ga dodate u šablon",
      "Uklanjanje i vraćanje standardnih EN šablona: izbacite standarde koje ne koristite iz izbornika, uz pojedinačno Vrati i Vrati sve, sačuvano i nakon osvježavanja",
      "Dupliciranje bilo kojeg šablona u kopiju za uređivanje: ugrađeni standardi ostaju samo za čitanje, dupliciranjem dobijate kopiju koju možete mijenjati",
      "Vraćanje nakon brisanja: uklanjanje šablona ili standarda prikazuje poruku sa dugmetom Vrati",
      "Dodavanje dijelova u sačuvani sklop upisivanjem reza: isto polje na proširenoj kartici Dijelovi, bez odlaska u kalkulator, a linija sa više stavki dodaje sve odjednom",
      "Dijelovi i sklopovi u jednoj listi: kartice Dijelovi / Sklopovi / Historija zamijenjene su filterom Sve / Dijelovi / Sklopovi, pa ništa ne iskače iz liste dok radiš na tome",
      "Iskoristi i Projekat kao dugmad u svakom redu: dodavanje sačuvanog dijela ili sklopa u projekat više se ne krije u redu ikona koji se vidi tek na hover",
      "Čuvanje pita gdje linija ide: jedan dodir i dalje sprema novi dio, a dugme pored nudi novi dio, postojeći dio, novi sklop, postojeći sklop ili odmah projekat",
      "Sklop može imati samo jedan dio, pa ga možeš započeti i dograđivati",
      "Jedan prozor za cijelu aplikaciju: svi dijalozi i listovi sada dijele isti okvir koji nosi pozadinu, zadržavanje fokusa, Escape, zaglavlje i podnožje, u četiri veličine",
      "Čuvanje i dodavanje u projekat su jedan korak: lista projekata se otvara u istom prozoru, uz polje za kreiranje novog"
    ],
    changed_bs: [
      "Prozori su centrirani na desktopu i klize odozdo na telefonu, svugdje, umjesto da svaki dijalog odlučuje sam",
      "List za preimenovanje se više ne otvara sam nakon čuvanja linije sa više stavki — imenovanje stoji uz opciju koja stvara tu stvar",
      "Historija je uklonjena sa Dijelova — ponavljala je traku sesije u kalkulatoru, koja sada ima i brisanje svega koje je nedostajalo na telefonu"
    ],
    fixed: [
      "'Add a part' no longer disappears when the command bar is empty — with a line it folds that line in, without one it opens the field",
      "The 'added as a part' confirmation never appeared, because the add returned its result from inside a deferred React state updater",
      "Removing and reordering parts reported the wrong result for the same reason",
      "Creating a project and adding to it in one gesture reported failure, for the same reason again — project writes now fold synchronously",
      "The assembly badge said '1 parts' — both part counts now pluralise properly",
      "Two raw translation keys in the templates dialogs: the 'All categories' filter pill and the Category field label showed their key instead of their text"
    ],
    fixed_bs: [
      "'Dodaj dio' više ne nestaje kada je komandna traka prazna — sa linijom je ubacuje, bez nje otvara polje",
      "Potvrda 'dodano kao dio' se nikada nije prikazivala, jer je dodavanje vraćalo rezultat iz odgođenog React ažuriranja stanja",
      "Uklanjanje i promjena redoslijeda dijelova javljali su pogrešan rezultat iz istog razloga",
      "Kreiranje projekta i dodavanje u njega u jednom potezu javljalo je grešku, iz istog razloga — upisi u projekte sada se izvršavaju sinhrono",
      "Oznaka sklopa je pisala '1 dijelova' — oba brojanja dijelova sada koriste ispravnu množinu",
      "Dva neprevedena ključa u dijalozima šablona: filter 'Sve kategorije' i oznaka polja Kategorija prikazivali su ključ umjesto teksta"
    ]
  },
  {
    version: "3.23.0",
    date: "2026-09-01",
    added: [
      "Modular Sub-Assembly Templates: Pre-configured standard fabrication components (Stair Step Treads, Railing Posts with Base Plates, Baluster Infill Panels, Beams with Welded End Plates, Fence Panels) composed of mixed profile cuts, plates, hardware, and shop labor",
      "Insert Templates with Multiplier (×N): Pick any assembly template, specify the unit count (e.g. ×15), and automatically generate, scale, and insert all individual cuts, plates, bolts, and labor into the project under that sub-assembly",
      "In-Place Sub-Assembly Scaling (×N): Direct multiplier button on sub-assembly section headers to scale all member piece counts up or down in one click",
      "Save Sub-Assembly as Custom Template: Export any combination of profiles, plates, and components from a project into your custom template library for reuse across jobs",
      "Start New Project from Template: Quickly initialize complete fabrication projects from predefined standard or custom assembly templates"
    ],
    added_bs: [
      "Modularni šabloni podsklopova: Standardne fabričke komponente (Gazišta stepeništa, Stubovi ograde sa stopama, Polja ograde, Nosači sa čeonim pločama, Ogradni paneli) sastavljene od kombinacije profila, limova, okova i radnih sati",
      "Ubacivanje šablona s množiocem (×N): Izaberite šablon sklopa, odredite količinu (npr. ×15) i automatski generišite, skalirajte i ubacite sve pojedinačne rezove, ploče, vijke i radne sate u projekat",
      "Skaliranje podsklopa na licu mjesta (×N): Brzo dugme na zaglavlju podsklopa za množenje količine svih pripadajućih elemenata jednim klikom",
      "Čuvanje podsklopa kao vlastitog šablona: Sačuvajte bilo koji sklop profila i limova iz projekta u biblioteku šablona za brzu ponovnu upotrebu",
      "Kreiranje novog projekta iz šablona: Pokretanje novog projekta direktno iz definisanih standardnih ili vlastitih šablona"
    ]
  },
  {
    version: "3.22.0",
    date: "2026-09-01",
    added: [
      "1D cutting stock optimizer (linear nesting) for steel profiles. Groups project items by cross-section and computes optimal cutting schedules across standard stock lengths (6m, 12m, custom) with saw kerf loss compensation",
      "2D rectangular plate and sheet cutting optimizer (nesting) supporting standard European sheet formats (1000×2000, 1250×2500, 1500×3000, 2000×6000 mm, custom) with 90° rotation, laser/saw kerf, and edge trim margins",
      "Material Procurement & Steel Purchasing Overview (BOM) in Project Detail. Recommends exact stock bars and master plates to order from steel suppliers, computes raw purchasing weight vs finished net weight, scrap loss %, and includes one-click 'Copy Supplier RFQ'",
      "Visual bar and plate cut map diagrams in Project Detail with proportional colored cut segments, saw kerf dividers, scrap drop maps, and printable workshop saw/shear cut sheets",
      "Offline local JSON backup and restore. Download a full standalone .json backup of your saved parts, assemblies, projects, price books, and settings, or restore with Merge and Replace modes",
      "Projects Pipeline KPI Ribbon: Top summary strip displaying total active projects, total steel weight in tonnes, quoted pipeline value, and active client count",
      "Due Date Urgency Badges: Real-time badges on projects for overdue jobs, jobs due today, and jobs due soon",
      "Fabrication Categories & Filtering: Assign projects to Structural, Stairs & Railings, Roof Trusses, Gates & Fences, Sheet Metal, or Maintenance with instant filter chips",
      "Multi-Select Batch Actions: Select multiple projects for bulk archive, bulk delete, or combined CSV material export",
      "Workshop Job Costing & Labor Quoting: Add estimated shop fabrication & welding hours with hourly rates, plus extra job expenses (hardware, transport, galvanizing/finishing) with live grand total quoting and printable quote breakdown",
      "Per-Project Margin Override: Set custom markup margin percentages directly on individual projects without altering global defaults",
      "Sub-Assembly Sections: Group project items into distinct sub-assemblies (e.g. Stringers, Treads, Handrails) with section subtotals and inline tagging",
      "In-Place Fast Command Bar: Type command queries directly inside the project detail view to append items without leaving the project"
    ],
    added_bs: [
      "1D optimizator rezanja (linearno gniježđenje) za čelične profile. Grupiše stavke projekta po poprečnom presjeku i računa optimalan raspored rezanja za standardne dužine šipki (6m, 12m, prilagođeno) uz kompenzaciju debljine reza pile",
      "2D optimizator rezanja (gniježđenje) za limove i ploče koji podržava standardne evropske formate (1000×2000, 1250×2500, 1500×3000, 2000×6000 mm, prilagođeno) uz rotaciju od 90°, debljinu reza lasera/pile i margine rubova",
      "Pregled i specifikacija nabavke materijala (BOM) u detaljima projekta. Preporučuje tačne šipke i osnovne table limova za narudžbu od dobavljača, računa sirovu masu u odnosu na neto masu, postotak otpada i sadrži opciju 'Kopiraj upit za ponudu (RFQ)'",
      "Vizuelni dijagrami rezanja šipki i 2D ploča u detaljima projekta s proporcionalnim segmentima u boji, oznakama rezova, otpadom i planom za radionicu",
      "Lokalna JSON sigurnosna kopija i vraćanje podataka. Preuzmite kompletnu samostalnu .json datoteku sačuvanih dijelova, sklopova, projekata, cjenovnika i postavki, ili vratite podatke uz načine Spoji ili Zamijeni",
      "KPI traka pregleda projekata: Prikaz ukupnog broja aktivnih poslova, ukupne mase čelika u tonama, vrijednosti poslova i broja klijenata",
      "Oznake hitnosti rokova: Automatski indikatori za poslove koji kasne, poslove s rokom danas i poslove s rokom uskoro",
      "Kategorije izrade i filtriranje: Kategorizacija poslova (Konstrukcije, Stepeništa i ograde, Krovne rešetke, Kapije i ograde, Limarija, Održavanje) uz brze filtere",
      "Grupne radnje (Multi-Select): Odabir više projekata za grupno arhiviranje, brisanje ili izvoz zbirnog CSV-a",
      "Kalkulacija radnih sati i troškova: Unos radnih sati bravarije i zavarivanja uz satnicu, te dodatnih troškova (vijci, prevoz, pocinčavanje) uz automatski obračun ukupne ponude",
      "Prilagođena marža po projektu: Podešavanje postotka marže za svaki projekat zasebno bez promjene globalnih postavki",
      "Podjela po podsklopovima: Grupisanje stavki u sklopove (npr. Nosači, Gazišta, Rukohvati) uz podzbirove i jednostavno označavanje",
      "Brza komandna linija u projektu: Direktno dodavanje stavki unosom komande unutar detalja projekta bez napuštanja stranice"
    ],
  },
  {
    version: "3.21.0",
    date: "2026-08-17",
    changed: [
      "Project paint is a list of coats now. Surface comes from the items; add a primer and a finish with their own price per kg and coverage. Settings holds the default rate you start from",
      "A multi-item line no longer repeats its parts under the hero. The assembly list stays in the breakdown — tap a row there to aim the drawing",
      "The breakdown drawing is a short 3D stub of the real section — same millimetres, cut-face callouts, no extra library",
      "A multi-item line on the desktop greys finished items in the command bar, same as the phone — tap one to open its tokens",
      "Add from calculator on an empty compare tab adds the current line on the spot instead of sending you back to type it again",
      "One name for one thing: the phone's Library sheet is Parts like the desktop tab, the second-item button reads + item everywhere, and the phone's KG / € toggle reads Weight / Price like the desktop",
      "Copy on the phone's result sheet now means Copy summary — the ambiguous plain Copy is gone. The action row and suggestion chips are 44 px tall, easier on the thumb",
      "Switching workspace tabs updates the address bar, so a refresh or a pasted link lands back on the tab you were reading",
      "The ··· row menus work from the keyboard now: arrows walk the items, Home and End jump, Escape closes back onto the button that opened them",
      "Saving an assembly asks for its name straight away instead of trusting a five-second toast",
      "Shared controls converge on one corner-radius scale — buttons and compact cards at 12px, workspace panels at 18px — replacing a dozen one-off pixel values",
    ],
    changed_bs: [
      "Boja na projektu je lista slojeva. Površina dolazi iz stavki; dodaj temelj i završni sloj sa svojom cijenom po kg i pokrivnošću. U postavkama je zadana cijena od koje krećeš",
      "Linija s više stavki više ne ponavlja dijelove ispod heroja. Lista sklopa ostaje u pregledu — tamo dodirom biraš crtež",
      "Crtež u pregledu je kratki 3D komad stvarnog presjeka — isti milimetri, mjere na rezu, bez nove biblioteke",
      "Linija s više stavki na desktopu sive završene stavke u komandnoj traci, isto kao na telefonu — dodirom otvaraš tokene",
      "Dodaj iz kalkulatora na praznoj tabi poređenja odmah dodaje trenutnu liniju, umjesto da te šalje nazad da je kucaš iznova",
      "Jedan naziv za jednu stvar: Biblioteka na telefonu zove se Dijelovi kao tab na desktopu, dugme za drugu stavku glasi + stavka svugdje, i prekidač KG / € na telefonu piše Težina / Cijena kao na desktopu",
      "Kopiraj na telefonu znači kopiraj sažetak — dvosmisleno obično Kopiraj je uklonjeno. Red akcija i čipovi prijedloga imaju 44 px, lakše za palac",
      "Prebacivanje tabi radnog prostora ažurira adresnu traku, pa osvježavanje ili zalijepljeni link vraća na tab koji ste gledali",
      "Meniji ··· sada rade i s tastature: strelice prolaze kroz stavke, Home i End skaču, Escape zatvara nazad na dugme koje ih je otvorilo",
      "Čuvanje sklopa odmah traži njegovo ime, umjesto da se oslanja na toast od pet sekundi",
      "Dijeljene kontrole se slažu na jednu ljestvicu radijus uglova — dugmad i kompaktnije kartice na 12px, radni paneli na 18px — umjesto desetak razbacanih pikselnih vrijednosti",
    ],
    fixed: [
      "A second profile, length, quantity or grade on one line was silently ignored while its chip looked active. Duplicates now show struck-through with an explanation, so the number on the card is never a surprise",
      "The session tape's running total counted only the six rows on screen once the tape grew longer; it sums every line logged this session now",
      "Opening an item from compare or parts replaced whatever was on the line without a trace; a Line replaced toast now offers Undo",
      "On load, the big number could briefly show the previous line's total before the restored line settled; replaced lines snap into place instead of tweening across two unrelated results",
      "The loading splash retired the moment the app is interactive — a fast load no longer waits out its own fade animation",
    ],
    fixed_bs: [
      "Drugi profil, dužina, količina ili kvalitet u jednom redu bio je tiho ignorisan dok je njegov čip izgledao aktivan. Duplikati su sada precrtani s objašnjenjem, da broj na kartici nikad nije iznenađenje",
      "Zbir trake sesije računao je samo šest redova na ekranu kad traka poraste; sada sabira svaku liniju zapisanu u sesiji",
      "Otvaranje stavke iz poređenja ili dijelova zamijenilo je ono što je bilo u redu bez traga; toast Linija zamijenjena sada nudi Vrati",
      "Pri učitavanju veliki broj je kratko mogao pokazati ukupnost prethodne linije prije nego što se vraćena linija smirila; zamijenjene linije skaču na mjesto umjesto da se animiraju kroz dva nepovezana rezultata",
      "Učitavajući splash se povlači onog trenutka kad je aplikacija interaktivna — brzo učitavanje više ne čeka svoju fade animaciju",
    ],
  },
  {
    version: "3.20.0",
    date: "2026-08-17",
    added: [
      "Nearby sizes under the breakdown — tap HEB 120 or HEA 140 to swap the section without retyping the line",
      "Painting rate, coverage and coats on a project, plus a note on each line. Both print on the quote",
    ],
    changed: [
      "Size chips labelled Parts come from saved parts (and leftover old presets). Saving a part is how you keep a shop size",
    ],
    added_bs: [
      "Slične dimenzije ispod pregleda — dodirni HEB 120 ili HEA 140 da zamijeniš presjek bez ponovnog kucanja linije",
      "Cijena boje, pokrivnost i slojevi na projektu, plus bilješka na svakoj stavci. Oboje ide na ponudu",
    ],
    changed_bs: [
      "Čipovi dimenzija označeni Dijelovi dolaze iz sačuvanih dijelova (i starih predložaka). Čuvanje dijela je kako se pamti radionička dimenzija",
    ],
  },
  {
    version: "3.19.0",
    date: "2026-08-12",
    added: [
      "Settings, Projects and Parts rebuilt — grouped searchable settings, a project list and detail page, and Saved renamed to Parts with Assemblies and History",
    ],
    changed: [
      "The phone keypad follows the query: letters while you pick a profile or type a grade, a number pad for size, length, quantity and rate, and a short New / Tweak / Share bar once the line computes. Tweak or a tap on the query line brings the numbers back; ABC and 123 switch layouts; Done puts the bar away. The number pad has a space key, and a finished size plus the next length digit land as two tokens rather than one glued word",
      "Library and Settings fill the phone screen instead of sitting in an 82% sheet. Hold a length, quantity or rate chip to nudge the number. Share on the phone sends the formatted result and a PNG card, not only a URL. An assembly's share card and breakdown list every part under the line total",
    ],
    added_bs: [
      "Postavke, Projekti i Dijelovi iznova — grupirane pretražive postavke, lista i detalj projekta, i Sačuvano preimenovano u Dijelove sa Sklopovima i Historijom",
    ],
    changed_bs: [
      "Tastatura na telefonu prati upit: slova dok birate profil ili kucate kvalitet, brojčana tastatura za dimenziju, dužinu, količinu i cijenu, i kratka traka Novo / Mijenjaj / Dijeli kad linija izračuna. Mijenjaj ili dodir na liniju upita vraća brojeve; ABC i 123 mijenjaju raspored; Gotovo sklanja traku. Brojčana tastatura ima razmak, i gotova dimenzija plus sljedeća cifra dužine padaju kao dva tokena, ne kao jedna slijepljena riječ",
      "Biblioteka i Postavke pune ekran telefona umjesto 82% panela. Zadržite čip dužine, količine ili cijene da pomaknete broj. Dijeljenje na telefonu šalje formatirani rezultat i PNG karticu, ne samo URL. Sklop na dijeljenju i u pregledu nabraja svaki dio ispod zbira",
    ],
  },
  {
    version: "3.18.0",
    date: "2026-08-11",
    changed: [
      "The > command palette is gone, on phone and on desktop. The > key has left the keypad — the space bar takes its width — and the desktop top bar no longer carries the > hint. Everything the palette could reach is still one tap or one shortcut away: the tabs and the library sheet for getting somewhere, the action row for save, compare and share",
    ],
    fixed: [
      "On phone the keypad rested on a band of empty screen instead of the bottom edge. The shell measured its column in dvh inside a fixed full-screen frame, and on a device where those two differ the leftover showed as a strip beneath the keys. The column now fills the frame exactly, so the bottom row of keys sits on the edge of the screen",
    ],
    changed_bs: [
      "Komandna paleta > je uklonjena, i na telefonu i na desktopu. Tipka > je nestala s tastature — razmaknica je preuzela njenu širinu — a gornja traka na desktopu više ne prikazuje > napomenu. Sve što je paleta nudila i dalje je jedan dodir ili jedna prečica daleko: kartice i biblioteka za navigaciju, red akcija za čuvanje, poređenje i dijeljenje",
    ],
    fixed_bs: [
      "Na telefonu je tastatura stajala na traci praznog ekrana umjesto na donjoj ivici. Ljuska je mjerila svoju kolonu u dvh unutar fiksnog okvira preko cijelog ekrana, a na uređaju gdje se to dvoje razlikuje ostatak se vidio kao traka ispod tipki. Kolona sada tačno popunjava okvir, pa donji red tipki stoji na ivici ekrana",
    ],
  },
  {
    version: "3.17.4",
    date: "2026-08-08",
    fixed: [
      "In the session list, a longer number pushed the unit onto its own line — KM 1,396.41 broke in half — even with plenty of room beside it. The columns were a fixed width; they now grow with the number and never break it",
    ],
    changed: [
      "The library sheet on phone now shows the name of the open tab only; the others are their icon and count. All four fit on one row again, in any language",
    ],
    fixed_bs: [
      "U listi sesije je duži broj gurao jedinicu u novi red — KM 1.396,41 bi se prelomio napola — iako je bilo dovoljno mjesta pored. Kolone su bile fiksne širine; sada rastu s brojem i nikada ga ne lome",
    ],
    changed_bs: [
      "Biblioteka na telefonu sada prikazuje naziv samo otvorene kartice; ostale su ikona i broj. Sve četiri opet stanu u jedan red, na svakom jeziku",
    ],
  },
  {
    version: "3.17.3",
    date: "2026-08-08",
    fixed: [
      "The four figures above the desktop breakdown were squeezed to a sliver and cut off mid-number. They now sit on their own row at full width",
      "The fourth library tab ran off the edge of a phone screen. The tabs are sized to their own labels now and the row scrolls, so no label is ever cut — in any language",
    ],
    fixed_bs: [
      "Četiri brojke iznad desktop pregleda bile su stisnute i odsječene usred broja. Sada stoje u vlastitom redu pune širine",
      "Četvrta kartica biblioteke izlazila je van ivice ekrana telefona. Kartice su sada širine vlastitog naziva a red se pomjera, pa nijedan naziv nije odsječen — ni na jednom jeziku",
    ],
  },
  {
    version: "3.17.2",
    date: "2026-08-08",
    fixed: [
      "Adding a line to the session no longer nudges the whole screen down. The session row was growing a second line as soon as it had numbers to show; it now shows the total in whichever unit the big number is in, plus how many lines it came from, and keeps one fixed height whether the session is empty or full",
    ],
    fixed_bs: [
      "Dodavanje linije u sesiju više ne pomjera cijeli ekran nadolje. Red sesije je dobijao drugi red čim je imao brojeve za prikazati; sada prikazuje zbir u jedinici u kojoj je i veliki broj, uz broj linija, i zadržava istu visinu bez obzira je li sesija prazna ili puna",
    ],
  },
  {
    version: "3.17.1",
    date: "2026-08-08",
    fixed: [
      "On a phone, a long line pushed the command input and the bottom row of keys off the screen. The chip box now stops at two rows and follows the cursor, so the line you are typing and the keys you type it with are always visible",
      "The keypad ended flush with the bottom of the screen, so on phones with a home indicator the bottom row sat underneath it. It now keeps clear",
      "Everything on the phone is a little tighter — smaller keys, a slightly smaller headline number, less padding — so the whole screen fits on shorter phones too",
    ],
    fixed_bs: [
      "Na telefonu je duga linija gurala polje za unos i donji red tipki van ekrana. Okvir sa čipovima sada staje na dva reda i prati kursor, pa su linija koju kucate i tipke kojima je kucate uvijek vidljivi",
      "Tastatura je završavala tačno na dnu ekrana, pa je na telefonima sa home indikatorom donji red bio ispod njega. Sada ostavlja razmak",
      "Sve na telefonu je nešto zbijenije — manje tipke, malo manji glavni broj, manje razmaka — pa cijeli ekran stane i na kraće telefone",
    ],
  },
  {
    version: "3.17.0",
    date: "2026-08-08",
    changed: [
      "The phone screen is rebuilt to the new design: the weight/price switch is now two small pills in the hero's label row, and the two-stat card became a single line — per piece, the other total, and Breakdown to open the full figures. Save, Compare and Share sit under the number instead of hiding in the sheet",
      "The phone finally has a session: a ribbon under the hero shows the running total with a + to add the current line, and the library gained a SESSION tab listing every logged line with its totals and Save as project",
      "A > key on the keypad opens the command palette — until now it was keyboard-only, so phones had no way to reach it",
      "The desktop result gained a four-cell glance row and a + another item action",
    ],
    changed_bs: [
      "Ekran telefona je prerađen prema novom dizajnu: prekidač masa/cijena su sada dvije male pilule u redu oznake, a kartica sa dvije statistike postala je jedna linija — po komadu, drugi zbir i Pregled za pune brojke. Sačuvaj, Uporedi i Podijeli stoje ispod broja umjesto da se kriju u listu",
      "Telefon konačno ima sesiju: traka ispod glavnog broja prikazuje tekući zbir sa + za dodavanje trenutne linije, a biblioteka je dobila karticu SESIJA sa svim upisanim linijama, zbirovima i opcijom Sačuvaj kao projekat",
      "Tipka > na tastaturi otvara komandnu paletu — do sada je bila samo za tastaturu, pa telefoni nisu imali pristup",
      "Desktop rezultat je dobio red od četiri ćelije i akciju + još jedna stavka",
    ],
  },
  {
    version: "3.16.2",
    date: "2026-08-07",
    fixed: [
      "Copying a line with several items now copies all of them and the line total. It was copying only the item under the cursor, which is a quiet way to paste the wrong number into an email",
      "The Save button no longer shows a line with several items as already saved when one of its parts happens to be. Saving one always creates a new assembly, so the button now looks like what it does",
      "Suggestions now learn from every item on a line, not only the last one",
    ],
    fixed_bs: [
      "Kopiranje linije sa više stavki sada kopira sve njih i ukupan zbir. Ranije je kopiralo samo stavku pod kursorom, što je tih način da se u email zalijepi pogrešan broj",
      "Dugme Sačuvaj više ne prikazuje liniju sa više stavki kao već sačuvanu kada je jedan njen dio sačuvan. Čuvanje takve linije uvijek pravi novi sklop, pa dugme sada izgleda kao ono što radi",
      "Prijedlozi sada uče iz svake stavke na liniji, a ne samo iz posljednje",
    ],
  },
  {
    version: "3.16.1",
    date: "2026-08-07",
    fixed: [
      "Pasting a cut list onto a line you had already typed no longer throws that line away — the pasted parts are added to it",
      "On a line with several items, the breakdown now says which item it is describing. It was showing one item's figures under the hero's total for the whole line, which read as though the two disagreed",
    ],
    fixed_bs: [
      "Lijepljenje liste rezanja na liniju koju ste već ukucali više ne briše tu liniju — zalijepljeni dijelovi se dodaju na nju",
      "Na liniji sa više stavki pregled sada kaže koju stavku opisuje. Ranije je prikazivao brojeve jedne stavke ispod ukupnog zbira cijele linije, što je izgledalo kao da se ne slažu",
    ],
  },
  {
    version: "3.16.0",
    date: "2026-08-07",
    added: [
      "Arithmetic in a token: hea120 6m-50mm x2+3. A cut list arrives as \"the six-metre stock less the joint\", not as round numbers, so the bar does the subtraction instead of you",
      "Paste a cut list straight in. One row per part becomes one item per part, tabs and semicolons and all — the whole list prices at once",
      "Mass tolerance: set a ±% in Settings and every result gains the band it may actually be delivered within, alongside the theoretical mass",
    ],
    added_bs: [
      "Računanje u tokenu: hea120 6m-50mm x2+3. Lista rezanja dolazi kao \"šestometarska šipka minus spoj\", a ne kao okrugli brojevi, pa traka oduzima umjesto vas",
      "Zalijepite listu rezanja direktno. Jedan red po dijelu postaje jedna stavka po dijelu, sa tabovima i tačka-zarezima — cijela lista se obračuna odjednom",
      "Tolerancija mase: postavite ±% u postavkama i svaki rezultat dobija opseg u kojem može stvarno biti isporučen, uz teoretsku masu",
    ],
  },
  {
    version: "3.15.0",
    date: "2026-08-07",
    added: [
      "Type > and the command line becomes a command palette. Go to saved, projects, compare or settings; save, compare, copy or share the current line; open the reference or flip the theme — and search your own saved entries and projects by name to load one straight into the bar. Arrows move, Enter runs, Escape backs out",
    ],
    added_bs: [
      "Ukucajte > i komandna linija postaje komandna paleta. Idite na sačuvano, projekte, poređenje ili postavke; sačuvajte, uporedite, kopirajte ili podijelite trenutnu liniju; otvorite pregled ili promijenite temu — i pretražite vlastite sačuvane stavke i projekte po imenu da biste ih učitali direktno u traku. Strelice biraju, Enter pokreće, Escape izlazi",
    ],
  },
  {
    version: "3.14.0",
    date: "2026-08-07",
    added: [
      "One line, several items. Type hea120 6m x2 + ipe200 4m x3 and the bar prices both: each item is listed with its own weight and price, and the big number is the sum. Every item keeps its own grade, rate and target — the grammar is just repeated after the plus",
      "A multi-item line saves as one assembly rather than as separate entries, and logging it drops one line per item onto the session tape, so it still adds up and can still become a project",
    ],
    added_bs: [
      "Jedna linija, više stavki. Ukucajte hea120 6m x2 + ipe200 4m x3 i traka računa obje: svaka stavka je izlistana sa vlastitom masom i cijenom, a veliki broj je zbir. Svaka stavka zadržava vlastiti kvalitet, cijenu i cilj — gramatika se samo ponavlja iza plusa",
      "Linija sa više stavki se čuva kao jedan sklop, a ne kao odvojene stavke, a upisivanje u sesiju dodaje po jednu liniju za svaku stavku, pa se i dalje sabira i i dalje može postati projekat",
    ],
  },
  {
    version: "3.13.0",
    date: "2026-08-07",
    changed: [
      "Your typing habits now follow you between devices. The suggestions that learn what you actually type used to start from nothing on every device; with sync on, the sizes, lengths and recent lines you built up on one are ranked on all of them. Each device keeps its own tally and the app adds them together, so nothing is ever counted twice",
    ],
    changed_bs: [
      "Vaše navike kucanja sada vas prate između uređaja. Prijedlozi koji uče šta stvarno kucate ranije su kretali od nule na svakom uređaju; sa uključenom sinhronizacijom, dimenzije, dužine i nedavne linije koje ste izgradili na jednom rangiraju se na svima. Svaki uređaj vodi vlastiti zbir, a aplikacija ih sabira, pa se ništa nikada ne broji dvaput",
    ],
  },
  {
    version: "3.12.0",
    date: "2026-08-07",
    added: [
      "Ask the question backwards. Type =500kg (or =1t, =250eur) after a profile and the bar solves for what you left out: how many pieces of that bar make 500 kg, or how long one has to be. Pieces come whole and round up, and the badge says how far over the target the answer lands",
    ],
    added_bs: [
      "Postavite pitanje obrnuto. Ukucajte =500kg (ili =1t, =250eur) iza profila i traka rješava ono što ste izostavili: koliko komada te šipke čini 500 kg, ili koliko jedna mora biti duga. Komadi su cijeli i zaokružuju se naviše, a oznaka kaže koliko rezultat prelazi cilj",
    ],
  },
  {
    version: "3.11.0",
    date: "2026-08-07",
    changed: [
      "Tablets and half-width windows get the real workspace. Between the phone and the desktop there used to be a 560-pixel card floating on a background — no session tape, no library, no breakdown, which is exactly an iPad in portrait. That whole in-between is now the workspace itself, laid out in one column for the width it has",
      "Figures line up everywhere: every number in the app now uses tabular figures, so a value no longer shifts sideways as it counts up or a digit changes",
      "The orange is used more sparingly — it now means the primary action and the weight metric, and no longer doubles as the selected tab, the profile icons and everything else at once",
      "Movement now means one thing: chips pop in, tape lines rise, views cross-fade, warnings drop in. All of it disappears when your system asks for reduced motion",
    ],
    changed_bs: [
      "Tableti i prozori pola širine dobijaju pravi radni prostor. Između telefona i desktopa je ranije bila kartica od 560 piksela na pozadini — bez trake sesije, biblioteke i pregleda, što je tačno iPad u portretu. Taj međuprostor je sada sam radni prostor, složen u jednu kolonu za širinu koju ima",
      "Brojevi se poravnavaju svuda: sve cifre u aplikaciji koriste tabelarne brojke, pa vrijednost više ne pomjera položaj dok se odbrojava ili dok se cifra mijenja",
      "Narandžasta se koristi štedljivije — sada znači glavnu akciju i masu, a više nije istovremeno i izabrana kartica, ikone profila i sve ostalo",
      "Pokret sada znači jedno: čipovi iskaču, linije trake se podižu, prikazi se pretapaju, upozorenja se spuštaju. Sve nestaje kada sistem zatraži smanjeno kretanje",
    ],
  },
  {
    version: "3.10.0",
    date: "2026-08-07",
    added: [
      "Price book: give each material grade its own rate. Stainless costs about four times mild steel per kilo, and one global €/kg quietly got one of them wrong — now a grade you have priced uses its own rate, an inline @2.50/kg still wins for a single line, and anything you leave out keeps the default",
      "Margin: set a percentage on top of cost and every breakdown gains a sell-price line, so a result becomes an offer",
      "Save the whole session as a project in one press — the tape already added up, now it can become a job",
      "Saved entries can hold several parts. Add the line in the bar to any saved entry and it becomes an assembly — a gate frame, a railing bay — with its parts listed and its weight and price summed",
      "Print a quote from any project (or save it as PDF): header, line items, weights, totals and margin, with no app furniture around it — and it works offline",
    ],
    changed: [
      "Adding several calculations to a project at once now adds all of them; the old path reported success for the first and silently dropped the rest",
    ],
    added_bs: [
      "Cjenovnik: dajte svakom kvalitetu materijala vlastitu cijenu. Nehrđajući košta oko četiri puta više od običnog čelika po kilogramu, a jedna globalna €/kg cijena je tiho griješila kod jednog od njih — sada kvalitet koji ste unijeli koristi vlastitu cijenu, @2.50/kg i dalje pobjeđuje za pojedinačnu liniju, a sve što izostavite koristi podrazumijevanu",
      "Marža: postavite postotak na cijenu koštanja i svaki pregled dobija liniju prodajne cijene, pa rezultat postaje ponuda",
      "Sačuvajte cijelu sesiju kao projekat jednim pritiskom — traka je već sabirala, sada može postati posao",
      "Sačuvane stavke mogu sadržavati više dijelova. Dodajte liniju iz trake bilo kojoj sačuvanoj stavci i ona postaje sklop — okvir kapije, polje ograde — s popisom dijelova i zbrojenom masom i cijenom",
      "Štampajte ponudu iz bilo kojeg projekta (ili je sačuvajte kao PDF): zaglavlje, stavke, mase, ukupno i marža, bez ostatka aplikacije — i radi offline",
    ],
    changed_bs: [
      "Dodavanje više izračuna u projekat odjednom sada dodaje sve; stari način je prijavljivao uspjeh za prvi, a ostale tiho izostavljao",
    ],
  },
  {
    version: "3.9.0",
    date: "2026-08-07",
    added: [
      "A finished calculation now offers variations instead of a single Save chip: twice the pieces, the other stock lengths, the neighbouring sizes, another grade — each showing what it would come to before you pick it",
      "Press ⌥1–9 to insert the numbered suggestion without leaving the line, and see the number on each chip",
      "A hint strip under the command line names the keys that work right now, and ? opens a full command reference with the grammar, every shortcut, and tappable examples",
      "⌘S saves the current line (press again to unsave) and ⌘↵ adds it to compare",
      "The phone keypad's backspace now deletes a whole token when held, so a size like 40x40x3 goes in one gesture",
      "Recent lines sit above the phone keypad — history recall was desktop-only until now",
      "Vibration feedback on the phone keypad and on saves, with an on/off switch in Settings",
    ],
    changed: [
      "Enter has one meaning everywhere: take the pending suggestion, or log the finished line. The hint strip says which one it is at that moment",
      "Suggestions are grouped — yours, your presets, then standard — so the ranking is visible and not just true",
      "Returning to the app puts your last line back in the bar instead of the demo query; a first visit still gets the demo",
      "Suggestion chips on the phone wrap to a second row instead of hiding behind a sideways scroll",
    ],
    fixed: [
      "Typing was doing far more work than it needed: per-metre weights for suggestion chips are now cached and the query is parsed once per keystroke instead of twice",
    ],
    added_bs: [
      "Gotov izračun sada nudi varijante umjesto jednog dugmeta Sačuvaj: dvostruko komada, druge standardne dužine, susjedne veličine, drugi kvalitet — svaka pokazuje rezultat prije nego što je izaberete",
      "Pritisnite ⌥1–9 da ubacite numerisani prijedlog bez napuštanja linije; broj je prikazan na svakom čipu",
      "Traka ispod komandne linije imenuje tipke koje trenutno rade, a ? otvara potpuni pregled komandi s gramatikom, svim prečicama i primjerima na dodir",
      "⌘S čuva trenutnu liniju (ponovni pritisak uklanja), a ⌘↵ je dodaje u poređenje",
      "Tipka za brisanje na mobilnoj tastaturi sada briše cijeli token kada je zadržite, pa dimenzija poput 40x40x3 nestaje jednim potezom",
      "Nedavne linije stoje iznad mobilne tastature — do sada je vraćanje historije bilo samo na desktopu",
      "Vibracija pri kucanju na tastaturi i pri čuvanju, s prekidačem u Postavkama",
    ],
    changed_bs: [
      "Enter svuda znači jedno: preuzmi prijedlog koji čeka ili zabilježi gotovu liniju. Traka s prečicama govori šta je to u tom trenutku",
      "Prijedlozi su grupisani — vaše, vaši predlošci, pa standardno — pa je redoslijed vidljiv, a ne samo tačan",
      "Povratak u aplikaciju vraća vašu zadnju liniju u traku umjesto demo upita; prva posjeta i dalje dobija demo",
      "Čipovi prijedloga na telefonu prelaze u drugi red umjesto da se kriju iza bočnog pomjeranja",
    ],
    fixed_bs: [
      "Kucanje je radilo mnogo više posla nego što treba: težine po metru za čipove se sada keširaju, a upit se parsira jednom po pritisku tipke umjesto dvaput",
    ],
  },
  {
    version: "3.8.0",
    date: "2026-08-06",
    added: [
      "Saved calculations are real cards now: each one shows the actual cross-section of its profile, the spec (length × pieces × grade) under the title, and both totals — with mass per metre and weight per piece alongside",
      "Search, sort and tag your saved work: filter by name, note, tag, profile or grade, sort by newest, most used, recently used or name, and pin the ones you reach for daily to the top",
      "Name, notes and tags on any saved calculation — and a 'name it' shortcut on the save confirmation, while you still have the job in mind",
      "Duplicate a saved calculation to tweak a copy without losing the original",
      "Select several saved calculations at once to compare or delete them together, and switch between card and compact views",
      "Deleting a saved calculation can be undone from the confirmation that follows it",
      "Save is now a toggle: the button shows a filled bookmark when the line in the bar is already saved, and pressing it again removes it",
    ],
    changed: [
      "Saved calculations are always priced at your current rate, and each card states the rate it used. When today's rate moves the total, the card shows what it cost when you saved it instead of quietly showing a stale number",
      "Opening a saved calculation counts as a use (so 'most used' means something) and restores it at today's rate, so the command line matches the card",
      "Share links now carry the sender's rate, currency, waste and VAT, so a link shows the same price to whoever opens it — and says so when it changes your pricing",
      "One shared empty state across Saved, Projects and Compare, each pointing at the action that fills it",
    ],
    fixed: [
      "Saving a calculation that was already saved reported 'Saved' but did nothing — now the button reflects the real state and the action removes it",
    ],
    added_bs: [
      "Sačuvani izračuni su sada prave kartice: svaka prikazuje stvarni presjek profila, specifikaciju (dužina × komadi × kvalitet) ispod naziva i oba iznosa — uz masu po metru i težinu po komadu",
      "Pretraga, sortiranje i oznake za sačuvano: filtrirajte po nazivu, bilješci, oznaci, profilu ili kvalitetu, sortirajte po najnovijem, najkorištenijem, nedavno korištenom ili nazivu, i zakačite na vrh one koje koristite svaki dan",
      "Naziv, bilješke i oznake na svakom sačuvanom izračunu — uz prečicu „Imenuj\" na potvrdi čuvanja, dok vam je posao još svjež",
      "Duplirajte sačuvani izračun da mijenjate kopiju bez gubitka originala",
      "Označite više sačuvanih izračuna odjednom za poređenje ili brisanje, i prebacujte se između prikaza kartica i kompaktnog prikaza",
      "Brisanje sačuvanog izračuna može se vratiti sa potvrde koja slijedi",
      "Sačuvaj je sada prekidač: dugme prikazuje ispunjenu oznaku kada je linija u traci već sačuvana, a ponovni pritisak je uklanja",
    ],
    changed_bs: [
      "Sačuvani izračuni se uvijek obračunavaju po vašoj trenutnoj cijeni, a svaka kartica navodi cijenu koju je koristila. Kada današnja cijena promijeni iznos, kartica prikazuje koliko je koštalo u trenutku čuvanja umjesto da tiho pokazuje zastarjeli broj",
      "Otvaranje sačuvanog izračuna se broji kao korištenje (da „najkorištenije\" nešto znači) i vraća ga po današnjoj cijeni, pa komandna linija odgovara kartici",
      "Linkovi za dijeljenje sada nose cijenu, valutu, otpad i PDV pošiljaoca, pa link prikazuje istu cijenu svakome ko ga otvori — i to javi kada promijeni vaše postavke",
      "Jedinstven prazan ekran u Sačuvano, Projekti i Poređenje, svaki upućuje na akciju koja ga popunjava",
    ],
    fixed_bs: [
      "Čuvanje izračuna koji je već sačuvan javljalo je „Sačuvano\" ali nije radilo ništa — sada dugme odražava stvarno stanje, a akcija ga uklanja",
    ],
  },
  {
    version: "3.7.0",
    date: "2026-07-20",
    added: [
      "The command bar types with you: a faint inline completion appears after the caret — press Tab or → to accept it",
      "Did-you-mean fixes for a mistyped profile, grade or off-catalog size, offered as a one-tap correction and never applied automatically",
      "Type it the way you'd say it: hea 120, 6 meters, 2 pieces / 2 kom all parse",
      "↑/↓ query history on the desktop inputs",
      "Dimensioned profile drawings on the result breakdown, with every dimension labelled in mm on the picture",
      "The hero metric counts up when a query settles, and the profile drawing eases in when the shape changes",
    ],
    changed: [
      "Size suggestion chips show the per-metre weight (e.g. 120 · 26.7 kg/m) so you can judge a size before picking it",
    ],
    fixed: [
      "Recent queries no longer pile up near-duplicates while you build a single calculation — one calculation leaves one recent",
    ],
    added_bs: [
      "Komandna traka kuca s vama: blijeda dopuna se pojavljuje iza kursora — pritisnite Tab ili → da je prihvatite",
      "Prijedlozi ispravki za pogrešno otkucan profil, kvalitet ili veličinu van kataloga, ponuđeni jednim dodirom i nikad primijenjeni automatski",
      "Kucajte kako biste rekli: hea 120, 6 meters, 2 pieces / 2 kom — sve se prepoznaje",
      "Historija upita sa ↑/↓ na desktop poljima",
      "Crteži presjeka s kotama na pregledu rezultata, sa svakom dimenzijom označenom u mm na slici",
      "Glavni broj se odbrojava kada se upit smiri, a crtež profila se blago pojavljuje pri promjeni oblika",
    ],
    changed_bs: [
      "Čipovi s veličinama prikazuju težinu po metru (npr. 120 · 26.7 kg/m) da možete procijeniti veličinu prije izbora",
    ],
    fixed_bs: [
      "Nedavni upiti se više ne gomilaju kao skoro-duplikati dok gradite jedan izračun — jedan izračun ostavlja jedan unos",
    ],
  },
  {
    version: "3.6.2",
    date: "2026-07-03",
    changed: [
      "The mobile keypad's mm and m keys are now a single length key: tap for mm, or hold to pick mm, cm, or m — matching the rate key. Cleaner layout, and cm is reachable for the first time",
    ],
    changed_bs: [
      "Tipke mm i m na mobilnoj tastaturi sada su jedna tipka za dužinu: dodirnite za mm, ili zadržite da izaberete mm, cm ili m — kao i tipka cijene. Urednije, a cm je sada prvi put dostupan",
    ],
  },
  {
    version: "3.6.1",
    date: "2026-07-03",
    changed: [
      "Cleaner mobile keypad: the separate @ and / keys are gone — tap the rate key (e.g. €/kg) to insert your default price token, or hold it to pick /kg, /m, or /pc, just like holding a key for alternate characters on a phone keyboard",
    ],
    changed_bs: [
      "Urednija mobilna tastatura: odvojene tipke @ i / su uklonjene — dodirnite tipku cijene (npr. €/kg) da ubacite podrazumijevanu cijenu, ili je zadržite da izaberete /kg, /m ili /pc, kao kad zadržite tipku za alternativne znakove na telefonu",
    ],
  },
  {
    version: "3.6.0",
    date: "2026-07-03",
    added: [
      "Formula QA page (/qa): the live calculator is checked against independent references — published EN catalog masses and hand-computed formulas — with a pass/fail table, per-row deviation, and the dataset version; the same checks run automatically on every code change",
      "The mobile keypad gained @ and / keys, so inline price overrides like @2.50/kg can be typed directly",
    ],
    fixed: [
      "UPE channel weights corrected: eleven UPE sizes carried cross-section areas 1–4% off the EN 10279 catalog values (found by the new formula-QA benchmark); all now match the published figures",
      "Typing sht now shows \"Sheet\" instead of \"Plate\" in chips, hints, and saved names",
    ],
    added_bs: [
      "Stranica za provjeru formula (/qa): živi kalkulator se provjerava prema nezavisnim referencama — objavljene EN kataloške mase i ručno izračunate formule — sa tabelom prolaza/pada, odstupanjem po redu i verzijom skupa podataka; iste provjere se izvršavaju automatski pri svakoj izmjeni koda",
      "Mobilna tastatura je dobila tipke @ i /, pa se prepisi cijene poput @2.50/kg mogu kucati direktno",
    ],
    fixed_bs: [
      "Ispravljene težine UPE profila: jedanaest UPE veličina imalo je površine presjeka 1–4% van EN 10279 kataloških vrijednosti (otkriveno novom provjerom formula); sve sada odgovaraju objavljenim vrijednostima",
      "Kucanje sht sada prikazuje \"Lim\" umjesto \"Ploča\" u čipovima, savjetima i sačuvanim nazivima",
    ],
  },
  {
    version: "3.5.0",
    date: "2026-07-03",
    added: [
      "Suggestions now learn from what you actually type: any query that settles on a live result counts (no Save needed), and sizes, lengths, quantities, and grades you use most rank first — tracked separately per profile, so your SHS habits never show up for HEA",
      "Install app from Settings: when your browser supports it, a quiet card in Settings installs FerroScale to your home screen or desktop — no banners",
    ],
    changed: [
      "The offline/update banners and other secondary surfaces now follow the app theme exactly (design tokens everywhere), and the browser install splash matches the app colors",
    ],
    added_bs: [
      "Prijedlozi sada uče iz onoga što stvarno kucate: svaki upit koji se zaustavi na živom rezultatu se računa (spremanje nije potrebno), a veličine, dužine, količine i kvalitete koje najčešće koristite rangiraju se prve — praćeno odvojeno po profilu, pa se vaše SHS navike nikad ne prikazuju za HEA",
      "Instalacija aplikacije iz Postavki: kada vaš preglednik to podržava, diskretna kartica u Postavkama instalira FerroScale na početni ekran ili radnu površinu — bez banera",
    ],
    changed_bs: [
      "Offline/update obavještenja i ostale sekundarne površine sada tačno prate temu aplikacije (dizajn tokeni svugdje), a instalacijski splash preglednika odgovara bojama aplikacije",
    ],
  },
  {
    version: "3.4.0",
    date: "2026-07-03",
    changed: [
      "Text contrast now meets WCAG AA everywhere: secondary text, placeholders, hints, and status labels are darker in light mode (and slightly lighter in dark mode), and the accent orange and confirmation green were tuned so buttons and highlighted values stay readable",
      "Settings look and behave the same everywhere — both the mobile settings sheet and the desktop settings view are driven by one shared definition, and the theme row on mobile is now a Light/Dark choice like the other rows",
      "The result breakdown shows consistent labels on mobile and desktop (per piece, rate) — previously the two surfaces named the same rows differently",
    ],
    changed_bs: [
      "Kontrast teksta sada svugdje ispunjava WCAG AA: sekundarni tekst, placeholderi, savjeti i statusne oznake su tamniji u svijetlom režimu (i nešto svjetliji u tamnom), a narandžasta i zelena boja su podešene da dugmad i istaknute vrijednosti ostanu čitljive",
      "Postavke izgledaju i ponašaju se isto svugdje — i mobilni panel i desktop pogled postavki koriste jednu zajedničku definiciju, a red teme na mobilnom je sada izbor Svijetlo/Tamno kao i ostali redovi",
      "Pregled rezultata prikazuje dosljedne oznake na mobilnom i desktopu (po komadu, cijena) — ranije su dvije površine iste redove različito nazivale",
    ],
  },
  {
    version: "3.3.0",
    date: "2026-07-03",
    added: [
      "Sheets (Settings, Library, Result, Add to project) are now real modal dialogs for assistive technology: screen readers announce them by name, keyboard focus stays inside while they are open and returns to the opener on close, and Escape closes them on every device — including phones",
      "Screen readers now announce the calculated result once you stop typing, confirmation toasts (Saved, Link copied, …), and the offline/update banners",
    ],
    changed: [
      "Pinch zoom is enabled again everywhere — accessibility over app-like feel",
      "Settings inputs (unit price, waste, VAT, default grade) are now properly labeled for assistive technology",
    ],
    added_bs: [
      "Paneli (Postavke, Biblioteka, Rezultat, Dodaj u projekat) su sada pravi modalni dijalozi za pomoćne tehnologije: čitači ekrana ih najavljuju po imenu, fokus tastature ostaje unutar panela dok je otvoren i vraća se nazad pri zatvaranju, a Escape ih zatvara na svakom uređaju — uključujući telefone",
      "Čitači ekrana sada najavljuju izračunati rezultat kada prestanete kucati, potvrdne poruke (Sačuvano, Link kopiran, …) i offline/update obavještenja",
    ],
    changed_bs: [
      "Pinch zoom je ponovo omogućen svugdje — pristupačnost ispred izgleda aplikacije",
      "Polja u postavkama (jedinična cijena, otpad, PDV, podrazumijevani kvalitet) sada su ispravno označena za pomoćne tehnologije",
    ],
  },
  {
    version: "3.2.0",
    date: "2026-07-02",
    added: [
      "Shareable calculation links: the URL now mirrors your query (e.g. /en?q=hea120+6m+x2), and a new Share link action copies it — opening a link restores the calculation instantly",
      "Copy value action copies the result itself (total weight or total price) instead of the query text",
      "The command bar now explains input it didn't understand — unknown tokens, non-existent standard sizes, invalid quantities, and impossible geometry show a message under the query line, and unrecognized tokens are highlighted",
      "Smarter suggestions: your recent queries appear before the profile chips, and sizes you recently used for a profile appear before the standard sizes",
    ],
    changed: [
      "The session tape is now persistent — logged calculations survive reloads and are included in Google Drive sync (up to 50 entries)",
    ],
    added_bs: [
      "Linkovi za dijeljenje izračuna: URL sada prati vaš upit (npr. /en?q=hea120+6m+x2), a nova akcija Podijeli link ga kopira — otvaranje linka odmah vraća izračun",
      "Akcija Kopiraj vrijednost kopira sam rezultat (ukupnu težinu ili ukupnu cijenu) umjesto teksta upita",
      "Komandna traka sada objašnjava unos koji nije razumjela — nepoznati tokeni, nepostojeće standardne veličine, neispravne količine i nemoguća geometrija prikazuju poruku ispod linije upita",
      "Pametniji prijedlozi: vaši nedavni upiti pojavljuju se prije profila, a nedavno korištene veličine prije standardnih veličina",
    ],
    changed_bs: [
      "Sesijska traka je sada trajna — zabilježeni izračuni preživljavaju ponovno učitavanje i uključeni su u Google Drive sinhronizaciju (do 50 unosa)",
    ],
  },
  {
    version: "3.1.0",
    date: "2026-06-09",
    added: [
      "FerroScale Command — a new type-or-tap calculator on the home screen: type a query like \"hea120 6m x2 s235\" (or tap through profile → size → length → pieces → grade) for an instant live result with a breakdown sheet",
      "Command understands bare lengths using your default unit from Settings (e.g. \"hea120 6\"), plus explicit mm/cm/m/in/ft",
      "Your saved dimension presets appear as one-tap size suggestions in Command after picking a profile",
      "Compare and Add-to-project actions in Command's result breakdown",
      "All 9 material grades available in Command (S235, S355, S420, 304, 316, 316L, 6060, 6082, 7075) with EN densities",
      "Command bar price overrides: add tokens like \"@2.50/kg\", \"3,20/m\", or \"@12/pc\" to override the default unit price for a single calculation",
      "Settings now include a bilingual in-app guide with Command examples, pricing tips, saved work, projects, sync, and offline notes",
      "Settings now include an English/Bosnian language switcher; changing language also changes the guide language",
    ],
    changed: [
      "Command pricing now uses your real pricing settings (unit price, price basis, currency incl. PLN/BAM, waste %, VAT) — the hero PRICE value is the same grand total the full calculator produces, with waste/VAT badges when active",
      "Saving in Command stores the calculation in the shared Saved library (visible on /saved, included in sync) in addition to the quick query recall list",
      "The \"weight as main\" setting now drives Command's default hero metric; Command's settings sheet edits the same shared pricing/grade/unit settings as the Settings tab",
      "Mobile Command keypad now has a rate key (for example €/kg) so price overrides can be entered without typing @ or /kg manually",
      "Bosnian localization now covers the Command workspace, settings, library, result breakdowns, sync prompts, and accessibility skip link",
    ],
    added_bs: [
      "Prepis cijene u komandnoj traci: dodajte tokene poput \"@2.50/kg\", \"3,20/m\" ili \"@12/pc\" da prepišete podrazumijevanu jediničnu cijenu samo za taj izračun",
      "Postavke sada imaju dvojezični vodič u aplikaciji sa primjerima za Command, savjetima za cijene, sačuvanim stavkama, projektima, sinhronizacijom i offline napomenama",
      "Postavke sada imaju prekidač za engleski/bosanski jezik; promjena jezika mijenja i jezik vodiča",
    ],
    changed_bs: [
      "Mobilna Command tastatura sada ima tipku za cijenu (na primjer €/kg), pa se prepis cijene može unijeti bez ručnog kucanja @ ili /kg",
      "Bosanska lokalizacija sada pokriva Command radni prostor, postavke, biblioteku, detalje rezultata, sync poruke i link za preskakanje na glavni sadržaj",
    ],
    fixed: [
      "Mobile Command keypad now stays anchored to the bottom of the screen without extra bottom padding while the content above fits into the remaining space",
      "Stainless 304 density corrected to 7930 kg/m³ in Command quick queries",
    ],
  },
  {
    version: "2.5.2",
    date: "2026-04-09",
    added: [
      "Branded startup splash on mobile during the first app load, with a snappy fade-out once the shell is ready",
    ],
    changed: [
      "Calculator form is grouped into clearer sections; default length unit is set in Settings (workspace), not duplicated on the calculator page",
      "Switching profile or the workspace length unit now keeps manual dimensions and piece length in sync without silent mm-only defaults",
      "Validation messages for hollow sections and angles explain the conflicting values in millimetres",
      "Result summary chips show quantity, pricing, waste, and VAT (length removed from chips); dataset version stays near references",
      "Removed instructional hint text under size fields and the result rounding disclaimer",
      "Reverse calculator quantity mode shows equivalent total length in metres for the exact (fractional) piece count, matching the target weight line",
      "Templates and Projects mobile screens use the same horizontal padding as the calculator for a consistent shell",
      "PWA update banner can open the changelog before applying an update; number animations are slightly faster",
      "Mobile tab routes prefetch in the background and switch with a smoother directional slide (no interstitial overlay)",
      "App icons, favicons, desktop sidebar mark, offline page mark, and iOS startup images now use the new FerroScale logo artwork",
      "Desktop sidebar branding now shows only the FerroScale name without the Workspace eyebrow",
      "Mobile header branding now uses the new app icon, and iOS startup screens use the standalone F logo artwork",
      "Redesigned the default workspace around a bare calculator-first layout with a compact top bar, overflow menu, flatter controls, and mobile result summary without the bottom tab bar",
    ],
    added_bs: [
      "Brendirani splash ekran na mobilnom tokom prvog ucitavanja aplikacije, s brzim nestankom cim je shell spreman",
    ],
    fixed: [
      "Calculator validation no longer duplicates in a top banner; dimension fields reserve equal error space only while a dimension error is shown, so valid inputs stay tight on mobile",
    ],
    fixed_bs: [
      "Validacija na kalkulatoru vise se ne duplira u gornjem baneru; polja dimenzija dijele jednak prostor za gresku samo dok postoji greska dimenzije, tako da su validni unosi zbijeni na mobilnom",
    ],
    changed_bs: [
      "Kalkulator forma je grupisana u jasnije sekcije; podrazumijevana jedinica duzine je u Postavkama (radni prostor), ne duplirana na stranici kalkulatora",
      "Promjena profila ili jedinice duzine u radnom prostoru drzi rucne dimenzije i duzinu komada uskladjenima bez tihih mm podrazumijevanja",
      "Poruke validacije za suplje profile i ugaone profile objasnjavaju konfliktne vrijednosti u milimetrima",
      "Sazetak rezultata (cipovi) prikazuje kolicinu, cijenu, otpad i PDV (duzina uklonjena sa cipova); verzija dataseta ostaje kod referenci",
      "Uklonjeni uvodni tekstovi ispod polja velicine i napomena o zaokruzivanju u rezultatu",
      "Obrnuti kalkulator rezim kolicine prikazuje ekvivalentnu ukupnu duzinu u metrima za tacnu (decimalnu) kolicinu komada",
      "Mobilni ekrani Sabloni i Projekti koriste iste horizontalne margine kao kalkulator radi konzistentnog okvira",
      "PWA update baner moze otvoriti changelog prije primjene azuriranja; animacije brojeva su malo brze",
      "Mobilne tab rute se prefetch-uju u pozadini i prelaze uz smireniji usmjereni slide (bez medjusloja)",
      "Ikone aplikacije, faviconi, desktop oznaka u bocnoj traci, offline stranica i iOS startup slike sada koriste novi FerroScale logo",
      "Desktop branding u bocnoj traci sada prikazuje samo FerroScale naziv bez Workspace oznake",
      "Mobilni header sada koristi novu ikonu aplikacije, a iOS startup ekrani koriste samostalni F logo",
      "Podrazumijevani radni prostor je redizajniran oko jednostavnog calculator-first layouta sa kompaktnom gornjom trakom, overflow menijem, ravnijim kontrolama i mobilnim sazetkom rezultata bez donje tab trake",
    ],
  },
  {
    version: "2.5.1",
    date: "2026-04-03",
    changed: [
      "Saved custom presets for standard profiles now appear directly in the size picker alongside EN standard sizes",
    ],
    fixed: [
      "Google Drive sync status no longer loops between connected and syncing when there are no pending data changes",
      "Google Drive sync no longer treats quick-calc history as constantly changed when older local data is missing its sync timestamp marker",
    ],
    changed_bs: [
      "Sacuvani custom preseti za standardne profile sada se prikazuju direktno u izboru velicina zajedno sa EN standardnim velicinama",
    ],
    fixed_bs: [
      "Status Google Drive sync-a vise ne ulazi u petlju izmedju connected i syncing kada nema promjena podataka za slanje",
      "Google Drive sync vise ne tretira quick-calc historiju kao stalno promijenjenu kada starijim lokalnim podacima nedostaje oznaka vremena sync-a",
    ],
  },
  {
    version: "2.5.0",
    date: "2026-03-30",
    added: [
      "Backend-assisted Google Drive sync for templates, projects, favourites, compare items, and quick-calc history using encrypted per-record app-data storage",
    ],
    added_bs: [
      "Backend-assisted Google Drive sync za sablone, projekte, favorite, compare stavke i quick-calc historiju koristeci sifrovano cuvanje zapis-po-zapis u app-data prostoru",
    ],
    changed: [
      "Mobile calculator surfaces now use a calmer industrial look with warmer neutral surfaces, more consistent spacing, and less competing color emphasis",
      "Primary calculator controls, result bar, and result sheet were tightened into a more deliberate mobile-first hierarchy with unified motion and panel styling",
      "Desktop sidebar and multi-column workspace now use a more refined shell with calmer hierarchy, clearer panel controls, and more cohesive column framing",
      "Accent color now uses a darker burnished-copper tone instead of the previous yellow-leaning highlight for a more premium visual feel",
      "Mobile screen shells now blend more closely into the page background so the app feels more unibody and less like a separate inner slab",
      "Result quick metrics now use a clearer card hierarchy with stronger scanability across desktop results and the expanded mobile result sheet",
      "Settings now include a Data & Sync section with passphrase-based encryption, reconnect, remote reset, manual sync, and local import/export controls",
    ],
    changed_bs: [
      "Postavke sada ukljucuju Podaci i sync sekciju sa sifrovanjem preko lozinke, ponovnim povezivanjem, resetom udaljene kopije, rucnim sync-om i lokalnim import/export kontrolama",
      "Mobilne povrsine kalkulatora sada koriste smireniji industrijski izgled sa toplijim neutralnim povrsinama, ujednacenijim razmacima i manje konkurentskog kolor naglasavanja",
      "Primarne kontrole kalkulatora, result bar i result sheet su zategnuti u namjerniju mobile-first hijerarhiju sa ujednacenim motion i panel stilovima",
      "Desktop sidebar i visekolonski radni prostor sada koriste profinjeniji shell sa smirenijom hijerarhijom, jasnijim panel kontrolama i skladnijim uokvirivanjem kolona",
      "Naglasena boja sada koristi tamniji burnished-copper ton umjesto prethodnog zuto-orijentisanog highlighta za premium vizuelni osjecaj",
      "Mobilni ekrani sada se vise stapaju sa pozadinom stranice tako da aplikacija djeluje vise unibody, a manje kao odvojena unutrasnja ploca",
      "Brze metrike rezultata sada koriste jasniju hijerarhiju kartica sa boljom preglednoscu kroz desktop rezultate i prosireni mobilni result sheet",
    ],
    fixed: [
      "Google Drive sync now survives expired file ids by recreating missing remote records and resumes auth handoff cleanly across popup and mobile redirect flows",
    ],
    fixed_bs: [
      "Google Drive sync sada prezivljava istekle file id vrijednosti ponovnim kreiranjem nedostajucih udaljenih zapisa i uredno nastavlja auth handoff kroz popup i mobilni redirect tok",
    ],
  },
  {
    version: "2.4.2",
    date: "2026-03-26",
    added: [
      "iOS startup splash images for a native-feeling launch experience across iPhone and iPad screen sizes",
    ],
    added_bs: [
      "iOS startup splash slike za prirodniji native-osjecaj pokretanja na iPhone i iPad velicinama ekrana",
    ],
    changed: [
      "Viewport metadata now uses fixed scaling and keyboard overlay behavior for a more stable app-shell experience on mobile",
      "Global touch behavior now suppresses browser callout artifacts and improves pointer/selection ergonomics in app-like interactions",
      "Result values in key summary and cost sections can now be selected for easier copy/share workflows",
    ],
    changed_bs: [
      "Viewport metapodaci sada koriste fiksno skaliranje i keyboard overlay ponasanje za stabilnije app-shell iskustvo na mobilnim uredjajima",
      "Globalno touch ponasanje sada uklanja browser callout artefakte i poboljsava pointer/selection ergonomiju u app-like interakcijama",
      "Vrijednosti rezultata u kljucnim summary i cost sekcijama sada se mogu oznaciti radi lakseg copy/share toka",
    ],
    fixed: [
      "Fixed a hydration mismatch in the mobile bottom tab bar by rendering saved/projects badges only after client hydration",
    ],
    fixed_bs: [
      "Ispravljen hydration mismatch u mobilnom donjem tab baru tako sto se oznake za sacuvano/projekte prikazuju tek nakon client hydration koraka",
    ],
  },
  {
    version: "2.4.1",
    date: "2026-03-26",
    added: [
      "Custom mobile numpad for numeric inputs to deliver a more native app-like entry flow without relying on the OS keyboard",
    ],
    added_bs: [
      "Prilagodjeni mobilni numpad za numericke unose koji pruza prirodniji app-like tok unosa bez oslanjanja na sistemsku tastaturu",
    ],
    fixed: [
      "On mobile, opening Add to template from the result overlay now closes the result sheet first so the Template Builder appears in front",
      "Result overlay close behavior is now synchronized with the Template Builder flow to prevent stuck overlay states",
    ],
    fixed_bs: [
      "Na mobilnim uredjajima, otvaranje Dodaj u sablon iz result overlaya sada prvo zatvara result sheet kako bi se Builder sablona prikazao ispred",
      "Ponasanje zatvaranja result overlaya sada je sinhronizovano sa tokom Buildera sablona kako bi se sprijecila zaglavljena stanja overlaya",
    ],
  },
  {
    version: "2.4.0",
    date: "2026-03-25",
    added: [
      "Templates workspace for reusable multi-part assemblies with a dedicated full-screen Template Builder",
      "Option to append newly prepared parts directly into an existing template from the builder",
    ],
    added_bs: [
      "Radni prostor Sabloni za visekratne vise-dijelne sklopove sa posebnim full-screen Builderom sablona",
      "Opcija dodavanja novo pripremljenih dijelova direktno u postojeci sablon iz buildera",
    ],
    changed: [
      "Saved workspace is now presented as Templates with clearer naming across tabs, sidebar, and save flow",
      "Template entries now support search, sort (newest, recently used, most used), duplication, tags, and usage metadata",
      "Applying a template now tracks usage count and last-used timestamp to support power-user workflows",
      "Templates now include multi-select mode with bulk duplicate and bulk delete actions",
      "Template-to-project flow now adds the whole template with quantity scaling, without per-part override rules",
    ],
    changed_bs: [
      "Radni prostor Sacuvano sada je predstavljen kao Sabloni sa jasnijim nazivima kroz tabove, bocni panel i tok cuvanja",
      "Stavke sablona sada podrzavaju pretragu, sortiranje (najnovije, nedavno koristeno, najcesce koristeno), dupliranje, oznake i metapodatke o koristenju",
      "Primjena sablona sada biljezi broj koristenja i vrijeme zadnjeg koristenja za naprednije tokove rada",
      "Sabloni sada imaju rezim vise odabira sa grupnim dupliranjem i grupnim brisanjem",
      "Tok dodavanja u projekat sada dodaje cijeli sablon sa skaliranjem kolicine, bez pravila override-a po dijelu",
    ],
  },
  {
    version: "2.3.0",
    date: "2026-03-24",
    added: [
      "Text Size setting (Small / Medium / Large) in Workspace settings to scale all text in the app",
    ],
    added_bs: [
      "Podesavanje velicine teksta (Mala / Srednja / Velika) u postavkama radnog prostora za skaliranje svog teksta u aplikaciji",
    ],
    changed: [
      "Standardized all arbitrary pixel-based font sizes to Tailwind scale classes for consistent text scaling",
      "Alternative profile cards now show family and designation on one line",
      "Matched label sizes in key specs and alternative cards for a more uniform look",
    ],
    changed_bs: [
      "Standardizirane sve proizvoljne velicine fontova u pikselima na Tailwind klase za konzistentno skaliranje teksta",
      "Kartice alternativnih profila sada prikazuju porodicu i oznaku u jednom redu",
      "Uskladjene velicine oznaka u kljucnim specifikacijama i karticama alternativa za ujednaceniji izgled",
    ],
  },
  {
    version: "2.2.2",
    date: "2026-03-24",
    changed: [
      "Specs panel Alternatives now compare compatible profile families by logical peers like IPE 100 vs IPN 100 or HEA 100 instead of surfacing only the active family",
      "Alternatives are now narrowed to genuinely close suggestions, so far-away sizes such as IPE 600 no longer appear when the active selection is around 100",
      "Specs panel Alternatives now use compact full-width cards that keep the content grouped inside each suggestion instead of stretching every metric into a flat table row",
      "Selecting a compatible manual-profile alternative can now switch both the profile type and dimensions in one action",
    ],
    changed_bs: [
      "Alternative u panelu Specifikacije sada porede kompatibilne porodice profila po logickim parovima kao sto su IPE 100 prema IPN 100 ili HEA 100 umjesto da prikazuju samo aktivnu porodicu",
      "Alternative su sada suzene na stvarno bliske prijedloge, pa se udaljene velicine poput IPE 600 vise ne pojavljuju kada je aktivni odabir oko 100",
      "Alternative u panelu Specifikacije sada koriste kompaktne kartice pune sirine koje drze sadrzaj grupisanim unutar svakog prijedloga umjesto razvucenih ravnih redova",
      "Odabir kompatibilne alternative rucnog profila sada moze promijeniti i tip profila i dimenzije u jednoj akciji",
    ],
    fixed: [
      "Square hollow and rectangular tube Alternatives now link across equivalent outer sizes and wall thicknesses instead of staying isolated inside a single manual profile family",
    ],
    fixed_bs: [
      "Alternative za kvadratne i pravougaone cijevi sada povezuju ekvivalentne vanjske dimenzije i debljine stijenke umjesto da ostanu izolovane unutar jedne rucne porodice profila",
    ],
  },
  {
    version: "2.2.1",
    date: "2026-03-24",
    changed: [
      "Structural Alternatives now use a searchable, sortable family list with direct profile switching, selected-first ordering, and full-job impact values for the active size family",
      "Manual and commercial profile families now use the same Alternatives list style as structural profiles instead of a separate lookup table",
      "Alternatives rows were tightened into a denser list with smaller typography to match the compact desktop Specs layout",
      "Alternatives now use only the blue active selection state and no longer show a shifting secondary badge",
      "Specs panel now focuses the lower section on dimensions and alternatives by removing the separate Formula and References cards",
    ],
    changed_bs: [
      "Konstrukcione Alternative sada koriste pretrazivu i sortiranu listu sa direktnim prebacivanjem profila, redoslijedom aktivni-prvo i vrijednostima uticaja na cijeli posao za aktivnu porodicu velicina",
      "Rucne i komercijalne porodice profila sada koriste isti stil liste Alternative kao i konstrukcioni profili umjesto odvojene lookup tabele",
      "Redovi Alternative su zbijeni u guscu listu sa manjom tipografijom kako bi odgovarali kompaktnijem desktop rasporedu panela Specifikacije",
      "Alternative sada koriste samo plavo stanje aktivnog odabira i vise ne prikazuju pomjerajucu sekundarnu oznaku",
      "Panel Specifikacije sada fokusira donji dio na dimenzije i alternative uklanjanjem posebnih kartica Formula i Reference",
    ],
    fixed: [
      "Specs panel Alternatives labels now fall back to readable copy instead of exposing raw translation keys when localized strings are unavailable",
      "Specs panel Alternatives rows no longer stretch and misalign inside the desktop column layout",
      "Square hollow sections in the Specs panel now render as true square tubes instead of reusing the same rectangular SVG proportions as RHS profiles",
    ],
    fixed_bs: [
      "Oznake Alternative u panelu Specifikacije sada koriste citljiv rezervni tekst umjesto prikaza sirovih prevodnih kljuceva kada lokalizovani stringovi nisu dostupni",
      "Redovi Alternative u panelu Specifikacije se vise ne razvuku i ne poravnavaju pogresno unutar desktop rasporeda kolona",
      "Kvadratne cijevi u panelu Specifikacije sada se crtaju kao pravi kvadratni profili umjesto da koriste iste pravougaone SVG proporcije kao RHS profili",
    ],
  },
  {
    version: "2.2.0",
    date: "2026-03-23",
    added: [
      "Desktop column mode now includes a dedicated Specs panel with synced engineering-style profile drawings, key dimensions, and family lookup tables",
      "Profile lookup now covers every profile type with repo-owned numeric spec data, including live manual-profile drawings and EN family tables for structural sections",
    ],
    added_bs: [
      "Desktop rezim kolona sada ukljucuje poseban panel Specifikacije sa sinhronizovanim inzenjerskim crtezima profila, kljucnim dimenzijama i tabelama porodice profila",
      "Pregled profila sada pokriva sve tipove profila uz numericke specifikacije iz repozitorija, ukljucujuci zive crteze rucnih profila i EN tabele porodice za konstrukcione sekcije",
    ],
    changed: [
      "Specs panel drawings now use cleaner engineering callouts, unequal-angle support, and more distinct silhouettes for IPN/IPE/HE, UPN/UPE, and corrugated profiles",
      "Specs cards and family lookup tables now surface denser engineering data including kg/m, inner dimensions, clear heights, flange projection, and similarity-sorted manual family rows",
      "Saved calculations now use the same result-style card hierarchy across drawers, mobile screens, and column mode",
      "Saved entries and project calculations now show quantity, piece length, unit weight, total weight, total cost, and surface area in a clearer layout",
      "Project list and project detail views were redesigned around totals-first summaries, grouped actions, painting stats, and refreshed breakdown cards",
    ],
    changed_bs: [
      "Crtezi u panelu Specifikacije sada koriste cisce inzenjerske oznake, podrsku za nejednake L profile i jasnije siluete za IPN/IPE/HE, UPN/UPE i valovite profile",
      "Kartice specifikacija i lookup tabele porodice sada prikazuju gusce inzenjerske podatke ukljucujuci kg/m, unutrasnje dimenzije, ciste visine, izbacaj pojasa i slicnosno sortirane rucne redove porodice",
      "Sacuvani izracuni sada koriste istu hijerarhiju kartica kao rezultat kroz drawere, mobilne ekrane i rezim kolona",
      "Sacuvane stavke i kalkulacije u projektu sada jasnije prikazuju kolicinu, duzinu komada, masu po komadu, ukupnu masu, ukupnu cijenu i povrsinu",
      "Lista projekata i detalji projekta su redizajnirani oko pregleda sa glavnim totalima, grupisanih akcija, statistike farbanja i osvjezenih breakdown kartica",
    ],
    fixed: [
      "L-angle drawings now keep the thickness callout outside the profile and manual angle lookup now includes unequal standard sizes",
    ],
    fixed_bs: [
      "Crtezi L profila sada drze oznaku debljine izvan profila, a rucni lookup za uglove sada ukljucuje i nejednake standardne velicine",
    ],
  },
  {
    version: "2.1.0",
    date: "2026-03-23",
    changed: [
      "Results were redesigned across desktop and column mode with a grouped summary, quick metrics, clearer cost breakdown, and compact references",
      "Column-mode result panels now keep the summary and primary actions sticky while you scroll through the details",
      "Calculation details now switch to stacked rows in narrow result columns for better readability without horizontal scrolling",
    ],
    changed_bs: [
      "Rezultati su redizajnirani na desktopu i u rezimu kolona sa grupisanim pregledom, brzim metrikama, jasnijom razradom cijene i kompaktnim referencama",
      "Panel rezultata u rezimu kolona sada drzi pregled i glavne akcije ljepljivim dok skrolate kroz detalje",
      "Detalji izracuna se sada prikazuju kao slozeni redovi u uskim kolonama rezultata radi bolje citljivosti bez horizontalnog skrolanja",
    ],
  },
  {
    version: "2.0.0",
    date: "2026-03-23",
    added: [
      "TweetDeck-style multi-column layout — open calculator, result, saved, projects, settings, and compare panels side-by-side on wide desktops (≥1440px)",
      "Resizable columns — drag handles between columns to manually resize each panel",
      "Column controls — add, remove, reorder, and switch panel types via column header dropdowns and buttons",
      "Columns toggle button in sidebar with Ctrl+Shift+L keyboard shortcut",
      "Column layout persists across page refreshes via localStorage",
      "Full-viewport immersive mode — multi-column layout fills 100vh with independent per-column scrolling",
    ],
    added_bs: [
      "TweetDeck-stil višekolonski raspored — otvorite kalkulator, rezultat, sačuvano, projekte, postavke i usporedbu jedan pored drugog na širokim ekranima (≥1440px)",
      "Promjena veličine kolona — povucite ručke između kolona da ručno promijenite veličinu svakog panela",
      "Kontrole kolona — dodajte, uklonite, preuredite i promijenite tip panela putem padajućih izbornika i dugmadi u zaglavlju kolone",
      "Dugme za kolone u bočnoj traci sa Ctrl+Shift+L prečicom na tastaturi",
      "Raspored kolona se čuva između osvježavanja stranice putem localStorage",
      "Režim punog ekrana — višekolonski raspored zauzima 100vh sa nezavisnim skrolanjem po koloni",
    ],
    changed: [
      "Desktop result panel sidebar widened from 300/340px to 340/400px (lg/xl breakpoints)",
      "Result panels now use a grouped summary, quick metrics, clearer cost breakdown, and sticky top actions in column mode for faster scanning",
      "Drawers are automatically suppressed when their content is already visible as a column",
      "Quantity stepper buttons and unit price input made responsive for narrow column widths",
      "JSON external store now caches parsed values to prevent infinite re-render loops with useSyncExternalStore",
      "Column mode now adapts to actual workspace width, uses an Add panel picker for unused panels, and renders the result panel embedded inside the column shell instead of nesting a second outer card",
    ],
    changed_bs: [
      "Panel rezultata sada koristi grupisani pregled, brze metrike, jasniju razradu cijene i ljepljive gornje akcije u rezimu kolona radi brzeg citanja",
      "Režim kolona se sada prilagodjava stvarnoj sirini radnog prostora, koristi Dodaj panel birac za neiskoristene panele i prikazuje rezultat ugradjen u okvir kolone bez dodatne spoljne kartice",
      "Bočna traka rezultata na desktopu proširena sa 300/340px na 340/400px (lg/xl prijelomne tačke)",
      "Ladičari se automatski sakrivaju kada je njihov sadržaj već vidljiv kao kolona",
      "Dugmad za količinu i unos cijene po jedinici prilagođeni za uske širine kolona",
      "JSON eksterni store sada kešira parsirane vrijednosti da spriječi beskonačne petlje renderiranja sa useSyncExternalStore",
    ],
    fixed: [
      "Compare panel now renders full content in column mode instead of placeholder text",
      "Quantity +/- buttons no longer overflow into adjacent unit price field in narrow layouts",
      "Saved column layouts are normalized on load, duplicate panels are blocked, resize handles respect one shared minimum width, and over-wide saved layouts now fall back to the standard desktop view until enough space is available",
    ],
    fixed_bs: [
      "Sacuvani rasporedi kolona se sada normalizuju pri ucitavanju, dupli paneli su blokirani, rucke za promjenu velicine koriste jednu zajednicku minimalnu sirinu, a preuski prikazi privremeno vracaju standardni desktop raspored dok nema dovoljno prostora",
      "Panel za usporedbu sada prikazuje potpuni sadržaj u režimu kolona umjesto teksta zamjene",
      "Dugmad za količinu +/- se više ne preklapaju sa susjednim poljem za cijenu u uskim rasporedima",
    ],
  },
  {
    version: "1.8.0",
    date: "2026-03-19",
    added: [
      "Paintable surface area calculated for every profile type — outer perimeter × length × quantity displayed in results, project aggregates, CSV and PDF exports",
      "Painting cost estimation at project level — configurable paint price per kg and coverage rate (m²/kg, default 8) with automatic paint-needed and total-cost rollup",
      "Multiple paint coats — adjustable coat count (1–10) per project; paint needed scales accordingly",
      "Perimeter data for all 138 EN standard profile sizes — IPE, IPN, HEA, HEB, HEM, UPN, UPE, and T-sections now include perimeterMm for accurate surface area",
      "Painting section in project drawer with editable price/kg, coverage, and coats inputs",
      "Surface area column in project CSV and PDF exports",
    ],
    added_bs: [
      "Površina za farbanje izračunata za svaki tip profila — vanjski obim × dužina × količina prikazana u rezultatima, agregatima projekta, CSV i PDF izvozima",
      "Procjena troška farbanja na nivou projekta — podesiva cijena boje po kg i pokrivenost (m²/kg, zadano 8) sa automatskim izračunom potrebne boje i ukupnog troška",
      "Više slojeva boje — podesiv broj slojeva (1–10) po projektu; potrebna boja se skalira u skladu s tim",
      "Podaci o perimetru za svih 138 EN standardnih dimenzija profila — IPE, IPN, HEA, HEB, HEM, UPN, UPE i T-profili sada uključuju perimeterMm za tačan izračun površine",
      "Sekcija za farbanje u ladičaru projekta sa unosima za cijenu/kg, pokrivenost i broj slojeva",
      "Kolona površine u CSV i PDF izvozima projekta",
    ],
    changed: [
      "Calculator result receipt now shows surface area between weight and cost sections when available",
      "Clipboard copy format includes surface area line when present",
      "Project aggregate cards include painting data when surface area is available",
    ],
    changed_bs: [
      "Račun rezultata kalkulatora sada prikazuje površinu između sekcija mase i cijene kada je dostupna",
      "Format kopiranja u međuspremnik uključuje red sa površinom kada je prisutan",
      "Agregatne kartice projekta uključuju podatke o farbanju kada je površina dostupna",
    ],
  },
  {
    version: "1.7.0",
    date: "2026-03-17",
    added: [
      "Route-backed mobile app shell with dedicated Calculator, Saved, Projects, and Settings screens",
      "Localized Saved, Projects, and Settings routes with route metadata in both supported languages",
      "Edge-swipe navigation between primary mobile tabs",
    ],
    added_bs: [
      "Route-backed mobilni app shell sa zasebnim ekranima za Kalkulator, Sacuvano, Projekte i Postavke",
      "Lokalizirane rute za Sacuvano, Projekte i Postavke sa route metadata podacima na oba podrzana jezika",
      "Navigacija prevlacenjem sa ivice izmedju primarnih mobilnih tabova",
    ],
    changed: [
      "Primary mobile navigation now uses real routes with swipeable tab transitions while desktop keeps the existing sidebar and drawer workflow",
      "Current calculation state, result bar, and overlays now stay live while moving between mobile tabs",
      "Settings and Projects now reuse shared content as full mobile screens instead of mobile-only sheets",
      "Mobile breakpoints are aligned to the app-shell experience across tabs and overlays",
    ],
    changed_bs: [
      "Primarna mobilna navigacija sada koristi stvarne rute sa swipe prijelazima izmedju tabova, dok desktop zadrzava postojeci sidebar i drawer tok rada",
      "Trenutno stanje kalkulacije, result bar i overlayi ostaju aktivni dok se prelazi izmedju mobilnih tabova",
      "Postavke i Projekti sada koriste zajednicki sadrzaj kao pune mobilne ekrane umjesto mobilnih sheetova",
      "Mobilni breakpointi su uskladjeni sa app-shell iskustvom kroz tabove i overlaye",
    ],
    fixed: [
      "Missing labels in the new mobile app shell for the Saved sidebar entry and result-bar actions",
      "Swipe-to-action rows now block tab-swipe navigation to avoid gesture conflicts",
    ],
    fixed_bs: [
      "Ispravljene su nedostajuce oznake u novom mobilnom app shellu za stavku Sacuvano u sidebaru i akcije result bara",
      "Redovi sa swipe akcijama sada blokiraju tab-swipe navigaciju kako bi se izbjegli konflikti gesti",
    ],
  },
  {
    version: "1.6.0",
    date: "2026-03-11",
    added: [
      "Named saves — calculations can now be saved with a custom name and optional notes via a save dialog",
      "Save dialog: name input + notes textarea shown when clicking Save on any result",
      "⋯ action sheet on mobile — single button opens Compare, Save, and Add to Project in one place",
      "Bookmark icon fills when the current calculation is already saved",
    ],
    added_bs: [
      "Imenovanaa sačuvana izračunavanja — izračuni se sada mogu sačuvati s prilagođenim imenom i opcionalnim bilješkama putem dijaloga za čuvanje",
      "Dijalog za čuvanje: polje za ime i tekstualno polje za bilješke prikazano pri kliku na Sačuvaj za bilo koji rezultat",
      "⋯ akcijski list na mobilnom — jedan gumb otvara Usporedi, Sačuvaj i Dodaj u projekt na jednom mjestu",
      "Ikona oznake se popunjava kada je trenutni izračun već sačuvan",
    ],
    changed: [
      "Auto-save history removed — replaced with intentional named saves (no more automatic clutter)",
      "Bottom tab bar: History tab replaced with Saved tab — bookmark icon with count badge",
      "Saved items redesigned to match project card style — bordered cards with small icon buttons, no timestamp",
      "Category-colored icons (tubes=blue, plates=amber, structural=green, bars=purple) in saved drawer and project calculations",
      "Grade badges color-matched to profile category for quick material recognition",
    ],
    changed_bs: [
      "Automatska historija uklonjena — zamijenjena namjernim imenovanim sačuvavanjima (bez automatskog nereda)",
      "Donja traka kartica: kartica Historija zamijenjena karticom Sačuvano — ikona oznake s brojanikom",
      "Sačuvane stavke redizajnirane u stilu projektnih kartica — obrubljene kartice s malim ikonama gumbima, bez vremenskog pečata",
      "Ikone obojene po kategoriji (cijevi=plava, ploče=jantarna, konstrukcioni=zelena, šipke=ljubičasta) u ladičaru sačuvanih i projektnim kalkulacijama",
      "Oznake materijala usklađene bojom s kategorijom profila za brzo prepoznavanje",
    ],
    fixed: [
      "Quick Calc no longer resets price basis, unit price, currency, waste, VAT, and rounding precision when loading a result — user settings are now preserved app-wide",
    ],
    fixed_bs: [
      "Brzi izračun više ne resetuje osnovu cijene, jediničnu cijenu, valutu, otpad, PDV i preciznost zaokruživanja pri učitavanju rezultata — korisničke postavke su sada sačuvane u cijeloj aplikaciji",
    ],
  },
  {
    version: "1.5.0",
    date: "2026-03-09",
    added: [
      "Ctrl+K quick-calculate palette with 459 EN-standard commercial sizes (IPE, IPN, HEA, HEB, HEM, UPN, UPE, angles, T-sections)",
      "Keyboard navigation in the palette (arrow keys, Enter, Escape)",
      "Project cost metrics, per-calculation notes, and PDF export",
      "Sorting and filtering within projects (by weight, cost, date)",
      "Project duplication shortcut",
      "Dimension preset management — save, load, and delete presets per profile",
    ],
    added_bs: [
      "Ctrl+K paleta za brzi izračun sa 459 EN standardnih komercijalnih dimenzija (IPE, IPN, HEA, HEB, HEM, UPN, UPE, uglovi, T-profili)",
      "Navigacija tipkovnicom u paleti (strelice, Enter, Escape)",
      "Troškovni pokazatelji projekta, bilješke po kalkulaciji i PDF izvoz",
      "Sortiranje i filtriranje unutar projekata (po masi, cijeni, datumu)",
      "Prečica za dupliciranje projekta",
      "Upravljanje dimenzijskim presetovima — čuvanje, učitavanje i brisanje po profilu",
    ],
    changed: [
      "Results bar unified across mobile and desktop with receipt-style layout",
      "Mobile result overlay redesigned for clarity and touch targets",
    ],
    changed_bs: [
      "Traka rezultata ujednačena na mobilnom i desktopu u obliku računa",
      "Mobilni prikaz rezultata redizajniran za jasniji prikaz i bolji dodir",
    ],
    fixed: [
      "Results bar weight and cost display inconsistency between mobile mini-card and desktop panel",
    ],
    fixed_bs: [
      "Nekonzistentnost prikaza mase i cijene između mobilne mini-kartice i desktop panela",
    ],
  },
  {
    version: "1.4.0",
    date: "2026-03-06",
    added: [
      "Quick Calc @ trigger — type @ to launch quick calculation from any input",
      "Material badge shown alongside quick-calc results",
      "Keyboard shortcuts modal (? key) listing all shortcuts",
      "Presets — save and reload frequently used dimension sets per profile",
      "Length support in plate/sheet presets with overflow popover",
      "RHS (rectangular hollow section) quick-calc example",
    ],
    added_bs: [
      "Quick Calc @ okidač — upišite @ za pokretanje brzog izračuna",
      "Oznaka materijala prikazana uz rezultate brzog izračuna",
      "Modal prečica tipkovnice (? tipka) sa svim prečicama",
      "Presetovi — čuvanje i učitavanje često korištenih dimenzija po profilu",
      "Podrška dužine u presetovima za ploče/limove sa skočnim prozorom",
      "Primjer brzog izračuna za RHS (pravokutna šuplja sekcija)",
    ],
    changed: [
      "Plates and sheets: improved preset UX with overflow popover",
      "Quick Calc palette: added material badge and improved result display",
    ],
    changed_bs: [
      "Ploče i limovi: poboljšano iskustvo preseta sa skočnim prozorom",
      "Paleta brzog izračuna: dodana oznaka materijala i poboljšan prikaz rezultata",
    ],
    fixed: [
      "Share-result button removed in favour of project-based workflow",
      "Single-piece weight calculation corrected for edge cases",
    ],
    fixed_bs: [
      "Uklonjen gumb za dijeljenje rezultata zamijenjen projektnim tokom rada",
      "Ispravljen izračun mase jednog komada za rubne slučajeve",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-02-26",
    added: [
      "Mobile bottom tab bar — native-app-style navigation",
      "Mini result card above the tab bar showing live weight/cost",
      "Haptic feedback on tab switches and key interactions",
      "Swipe gestures on bottom sheets for natural dismiss",
      "Animated drawers — smooth spring-based slide-in/out for all panels",
      "Visual grouping of profile families in the selector",
    ],
    added_bs: [
      "Mobilna donja traka kartica — navigacija nalik nativnoj aplikaciji",
      "Mini-kartica rezultata iznad trake kartica sa živim prikazom mase/cijene",
      "Haptička povratna informacija pri promjeni kartica i ključnim interakcijama",
      "Gestovi prevlačenja na donjem listu za prirodno zatvaranje",
      "Animirani ladičari — glatki ulaz/izlaz sa spring fizikom za sve panele",
      "Vizualno grupiranje familija profila u selektoru",
    ],
    changed: [
      "Mobile layout restructured with improved visual hierarchy",
      "PWA install prompt redesigned for clarity",
      "Form fields reorganized for better mobile ergonomics",
    ],
    changed_bs: [
      "Mobilni raspored restrukturiran sa poboljšanom vizualnom hijerarhijom",
      "PWA prompt za instalaciju redizajniran za veću jasnoću",
      "Polja forme reorganizirana za bolju upotrebljivost na mobilnom",
    ],
  },
  {
    version: "1.2.0",
    date: "2026-02-20",
    added: [
      "Find Quantity mode (reverse calculator) — enter a target weight to get required quantity or length",
      "Compare drawer — side-by-side comparison of up to 5 calculations",
    ],
    added_bs: [
      "Način pronalaska količine (obrnuti kalkulator) — unesite ciljnu masu za traženu količinu ili dužinu",
      "Ladičar za usporedbu — poređenje do 5 izračuna jedan pored drugog",
    ],
    fixed: [
      "Translation key for duplicate count label in Bosnian locale",
    ],
    fixed_bs: [
      "Ključ prijevoda za oznaku duplikata na bosanskom jeziku",
    ],
  },
  {
    version: "1.1.0",
    date: "2026-02-19",
    added: [
      "PWA / offline support — app installs as a standalone app on mobile and desktop",
      "Service worker with app-shell caching strategy",
      "Offline fallback page when network is unavailable",
      "Offline status banner when connectivity is lost mid-session",
      "PWA update banner prompting users to reload for new versions",
      "Unified modal design across all drawers",
    ],
    added_bs: [
      "PWA / offline podrška — aplikacija se instalira kao samostalna na mobilnom i desktopu",
      "Service worker sa strategijom keširanja aplikacijske ljuske",
      "Stranica za offline prikaz kada nema mreže",
      "Baner offline statusa kada veza nestane tokom sesije",
      "PWA baner ažuriranja koji poziva korisnike da ponovo učitaju za novu verziju",
      "Ujednačen dizajn modala u svim ladičarima",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-02-13",
    added: [
      "Core metal weight and price calculator for 12 profile types (bars, tubes, plates, structural)",
      "EN-standard structural profiles: IPE, IPN, HEA, HEB, HEM, UPN, UPE, angles, T-sections",
      "Steel, stainless steel, and aluminum with EN-standard densities",
      "Pricing modes: per kg, per metre, per piece",
      "VAT and material waste percentage inputs",
      "Unit conversion: mm, cm, m, in, ft; kg and lb",
      "Calculation traceability — dataset version, formula reference, detailed breakdown",
      "Local browser history with star/save support (last 10 entries)",
      "CSV export of calculation results",
      "Contact / feedback form with rate limiting and CAPTCHA",
      "Bilingual UI: English and Bosnian",
      "Dark mode, light mode, and system-preference auto-detection",
      "Responsive layout — desktop sidebar and mobile-optimised form",
    ],
    added_bs: [
      "Osnovna kalkulator mase i cijene metala za 12 tipova profila (šipke, cijevi, ploče, konstrukcioni)",
      "EN standardni konstrukcioni profili: IPE, IPN, HEA, HEB, HEM, UPN, UPE, uglovi, T-profili",
      "Čelik, nehrđajući čelik i aluminij sa EN standardnim gustoćama",
      "Načini cijenovanja: po kg, po metru, po komadu",
      "Unos PDV-a i procenta otpadnog materijala",
      "Konverzija jedinica: mm, cm, m, in, ft; kg i lb",
      "Sljedivost izračuna — verzija dataseta, referenca formule, detaljan pregled",
      "Lokalna historija browsera sa podrškom za zvjezdicu/čuvanje (zadnjih 10 unosa)",
      "CSV izvoz rezultata izračuna",
      "Kontakt / forma za povratne informacije sa ograničenjem zahtjeva i CAPTCHA",
      "Dvojezično korisničko sučelje: engleski i bosanski",
      "Tamni, svijetli i automatski način prikaza",
      "Prilagodljiv raspored — bočna traka za desktop i forma optimizirana za mobilni",
    ],
  },
];

/** Latest app version — matches the first (newest) entry in CHANGELOG. */
export const APP_VERSION = CHANGELOG[0].version;


