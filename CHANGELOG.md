# Changelog

All notable changes to FerroScale are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [3.39.0] - 2026-12-24

### Changed

- FerroScale has a new font. Barlow, the lettering of road signs and machine plates, replaces the three it used before, everywhere: words, titles and figures. Digits still line up in columns, and every Bosnian letter is there
- The phone is made of soft cards. The answer card shows the steel you are weighing, drawn as cut bars beside the figure, with the price and Breakdown as two full-size buttons under it; today's tape draws each line's section, and the line you are on waits on its own tray with Add. The command bar works as before
- On the phone, the breakdown keeps its figures and its order, but weight and cost are each a card, with the total on a tray instead of between ruled lines
- Projects on the phone are cards: the job's steel drawn, what it is made of as one bar, its status, a pill when it is due soon or late, its weight and its value. Client, sort and category are pills in one row, and Select picks several jobs at once
- A project's page on the phone opens on one card with the steel, the price, where the money goes (material, labour, paint and extras, markup), and weight, items and markup. The bill of material is one card with each section drawn, and the field for the next item stays at the foot of the screen. Print quote is at the top of the page; inserting an assembly is under ···
- Customers on the phone are cards with what is open against what they have ever ordered. A customer's page has their numbers, jobs, quote defaults and details in a card each; Archive and Delete are under ···
- Saved parts on the phone are drawn tiles, two to a row, pinned ones first. Tap one to load it; edit, add to a project and the rest are on the tile
- Tape, Saved, Projects and Customers are four tabs by name at the top of the phone's library. Inside a project or a customer, Back goes up to the list instead of closing the library
- On the computer every page has the same soft cards. Home keeps the layout you know, command bar on top, the answer and today's session on the left and the breakdown on the right, with the steel drawn beside the figure
- Projects on the computer open as a list with the picked job beside it: its steel, value, weight, margin and status, and Open project. Cards and board are still there. A project's page starts with the steel, the price and where the money goes, then the bill of material with each section drawn, and the field for the next item stays at the foot
- Customers on the computer are rows with their jobs drawn beside the name, and a customer opens on a page of its own: numbers, jobs, quote defaults and details
- Saved on the computer shows drawn tiles with the picked part open beside them. The old table is still there as Compact view
- Painting and paint no longer count twice. On a project, the Painting line is what the customer pays, and Paint needed shows the kilograms to buy for each coat and takes their cost off what you keep. Bill paint separately adds the paint to the price again; it stays on for projects that already had coats, so their totals do not change

### Fixed

- On an iPhone, tapping a field in a project, a customer or Settings no longer zooms the page in
- FerroScale on the Home Screen of an iPhone with iOS 26 or 27 no longer leaves an empty strip at the bottom, and the top is no longer blurred under the clock. iOS reads one of the settings only when the icon is added: if the top still looks blurred after the update, back up or sync first, then add FerroScale to the Home Screen again

## [3.38.1] - 2026-12-24

### Changed

- While you type on the phone, the suggestions get more room and are easier to read: the answer card steps aside until the line has an answer (the list's heading already names the profile), the rows are a little tighter, sizes and their kg/m are larger, and the first suggestion, the one Enter picks, is outlined

### Fixed

- On an iPhone with FerroScale on the Home Screen, the command bar sits right on the keyboard again. The app did not notice the keyboard there (iOS shrinks the whole page along with it), so an empty strip the height of the home bar stayed under the bar and pushed the suggestions off the screen
- On the phone, the new-version and offline banners sit under the status bar instead of behind it, where an installed iPhone app blurred them under the clock and Update now could not be tapped

## [3.38.0] - 2026-12-22

### Added

- A job's price is a list of cost lines: galvanizing or painting by kg or m², labour by kg or by hour, cutting per piece, welding per metre, transport as a fixed sum, consumables as a % of the steel, a discount as a % of everything. Each line takes what the customer pays and, if you want, what it costs you, a minimum charge, extra weight (for a galvanizer who weighs after zinc) and which assemblies it covers. The quantity comes from the job (its kg, m² of surface, metres and pieces) and can be typed over. Older jobs keep their totals: labour hours and extras show as lines
- Rates & presets in Settings: your price list of services, job presets (Supply only, Fabricated + painted, Fabricated + galvanized, Duplex) that a new job starts from, the preset new jobs use, and a default VAT for quotes. A customer can have a preset of their own, and New project shows which one the job is priced with
- A job's quote reads Steel, Work and services, Net, VAT and Total, with what you pay out, what you keep and the price per kg. Save the quote as an option (A, B, C) to weigh galvanized against painted side by side, then use the one the customer picks
- Compare weighs every pinned size at your line's length and pieces (or As typed), with Iy, Wel,y and Wel,z against your line from the catalogue, and says in one sentence which lighter section is at least as stiff and strong, with a warning when its weak axis is much weaker. Try next to adds the size down, the size up and the lightest beam that holds
- Compare has no page or tab of its own any more: it sits at the foot of the breakdown, on the desk and in the phone's breakdown. The line in the bar is the base, and each pinned size is a card against it: drawn to scale over your line's outline, its weight and price, HOLDS or TOO WEAK, and Use in bar. Pin the line (⌘↵, or Pin under the breakdown), change the bar, and the pin stays to weigh the new line against. Use in bar swaps a card into the bar and pins the line it replaced; on an assembly it swaps only that item. Hide folds it to one line
- Your lines: what you weigh again and again (Often, with how many times), then your newest lines with when you logged them (Recent), and everything by day with a search one tap further. On the phone it is the first tab of the library, opening on today's session drawn like the desk's tape — profile, length × pieces and weight apart, a running total, → Project and Clear — with Often and every day under Everything, by day; on the desk, Your lines on the session tape opens Often and every day at once. Both are there before anything is logged today — on the phone, the clock in the top bar. It keeps 200 lines instead of 50
- Click the big result figure on the desk, or hold it on the phone, to copy the answer as one line — HEA 120 · S235JR · 6m × 2 pcs = 238.7 kg · € 286.44 — ready to paste into a message. A tap on the phone still opens the breakdown

### Changed

- The printed quote shows customer prices only: items at their selling price, services at what the customer pays, Net, VAT and Total, and the options when there are several. Markup and shop rates no longer print, and the quote is in Bosnian when the app is
- The desk's answer card is simpler, like the phone's: the kg/m · per piece · total run strip and the length and quantity steppers are gone (the chips in the bar edit in place, and the breakdown has the rest), and + for another item sits beside Copy summary
- On the phone, the formula under the answer has a line of its own and wraps instead of being cut off, in ink rather than blue
- A job's page on the phone has a Quote tab with the pricing
- The calculator reads like a command palette. On the phone the answer is a rounded card with Breakdown one tap away and ··· for the other actions, and under it is today's tape: the lines you added, the line you're on with Add right on it, and the total after Add. Suggestions are one clean list, the bar is just a rounded field, with the whole width for your line, and the top bar shows the tape and its total. On the desk the bar and the answer are rounded cards, the answer figure is in the accent, and every action for the line is in one list that opens with ⌘J (Ctrl+J). Cool greys replace the warm paper, in graphite when dark
- A new app icon: a steel beam hanging from a crane hook, in terracotta with no tile behind it. Installed on a phone it sits on paper, and the launch screen is the mark alone on paper
- Upgraded the visual system to a Swiss Precision Instrument pairing (Geist, JetBrains Mono, Instrument Serif with full Bosnian diacritics), sharpened drafting-ground vs elevated spec-sheet contrast, and added Blueprint Ink SVG dimension callouts on a dot-grid drafting mat
- Redesigned the desktop calculator workspace: upgraded the icon rail to 66px with mono micro-labels and a 2.5px terracotta active edge, framed the answer on an elevated 2px datum-ruled spec sheet (dropping the redundant WEIGHT/PRICE toggle in favour of tapping the paired secondary metric) with an integrated 3-cell telemetry strip and inline length/quantity steppers, and turned today's session tape into a double-ruled accounting ledger
- On the desk, the lighter | current | heavier size switch under the profile drawing is gone, as it already was on the phone. The next size up and down are in Nearby sizes with the rest
- On mobile, replaced the custom on-screen keypad and token-chip box with a bottom-docked command bar for the phone's own keyboard (a 16px text input with cut-list paste). The screen is now today's tape: logged lines stack up like an adding-machine roll with a double-ruled total, and the line you are typing sits at its foot, right above the input, with Add to tape as its one main action, Save beside it and the rest under ···. It also says what the tape will read once the line is added. While typing, the tape shrinks to its newest line and a single accessory row of chips plus + and @ (the two operators the letter keyboard lacks) rides above the keyboard
- The session — its running total, Save as project and Clear — is today's lines. Older ones stay in your lines, and ↑ on the desk walks back through all of them
- The history keeps calculations, not keystrokes: a line that only finishes the one you logged a moment ago (hea120 6m, then hea120 6m x2) replaces it, and the same line typed with different spacing or capitals is kept once
- Every page now has its own link-preview card in the app's day style — a mono kicker, the page's name in the serif, one line of detail, a single ridgeline and its address — in English and Bosnian. Before, FAQ, Formula QA, Contact and the workspace tabs all previewed as the calculator's card
- Project cards show their quote build-up — material, labour, extras and paint — a yield figure from the cut list, and "N items · updated …" at the foot, and sit in wider columns. A margin set below your default is called out on the card. The select box and menu appear when you hover or focus a card

### Fixed

- Only Add puts a line on today's tape — ↵ or the Add button on the desk, Add on the phone. Clearing the line (Esc, ⌘K, ×, New calculation), saving it to the library or adding it to an assembly used to log it too, so a line you were only checking ended up in the day's total. Adding a line that is already on today's tape again now says so instead of counting it twice
- Compare reads the same way on the phone and the desk. The phone read the columns against the heaviest, so the same sizes showed different percentages
- On the phone, a line loaded back from today's tape is no longer counted twice in the total after Add, and it opens with the caret at its end
- The jobs count on Projects says "1 job" and is translated
- Menus that open over the page (a row's menu, the token stepper) use the app's colours instead of the warm paper of the rest of the site
- The library sheet on the phone is titled after its open tab instead of Parts on every tab
- Fixed the command input, chips and operator keys showing in the sans font instead of mono, and titles falling back to the sans font instead of the serif
- Restoring a backup, or pulling changes from Google Drive, now shows up immediately. Projects, customers, parts, compare, the session tape and the price book used to load once and ignore what was written to storage afterwards, so a restore only appeared after a refresh
- Google Drive sync no longer stops on a large project (a job with a few dozen lines could fail to upload), and a library of more than 100 records now reaches a new device whole instead of only its first 100
- A project's CSV export puts the totals under the right columns — the weight under Total Weight, the cost under Grand Total — and a name with a comma in it no longer shifts the cells after it
- A backup file records the app version it was made with (it always said 3.22.0) and now carries the Section properties setting
- Update now on the new-version banner reloads the app; it used to do nothing once the update had installed itself
- A first visit on a device set to dark mode opens dark, without a flash of the light theme
- The FAQ, Contact and Formula QA pages state their own address to search engines instead of pointing at the home page
- Links without a language in them — ferroscale…/saved, /projects, a bare share link — now open the app instead of a missing page, and a first visit opens in the browser's language. The language redirect had never been switched on; only the home, FAQ and Contact addresses were covered
- Changing the sync passphrase now uploads everything again. It cleared Google Drive and then sent back only what had changed since the last sync, so the rest was missing on other devices
- A first Google Drive sync of a big library goes up in batches and keeps what it has sent, instead of one request that could time out and send nothing
- Saved entries from older versions no longer upload to Google Drive on every sync
- Replacing your data from a backup now also replaces it on your other synced devices. Entries the backup did not have came back from Drive, and older ones in it lost to the copy on Drive
- At the 20-project or 500-customer limit, a new project or customer says so instead of seeming to be made and then vanishing — including a project started from an assembly or from the session tape, which ignored the limit. Inserting an assembly stops at a project's 50 lines
- The contact form, sent offline, says it could not be sent. It used to say the message was queued, but the queued copy could not get through
- Shared links to the FAQ, Contact and Formula QA pages preview as those pages, not as the home page
- The cut plan names unnamed pieces in Bosnian too
- Security fixes from code scanning: Google Drive sync checks a file's ID before using it, the contact form removes tags safely, and the Drive sign-in page escapes what it writes into its script. Next.js is updated for its security advisories

## [3.37.0] - 2026-10-08

### Added

- Customers are records of their own. Every client already typed on a project becomes a customer, and the projects that named it are linked to it. A customer keeps a contact person, phone, email, notes and a default margin, syncs to Google Drive and travels in backups
- A Customers tab on the rail (on the phone, a Customers side in the library's Projects tab): each customer with their lifetime value, jobs and what is still open or overdue, and a page with their details, a default margin for new quotes, every job they have had and + New project. Customers with jobs are archived rather than deleted
- A project's client is a link to its customer — in the quote peek and above the project page — and the client field on a project suggests your customers as you type
- New project is one dialog in two steps. First, how it starts: blank, from an assembly in your library (scaled by a multiplier), a copy of a past job, or a pasted bar list (profile, length in mm, quantity — or lines as you type them in the calculator). Then its name, customer and due date, with a preview of the quote beside it. Typing a customer that does not exist yet adds it, the customer's margin fills in the quote, and the name suggests itself — "Railing, Marko Group" — until you type one

### Changed

- The separate From assembly button on Projects is now a starting point inside New project, and + New project on a customer's page opens the same dialog with them filled in

## [3.36.0] - 2026-10-08

### Added

- Projects opens as cards, a board or a list, chosen in the header and remembered per device. A card shows what the job is made of (a strip of its profile families by weight), its quote, weight, margin, items and due date, with a terracotta rule on top when it is late or due within three days
- Projects have three new statuses — In progress, On hold and Completed — beside Draft, Quoted and Archived. The board has a column for each and a card moves between them by dragging, or by Move to… in its ⋯ menu. Completed jobs stay listed but no longer count in the totals or the attention row
- The list view adds a row of things needing attention (overdue, due within 3 days, quoted with no markup, empty drafts) and a quote peek beside the rows: material, labour, extras, paint and the quoted total, with Open, Print quote and Duplicate

### Changed

- The client rail on Projects became a row of client chips above the jobs, with the sort control beside it, and the fourth total is now the average markup instead of the number of clients

## [3.35.0] - 2026-10-01

A project page that reads like an order: the bill of material grouped by stock, and the quote built — and entered — beside it.

### Added

- A project opens on its bill of material, grouped the way it is bought: every cut of one section and grade sits under one stock line — UPN 200, L 50×50×5, chequered plate 5 mm — with its pieces, metres (m² for plate), weight and cost, and what to buy beside it (1 × 12m, 2 × 6m). Each cut keeps its note and a count you can edit. An assembly is named once — on the stock line when all its cuts belong to it, on each cut only where a line mixes assemblies, and nowhere when the whole project is one. The grouping by assembly, with its add, scale and save actions, is the next tab
- A row of totals under the project name: weight, items, stock lines and paint surface
- Clearing the command line shows a 5-second Undo in the toast, so a line you wiped by mistake comes back with one tap

### Changed

- Everything on top of the material is entered on the quote itself. The rail beside the bill of material builds the total line by line — material, markup %, labour as hours × rate, extras, paint coats — with each line's inputs on that line, so what it adds and the total move as you type. The separate labour & extras and painting cards are gone; on the phone the quote is the Details tab
- A project's markup is set on its quote, next to what it adds, instead of behind Edit details
- A cut's note sits on its own line instead of under it, and the word Note only shows on the row you point at or are typing in. In the By assembly view a row no longer repeats the assembly it sits under, and an assembly's Add, Scale and Save to library buttons show on the heading you point at (they are always in its ⋯ menu)

### Fixed

- Emptying the labour hours of a project sets them to zero. Before, the field cleared but the old hours stayed in the total
- Expense categories (hardware, transport, finishing, other) are translated; they were English in Bosnian too
- On the phone the command bar follows what you type: the caret stays at the right edge as the line grows, instead of the bar sitting on the first numbers while the caret ran off the screen — most noticeable when typing several items joined with +
- Typing + folds the item before it into one chip straight away, so the bar shows the new item while you type its first word. Before, the old item stayed spelled out until the new one had a whole word

## [3.34.0] - 2026-09-28

A first screen that shows the grammar, and a bar that reads how people talk — in English and Bosnian, in any order.

### Added

- The empty screen opens on one whole line taken apart — hea120 · 6m · x2 · s355 · @2.50/kg, each word labelled profile, length, pieces, grade, price — so a first visit shows what the bar reads before anything is typed. Tap it to load the line and see the answer. The profile tiles follow it, as the other way in
- The empty command bar cycles through example lines — a beam, a box section, an angle counted in words, a plate, a bar with its own rate — instead of one line that disappeared on the first keystroke. It holds still when reduced motion is on. The phone's bar shows them too; before, it had no example at all
- The bar reads Bosnian: cijev, kutijasti, lim, ploča, flah, plosnati, šipka, okrugli, kvadrat, ugaonik, rebrasti lim, kvadratna/pravougaona/okrugla cijev, u profil — with or without č, š, đ — and inox, prohrom, aluminij for the grade. hea120 6 metara 2 komada counts two
- English names read as one profile: square tube, rectangular tube, round tube, box section, flat bar, round bar, square bar, angle iron, expanded metal. A tube, cijev or box takes its shape from its size — three sides is box section, square when two match; two is round — and a bar with one size is round, with two flat
- Words that carry nothing — of, long, nosač, dužina, profil, a lone x — are dropped instead of failing the line
- In Bosnian the empty bar's examples are said in Bosnian (cijev 40x40x3 6m 10 kom, lim 2mm 1000x2000)

### Changed

- The phone has one keyboard: letters with a number row on top. It no longer switches to a number pad by itself — which it did the moment the letters so far made a profile name, so t (a tee) and l (an angle) threw you onto numbers in the middle of tube, tee, lim and square. Tweak opens the same keyboard, and Done returns to the action bar

### Fixed

- A count written in words at the end of the line is counted before the space after it: hea120 6m 2 pieces, 2 kom and qty 2 weighed one piece until another key was pressed, with nothing saying so. hea120 6 metres likewise read as 6 mm
- More of the ways people write a line are read: a glued count (2pcs, 4kom), a count first (2x hea120 6m), qty 2, and commas between words (hea 120, 6 m, 2 pcs)
- tube 40x40x3 is read as square box section and tube 60x40x3 as rectangular; tube with two dimensions stays round. Before, every tube was read as a pipe and three dimensions were rejected
- A size typed after a space — shs 40x, hea 12 — gets the same standard-size chips as shs40x and hea12, instead of the whole list or none
- A plate can be written thickness first: plate 10x200x300 is 10 mm thick, not rejected as 300 mm. The smallest side is taken as the thickness wherever it is written
- Word order no longer matters when the profile and its size are typed apart: hea 6m 120, 120 hea 6m, 40x40x3 cijev 6m and 2000x1000 lim 5mm all read. A size typed on its own used to be cut into a number and two quantities
- A sheet or plate can be typed thickness first or last, apart from its size: sht5 2000x1000, lim 5 2000x1000, plt 2000x1000 5mm. While it is still being typed in parts it no longer shows an error
- The FAQ's Try and Open in app links now load lines the calculator reads. Nine of nineteen used spellings it never had — tub100x50x4, hex24, sht5 2000x1000, exp2 — and opened on an error. Hex bar, which the calculator has no profile for, and tees past T 60 no longer offer a link
- hea 6000 120 reads as HEA 120, 6000 mm, and a glued hea6000 is no longer split into HEA 600 and a length of 0
- Size chips for cijev, tube, box and bar offer every shape they can mean — box and round tube sizes together
- On a short phone (375×667 and smaller) the command line slid under the keyboard once a line was typed, so you typed without seeing it. The answer above now scrolls instead, and the suggestions and the line stay docked on the keys

## [3.33.0] - 2026-09-25

Angles weighed from the EN 10056-1 catalogue, and standard sizes offered and checked as you type.

### Added

- EN 10056-1 angles as catalogue sizes: 173 equal and unequal angles, L 20×20×3 to L 300×300×35. Typing a rolled size — l50x5, l50x50x5, l60x40x5 or l40x60x5 — weighs it from the catalogue area, root and toe radii included, and the drawing shows the real radii. Any other size (l47x33x4) and aluminium angles keep the leg formula
- Standard sizes as you type: while the size is still open (shs40x, hea1, l50x, chs48) the chips complete it from the standard table — EN 10219-2 and EN 10210-2 hollow sections, EN 10060 round bar, the EN 10056-1 angles, the EN profile tables, and a merchant's stock list for flat and square bar, sheet and plate — each with its kg/m
- A steel size typed by hand that is not in those tables gets a quiet Non-standard mark beside the result, and the breakdown says which tables it is missing from and offers the nearest standard sizes in one tap (SHS 45×45×3 → 50×50×3, 40×40×3). A sheet or plate keeps its piece and only changes gauge. Sizes beyond a table's range, and stainless and aluminium, get no mark
- Nearby sizes under the breakdown now come from the same sourced tables

### Fixed

- Steel angles read about 1% light: the leg formula leaves out the material in the root fillet. L 50×50×5 now weighs 3.77 kg/m, as the catalogue prints, instead of 3.73

## [3.32.0] - 2026-09-25

A bill of material grouped like stock, a breakdown that gives way, and a + line you can edit.

### Changed

- The bill of material groups parts the way the stock is bought: one profile and size with its cut lengths listed under it (L 45×45×5 — 4500 mm, 740 mm × 2), with the group's pieces, metres, weight and cost summed; sheet goods by thickness — Plate 10 mm, Sheet 5 mm — with each piece's width × length. Different grades stay apart. Weight by part and the part tabs follow the groups: every L 45×45×5 sits under one tab, with a row under it to pick the cut
- On the desk the answer column and the breakdown now share the width and shrink together, instead of the breakdown keeping a fixed width and squeezing the left side. The part sheet keeps its drawing beside the ledger on narrower windows, and the drawing is smaller in the phone sheet so the figures start higher

### Fixed

- A token of an earlier item on a + line can be edited: tap the item, tap the token and it opens for editing in place (Enter keeps it, Esc cancels, empty removes it). Before, the token only moved to the end of its item and nothing became editable
- A + added by mistake can be taken back: backspace on the empty item removes it, the + before an empty item has its own ×, and every finished item's chip has an × that removes the whole item
- A click on the empty space of the desk command line no longer edits its first chip

## [3.31.0] - 2026-09-24

The breakdown as a ledger sheet.

### Changed

- The breakdown is a ledger sheet. On the desk it takes most of the page and starts right under the command line — the suggestions move to the head of the answer column. The drawing, section properties and nearby sizes sit on the left; weight and cost share one table on the right, the group the headline shows first
- Every figure that scales with quantity shows one piece beside all of them (length, weight, subtotal, waste, VAT, total, mass band, sell price), and a basis column says what it was multiplied from: area × density for mass per metre, kg/m × length for the weight, weight × rate for the subtotal. A single piece keeps one column
- A multi-item line opens on a bill of material: length, pieces, kg/m, kg per piece, weight, share of the weight and cost for every part, one ruled total for both, the weight split by part and the cost built up from material, waste and VAT. A strip of tabs above it — Assembly, then each part — opens any part directly, and arrows step between parts
- The phone's breakdown is the same sheet in one column: no Weight/Cost tabs, the basis under each label, and the bill of material with weight over cost for each part

### Fixed

- An unfinished part in an assembly's breakdown reads "Unfinished item" instead of a raw translation key

## [3.30.0] - 2026-09-23

Section properties, cited — and a breakdown you can read.

### Added

- Section properties for every standard size (129): Iy, Wel,y, Wpl,y and iy on the strong axis, the same on the weak axis, folded under "Section properties" in the breakdown on the phone and the workspace — off by default, turned on in Settings › Calculation. Every figure is transcribed from a named table — the ArcelorMittal *Sections and Merchant Bars* 2024-1 catalogue for IPE, IPN, HEA, HEB, HEM, UPN and UPE, a DIN EN 10055 table for tees — and the breakdown names the source and page. Radii of gyration are derived as √(I/A) rather than copied, because the catalogue truncates them. Tests hold every row to the section's own geometry and to the size table's area

### Changed

- The breakdown is two ledgers, Weight and Cost, each ending in a ruled total — the same on the phone and in the desk's rail. It opens on whichever figure the headline shows
- On a multi-item line the breakdown lists the parts: what each weighs or costs, its share of the weight, and a ruled total for the whole. A part opens into its own ledger; on the desk a Whole assembly / Part switch does the same
- Where the numbers come from — section area, density, formula, the standard and dataset — is folded under "How it's calculated" instead of sitting among the results
- The desk no longer repeats kg/m, per piece, total weight and total cost in a row under the headline. On a multi-item line that row described one part under a number that summed them all
- The cross-section drawing in the breakdown dimensions every standard section again — web tw, flange tf and root radius R on IPE, IPN, HEA, HEB, HEM, UPN and UPE — now that they come from the catalogue instead of estimated proportions. HEM sections are drawn at their true depth (an HE 100 M is 120 mm deep)

### Removed

- Nine tees that are not EN 10055 sections: T 45×45×5.5, T 70×70×7, T 80×80×8, T 90×90×9, T 100×100×10, T 110×110×11, T 120×120×12, T 130×130×13, T 140×140×14. The five standard tees, T 30 to T 60, remain. A saved part or history line that used one of the nine keeps its stored weight, but no longer loads into the command line

### Internal

- An e2e test asserted the Projects "From assembly" button was hidden with an empty library — the opposite of the test beside it and of the app. It only passed when it ran before hydration; the assertion is gone

- The phone shell's layout moved out of `command-shell.tsx` into `command/phone/`, and the viewport, toast and project-actions logic into hooks; the shell went from 2,816 lines to about 1,700
- Removed references to the deprecated Raycast extension

## [3.29.0] - 2026-09-23

Sync you don't have to think about.

### Added

- Sync runs by itself. It used to run only while Settings was open, so a part saved and closed stayed on that device until Settings was opened again; the engine now lives for the whole app — it syncs about a second after each change, when the app opens, when the tab comes back, when the network returns, and every three minutes while the tab is visible
- Shop defaults sync across devices: default rate and unit, currency, waste, VAT, default grade, margin, mass tolerance, length-unit fallback, headline number and paint defaults. Newer wins. A fresh device adopts what Drive holds; one you had already tuned keeps its own. Theme and haptics stay per device
- A small red mark on the Settings button when sync needs you — to sign in to Google again, or to enter the passphrase on this device. Settings then opens on the sync card. Syncing, offline and retrying stay silent

### Changed

- The price book merges grade by grade across devices instead of the newer book replacing the other whole: change steel on the phone and stainless on the laptop and both rates survive. A rate you remove stays removed rather than coming back from a device that still had it
- The passphrase is typed into the sync card, twice on first connect, with a show toggle — not into a browser prompt. On a second device a wrong passphrase is caught before anything is merged, with a field to enter the right one; Drive is never overwritten from that screen
- The sync card says where things stand in words — "Synced 4 minutes ago", "Offline — changes will sync when you're back online" — instead of the last pull's timestamp

### Fixed

- The sync passphrase is no longer stored in plain text. It used to sit in localStorage, readable by any script on the page and by anyone with the browser profile; it is now kept only as a non-extractable key in IndexedDB that the browser can use but never reveal. Existing devices convert on their next sync, with nothing to re-enter, and disconnecting forgets the key
- An expired or revoked Google sign-in asks you to sign in again instead of showing a raw token error on every attempt. Google's `invalid_grant` did not match the old check, so the app stayed "connected" and failed forever
- Network blips and Google outages retry on their own with backoff (30 s up to 15 min) instead of parking sync in an error state
- A Drive change cursor that expired no longer breaks every pull; the server lists the folder again and carries on
- Two open tabs no longer sync at the same moment and create duplicate Drive files for a new part, and an edit made while a sync was in flight is no longer left for the next one

## [3.28.0] - 2026-09-22

An audit release. The engine was right where it had a table to read from and
high where it did not; the screen hid the one thing that would have shown the
difference. Every item below is a finding from the September audit.

### Fixed

- The page no longer reloads itself half a second after the first visit — and mid-session after every deploy. The service worker's first install fired `controllerchange`, and the handler reloaded unconditionally; it was meant only for a user-requested update, and now is
- The PWA banners (offline, update, ready) stack above the app instead of beside it. As flex-row siblings they squeezed the phone shell to 242 of 390 px for as long as they showed — permanently while offline. The five-second "ready for offline" notice floats over the top edge so nothing shifts under a pressed finger
- Hollow sections (SHS/RHS) follow EN 10219-2 corner geometry. The sharp-corner box formula overstated the catalog mass by 4–6% while citing EN 10219 as its reference — SHS 40×40×3 read 3.49 kg/m against a catalog 3.30, RHS 100×50×4 read 8.92 against 8.59. The formula label and the FAQ say what is subtracted and why
- Typing a decimal comma on the desktop bar no longer splits the line: `hea120 6,5m` became `hea120 6, 5m` and an "Assembly · 2 parts" that never computed, because the comma was read as a cut-list boundary at the keystroke before its next digit arrived. Pasted and shared lines had always worked
- Six standard sizes the QA benchmark had held back as unsettled are corrected against EN tables: IPN 120 (14.2 cm²), IPN 320 (77.7 cm²), HEM 140 (80.56 cm²), HEM 260 (219.6 cm²), T 30×4 (2.26 cm²), T 40×5 (3.77 cm²). All 138 EN sizes are now in the ≤0.5% gate; DATASET_VERSION 2026.09.3
- A token the parser dropped is named beside the result instead of only tinting its chip amber. `hea120 6m x2.5` priced one piece and said nothing about the `x2.5`; it now says "Didn't understand x2.5" under the figure, and the chip's tooltip carries the same note
- Section drawings no longer print solved proportions as dimensions. HEA 120 was labelled tf 8.4 / tw 5.6 / R8.8 against a catalog 8 / 5 / 12, and HEM 200 was drawn 200×200 when it is 220×206. HEA heights below 200 and every HEM outline now follow EN 10365; web, flange and fillet still shape the sketch but are unlabelled until the table values ship. Tees keep theirs (EN 10055: tf = tw = t, r₁ = t)
- A converted length no longer leaks floating point: `hea120 6ft` printed "1.8288000000000002 m". Lengths show at most three decimals, and kg/m rounds the same way the headline does — 14.915 kg/m read 14.92 kg in the hero and 14.91 kg/m under it
- Mobile discovery tiles: the profile codes measured 4.4:1 contrast on 18 chips (needs 4.5), one code sat at 9 px, and the Angle chip was 23 px wide. Codes are the secondary ink now, at 11 px, on chips at least 44×32
- The keypad's symbol keys have spoken names — ×, ., ↵ and the two unit keys read as "multiplication sign", "return symbol" and "mm black down-pointing triangle", and the hold-for-more menus were invisible to assistive tech. The suggestion strip is one focusable, labelled stop so a keyboard can scroll it

### Changed

- Money that comes from the seeded €1.20/kg says so in weight mode too. The cell reads "EST. COST @ €1.20/kg (DEFAULT)" in the secondary ink, the equation line carries "(default rate)", and Copy summary appends it to the rate row — the qualifier used to appear in price mode only, so the default surface showed "TOTAL COST € 286.44" unasked
- The breakdown shows what makes a result traceable: section area, the formula, the standard it was read from and the dataset version — the engine had always returned them — plus a "How is this calculated?" link to the FAQ
- A bare number under 100 mm on a long product says how it was read and offers the metre form: `hea120 6` still computes 6 mm (millimetres stay the default unit), but the line now reads "\"6\" read as 6 mm · Did you mean 6m?"
- The workspace's empty state drops the four dashed cells and two disabled buttons that stood in for an answer, as the phone already did; the profile tiles take the room
- One whole-pixel type scale. Twenty-one arbitrary sizes including 9, 9.5, 10.5, 11.5, 12.5, 13.5 and 14.5 px collapse to 10–17 px; nothing renders under 10 px
- Letter-pad keys are 40 px tall (were 36); the number pad stays at 44
- The home page title names what the app is ("Metal Weight & Price Calculator (EN profiles)") instead of just the brand; /qa is in the sitemap; Saved, Projects and Settings — client-only shells — are noindex; the site sends nosniff, referrer, frame and permissions headers

---

## [3.27.0] - 2026-09-19

A flow release. The app could do the work; deciding where each answer went
was the work. Five buckets a calculation could land in became three, seven
controls that all looked like saving became one, and the features that were
three and four levels down came up to where they are named.

### Changed

- Clean-slate discovery cards provide instant 1-tap access to all 20 profile options grouped by product family (Beams & Structural, Plates & Sheets including chequered plate CHQ, Tubes & Pipes, and Bars & Sections), with single-row monospace codes
- Editing a library entry is a button on its row, not an item in a menu, and it is called Edit. It was "Rename, notes and tags", then briefly "Edit name, labour & hardware" — both of them a list of fields where a verb belonged
- The entry editor fits a phone. The category select was showing "Main Structure / G", a hardware line gave its name about 90px and its price about the same, notes took a quarter of the screen before the fields a project reads came into view, and Save was below the fold. Category and labour get a row each, a cost line puts its name on one line and its price on the next, and Save and Cancel are pinned
- A library row on a phone puts its actions on a second line. Four of them beside a name left the name reading "HEA …"
- An assembly's labour hours and hardware are edited where its name is, and the menu that opens it says so. They used to live in a template manager buried inside a project; for a while after that they were behind an item called "Rename, notes and tags", which named none of them
- The mobile breakdown carries three controls instead of nine. It was three rows of buttons with "Copy summary" drawn twice, and both "Save" and "+ Project" leading to the same save control — which is now simply there, the same one the calculator has. Copy value, Share link, Compare and New moved into the overflow beside it
- Taking an assembly from the library to a project asks how many. It always added exactly one, while the project's own "+ Assembly" offered a count — the same act, two answers depending on which door you used
- Both doors now land the same way: one project item per cut, tagged with the assembly's name. From the library it used to arrive as a single rolled-up row whose cuts could not be edited
- The five standards that shipped with the app are gone. They were a template collection's built-ins, and keeping them meant a library that was never empty, no empty state to teach the Save button with, a "Standards" filter, a restore-all affordance and counts that had to be split in two to stay honest. The library holds what you put in it
- "Template" is not a word the app uses any more. There is one library, and the thing you take from it into a project is an assembly — the picker, the save dialog and every label say so
- The assembly picker knows which of its two jobs it is doing: "Insert an assembly" into the project you are in, or "Start from an assembly" when it is making one. In the second the name field names the project, which it used to collect and then ignore
- On a phone the save control takes the action row and the rest are icons. Four equal buttons left the one control with words on it about 60px to say them in, and "Save" came out as a bookmark and the letter S
- A pristine phone screen leads with the profile tiles. They used to queue below a hero full of placeholder dashes — a mode switch, a "—", a "—/pc" strip and four disabled buttons — which left them about enough room for their own heading
- One save control, not four. A bookmark toggle, an "Add to project" button and a "Save to…" item hidden in an overflow menu all looked like saving and all meant different things — and the phone arranged the same three differently again. There is one split button now, the same on both surfaces: it says in words what it will do ("Add to Gate job", or "Save"), and its caret opens everywhere else
- The destination picker is one list. It used to ask what kind of thing first — four rows, each with its own nested list — then which one: two steps on a phone, a rail beside a scroller on a desktop. Now every project and every library entry is in one flat list, newest first, one press to file. Type to filter, arrow keys and Enter to drive it, and the search field has focus when it opens
- The app remembers which job you are working out of. File something into a project and the calculator's primary action names that project until you file somewhere else — including after turning a session tape into one
- Parts, assemblies and templates are one library. A template was a multi-part saved entry in a store of its own, with its own picker and its own editor buried inside a project. Now an assembly in the library is what you drop into a project, and there is one place to rename, re-cost and delete one
- The material order is a tab of the project, beside Items and Cut plan. "What do I need to buy" was a chip inside the cut-plan tab — three levels down, behind a question it is not a sub-question of
- The session tape carries the same weight on both surfaces: the phone's ribbon has "save as project" on it rather than two taps inside a sheet, and opening the tape is the whole left side of the row
- The phone's navigation matches the workspace's. One bookmark glyph used to stand for Parts, Projects, Compare and the session tape at once
- The standards that ship with the app are in the library, under a chip of their own, rather than only inside a dialog inside a project. Removing one can be undone, which nothing offered before

### Added

- Command bar prompt displays an orange profile shape glyph (including distinct U channel, I-beam, H-beam, and T shapes) matching the active profile
- The visual profile tiles are on the phone — the surface with no text field at all, and the one most likely to be held by someone who has never typed `hea120` in their life
- An assembly carries the trade, the labour hours and the hardware a project inherits from it, editable where the assembly itself is edited
- A `+`-joined line files every cut into a project. It used to file only the one being typed, so two thirds of a three-item line went missing without a word

### Fixed

- Discovery tiles now enter clean profile aliases without trailing spaces so sizes and dimensions can be typed immediately

- A ⋯ menu opened while a scroll was still settling closed again the instant it appeared — which on a phone is what tapping one near the bottom of a sheet does. It follows its row now, and only closes when that row leaves the screen
- An assembly taken from the library to a project arrived without the labour hours, hardware costs and trade it carries. The project's own picker had always brought them
- Sending a saved part into a saved assembly appended whatever happened to be on the command bar instead of the part
- The end-to-end suite is green again. Fourteen tests — every accessibility scan among them — waited for a result on a screen that stopped seeding one in 3.26, so axe had not actually run on any surface since
- A multi-cut line saved from the picker was named after whichever cut the caret was on — "hea140 3m + plt200x160x12 x2" came out as "Plate 200×160×12". It is named after the cut that leads it now, plus how many more
- The assembly picker says what fills it when the library is empty, rather than opening blank
- The session row let its total draw over the button beside it on a phone, instead of giving way
- Assembly templates were never synced. The store marked itself dirty and uploaded nothing, so a template written on one device never reached another. They ride along with the library now
- Adding a cut to a saved part records that it is an assembly, so removing a part again does not quietly turn it back into a single part
- On a phone, opening a share link flashed the profile tiles for a frame before the line arrived
- The session ribbon grew as the tape filled, pushing the answer up the screen while you worked
- Overlays opened with focus on their close button — the one control nobody opens an overlay to use
- The end-to-end suite has been red since 3.26: nine tests waited for a result on a screen that stopped seeding one

---

## [3.26.0] - 2026-09-13

An accuracy and correctness release. Five EN channel sizes were wrong, and
the gate that was supposed to catch that could not fail; several input paths
returned a confidently wrong number with no error state.

### Fixed

- **UPN 320 and UPE 300/330/360/400 were understated by 7–15%.** Two
  independent methods — geometric reconstruction from nominal EN dimensions,
  and published catalog mass — agree with each other and disagree with the
  stored areas. UPN 320 was 14.6% light: a 12 m bar quoted 104 kg under.
  `DATASET_VERSION` → `2026.09.1`
- **The accuracy gate was a tautology.** `computeAreaMm2`'s `default:` branch
  read `areaMm2` off the dataset it was verifying, so the "200+ cases ≤0.5%"
  assertion could not detect a wrong EN table value for any of the eight
  standard families. The oracle is now published mass per metre, a size with
  no reference throws, and `QA_BENCHMARK_ROWS` covers 131 EN sizes instead of
  8. Two coverage tests stop a new size shipping unchecked
- **A pasted cut list lost every quantity.** Column separators collapsed to
  spaces before parsing, and a bare number is a length — so `HEA120⇥6m⇥2`
  priced one piece. 208.78 kg where the answer was 506.98 kg (−58.8%), with
  `valid=true` and no issues
- **A comma-separated list contaminated across items.** `hea120 6m x2,
  ipe200 4m x3` returned 358.05 kg (−29.4%): `x2,` failed to tokenize, and
  the second item's `x3` filled the first item's empty quantity slot
- **Errors named the wrong field.** Length and quantity failures surfaced as
  `invalidGeometry` carrying the size, so a valid HEA 120 was blamed for an
  out-of-range length. Engine validation messages are also localized now
- **`t100x100x10`** — the app's own tee label — parsed as size `100x10`,
  length 0 and quantity 10
- **Alias matching was unanchored**, so `tube60.3x3.2` reported the mangled
  `No T size "ube60.3x3.2"` and `titanium120` was silently shadowed as a profile
- **Fractional quantities were accepted**: `quantity: 2.5` returned 147.97 kg
- **Surface area shared `dimensionDecimals`** with cross-section area in mm²,
  so 0 dp turned 0.754 m² of paint area into 1 m². It has its own
  `surfaceDecimals`, defaulting to 2
- **Duplicate rates resolved backwards**: `@2/kg @3/kg` used the last, while a
  duplicate length or grade kept the first
- **Phone deep links opened the calculator.** `/saved`, `/projects` and
  `/settings` all rendered the calculator below 640px while the tab title said
  otherwise
- **Contrast and target size.** `--muted-faint` failed AA in both themes
  (3.14:1 light, 3.69:1 dark); the LIVE badge used `--accent` where
  `--accent-text` exists; "New" was 22×22 and the mode toggle 23px tall
- **"Refine" rendered in English in the Bosnian UI.** `formatCommandHint`
  covered six of the seven hints `cmdSuggest` emits, while
  `command.suggest.refine` sat unused in both message files
- **Dataset citations.** Expanded metal cited ISO 16573 (hydrogen-embrittlement
  testing); corrugated sheet asked for cover width while its formula wants
  developed width, understating mass by 5–15%; chequered plate presented a rule
  of thumb as EN 10363
- **Two-dimension equal-leg angle parsing.** Queries like `l50x5 6m` previously assigned thickness to `legB`, failing geometry validation. Now correctly sets `legA = 50`, `legB = 50`, `thickness = 5`
- **Tee profile suggestion chip size.** Corrected invalid chip `100x11` to standard EN 10055 size `100x10`
- **IPN 80 cross-section area corrected to 758 mm².** Reconciled with EN 10024 / DIN 1025-1 catalog mass 5.95 kg/m; `QA_BENCHMARK_ROWS` updated and `DATASET_VERSION` bumped to `2026.09.2`
- **Breakdown volume precision.** Small volumes in cubic metres (<0.001 m³) in calculation breakdown rows no longer truncate to 0.0000 m³
- **Plates and sheets mass per unit area.** Breakdown and fold glance cells now display kg/m² for sheet-like families rather than arbitrary linear kg/m
- **Mobile keypad Tweak flow.** Tapping Tweak now pulls the active length token and clears it with a trailing space, allowing immediate input of a new length without appending dead or shadowed tokens
- **Service Worker offline fallback.** Fixed stale-while-revalidate fetch handler to return a valid 503 response on offline fetch failures rather than resolving a null Promise that caused browser TypeErrors
- **Accessibility & Contrast.** Dark mode `--muted-faint` lifted to `#958f85` (>4.6:1 WCAG AA), token-chip delete button touch hit target expanded, mobile hero button provided with `aria-haspopup="dialog"` and accessible labels, and schema.org `WebApplication` JSON-LD structured data added
- **Template scaling piece count multiplier.** Scaling a fabrication template or sub-assembly now multiplies piece counts rather than stretching cut lengths, preserving individual part dimensions and preventing 1D cut nesting rejections from oversized stock bars
- **Material order & cut list profile dimension distinction.** Cut groups, procurement aggregates, and supplier RFQ documents now output explicit cross-section dimensions (e.g. `Angle 50x50x5`, `Flat Bar 40x5`, `SHS 40x40x3`, `RHS 50x30x2`, `Plate 4 mm`) instead of grouping distinct profiles under generic family names

### Added

- **An availability note when a profile is not stock in the chosen material.**
  Stainless EN sections exist but are [laser-welded to
  order](https://www.montanstahl.com/processing/production-technologies/laser-welding/)
  (EN 10365 dimensions, EN 10034 tolerances, EN 10088-3 grades) rather than
  hot-rolled; aluminium is not rolled or extruded to steel section dimensions
  at all, since HEA/IPE/UPN are steel standards and aluminium extrusions follow
  EN 755. Both used to price as quietly as an S235 beam. The line is never
  blocked — the mass is correct either way — and the note points at the rate,
  which is where the real surprise is. Bars, tubes, plate, sheet and angle are
  stocked in all three families and stay silent
- **The decimal comma works in lengths and sizes**, not just in the price
  token. `hea120 6,5m` used to fail with no message
- **Aliases people actually type**: `rd`, `round`, `pipe`, `tube`, `plate`,
  `sheet`, `flat`, `tee`, `angle`, plus `al`/`alu`/`inox` for materials
- **A phone can paste a cut list.** Below 640px there is no text input at all,
  so the workspace's `onPaste` had no counterpart
- **An Open Graph image**, generated per locale from `next/og`
- **`/qa` states its coverage** and names the seven sizes held back pending a
  catalog check, instead of an unqualified "All checks pass"
- **Frequently Asked Questions (FAQ) guide for metal weight calculations (`/faq`)**:
  Interactive formula verifier with step-by-step mathematical traces, formula cheat sheet, search filtering by profile type and alloy, worked workshop examples, and one-click execution in the FerroScale command bar
- **Clean-slate onboarding & visual discovery tiles.** Pristine start without forced demo calculations, providing 5 visual family cards (Beams, Square Tubes, Rectangular Tubes, Round Pipes, Plates) for 3-tap calculations without typing, plus an on-demand "Try demo" chip
- **Live mass preview in Project quick-add.** Typing commands inside a project shows immediate calculated weight feedback before adding
- **Canonical URL, `og:url`, `x-default` hreflang**, and a consistent
  production base-URL fallback across layout, robots and sitemap

### Changed

- **The hero leads with weight until a rate exists.** It opened on a price
  computed from the seeded €1.20/kg — a placeholder as the largest figure on
  screen. When money is shown on the seeded rate, the rate is printed beside it
- **The phone answer sits in the upper third**, using the empty band that ran
  down about a third of a 390×844 screen
- **The suggestion strip fades on the right**, where it scrolls
- **Token chips separate delete from edit** with a hairline and a wider target
- **Every screen has a heading outline** — the app had zero headings
- **The cutting optimisers load with their tab**: main chunk 500.6 → 420.5 kB
  raw (120.9 → 102.6 kB gzip)
- **Streamlined calculator action bar.** Consolidated 7 fragmented icon buttons into 3 clear primary intents: Copy Summary (primary ink action), Favorite toggle, and Add to Project, with secondary utilities in an overflow menu
- **Frictionless Save destinations.** Clarified and focused the save overlay directly on project selection and creation
- **Project in-line add flow.** Clicking "+ Add Item" in a project focuses the in-line command bar directly instead of silently dumping background calculator state
- `sitemap.lastModified` derives from the dataset version instead of `new
  Date()` per request; Archivo drops the unused weight 900; five unreferenced
  Next.js starter assets removed from `public/`

---

## [3.25.0] - 2026-09-07

A redesign of the whole app around one idea: a precision instrument, not a dashboard.

### Changed

- **A new visual language.** Warm paper (`#f4f3f0`) instead of white cards; hairline rules instead of borders and shadows; square corners everywhere — the radius scale is zeroed in one place in `globals.css`, so every `rounded-*` in the app resolves to nothing. Depth is gone: grouping is now rules and whitespace
- **Every number is monospaced, with tabular figures.** A value no longer shifts sideways as it counts up or a digit changes. The headline figure dropped from an 800-weight sans to a regular-weight mono — at that size the digits carry on their own
- **Terracotta is the only colour, and it marks one thing per screen.** Cost used to be blue against a terracotta weight, projects were purple, compare deltas were green. All of that is ink now; the accent is reserved for the figure that is the answer, the live indicator, and the caret. A new `--action` token means filled buttons are ink too, so a dozen of them no longer compete with the result
- **Navigation is a 56px icon rail, not a row of tabs.** The tabs cost a band of height on the one screen where height is the answer; the rail spends 56px of width the workspace already has. Counts survive as a mono numeral on the icon — and as part of the button's accessible name, so a screen reader hears "Parts 5" where it previously heard only "Parts"
- **One header for every workspace view.** A 42px bar: the view's name in a serif, its state beside it in tracked mono small caps, its actions on the right. Parts, Projects and Settings each had their own; the calculator had none
- **The command line is an ink edge, not an accent glow.** On the phone and on the desktop. It is the one thing you always type into, so it is drawn like a rule rather than lit like a notification
- **Lists and settings shed their card frames.** Rows are divided by a rule and run full-bleed; the calculator's four glance figures and the projects pipeline strip each read as one band divided by hairlines instead of four separate boxes
- **A serif appears in exactly one role** — the name of the thing you are looking at (a view title, a profile, a project). Never a number, never body copy
- Compare deltas are directional rather than a verdict: heavier or dearer takes the accent, lighter or cheaper stays ink. The same rule now governs the calculator's nearby-sizes list

### Fixed

- **Monospaced text had lost its tabular figures.** The rule that grants them had lost its declaration block, which silently merged its selector list into the letter-spacing rule below — so every `.font-mono`, `code`, `kbd` and `samp` in the app was getting 1.2px label tracking and proportional digits instead

### Removed

- The unused desktop sidebar, and the top-tab bar the rail replaces

## [3.24.0] - 2026-09-03

Template management: edit, duplicate and remove assembly templates, standards included.

### Added

- **Manage mode in the assembly templates dialog.** A Browse / Manage toggle in the dialog header; Manage lists your own templates and the built-in EN standards side by side, with an editor bound to whichever row is selected
- **Edit a saved template in place.** Rename, re-categorise, rewrite the description, add or remove component cuts, step piece counts, and edit labour hours and hardware cost lines. An unsaved-changes marker tracks the draft and Save writes it back to every project picker
- **Add a component by command.** Type a cut the way you would anywhere else in the app (`plt 200x160x12 x2 s235`) to append it to a template
- **Remove and restore standard EN templates.** Standards you never use can be taken out of the picker. Removed standards are listed under their own heading with a per-item Restore and a Restore all, and the removal survives a reload
- **Duplicate any template into an editable copy.** Built-in standards stay read-only; duplicating one gives you a fully editable copy with fresh component ids
- **Undo on a delete.** Deleting a template or removing a standard raises a toast with Undo for six seconds
- **Add parts to a saved assembly by typing a cut.** The same inline field, on the expanded Parts card: type a cut (`plt200x160x12 x2 s235`) and it is appended without a trip through the calculator. A multi-item line appends every item at once. Adding a second part to a single part makes it an assembly, and the view follows it to the Assemblies tab instead of letting the card vanish

- **Parts and assemblies are one list.** The Parts / Assemblies / History tabs are gone. Everything is listed together and narrowed by an All / Parts / Assemblies chip, so an entry no longer jumps between tabs the moment a second part is added
- **Use and Project are buttons on every row.** Adding a saved part or assembly to a project used to live only in a hover-only icon row and the ⋯ menu, which a touch screen never reveals
- **Save asks where the line goes.** Save on its own still bookmarks a new part in one tap; the control beside it opens a picker with four destinations — new part, add to an existing part, start a new assembly, add to an existing assembly — plus a fifth that skips the library and puts the cut straight onto a project
- **Assemblies can hold one part.** Starting an assembly and growing it is now a real thing to do: the intent is recorded on the entry rather than inferred from the part count, so a deliberate assembly stays one when it drops back to a single part

- **Every overlay is one component.** Six went through a shared shell and four were written by hand; none of those four trapped focus, and only one closed on Escape. All ten now share the shell, which owns the backdrop, the focus trap, Escape, the header and the footer in four sizes — so a dialog can no longer ship without them
- **Saving and adding to a project are one step.** Picking "into a project" opens the project list inside the same overlay, with a field to create one on the spot. Putting a cut on a job went from three overlays in two vocabularies to one

### Changed

- **Overlays are centred on a desktop and arrive from the bottom on a phone,** everywhere, rather than each dialog deciding for itself
- **The rename sheet no longer opens itself.** Saving a multi-item line used to force one open; naming now sits beside the option that creates the thing, and the toast offers a rename like every other save
- **History left the Parts surface.** It listed the calculator's session tape a second time, with the same remove and clear. The phone's tape gains the clear-all it was missing so nothing is lost with the tab

### Fixed

- **"Add a part" no longer disappears when the command bar is empty.** It used to be offered only while a complete line was typed, which left no way to add a part from the Parts surface itself. It is now always present: with a line it folds that line in, without one it opens the field
- **The "added as a part" confirmation never appeared.** `addPartToSaved` and `appendPartsToSaved` decided their return value inside a React state updater, which is deferred, so callers always read `false` and skipped the toast. The outcome is now decided before dispatch
- **Creating a project and adding to it in one gesture reported failure.** `addCalculation` and `addTemplateCalculation` decided their result inside a deferred state updater, the third instance of that bug in the app. Project writes now fold synchronously, so what a caller is told matches what happened
- **`removePartFromSaved` and `reorderPartInSaved` reported the wrong result,** for the same deferred-updater reason. Neither had a caller reading it, but the next one would have inherited the bug
- **The assembly badge said "1 parts".** Both part counts now pluralise properly, in English and Bosnian
- **Two raw translation keys in the templates dialogs.** The "All categories" filter pill and the Category field label rendered `command.projects.allCategories` and `command.projects.category` instead of their text

---

## [3.23.0] - 2026-09-01

Modular Sub-Assembly Templates, Instant Multiplier Scaling, and Template Project Creation.

### Added

- **Modular Sub-Assembly Templates.** Pre-configured standard European fabrication components (Stair Step Treads, Railing Posts with Base Plates, Baluster Infill Panels, Beams with Welded End Plates, Fence Panels) composed of mixed profile cuts, plates, hardware, and shop labor
- **Insert Templates with Multipliers ($\times N$).** Pick any assembly template, specify the unit count (e.g. $\times 15$), and automatically generate, scale, and insert all individual cuts, plates, bolts, and labor into the project under that sub-assembly
- **In-Place Sub-Assembly Scaling ($\times N$).** Direct multiplier button on sub-assembly section headers to scale all member piece counts up or down in one click
- **Save Sub-Assembly as Custom Template.** Export any combination of profiles, plates, and components from a project into your custom template library for reuse across jobs
- **Start New Project from Template.** Quickly initialize complete fabrication projects from predefined standard or custom assembly templates

---

## [3.22.0] - 2026-09-01

1D cutting stock optimizer (linear nesting) for steel profiles, 2D plate/sheet nesting optimizer, and offline JSON backup/restore.

### Added

- **1D cutting stock optimizer (linear nesting) for steel profiles.** Groups project items by identical cross-section and material grade, computing optimal cutting schedules across standard stock lengths (6m, 12m, or custom) with blade kerf loss compensation and reusable offcut tracking
- **2D rectangular plate and sheet cutting optimizer (nesting).** Supports standard European sheet formats ($1000 \times 2000$, $1250 \times 2500$, $1500 \times 3000$, $2000 \times 6000\text{ mm}$ and custom formats) with 90° rotation, laser/saw kerf spacing, and sheet edge trim margins
- **Material Procurement & Steel Purchasing Order Overview (BOM).** Unified project-wide overview recommending exact stock bars and master plates to order from steel suppliers, computing total raw weight to purchase vs net finished parts weight, scrap drop %, and one-click 'Copy Supplier RFQ'
- **Visual bar and plate cut map diagrams in Project Detail.** Interactive SVG diagrams displaying proportionally scaled cut segments with distinct palette coloring, cut lines, saw kerf dividers, scrap drops, and a printable workshop saw/shear cut sheet
- **Offline local JSON backup and restore in Settings.** Download a complete standalone `.json` backup of your saved parts, assemblies, projects, price books, and settings, or restore with Merge and Replace modes without requiring cloud storage
- **Projects Pipeline Summary KPI Ribbon.** Top strip displaying Total Active Projects, Total Steel in Tonnes, and Quoted Pipeline Value
- **Due Date Urgency Badges.** Real-time indicators for overdue jobs, jobs due today, and jobs due soon
- **Fabrication Categories & Filter Strip.** Categorize projects (Structural, Stairs & Railings, Roof Trusses, Gates & Fences, Sheet Metal, Maintenance, General) with instant filter pills
- **Multi-Select Batch Actions.** Bulk archive, bulk delete, or export combined CSV material lists across selected projects
- **Workshop Job Costing & Labor Quoting.** Estimate fabrication & welding hours with custom shop rates and add extra job expenses (hardware/bolts, transport, finishing) into live quotes
- **Per-Project Margin Override.** Custom markup margin percentage per project without mutating global defaults
- **Sub-Assembly Sections & Grouping.** Divide project items into sub-assemblies (Stringers, Treads, Handrails) with section subtotals
- **In-Place Fast Command Bar.** Add items directly inside the project detail view via command syntax


---

## [3.21.0] - 2026-08-17

Paint on a project is coats, not one rate.

### Changed

- **Primer and finish can be different paints.** The project shows the surface of every item, then you add coats. Each coat has layers, coverage (m²/kg) and price per kg. Settings keeps the default rate a new coat starts with
- **A multi-item line no longer repeats its parts under the hero.** The assembly list stays in the breakdown — tap a row there to aim the drawing
- **The breakdown drawing is a short 3D stub of the real section.** Same millimetres as before, callouts stay on the cut face, no extra library
- **A multi-item line on the desktop greys finished items in the command bar**, same as the phone. Tap one to open its tokens
- **Add from calculator on an empty compare tab adds the current line on the spot,** instead of sending you back to type it again
- **One name for one thing:** the phone's Library sheet is Parts like the desktop tab, the second-item button reads + item everywhere, and the phone's KG / € toggle reads Weight / Price like the desktop
- **Copy on the phone's result sheet now means Copy summary** — the ambiguous plain Copy is gone. The action row and suggestion chips are 44 px tall, easier on the thumb
- **Switching workspace tabs updates the address bar,** so a refresh or a pasted link lands back on the tab you were reading
- **The ··· row menus work from the keyboard now:** arrows walk the items, Home and End jump, Escape closes back onto the button that opened them. Parts and Projects lists expose their columns to screen readers
- **Saving an assembly asks for its name straight away** instead of trusting a five-second toast
- **Shared controls converge on one corner-radius scale** — buttons and compact cards at 12px, workspace panels at 18px — replacing a dozen one-off pixel values

### Fixed

- **A second profile, length, quantity or grade on one line was silently ignored** while its chip looked active. Duplicates now show struck-through with an explanation, so the number on the card is never a surprise
- **The session tape's running total counted only the six rows on screen** once the tape grew longer; it sums every line logged this session now
- **Opening an item from compare or parts replaced whatever was on the line without a trace;** a Line replaced toast now offers Undo
- **On load, the big number could briefly show the previous line's total** before the restored line settled; replaced lines snap into place instead of tweening across two unrelated results
- **The loading splash retires the moment the app is interactive** — a fast load no longer waits out its own fade animation

---

## [3.20.0] - 2026-08-17

Nearby sizes on the result, painting and line notes on a project, and size chips that come from Parts.

### Added

- **Nearby sizes** under the breakdown. A tap on HEB 120 or HEA 140 rewrites just the section token, so comparing siblings does not mean retyping the line
- **Painting and line notes on a project.** Rate, coverage and coats sit on the detail page; each item can carry a note. Both print on the quote

### Changed

- **Size chips labelled Parts come from saved parts.** The separate preset collection had a store and no UI. A part already is a size. Leftover synced presets still appear so old data is not dropped

---

## [3.19.0] - 2026-08-12

The three surfaces that were never really designed — Settings, Projects and
Saved — rebuilt from the 2a–2e proposals. The navigation is untouched: the same
tabs in the same places, on every viewport. Only what is *inside* them changed.

### Added

- **Projects have a client, a status and a due date**, and keep an activity log
  of what happened to them. All four are optional fields on the existing synced
  `Project`, so old data loads unchanged. The log stores event *kinds*, not
  sentences, so it reads in whatever language it is read in
- **A project detail page** — the screen the app did not have. Stat tiles
  (items, weight, material cost, quoted with margin), an item table whose piece
  counts are editable in place, project notes, and the activity rail. Reached by
  drilling into the Projects tab, on the wide workspace and in the library sheet
  alike; no new route and no new tab
- **Project row actions**: rename inline, duplicate as a template, archive when
  the job ships, delete with an undo toast. Archived projects move to their own
  bucket instead of sitting in the active list, and stop offering themselves as
  a target for "add to project"
- **A client rail on the Projects list**, with search and sort. `lib/projects/query.ts`
  holds the filtering, pure and tested
- **Settings groups and a search box.** Pricing, Calculation, Units & format,
  Appearance, Price book, Backup & sync, Help & about. Search crosses groups and
  keeps each match under its own heading
- **Every setting says what it does**, in a line under its name. A settings
  screen that only lists names makes the reader guess
- **Parts / Assemblies / History** as the shape of the old Saved library. The
  split is the data's own — an entry with more than one part is an assembly.
  Pinned parts lead the list as cards, every row leads with a Use button and
  carries its use count, and History is the command history with Use, remove and
  clear
- **Theme is Light / Dark / Auto.** `useTheme` has stored `system` all along;
  the settings surface simply never offered it

### Changed

- **Saved is called Parts**, on the tab, the page and the library sheet. It is
  the name for what people keep in it: specs they re-run, not results they
  happened to bookmark
- **The rate's per-kg/per-m/per-piece basis moved into the rate row.** Splitting
  one price across two settings rows asked the reader to join them up
- **The phone settings sheet edits in place.** Grouped cards with the value on
  the right; tapping a row opens its control underneath instead of pushing a
  screen, so changing two numbers is two taps rather than four plus two backs
- **Editing a project item's quantity re-runs the engine** rather than scaling
  the stored result — waste, VAT and rounding are not linear in quantity
- **A part or an assembly can go straight into a project** from its row menu.
  It is re-priced at today's rate on the way in (the stored result is a
  snapshot of the rate at save time), and an assembly lands as one named line
  with its parts behind it rather than as loose items. A project template row
  now reports how many of the assembly went in, not its first part's count
- **The phone keypad follows the query.** Letters while you pick a profile or
  type a grade; a number pad for size, length, quantity and rate; a short
  New / Tweak / Share bar once the line computes. Tweak (or a tap on the query
  line) brings the numbers back; ABC and 123 switch layouts; Done puts the bar
  away. The number pad has a space key, and a finished size (`hea120`) plus
  the next length digit land as two tokens, not `hea1206`
- **Library and Settings fill the phone screen.** They had become real pages
  stuffed into an 82% sheet; they are full-screen now, with a back chevron.
  Result breakdown, project picker and edit-part stay a sheet
- **Hold a length, quantity or rate chip to nudge it.** − / + rewrites just
  that token, so `6m` becomes `7m` without deleting and retyping
- **Share on the phone sends the number, not only a URL.** The formatted
  summary goes as text, plus a PNG card when the OS will take a file, so the
  figure can leave via WhatsApp. Copy as text is on the breakdown sheet too.
  An assembly card lists every part under the line total, not only the last
  name
- **Breakdown of a `+`-joined line lists every part.** Tap a row to see that
  part's drawing and figures; the heading is the assembly, not "item 3 of 3"

### Fixed

- **`normalizeProject` dropped fields it did not know about.** The whitelist in
  `sync/collections.ts` is why a new project field would never have survived a
  reload; it now carries client, status, due date and activity
- **Using a saved assembly restored only its first part.** The bar was rebuilt
  from `entry.input`, which is part one; a three-part gate frame arrived as one
  RHS with the rest silently gone. It now rebuilds the whole `+`-joined line
- **The row menus were clipped by their own table.** The dropdown rendered
  inside a panel with `overflow: hidden`, so the shorter the list, the less of
  the menu you could see — on a one-row table, almost none of it. It is
  portalled to `<body>` now, placed in viewport coordinates and flipped above
  the row when it would run off the bottom
- **The new surfaces were capped at 720–1180px** while the rest of the app
  fills the workspace. They fill it too now
- **The phone keypad reserved the whole bottom safe-area inset below its keys.**
  Its background already reaches the screen edge, so only the keys need to
  clear the home indicator — a ~5pt pill sitting ~8pt up, not the full 34pt
  inset. The bottom row sits about 14px lower on a notched phone; the panel
  itself is still flush on the edge
- **Every extra item pushed the phone's controls down the screen.** The
  per-item list under the hero grew about 21px a row with nothing capping it,
  so adding a fifth calculation slid the glance row, the actions and the
  session strip down — moving buttons the user had just been using, and
  heading for the keypad at around a dozen items. It shows three rows and
  scrolls inside a fixed box now, faded at the cut, so the layout below it
  stops moving after the third item
- **A multi-item line was unreadable on the phone.** The chip box wrapped and
  capped at two rows, so four `+`-joined items overflowed it and rendered as
  sliced half-rows — chips cut in half at the top and bottom of the window.
  The line is one row that scrolls sideways now, and only the item the caret
  is in is spelled out; the others are one chip each ("2 SHS 50×50×3"),
  numbered to match the hero list above, and tapping one opens it. The row's
  height is fixed, so nothing can push the keypad off screen again
- **The phone suggestion chips sat on the query line's focus ring.** The 6px
  gap cleared the input's border box but not the 3px glow drawn outside it, so
  the strip and the field read as one collided control. The clearance is
  measured against the ring now, and the strip stopped shaving the chips' own
  bottom borders off against its `overflow: hidden` edge

### Notes

Attachments from proposal 2d are deliberately absent: the sync layer encrypts a
whole snapshot into Drive appdata, and base64 blobs would ride along on every
push. The "show tonnes above" setting is absent too — `fsWeightUnit()` was
pinned to kilograms on purpose, and unpinning it is a metal-core change with its
own blast radius, not a settings row.

---

## [3.18.0] - 2026-08-11

### Removed

- **The `>` command palette**, on both surfaces. The accent `>` key is gone from the phone keypad and the space bar takes its width, so the bottom row keeps the sizes it had; the desktop top bar drops the `>` **commands** hint that was the only place explaining it. `palette.ts`, `command-palette.tsx` and their strings in both locales go with it, along with the palette branches in the phone shell and the desktop calc view — the command line is now only ever a calculation, so the chip tokenizer and the arrow/Enter key map no longer have a second mode to guard against. Navigation lives in the tabs and the library sheet; save, compare and share live in the action row

### Fixed

- **The phone keypad floated above a band of screen instead of resting on the bottom edge.** The shell's column was `height: 100dvh` inside a `position: fixed; inset: 0` parent — two different ways of asking for "the viewport" that iOS does not always resolve to the same number, and the shortfall painted as a strip of `screenBg` under the keys. The column is now `height: 100%`, which fills the fixed parent by definition

### Notes

Pinned by an e2e that measures the keypad's bottom edge against the viewport height. It passes on desktop Chromium either way — the two units agree there — so it is a regression guard for margins and padding creeping back in, not a reproduction of the iOS symptom.

---

## [3.17.4] - 2026-08-08

### Fixed

- **The session rail broke numbers in half.** Its weight and money columns were fixed at 82px and 92px, so the moment a value outgrew them the unit wrapped to its own line — `KM 1,396.41` became `KM` above `1,396.41`, with empty space beside it. Reported on **BAM**, whose `KM` is two characters where `€` is one, which is why it showed up there first and not in testing. The columns are now a *minimum* width with `white-space: nowrap`: they still line up, they grow with the number, and the unit can never leave it. The same fixed-width trap in the saved card's two figures is fixed with it

### Changed

- **The phone library tabs show only the open tab's name**; the rest are their icon and count. Four labelled tabs never fitted 390px — the previous attempt let the row scroll, which pushed PROJECTS out of sight. This keeps all four visible and, because only one label is ever rendered, the row is the same width in every language

---

## [3.17.3] - 2026-08-08

Both found by screenshotting surfaces the tests were passing on.

### Fixed

- **The desktop glance row was clipped to nothing.** The four-cell grid shared a flex row with the action cluster, which crushed each cell to **21px against the 91–114px its value needed** — every figure cut mid-number. The fold stacks these; they now sit on their own full-width row with the actions beneath. The e2e passed because `getByText("19.89 kg/m")` matches text that is in the DOM but invisible
- **The fourth library tab ran off a 390px screen.** `PROJECTS` was cut in half. Tuning the font down until English fitted was the first fix and the wrong one — Bosnian's `POREĐENJE` is longer than `COMPARE`, so it would have broken on the next locale. The pills are sized to their own labels now and the row scrolls

---

## [3.17.2] - 2026-08-08

### Fixed

- **Logging a line pushed the whole screen down.** The session ribbon showed weight *and* money side by side, and once both had digits the `Open ›` label wrapped — taking the row from 48px to 72px and shifting everything below it. The ribbon now shows the total in whichever unit the hero is in, followed by the line count, and holds one height whether the session is empty or full. Truncating a money figure mid-digit was the first fix and a worse one: the full split is a tap away in the session tab

### Notes

Pinned by an e2e that measures the ribbon empty and populated and asserts both its height and its y-position are unchanged — the symptom was everything *below* moving, so position is the thing worth asserting.

---

## [3.17.1] - 2026-08-08

### Fixed

- **A long line pushed the input and the keypad's bottom row off the screen.** The chip box was `flex-wrap` with no ceiling, so `hea120 6m x2 s355 @2.50/kg + ipe200 4m x3 s235 + rnd20 3m x5` grew to four rows and shoved the `↵`, unit and rate keys below the fold. It now caps at two rows and scrolls to follow the caret, since the caret sits at the end of the line and typing would otherwise walk off the visible area
- **The keypad ended flush with the viewport edge**, so on a device with a home indicator the bottom row sat under it. It now pads by `env(safe-area-inset-bottom)` with an 8px floor
- **The hero could be squeezed.** It had no `flex-shrink-0`, so on a short viewport it compressed and clipped its own contents instead of letting the flexible gap give

### Changed

- A general tightening on the phone: keypad keys 40px → 36px with tighter row gaps, hero number 64px → 56px, and less padding on the metric strip, action row and session ribbon. The fold now fits a 667px-tall screen with room, not just the 844 it was drawn for

### Notes

Three of these were found by screenshotting the fold rather than by the tests, which is why there are now e2e asserting that at 844, 700 and 667 the `↵` key is fully inside the viewport and the chip box never exceeds 96px.

---

## [3.17.0] - 2026-08-08

Implements the Ferroscale Mobile and Desktop **Fold** designs.

### Changed

- **The phone hero is rebuilt.** The WEIGHT/PRICE switch moves into the hero's label row as two small pills instead of occupying a full-width row, and the 109px two-stat card becomes a 34px strip — per piece, the other headline metric, and `Breakdown ›` as the route into the result sheet. A Save / Compare / Share row sits under the number; previously those actions only existed inside the sheet. Hero block: 270px → 221px
- **The phone has a session surface at last.** A dashed ribbon under the hero carries the running total, `Open ›`, and a `+` that logs the current line; the library sheet gains **SESSION** as a fourth tab (the mockup draws three — PROJECTS stays per the brief) listing every logged line with its own totals, plus the total and **Save as project** the desktop rail has had since 3.10.0. The old four-chip recents strip it replaces had no totals and no way to remove a line
- **A `>` key on the keypad.** The palette shipped in 3.15.0 keyboard-driven, and the phone keypad cannot type `>` — so phones had no route to it at all. This closes that
- **Desktop:** the two loose stat tiles become the fold's four-cell glance row, fed from the same builder as the breakdown panel so the two can't disagree; the action row gains **+ another item**; the top bar gains a `>` **commands** hint, which is the only place that says how the palette opens

### Added

- A `+` beside the phone's Save / Compare / Share. The mockup omits it, but without it a phone could only *view* a multi-item line, never start one

### Notes

At 390×844 the fold measures 221px hero + 54px ribbon + 132px suggestions + 62px query line + 224px keypad, with ~70px of flexible gap — and three e2e now hold the property that the document never scrolls at that size.

Settings are unchanged: the mockup shows five rows, but price book, margin, mass tolerance, default grade, default unit, language and haptics all stay.

---

## [3.16.2] - 2026-08-07

### Fixed

- **Copy summary covered only the item under the caret on a multi-item line.** Copying a two-item quote and pasting it into an email sent one item's numbers under the whole line's framing. It now writes every item, then the line total — and withholds that total while any item is still incomplete, because a partial sum labelled "the total" is worse than no total
- **The Save button contradicted itself on a multi-item line.** Its filled/outlined state came from matching the *active item* against the library, while pressing it creates a new assembly; a line whose last part happened to be saved showed as saved and then saved again. State and behaviour now share one guard
- **Usage learning only saw the last item of a multi-item line**, so a two-part line taught the suggestion ranking about half of what was typed

---

## [3.16.1] - 2026-08-07

### Fixed

- **Pasting a cut list no longer discards the line you had already typed.** The rows are appended as further items instead of replacing the query — a destructive edit with no undo, and "I meant to add these" is by far the likelier intent
- **The breakdown now says which item it describes on a multi-item line.** kg/m and per-piece weight don't sum, so the breakdown is always about one calculation; shown unlabelled beneath a hero holding the *line's* total, its figures read as contradicting it (±4% of 268 kg under a hero band of ±4% of 507 kg). Both surfaces now title it "Breakdown · item 2 of 2" when the line has more than one

---

## [3.16.0] - 2026-08-07

### Added

- **Arithmetic tokens** — `hea120 6m-50mm x2+3`. Only `+` and `-`, evaluated left to right: this is shorthand for a measurement, not an expression language. Terms without a unit inherit the *first term's* rather than the global default, so `6m-50-50` is three metre terms and can't silently mix scales, and the answer is reported in the first term's unit because that's the one you were thinking in. The `+` collides with the item separator, and the collision is settled by shape — a `+` glued between a character and a digit is arithmetic, anything else separates items, since a new item always opens with a profile alias. An expression that doesn't come to a usable amount (`50mm-6m`, `x2-2`) is reported rather than ignored
- **Paste a cut list.** One row per part becomes one item per part, now that a line can hold several. Tabs, semicolons and commas collapse to spaces, and an over-long paste is capped rather than building a query nobody can read
- **Mass tolerance.** Set a ±% in Settings and every result carries the band it may actually be delivered within — in the breakdown on every viewport, and under the hero when weight is the headline metric. Rolled steel is sold by theoretical mass and delivered within a tolerance, so a buyer working to a budget wants the worst case too

### Changed

- Letter-spacing and the 10px micro-label moved out of inline styles into named tokens and a shared atom, so the app's smallest type is one edit rather than a search across five views

### Note

The mass tolerance is **your own figure, not a cited standard**. EN mass tolerances differ per product standard and some (EN 10029 plate) derive from a thickness class rather than being a single percentage, so the app deliberately does not put a standard's name next to a number it hasn't been given. Wiring a per-family EN table is a data task, not a code one.

---

## [3.15.0] - 2026-08-07

### Added

- **The `>` command palette.** Typing `>` turns the command line into an action list: navigate to saved / projects / compare / settings, save / compare / copy / share the current line, open the reference, flip the theme — and search **your own saved entries and projects by name**, picking one to load it straight into the bar. ↑/↓ move, Enter runs, Escape backs out; actions that need a finished calculation are shown greyed rather than hidden, so the line explains itself
- Ranking is prefix > word start > substring, so `>sav` puts **Save this line** above **Go to saved** above a saved entry that merely contains the letters. Every word of the term has to match, so a second word narrows instead of widening
- A `>` line is treated as a command, not a calculation: it isn't tokenized into chips and the parser's "didn't understand that" never fires on it

### Note

The palette is a keyboard feature and the phone keypad has no `>` key, so on phone it is reachable only via a shared link. The phone's own navigation already covers the same ground in one tap.

---

## [3.14.0] - 2026-08-07

### Added

- **Multi-item lines.** `hea120 6m x2 + ipe200 4m x3` is now one line holding two calculations. The grammar itself does not change — each `+`-joined segment is parsed by the ordinary parser, so order tolerance, glue splitting, per-item grades, per-item `@` rates and per-item `=` targets all work per item for free, and a one-item line is byte-for-byte what it always was. `+` is safe as the separator because nothing else in the grammar uses it: sizes join with `x`, rates with `@`, targets with `=`
- The hero shows the **line total**, and the equation line is replaced by one row per item — what each is, what each weighs, what each costs — because a sum with no breakdown is a number you cannot check
- Chips are grouped per item with the separator drawn between the groups. **Every edit is scoped to its own item**: removing a token from the first item cannot reflow the second, and pulling a token back for editing cannot teleport it across a `+` into a different calculation
- **Saving a multi-item line makes one assembly**, one part per item, instead of separate entries — the saved model already held parts, this is what fills them. Save stays a toggle for single lines only; an assembly is a new object each time
- **Logging drops one tape line per item**, so a multi-item line still adds up on the tape and still becomes a project
- A `+ item` chip in the refine row starts the second item, and the grammar reference lists the separator alongside the other tokens

---

## [3.13.0] - 2026-08-07

### Changed

- **Typing habits sync.** Usage stats — the per-family tallies that rank sizes, lengths, quantities and grades in the suggestion bar, plus the recent-query list — were local-only, so every device started from zero. They now travel with the rest of the encrypted snapshot as a **grow-only counter per device**: each device pushes `usage:<deviceId>` holding only what it learned itself, its own record is skipped when it comes back on a pull, and the suggestion source sums every device's tally at read time (counts add, timestamps take the later of the two). A shared running total would have double-counted on every round trip — five uses here plus the five just pulled back reading as ten — which is what the per-device split exists to prevent. A single-device user's ordering is unchanged: with no peers the merge is skipped outright
- The shell now subscribes to a usage version store instead of holding its own counter, so a sync pull that brings another device's habits in refreshes the suggestions without a reload

---

## [3.12.0] - 2026-08-07

### Added

- **Target queries — the question asked backwards.** `hea120 6m =500kg` answers *how many of these make 500 kg*, `hea120 x10 =500kg` answers *how long ten of them have to be*, and `=250eur` does the same against money instead of mass. Weight targets read `kg`, `t` and `lb`; money targets take the configured currency code or a `€`/`$`/`£` symbol. The solver probes the engine rather than restating the pricing rules, so waste, VAT and price basis are all counted in, and a per-piece rate — which doesn't move with length — is left unsolved instead of answered wrongly. Pieces round **up**, because you buy whole bars, and a purple badge on the equation line states the target and how far over it the answer lands. The token is part of the grammar reference and travels in `?q=` links and copied summaries like any other

---

## [3.11.0] - 2026-08-07

### Changed

- **The 640–1023 range gets the real workspace.** It used to be a fixed 560px card floating on a background — no session tape, no library, no breakdown — which is exactly an iPad in portrait and a half-width laptop window. Everything ≥640 now runs the workspace, in a single-column form below 1024: full-width command line, result panel, tape, then the breakdown stacked beneath, with the wordmark and the ⌘K button dropped from the header for room. Sheets are phone-only from here on, and the shell lost ~200 lines of now-unreachable medium-viewport code
- **One numeric typography rule.** Tabular figures for every number in the app (mono data and the sans display metric alike), so a value never shifts sideways while it counts up or a digit changes. Compare's headline weight moved to mono with everything else
- **Accent discipline.** `--accent` was doing six jobs; it now means the primary action and the weight metric. Selected workspace tabs, library tabs, density controls and profile glyphs use neutral surfaces and text — the raised surface and its shadow already said "selected"
- **A shared motion vocabulary** (`fsPop` / `fsRise` / `fsFade` / `fsDrop`): chips pop in, tape lines rise, views cross-fade on tab change, the parse warning drops in, toasts arrive rather than blink. One rule set, all of it off under `prefers-reduced-motion`
- The workspace panel treatment (border, surface, shadow, radius) is a `DeskPanel` atom instead of the same inline block written out in every view

---

## [3.10.0] - 2026-08-07

### Added

- **Price book — a rate per material grade.** Pricing was a single €/kg for every material, and stainless runs about four times mild steel, so anyone working across materials was quoting one of them wrong unless they retyped `@` on every line. Rates resolve inline `@2.50/kg` > the grade's book rate > the single default, so an empty book behaves exactly as before. Editable in Settings on every viewport, and synced like every other collection
- **Margin.** One percentage adds a **sell price** row wherever a breakdown appears — result, saved card, printed quote — without touching the cost figures themselves
- **Session → project in one press.** The tape already showed a running total; now it can become a job
- **Assemblies.** A saved entry can hold several parts: add the line in the bar to any entry and the card becomes a bill of materials, with its parts listed and its weight and price **summed**. The storage model always supported this; nothing surfaced it
- **Printable quote.** Any project prints (or saves as PDF) as a clean document — header, line items, lengths, weights, totals, margin, and a note that the weights are theoretical. Client-side, zero dependencies, works offline

### Changed

- `addCalculations` adds several calculations to a project in one state update. The existing `addCalculation` reports success through a flag its updater sets, which only reads back correctly for the first call in a batch — a loop reported success once and silently dropped the rest

---

## [3.9.0] - 2026-08-07

### Added

- **A finished line offers variations, not just Save.** The moment a query is complete used to show exactly one chip ("Save calculation") — the highest-intent moment in the app spent on a single button. It now offers one-tap refinements: **twice the pieces**, the **other stock lengths**, the **neighbouring catalog sizes**, **another grade** — each with the resulting total (`× 4 · 477 kg`) or per-metre weight under it, so you can weigh the option before taking it. Picking one swaps that token in place and leaves the rest of the line alone
- **⌥1–9 inserts the numbered suggestion** without leaving the input, and each chip carries its number so the shortcut is learnable by looking
- **A key-hint strip** under the command line naming the keys that work right now, and **`?`** opens a full command reference: the grammar, every shortcut, tappable profile aliases and grades — generated from the alias table, so it can't drift from what the parser accepts
- **⌘S** saves the current line (again to unsave), **⌘↵** adds it to compare
- **Hold backspace on the phone keypad to delete a whole token** — a size like `40x40x3` in one gesture instead of seven
- **Recents above the phone keypad.** ↑/↓ recall was desktop-only; the last few lines are now one tap away on mobile
- **Vibration feedback** on the keypad and on committed actions, with an on/off switch in Settings

### Changed

- **Enter has one meaning everywhere**: take the pending suggestion, else log the finished line. It previously meant different things on different surfaces with nothing on screen saying which — the hint strip now shows *insert* or *log* as it changes
- **Suggestions are grouped** — Yours, Presets, Standard — so the frequency ranking is visible rather than merely applied
- **Returning users start on their last line** instead of the demo query (a first visit still gets the demo)
- Phone suggestion chips **wrap to a second row** instead of hiding behind a sideways scroll
- Key routing moved into one pure resolver (`command-keys.ts`) shared by every surface, replacing two drifting copies

### Fixed

- Typing did roughly twice the work it needed: the suggestion engine re-parsed the query the shell had already parsed, and re-derived per-metre weights for every candidate size on every keystroke. The parse is now handed over and the weights are cached

---

## [3.8.0] - 2026-08-06

### Added

- **Saved calculations are real cards.** Each one shows the **actual cross-section** of its profile (the same drawing the breakdown uses, scaled to card size), the spec — `6 m × 2 · S235` — under the title, both totals with the mode-leading metric dominant, and mass per metre / weight per piece alongside. An expander opens the full breakdown, notes and tags in place
- **Search, sort, tag and pin.** Filter saved work by name, note, tag, profile or grade (multi-word, any order); sort by newest, most used, recently used or name; pin the ones you reach for daily to the top of every sort
- **Name, notes and tags** on any saved calculation, plus a **Name it** action on the save confirmation — the one moment you still have the job in your head
- **Duplicate** a saved calculation to tweak a copy without touching the original
- **Bulk selection**: select several entries to compare or delete them in one go; **card / compact** view toggle for large libraries
- **Undo** on deleting a saved calculation (single or bulk), from the toast that confirms it
- **Save is a toggle.** The button shows a filled bookmark when the line in the bar is already saved; pressing it again removes it

### Changed

- **Saved entries are priced at today's rate, and say so.** A saved calculation stores geometry as its identity; the money is recomputed from your current pricing every time it renders, with the rate stated on the card (`@ €1.20/kg`). When today's rate moves the total, the card shows a `was €1,193.51` badge instead of quietly displaying a stale figure. Opening one restores it at today's rate too, so the command line matches the card
- **Opening a saved calculation counts as a use** — `useCount` / `lastUsedAt` are recorded, which is what makes "most used" and "recently used" sorting meaningful
- **Share links carry pricing.** `?q=` links now also encode the sender's rate, rate unit, basis, currency, waste and VAT, so a shared calculation shows the same price to whoever opens it; applying a link's pricing is announced rather than silent
- **One empty state** across Saved, Projects, Compare and the library sheets — icon, title, sentence, and the action (or shortcut) that fills it
- Saved-entry identity ignores price, so re-saving a restored entry after a rate change no longer creates a duplicate

### Fixed

- Saving an already-saved calculation reported "Saved" while doing nothing — the button now reflects the real state, and pressing it removes the entry
- A saved card's price and the price of the line it restored could disagree whenever the stored rate differed from the current default

---

## [3.7.0] - 2026-07-20

### Added

- **The hero metric counts up.** When a query settles, the big weight/price number tweens to its new value (easeOutCubic, ~0.4s) instead of snapping — animated in the target's own unit so it never flips kg↔t mid-count, and instantly snapped when reduced motion is requested
- **The profile drawing eases in** when you switch profile shape (a soft fade-and-rise), so the result feels like it arrives rather than blinks; disabled under reduced motion, and size tweaks on the same shape update in place without re-animating
- **Dimensioned profile drawings.** The result breakdown (mobile sheet + desktop rail) now shows a scaled cross-section of the current profile instead of a flat glyph — a real I-beam / channel / tee / hollow section / pipe / angle / plate outline with **every dimension labelled in mm on the picture**: overall width and height as arrowed dimension lines, and each thickness (web, flange, wall, leg, root radius, pattern height) as a leader pointing at the exact feature. The rolled sections (I-beam / channel / tee) draw their real rounded root fillets at the web/flange junctions. Standard profiles read their geometry from the shared spec records; manual families from the parsed dimensions; expanded/corrugated keep the glyph
- **The command bar types with you.** As you type a profile (or the start of a query you've run before), a faint inline completion appears after the caret — press **Tab** or **→** to accept it, or just keep typing. Works on phone (tap the ghost text), the medium command card, and the desktop workspace
- **Did-you-mean fixes.** A mistyped profile, grade, or off-catalog size no longer just fails: the parse line offers a one-tap correction (`hae120` → **hea120**, `hea125` → **120**, a fat-fingered grade → the nearest real code). Corrections use edit distance that counts a transposition as a single typo, and are never applied automatically
- **Type it the way you'd say it.** The parser now accepts natural, spaced forms — `hea 120`, `6 meters` / `6 m`, `2 pieces` / `2 kom`, `x 2` — folding them into the canonical grammar while it reads. The strict token form is still what round-trips into share links and saved entries (EN + common BS/DE unit and quantity words)
- **↑/↓ query history.** On the desktop inputs, Up recalls earlier queries and Down walks back toward what you were typing — terminal-style, no reach for the mouse

### Changed

- Size suggestion chips now show the per-metre weight (e.g. `120 · 26.7 kg/m`) so you can judge a size before picking it; sheet/plate families stay per-piece and show none

### Fixed

- Recent queries no longer pile up near-duplicates while you build a single calculation. Each idle pause used to record the raw text — including half-typed trailing tokens like a lone `@` — so refining one query left a trail (`… 304`, `… 304 @`, `… 304 @6`). Now the settled query is recorded in canonical form (dropping dangling partials) and a refinement supersedes the shorter version it grew from, so one calculation leaves one recent

---

## [3.6.2] - 2026-07-03

### Changed

- The mobile keypad's separate `mm` and `m` keys are merged into one length key — tap inserts `mm`, **hold** opens an `mm` `cm` `m` picker (same pattern as the rate key). `cm` is now reachable from the keypad for the first time, and both pickers share one component

---

## [3.6.1] - 2026-07-03

### Changed

- Cleaner mobile keypad: the separate `@` and `/` keys (added in 3.6.0) are folded into the rate key — tap inserts the default price token, **hold** opens a `/kg` `/m` `/pc` picker (the familiar hold-for-alternatives keyboard pattern)

---

## [3.6.0] - 2026-07-03

### Added

- Formula QA page (`/qa`): the live engine + dataset are validated against independent references — published EN catalog masses for standard profiles and hand-computed cross-section formulas for manual ones (20 rows, 0.5% tolerance) — with a server-rendered pass/fail table, per-row deviation, max delta, and the dataset version. The same benchmark runs as a vitest gate in CI and an e2e smoke test
- The mobile keypad gained `@` and `/` keys, so inline price overrides like `@2.50/kg` can be typed directly

### Fixed

- **UPE channel weights corrected** (dataset `2026.07.1`): eleven UPE sizes carried cross-section areas 1–4% off the EN 10279 catalog values — found by the new formula-QA benchmark; all now match the published figures (each cross-checked against mass = area × 0.785)
- Typing `sht` now shows "Sheet" instead of "Plate" in chips, hints, and saved names
- localStorage keys unified under the `ferroscale-` prefix with a safe one-time migration (the `advanced-calc-*` names predated the rename)

---

## [3.5.0] - 2026-07-03

### Added

- Suggestions now learn from what you actually type: any query that settles on a live result counts (no Save needed), and sizes, lengths, quantities, and grades you use most rank first — frequency × recency with a 14-day half-life, tracked separately per profile family so SHS habits never surface for HEA (`cmdSuggest` gains a storage-agnostic `CommandUsageSource`; the web adapter persists locally per device)
- Install app from Settings: when the browser supports it, a quiet card in Settings installs FerroScale to the home screen or desktop — deliberately not a banner

### Changed

- Token-system adoption is complete: a new `--accent-contrast` token replaces the recurring raw hexes for text on the accent color; the PWA banners, contact page, error boundary, and skip link use design tokens; the web manifest theme/background colors match the real palette

---

## [3.4.0] - 2026-07-03

### Changed

- Text contrast now meets WCAG AA everywhere: secondary text, placeholders, hints, and status labels are darker in light mode (and slightly lighter in dark mode), and the accent orange and confirmation green were tuned so buttons and highlighted values stay readable — the automated axe scans report zero serious color-contrast violations
- Settings look and behave the same everywhere — both the mobile settings sheet and the desktop settings view are driven by one shared field model (`settings-model.ts`); the theme row on mobile is now a Light/Dark choice like the other rows
- The result breakdown shows consistent labels on mobile and desktop (per piece, rate) — both surfaces now render from one shared row builder (`breakdown-rows.ts`)
- Internal: the desktop saved cards reuse the shared subtitle helper

---

## [3.3.0] - 2026-07-03

### Added

- Sheets (Settings, Library, Result, Add to project) are now real modal dialogs for assistive technology: screen readers announce them by name, keyboard focus stays inside while they are open and returns to the opener on close, and Escape closes them on every device — including phones
- Screen readers now announce the calculated result once you stop typing, confirmation toasts (Saved, Link copied, …), and the offline/update banners
- Automated accessibility scans (axe-core) in the e2e suite — critical violations fail the run

### Changed

- Pinch zoom is enabled again everywhere — accessibility over app-like feel
- Settings inputs (unit price, waste, VAT, default grade) are now properly labeled for assistive technology
- Internal: manual profile definitions now carry their own area/perimeter formulas and geometry constraints — adding a profile no longer touches the engine or validation; the three 1,300–2,300-line command components are split into focused modules under `sheets/` and `desktop/` with shared atoms deduplicated

---

## [3.2.0] - 2026-07-02

### Added

- Shareable calculation links: the URL now mirrors your query (e.g. `/en?q=hea120+6m+x2`), and a new Share link action copies it — opening a link restores the calculation instantly
- Copy value action copies the result itself (total weight or total price) instead of the query text
- The command bar now explains input it didn't understand — unknown tokens, non-existent standard sizes, invalid quantities, and impossible geometry show a message under the query line, and unrecognized tokens are highlighted
- Smarter suggestions: your recent queries appear before the profile chips, and sizes you recently used for a profile appear before the standard sizes
- Continuous integration: lint (hard gate), en/bs message parity, both test suites, and a production build run on every push and pull request

### Changed

- The session tape is now persistent — logged calculations survive reloads and are included in Google Drive sync (up to 50 entries)
- The command query parser (grammar, suggestions, formatting) moved into `@ferroscale/metal-core` as the package's single parser
- Internal: removed unused dependencies (framer-motion, vaul) and dead hooks/components; deduplicated command UI constants; refreshed AGENTS.md, READMEs, and docs; replaced the stale e2e suite with a command-bar spec

### Removed

- **Breaking (metal-core):** the unused `quick` module (`parseQuickQuery`, `calculateQuickWeight`, `@ferroscale/metal-core/quick`) — it had no consumers; use the `command` module instead

---

## [3.1.0] - 2026-06-09

### Added

- FerroScale Command — a new type-or-tap calculator on the home screen: type a query like `hea120 6m x2 s235` (or tap through profile → size → length → pieces → grade) for an instant live result with a breakdown sheet
- Command understands bare lengths using your default unit from Settings (e.g. `hea120 6`), plus explicit mm/cm/m/in/ft
- Your saved dimension presets appear as one-tap size suggestions in Command after picking a profile
- Compare and Add-to-project actions in Command's result breakdown
- All 9 material grades available in Command (S235, S355, S420, 304, 316, 316L, 6060, 6082, 7075) with EN densities
- Command bar price overrides: add tokens like `@2.50/kg`, `3,20/m`, or `@12/pc` to override the default unit price for a single calculation
- Settings now include a bilingual in-app guide with Command examples, pricing tips, saved work, projects, sync, and offline notes
- Settings now include an English/Bosnian language switcher; changing language also changes the guide language

### Changed

- Command pricing now uses your real pricing settings (unit price, price basis, currency incl. PLN/BAM, waste %, VAT) — the hero PRICE value is the same grand total the full calculator produces, with waste/VAT badges when active
- Saving in Command stores the calculation in the shared Saved library (visible on /saved, included in sync) in addition to the quick query recall list
- The "weight as main" setting now drives Command's default hero metric; Command's settings sheet edits the same shared pricing/grade/unit settings as the Settings tab
- Mobile Command keypad now has a rate key (for example `€/kg`) so price overrides can be entered without typing `@` or `/kg` manually
- Bosnian localization now covers the Command workspace, settings, library, result breakdowns, sync prompts, and accessibility skip link

### Fixed

- Mobile Command keypad now stays anchored to the bottom of the screen without extra bottom padding while the content above fits into the remaining space
- Stainless 304 density corrected to 7930 kg/m³ in Command quick queries

---

## [3.0.0] - 2026-05-14

### Changed

- Redesigned the default workspace around a bare calculator-first layout with a compact top bar, overflow menu, flatter controls, and mobile result summary without the bottom tab bar
- Removed the duplicate "Calculator" section header from desktop, multi-column, and mobile layouts — the top bar already conveys page identity
- Grouped the overflow menu into Workspace, Tools, and Help sections for easier scanning
- Desktop now uses a single centered column (form on top, result inline below) instead of a fixed 360 px right column, so the calc form gets meaningful width
- Mobile top-bar subtitle hides while a result is showing, since the floating result bar already carries the live numbers
- Collapsed the calculator profile picker into a single button that expands the category and sub-type pills on demand — saves vertical space on every layout
- Regrouped the overflow menu around a Library section (Saved, Projects, Compare) so the three stashes feel like one concept
- Added "Save as template" and "Add to project" actions on Compare items, so a comparison can land in the persistent library without re-entering it in the calculator
- Wide desktops (≥ 1280 px) now show the calculator form and result side-by-side, with the result column sticky and scroll-contained so the page itself does not scroll when the result is visible. Laptops (1024–1279 px) keep the single-column layout from the previous round
- Replaced the inline desktop result panel with a floating result chip in the bottom-right corner of the viewport (consistent across mobile and desktop). Click the chip to expand: bottom sheet on mobile, centered modal on desktop
- Compare cards now show only "Add to project" — the save-as-template button on Compare has been removed (the calculator's own save flow still applies)
- Removed the unused `ResultActionsSheet` component; result actions live inside the expanded result overlay
- Result overlay is now a centered modal on every screen size (the mobile bottom sheet has been retired)
- Profile picker has a pin option that keeps the category and sub-type pill grid open across selections and outside clicks; the pin preference is persisted
- Removed the toast notification system entirely (no more transient success/info/warning/error popups). State changes still surface through inline UI and sync status badges
- Rebuilt the result modal in a minimal, typography-led style: dropped the icon-avatar hero, tinted metric cards (price/weight/surface/project tones), and the colored summary-chip row in favor of a single accent (warm tan) for the primary value, neutral label-on-left/value-on-right metric rows, an inline context line, and a flatter ghost-style action grid. The modal shell now matches the floating result chip — `rounded-xl`, lighter shadow, corner close button instead of a titled header bar

---

## [2.5.2] - 2026-04-09

### Added

- Branded startup splash on mobile during the first app load, with a snappy fade-out once the shell is ready

### Changed

- Calculator form is grouped into clearer sections; default length unit is set in Settings (workspace), not duplicated on the calculator page
- Switching profile or the workspace length unit now keeps manual dimensions and piece length in sync without silent mm-only defaults
- Validation messages for hollow sections and angles explain the conflicting values in millimetres
- Result summary chips show quantity, pricing, waste, and VAT (length removed from chips); dataset version stays near references
- Removed instructional hint text under size fields and the result rounding disclaimer
- Reverse calculator quantity mode shows equivalent total length in metres for the exact (fractional) piece count
- Templates and Projects mobile screens use the same horizontal padding as the calculator for a consistent shell
- PWA update banner can open the changelog before applying an update; number animations are slightly faster
- Mobile tab routes prefetch in the background and switch with a smoother directional slide (no interstitial overlay)
- App icons, favicons, desktop sidebar mark, offline page mark, and iOS startup images now use the new FerroScale logo artwork
- Desktop sidebar branding now shows only the FerroScale name without the Workspace eyebrow
- Mobile header branding now uses the new app icon, and iOS startup screens use the standalone F logo artwork

### Fixed

- Calculator validation no longer duplicates in a top banner; dimension fields reserve equal error space only while a dimension error is shown, so valid inputs stay tight on mobile

---

## [2.5.1] - 2026-04-03

### Changed

- Saved custom presets for standard profiles now appear directly in the size picker alongside EN standard sizes

### Fixed

- Google Drive sync status no longer loops between connected and syncing when there are no pending data changes
- Google Drive sync no longer treats quick-calc history as constantly changed when older local data is missing its sync timestamp marker

---

## [2.5.0] - 2026-03-30

### Added

- Backend-assisted Google Drive sync for templates, projects, favourites, compare items, and quick-calc history using encrypted per-record app-data storage

### Changed

- Mobile calculator surfaces now use a calmer industrial look with warmer neutral surfaces, more consistent spacing, and less competing color emphasis
- Primary calculator controls, result bar, and result sheet were tightened into a more deliberate mobile-first hierarchy with unified motion and panel styling
- Desktop sidebar and multi-column workspace now use a more refined shell with calmer hierarchy, clearer panel controls, and more cohesive column framing
- Accent color now uses a darker burnished-copper tone instead of the previous yellow-leaning highlight for a more premium visual feel
- Mobile screen shells now blend more closely into the page background so the app feels more unibody and less like a separate inner slab
- Result quick metrics now use a clearer card hierarchy with stronger scanability across desktop results and the expanded mobile result sheet
- Settings now include a Data & Sync section with passphrase-based encryption, reconnect, remote reset, manual sync, and local import/export controls

### Fixed

- Google Drive sync now survives expired file ids by recreating missing remote records and resumes auth handoff cleanly across popup and mobile redirect flows

---

## [2.4.2] - 2026-03-26

### Added

- iOS startup splash images for a native-feeling launch experience across iPhone and iPad screen sizes

### Changed

- Viewport metadata now uses fixed scaling and keyboard overlay behavior for a more stable app-shell experience on mobile
- Global touch behavior now suppresses browser callout artifacts and improves pointer/selection ergonomics in app-like interactions
- Result values in key summary and cost sections can now be selected for easier copy/share workflows

### Fixed

- Fixed a hydration mismatch in the mobile bottom tab bar by rendering saved/projects badges only after client hydration

---

## [2.4.1] - 2026-03-26

### Added

- Custom mobile numpad for numeric inputs to deliver a more native app-like entry flow without relying on the OS keyboard

### Fixed

- On mobile, opening Add to template from the result overlay now closes the result sheet first so the Template Builder appears in front
- Result overlay close behavior is now synchronized with the Template Builder flow to prevent stuck overlay states

---

## [2.4.0] - 2026-03-25

### Added

- Templates workspace for reusable multi-part assemblies with a dedicated full-screen Template Builder
- Option to append newly prepared parts directly into an existing template from the builder

### Changed

- Saved workspace is now presented as Templates with clearer naming across tabs, sidebar, and save flow
- Template entries now support search, sort (newest, recently used, most used), duplication, tags, and usage metadata
- Applying a template now tracks usage count and last-used timestamp to support power-user workflows
- Templates now include multi-select mode with bulk duplicate and bulk delete actions
- Template-to-project flow now adds the whole template with quantity scaling, without per-part override rules

---

## [2.3.0] - 2026-03-24

### Added
- Text Size setting (Small / Medium / Large) in Workspace settings to scale all text in the app

### Changed
- Standardized all arbitrary pixel-based font sizes to Tailwind scale classes so text scales consistently with the Text Size setting
- Alternative profile cards now show family and designation on one line (e.g. "HEB 120" instead of stacked)
- Matched label sizes in key specs and alternative cards for a more uniform look

---

## [2.2.2] - 2026-03-24

### Changed
- Specs panel Alternatives now compare compatible profile families by logical peers like `IPE 100` vs `IPN 100` or `HEA 100` instead of surfacing only the active family
- Alternatives are now narrowed to genuinely close suggestions, so far-away sizes such as `IPE 600` no longer appear when the active selection is around `100`
- Specs panel Alternatives now use compact full-width cards that keep the content grouped inside each suggestion instead of stretching every metric into a flat table row
- Selecting a compatible manual-profile alternative can now switch both the profile type and dimensions in one action

### Fixed
- Square hollow and rectangular tube Alternatives now link across equivalent outer sizes and wall thicknesses instead of staying isolated inside a single manual profile family

---

## [2.2.1] - 2026-03-24

### Changed
- Structural Alternatives now use a searchable, sortable family list with direct profile switching, selected-first ordering, and full-job impact values for the active size family
- Manual and commercial profile families now use the same Alternatives list style as structural profiles instead of a separate lookup table
- Alternatives rows were tightened into a denser list with smaller typography to match the compact desktop Specs layout
- Alternatives now use only the blue active selection state and no longer show a shifting secondary badge
- Specs panel now focuses the lower section on dimensions and alternatives by removing the separate Formula and References cards

### Fixed
- Specs panel Alternatives labels now fall back to readable copy instead of exposing raw translation keys when localized strings are unavailable
- Specs panel Alternatives rows no longer stretch and misalign inside the desktop column layout
- Square hollow sections in the Specs panel now render as true square tubes instead of reusing the same rectangular SVG proportions as RHS profiles

---

## [2.2.0] - 2026-03-23

### Added
- Desktop column mode now includes a dedicated Specs panel with synced engineering-style profile drawings, key dimensions, and family lookup tables
- Profile lookup now covers every profile type with repo-owned numeric spec data, including live manual-profile drawings and EN family tables for structural sections

### Changed
- Specs panel drawings now use cleaner engineering callouts, unequal-angle support, and more distinct silhouettes for IPN/IPE/HE, UPN/UPE, and corrugated profiles
- Specs cards and family lookup tables now surface denser engineering data including `kg/m`, inner dimensions, clear heights, flange projection, and similarity-sorted manual family rows
- Saved calculations now use the same result-style card hierarchy across drawers, mobile screens, and column mode
- Saved entries and project calculations now show quantity, piece length, unit weight, total weight, total cost, and surface area in a clearer layout
- Project list and project detail views were redesigned around totals-first summaries, grouped actions, painting stats, and refreshed breakdown cards

### Fixed
- L-angle drawings now keep the thickness callout outside the profile and manual angle lookup now includes unequal standard sizes

---

## [2.1.0] - 2026-03-23

### Changed
- Results were redesigned across desktop and column mode with a grouped summary, quick metrics, clearer cost breakdown, and compact references
- Column-mode result panels now keep the summary and primary actions sticky while you scroll through the details
- Calculation details now switch to stacked rows in narrow result columns for better readability without horizontal scrolling

---

## [2.0.0] - 2026-03-23

### Added
- TweetDeck-style multi-column layout for calculator, result, saved, projects, settings, and compare panels on wide desktops
- Resizable columns with drag handles between adjacent panels
- Column controls to add, remove, reorder, and switch panel types
- Columns toggle button in the desktop sidebar with `Ctrl+Shift+L`
- Column layout persistence via `localStorage`
- Full-viewport column mode with independent per-column scrolling

### Changed
- Desktop result panel sidebar widened from 300/340px to 340/400px at `lg`/`xl` breakpoints
- Result panels now use a grouped summary, quick metrics, clearer cost breakdown, and sticky top actions in column mode for faster scanning
- Drawers are automatically suppressed when their content is already visible as a column
- Quantity stepper buttons and unit price input were tightened for narrow column widths
- JSON external store caching now prevents `useSyncExternalStore` render loops
- Column mode now adapts to actual workspace width, uses an Add panel picker for unused panels, and renders the result panel embedded inside the column shell instead of nesting a second outer card

### Fixed
- Compare panel now renders full content in column mode instead of placeholder text
- Quantity `+/-` buttons no longer overflow into the adjacent unit price field in narrow layouts
- Saved column layouts are normalized on load, duplicate panels are blocked, resize handles respect one shared minimum width, and over-wide saved layouts now fall back to the standard desktop view until enough space is available

---

## [1.8.0] â€“ 2026-03-19

### Added
- **Paintable surface area** calculated for every profile type â€” outer perimeter Ă— length Ă— quantity displayed in calculator results, project aggregates, CSV and PDF exports
- **Painting cost estimation** at project level â€” configurable paint price per kg and coverage rate (mÂ˛/kg, default 8) with automatic paint-needed and total-cost rollup
- **Multiple paint coats** â€” adjustable coat count (1â€“10) per project; paint needed scales accordingly
- **Perimeter data for all 138 EN standard profile sizes** â€” IPE, IPN, HEA, HEB, HEM, UPN, UPE, and T-sections now include perimeterMm for accurate surface area calculation
- Painting section in project drawer with editable price/kg, coverage, and coats inputs
- Surface area column in project CSV and PDF exports
- Painting summary stats (total surface area, paint needed, painting cost) in PDF export header

### Changed
- Calculator result receipt now shows surface area between weight and cost sections when available
- Clipboard copy format includes surface area line when present
- Project aggregate cards include painting data when surface area is available

---

## [1.7.0] – 2026-03-17

### Added
- Route-backed mobile app shell with dedicated Calculator, Saved, Projects, and Settings screens
- Localized Saved, Projects, and Settings routes with route metadata in both supported languages
- Edge-swipe navigation between primary mobile tabs

### Changed
- Primary mobile navigation now uses real routes with swipeable tab transitions while desktop keeps the existing sidebar and drawer workflow
- Current calculation state, result bar, and overlays now stay live while moving between mobile tabs
- Settings and Projects now reuse shared content as full mobile screens instead of mobile-only sheets
- Mobile breakpoints are aligned to the app-shell experience across tabs and overlays

### Fixed
- Missing labels in the new mobile app shell for the Saved sidebar entry and result-bar actions
- Swipe-to-action rows now block tab-swipe navigation to avoid gesture conflicts

---

## [1.6.0] â€“ 2026-03-11

### Added
- Named saves â€” calculations can now be saved with a custom name and optional notes via a save dialog
- Save dialog: name input + notes textarea shown when clicking Save on any result
- â‹Ż action sheet on mobile â€” single button opens Compare, Save, and Add to Project in one place
- Bookmark icon fills when the current calculation is already saved

### Changed
- Auto-save history removed â€” replaced with intentional named saves (no more automatic clutter)
- Bottom tab bar: History tab replaced with Saved tab â€” bookmark icon with count badge
- Saved items redesigned to match project card style â€” bordered cards with small icon buttons, no timestamp
- Category-colored icons (tubes=blue, plates=amber, structural=green, bars=purple) in saved drawer and project calculations
- Grade badges color-matched to profile category for quick material recognition

### Fixed
- Quick Calc no longer resets price basis, unit price, currency, waste, VAT, and rounding precision when loading a result â€” user settings are now preserved app-wide

---

## [1.5.0] â€“ 2026-03-09

### Added
- **Ctrl+K quick-calculate palette** with 459 EN-standard commercial sizes across all structural profile families (IPE, IPN, HEA, HEB, HEM, UPN, UPE, angles, T-sections)
- Keyboard navigation inside the palette (arrow keys, Enter, Escape)
- **Project section enhancements**: cost metrics per project, per-calculation notes, PDF export, project description field
- Sorting and filtering within projects (by weight, cost, date)
- Project duplication shortcut
- Dimension preset management (save, load, delete presets per profile)

### Changed
- Results bar unified across mobile and desktop â€” receipt-style layout with consistent weight/cost display
- Mobile result overlay redesigned for clarity and touch targets

### Fixed
- Results bar weight and cost display inconsistency between mobile mini-card and desktop panel

---

## [1.4.0] â€“ 2026-03-06

### Added
- **Quick Calc** `@` trigger â€” type `@` to launch quick calculation from any input
- Material badge shown alongside quick-calc results
- Keyboard shortcuts modal (`?` key) listing all available shortcuts
- **Presets** â€” save and reload frequently used dimension sets per profile
- Length support in plate/sheet presets
- Overflow popover for plate/sheet preset list
- RHS (rectangular hollow section) quick-calc example

### Changed
- Plates and sheets: improved preset UX with popover when list overflows
- Quick Calc palette: added material badge and improved result display

### Fixed
- Share-result button removed (replaced by project-based workflow)
- Single-piece weight calculation corrected for edge cases

---

## [1.3.0] â€“ 2026-02-26

### Added
- **Mobile bottom tab bar** â€” native-app-style navigation with Calculator, History, Projects, and Settings tabs
- **Mini result card** above the tab bar â€” shows live weight/cost without opening a drawer
- **Haptic feedback** on tab switches and key interactions (PWA / mobile)
- **Swipe gestures** on bottom sheets for natural dismiss
- **Animated drawers** â€” smooth spring-based slide-in/out for all panels
- Visual grouping of profile families in the selector

### Changed
- Mobile layout restructured with visual hierarchy improvements
- PWA install prompt redesigned for clarity
- Form fields reorganized for better mobile ergonomics

---

## [1.2.0] â€“ 2026-02-20

### Added
- **Find Quantity mode** (reverse calculator) â€” enter a target weight and get the required quantity or length
- Compare drawer: side-by-side comparison of up to 5 calculations

### Fixed
- Translation key for duplicate count label in Bosnian locale

---

## [1.1.0] â€“ 2026-02-19

### Added
- **PWA / offline support** â€” app installs as a standalone app on mobile and desktop
- Service worker with app-shell caching strategy
- Offline fallback page shown when network is unavailable
- Offline status banner when connectivity is lost mid-session
- PWA update banner prompting users to reload for new versions
- **Unified modal design** â€” consistent styling across all drawers and modals

---

## [1.0.0] â€“ 2026-02-13

### Added
- Core metal weight and price calculator supporting 12 profile types:
  - Manual profiles: round bar, square bar, flat bar, hexagonal bar, angle, pipe, square tube, rectangular tube, sheet, plate, chequered plate
  - EN-standard structural profiles: IPE, IPN, HEA, HEB, HEM, UPN, UPE, equal angles, T-sections
- Steel, stainless steel, and aluminum material families with EN-standard densities
- Three pricing modes: per kg, per metre, per piece
- VAT and material waste percentage inputs
- Unit conversion: mm, cm, m, in, ft for dimensions; kg and lb for weight
- **Calculation traceability** â€” dataset version label, formula reference, and optional detailed breakdown
- Local browser history â€” last 10 calculations with star/save support
- CSV export of calculation results
- Clear history control
- **Contact / feedback form** with rate limiting and CAPTCHA challenge
- Bilingual UI: English and Bosnian (`/en`, `/bs` locale routing)
- Dark mode, light mode, and system-preference auto-detection
- Responsive layout â€” full desktop sidebar + mobile-optimised form
- Health check API endpoint (`GET /api/health`)

---

<!-- Links -->
[Unreleased]: https://github.com/nedimperva/ferroscale/compare/v2.5.1...HEAD
[2.5.1]: https://github.com/nedimperva/ferroscale/compare/v2.5.0...v2.5.1
[2.5.0]: https://github.com/nedimperva/ferroscale/compare/v2.4.2...v2.5.0
[2.4.2]: https://github.com/nedimperva/ferroscale/compare/v2.4.1...v2.4.2
[2.4.1]: https://github.com/nedimperva/ferroscale/compare/v2.4.0...v2.4.1
[2.4.0]: https://github.com/nedimperva/ferroscale/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/nedimperva/ferroscale/compare/v2.2.2...v2.3.0
[2.2.2]: https://github.com/nedimperva/ferroscale/compare/v2.2.1...v2.2.2
[2.2.1]: https://github.com/nedimperva/ferroscale/compare/v2.2.0...v2.2.1
[2.2.0]: https://github.com/nedimperva/ferroscale/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/nedimperva/ferroscale/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/nedimperva/ferroscale/compare/v1.8.0...v2.0.0
[1.8.0]: https://github.com/nedimperva/ferroscale/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/nedimperva/ferroscale/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/nedimperva/ferroscale/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/nedimperva/ferroscale/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/nedimperva/ferroscale/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/nedimperva/ferroscale/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/nedimperva/ferroscale/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/nedimperva/ferroscale/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/nedimperva/ferroscale/releases/tag/v1.0.0
