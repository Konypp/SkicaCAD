# Changelog

## Beta 3.09

- Textura na rovné ploše: nová volba Dokola na navazující plochy. Vzor se položí i na všechny rovné plochy, které na vybranou navazují kolem jedné osy (u krabičky všechny čtyři boční stěny, u tvaru L všech šest), se stejnou orientací. Úzké plošky zaoblených rohů se vynechají. Kde by se buňky sousedních stěn v rohu střetly (vyrytý vzor na vnějším rohu, vystouplý ve vnitřním rohu), drží od rohu odstup o hloubku vzoru.

## Beta 3.08

- Výrazně rychlejší přepočet: booleovské operace pracují jen s plochami v dosahu nástroje (zbytek tělesa převezmou beze změny), takže doba už neroste s velikostí modelu. Model krabičky s přihrádkami se přepočítá zhruba 6× rychleji, jednotlivá zaoblení a zkosení až 15× rychleji.
- Zaoblení a zkosení: měření dřívějšího zkosení na koncích hran jedním paprskem místo krokování; zbytečné opakované pokusy se ukončí, když nepomáhají.
- Náhled v dialogu Zaoblení / Zkosení ukazuje přesně výsledný tvar a OK ho převezme bez nového výpočtu.
- Oprava: zkosení horní hrany vedené kolem zaobleného rohu se v některém pořadí hran natočilo špatně a ubralo jen část materiálu.

## Beta 3.07

- Zkosení a zaoblení horních hran kolem zaoblených rohů se teď počítají jedním tahem podél celého obrysu. Obrys tvoří rovné hrany, oblouk rohu a krátké přechodové hrany mezi nimi. Na přechodech mezi rovnou hranou a obloukem už nevznikají zářezy ani třísky.
- Zaoblení svislé vnitřní hrany pod zkosenou nebo zaoblenou horní hranou: horní úprava se obtočí kolem nového zaobleného rohu. Dřív v rohu zůstávalo staré ostré napojení.
  - Funguje to v obou pořadích, nejdřív svislé hrany a pak horní, i obráceně.
  - Nejhladší výsledek dává pořadí nejdřív svislé hrany, pak horní.
- Žebra: nová volba **Mřížka (druhá řada žeber)** s vlastním počtem a natočením druhého směru.
  - Na rovné ploše tak vznikne mřížka, například 3 vodorovná a 3 svislá žebra.
  - Na válci se kombinují žebra podél osy s prstenci.

## Beta 3.06

- Opravené zkosení a zaoblení horních hran příček v místě, kde se příčky kříží nebo kde příčka narazí do stěny.
  - Dřív se zkosení obou hran zastavilo přesně v rohu. Mezi nimi zůstal malý jehlan původní ostré hrany.
  - Teď se obě hrany potkají v pokosu, který vede šikmo dolů do vnitřního rohu, jako u rámu obrazu.

## Beta 3.05

- Zkosení nebo zaoblení, které končí u stěny skloněné o nepatrný úhel, nechávalo na konci malý trojúhelníkový otvor. Teď se zaplní. Příkladem je stěna ze skici s bodem −70,9775 místo −71.
- Malé rovinné otvory, které po zkosení nebo zaoblení zůstanou, se automaticky uzavřou.

## Beta 3.04

- Oprava zaoblení vnitřních svislých hran nad zkoseným nebo zaobleným dnem.
  - U tenké stěny dřív kousek přidaného materiálu vylezl stěnou ven. Šlo například o stěnu 2 mm se zaoblením 2 mm, u stěny 4 mm se to nedělo.
  - Teď sahá přidaný materiál za plochy jen o 0,3 mm, bez ohledu na tloušťku stěny.
- Roh, kde zaoblení navazuje na zkosení dna, se vytvoří celý i u malých poloměrů (1 mm). Vlasové škvíry se po zaoblení i zkosení uzavírají.

## Beta 3.03

- Ovládání pohledu zblízka už nezpomaluje.
  - Kolečko myši přibližuje k bodu pod kurzorem, ne ke středu otáčení. Krok je vždy stejný podíl vzdálenosti, takže přiblížení nevázne ani u malých detailů. Zastaví se 1 mm před plochou.
  - Stisk na těleso přesune střed otáčení do hloubky stisknutého místa, aniž by se pohled pohnul. Posun pak jede rychlostí té plochy a otáčení se točí kolem bodu v její hloubce.
  - Platí to v perspektivním i v rovnoběžném pohledu.

## Beta 3.02

- Oprava zaoblení vnitřní hrany, která končí tam, kde je vedlejší stěna nižší (například vnitřní roh, kde jedna stěna převyšuje druhou).
  - Zaoblení dřív nad nižší stěnou přidalo navíc kvádr až kousek nad vyšší stěnu.
  - Teď končí rovně v úrovni nižší stěny, stejně jako zkosení.

## Beta 3.01

- Sloučit plochy spojí jakékoli rovinné plochy jednoho tělesa, které leží v jedné rovině a navazují na sebe, nejen části z Rozdělit plochu.
  - Plochy, které aplikace brala jako samostatné, se spojí do jedné plochy. Bývá to typicky u importovaného STL nebo u ploch, které se potkávají jen bodem uprostřed hrany.
  - Plochy, které jsou mimo rovinu jen nepatrně, se srovnají do společné roviny. Dovoleno je nejvýš 2° a 0,2 mm.
  - Plochy v různých rovinách nebo plochy, které se nedotýkají, aplikace odmítne a napíše proč.
- „Sloučit s…“ je v liště u každé rovinné plochy.

## Beta 3.00

- Plochy › **Sloučit plochy** zruší dělicí čáry z nástroje Rozdělit plochu mezi vybranými částmi plochy.
  - Na počítači vyberete části s Ctrl (Cmd) a v liště dole zvolíte Sloučit plochy; volba je i v nabídce pravého tlačítka.
  - Na dotykové obrazovce vyberete jednu část, zvolíte **Sloučit s…** a klepnete na druhou.
  - Dělicí čára vede přes celou plochu, takže se spojí i další části, které rozdělovala.
  - Sloučení je krok na časové ose a jde vrátit zpět.

## Beta 2.99

- Uzávěr víčka ukazuje výšky pro protikus.
  - Na hrdle nebo krabičce: jak hluboká má být dutina víčka, například „Dutina víčka hluboká 9,44–9,49 mm“. Spodní mez je místo, kde končí výstupky nebo drážky. Horní mez hlídá, aby víčko nedosedlo na lem pod hrdlem dřív než okraj hrdla na dno víčka.
  - Na víčku: jak vysoké musí být hrdlo nebo krabička od okraje k lemu.
  - Když se víčko na hrdlo nevejde, dialog upozorní, o kolik hrdlo zvýšit.

## Beta 2.98

- Uzávěr víčka: nový parametr **Natočení**, který pootočí chody, výstupky, čepy, jazýčky nebo magnety kolem osy.
  - Hodí se, když má mezera mezi chody padnout třeba na výřez pro kabel.
  - Úhel 0° míří ve směru osy X a roste proti směru hodinových ručiček při pohledu od okraje.
- Uzávěr víčka měří vzdálenost od skutečného okraje krabičky nebo hrdla a od skutečného dna víčka, i když mezi nimi a vybranou plochou je zkosení nebo zaoblení.
  - Dialog to ukáže, například „okraj je 0,8 mm nad koncem plochy“.
  - Víčko a krabička tak dostanou stejná čísla bez ručních úprav.

## Beta 2.97

- Úprava plochy (změna průměru válcové plochy) zachová výřezy, drážky a otvory, které plochou procházejí.
  - Dřív se výřez po změně průměru vyplnil, protože se přidával nebo ubíral celý prstenec.
  - Teď se posunou jen body plochy a boční stěny výřezu se prodlouží nebo zkrátí.
- Když se plocha posune přes jiné plochy (stěna by se převrátila), použije se stejně jako dřív přidání nebo odebrání prstence. U vnější plochy se ale už nezaplní díra uprostřed tělesa.

## Beta 2.96

- Závit: seznam velikostí u vybrané položky ukazuje skutečně použité stoupání.
  - Když dialog nabídne jemné stoupání, zobrazí se třeba „M70 × 2 (jemný)“ místo „M70 × 6“.
  - Ručně zadané stoupání, které norma nezná, se označí jako nenormalizované.

## Beta 2.95

- Závit: seznam velikostí pokračuje za M48 až do M150 podle ISO 261.
  - Doplněné velikosti: M50, M52, M55, M56, M58, M60, M62, M64, M65, M68, M70, M72, M75, M76, M80, M85, M90, M95, M100, M105, M110, M115, M120, M125, M130, M140 a M150.
  - Nad M68 nemá ISO hrubou řadu, proto se jako výchozí nabízí největší normalizované stoupání, většinou 6 mm.
- Na tenké stěně se u velkých průměrů nabídne i jemné stoupání 4 mm nebo 1,5 mm, například M70 × 1,5 na stěnu 2 mm.

## Beta 2.94

- Nový příkaz Součásti › **Uzávěr víčka** sjednocuje všechny uzávěry válcových víček. V nabídce Druh jsou Bajonet, Zacvakávací lem, Pružné jazýčky, Magnety a Twist-off (TO) a příkaz si pamatuje naposledy použitý druh.
- Závit je teď jen metrický. Starší uzávěry se otevřou v Uzávěru víčka a na časové ose mají vlastní ikonu a název.
- **Pružné jazýčky:** víčko dostane jazýčky s háčkem, oddělené zářezy, a krabička obvodový lem, pod který háčky zaskočí.
- **Magnety:** kapsy na magnety (výchozí 6 × 3 mm) v okraji krabičky a ve dnu víčka na stejném roztečném průměru.
  - Kapsy mohou být i skryté pod 0,6 mm materiálu; magnety se pak vloží při pauze tisku.
  - Dialog upozorní na příliš tenkou stěnu krabičky.

## Beta 2.93

- Součásti › **Bajonet**: uzávěr válcové krabičky a víčka bez pantu.
  - Krabička dostane čepy.
  - Víčko dostane drážky do „L“ (vstup od okraje a pootočení) se zobáčkem, přes který čep na konci cvakne.
- Součásti › **Zacvakávací víčko**: obvodový lem na krabičce a drážka ve víčku, volitelně se zářezy, aby okraj víčka pružil.
- Oba druhy jsou i v dialogu Závit (Druh). Rozměry se navrhnou podle průměru a dialog ukáže, jaký průměr má mít protikus (vůle 0,3 mm).

## Beta 2.92

- Závit: nový druh **Twist-off (TO)** pro šroubovací víčka zavařovacích sklenic (TO 38 – TO 110).
  - Na vnitřní ploše víčka vytvoří výstupky (zobáčky), na vnější ploše hrdla krátké šikmé chody závitu.
  - Velikost se navrhne podle vybrané plochy, výchozí hodnoty TO 82 odpovídají běžnému víčku (6 výstupků, hloubka 2,5 mm).
  - Vzdálenost se měří od dna víčka, u hrdla od okraje; konec se pozná sám.
  - Dialog ukáže rozměry protikusu (jádro hrdla nebo vnitřní průměr víčka), aby díly do sebe pasovaly.

## Beta 2.91

- **Závit na tenké stěně**: navržená velikost závitu teď počítá i s tloušťkou stěny za plochou (dialog ji ukáže, např. „stěna 2 mm“). Dřív se podle průměru díry Ø 26 nabídl M30 × 3,5, který do stěny 2 mm šel 2,2 mm hluboko a prořízl ji. Teď se na tenké stěně zvolí jemné stoupání (v trubce Ø 30 se stěnou 2 mm M28 × 1,5), aby ze stěny zůstalo aspoň 0,8 mm (nebo 40 % tloušťky). Platí pro vnitřní i vnější závit.
- Když zvolený závit stěnu prořízne nebo z ní zbude méně než 0,6 mm, dialog upozorní a nabídne vhodnou velikost; když je stěna na závit příliš tenká, řekne to.
- Seznam velikostí rozšířen o M26, M28, M32 (jemné, × 1,5) a M33, M36, M39, M42, M45, M48; jemná stoupání se nabízejí od M8.

## Beta 2.90

- **Šroub s plnou válcovou hlavou**: Součásti › Šroub › Hlava nabízí novou volbu **Válcová plná (bez drážky)** – válcová hlava bez imbusu, drážky i kříže, rozměry jako válcová hlava s imbusem (ISO 4762: Ø dk, výška = průměr závitu; M3: Ø 5,5 × 3 mm, M6: Ø 10 × 6 mm). Dobře se tiskne – stojí na rovné ploše hlavy.
- Šrouby a matice se závitem: síť se po vyříznutí závitu dočistí (vlasové trhliny u závitu se zacelí).

## Beta 2.89

- **Textura, motiv ze SVG**: po načtení souboru začíná motiv jako jeden kus – **jedna řada a jeden sloupec** (na válci jednou dokola). Počty pak můžete zvýšit.

## Beta 2.88

- **Textura s motivem ze SVG – opraveno pomalé počítání**:
  - motiv, ve kterém tvary leží v díře jiného tvaru (text uvnitř kruhu či rámečku), se na rovné ploše počítal booleany pro každou kopii – náhled trval sekundy, výsledek desítky sekund. Teď se staví přímo: náhled na zkušebním logu (rámeček s textem) z 4,8 s na 0,1 s, motivy přesahující přes okraj plochy z 9,5 s na 1,7 s;
  - u takových motivů navíc vznikaly ve výsledné síti díry (podlaha pod textem uvnitř rámečku se zdvojila) – opraveno na válci i na rovné ploše;
  - při načtení SVG se slučovalo víc, než mělo (text uvnitř kruhu se slil s kruhem) – slučují se jen tvary, které se opravdu překrývají.
- **Import SVG / DXF – velikost a poloha**: v dialogu importu nová pole **Šířka** a **Výška** (poměr stran zůstává) a **Posun X / Y**, a **táhlo v pohledu**: Velikost (zvětšuje a zmenšuje kolem středu kresby) nebo Posun.

## Beta 2.87

- **Otevírání souborů v telefonu**: na Androidu výběr souborů ukazuje všechny soubory – dřív byly STL, OBJ, DXF (a u motivu textury i SVG) zašedlé, protože Android jejich typ podle přípony nezná. Typ se pozná po výběru.
- **Soubor › Otevřít otevře cokoli, co SkicaCAD umí**: návrh (.json, .zip) otevře, model STL / OBJ nebo kresbu DXF / SVG rovnou importuje. Totéž platí pro přetažení souboru do okna.
- **Sdílet → SkicaCAD (Android)**: nainstalovaná aplikace se nabízí v nabídce Sdílet ve správci souborů (i v e-mailu, Discordu…); sdílený soubor se otevře nebo importuje. Pozná i soubor bez přípony (STL, návrh, SVG podle obsahu). Android si novou nabídku aplikace načte při další aktualizaci nainstalované aplikace (obvykle do dne), jinak pomůže aplikaci odinstalovat a znovu nainstalovat.
- **Otevřít v programu → SkicaCAD (Windows, macOS, ChromeOS)**: nainstalovaná aplikace se zaregistruje pro .stl, .obj, .dxf, .svg a návrhy SkicaCAD.

## Beta 2.86

- **Textura na rovné ploše vyplní celou plochu**: s volbou Vyplnit k okraji teď vzor sahá až ke všem okrajům plochy – u kamínků zůstával u jednoho okraje holý pruh, u ostatních vzorů (hlavně natočených a na kulatých plochách) chyběly buňky podél okraje. Vzor se rozloží s přesahem za plochu a ořízne se jejím obrysem; useknuté buňky u okraje zůstávají, vynechají se jen vlasově tenké zbytky (užší než 0,3 mm). Volba Jen celé buňky funguje jako dřív.

## Beta 2.85

- **Textura – nové vzory**: **Cikcak (šipky)**, **Pletení (košík)** a **Osmiúhelníky** (osmiúhelníky se čtverečky mezi rohy). Fungují na válci i na rovné ploše, s natočením i s volbou Jen celé buňky.
- **Textura – motiv ze SVG znovu**: u Vlastního motivu tlačítko **Načíst motiv ze SVG…** (a Použít skicu pro návrat ke skice). Soubor se zpracuje tak, aby fungoval i velký: křivky se zjednoduší na 0,1 % velikosti výkresu (nejvýš 6000 bodů), drobné tečky a zdvojené tvary se vynechají, motiv se vystředí a Šířka motivu se nastaví tak, aby se vešel. Tvary, které se v SVG překrývají, se hned při načtení sloučí – dřív kvůli nim výpočet běžel minuty (zkušební motiv se 72 překrývajícími se kroužky: ze 165 s na necelé 2 s). Díry v motivu ze souboru (písmeno O, mezikruží) zůstanou dírami, i u motivů načtených dřív (dřív se zaplnily).
- **Textura na rovné ploše – rychlejší a bez booleanu**: vzor se do plochy vestaví přímo; buňky, které přesahují přes okraj plochy nebo do otvoru, se zkrátí rovným řezem 0,05 mm před okrajem (úzké zbytky se vynechají). Puntíky na kvádru: z 22 s na ~3 s. Náhled ukazuje přesně to, co vznikne.
- **Textura na válci – rychlejší** (2–4× díky lehčímu dočištění sítě) a **bez děr**: opraveny cihly (spáry mezi posunutými řadami nechávaly v síti stovky trhlin), natočené vzory u konců rozsahu (useknuté buňky se překládaly) a drobné trhliny u kamínků, plástve a trojúhelníků.
- Rychlejší rozpoznání profilů ve skicách s mnoha obrysy (motivy, importované SVG).

## Beta 2.84

- **Text – vyrovnané mezery mezi písmeny (kerning)**: dvojice, mezi kterými zůstávala velká mezera (AV, To, Ty, LT, P., T., Yo…), se automaticky přisunou k sobě podle tvaru písmen, u všech 10 písem. Zapnuto u nových textů (volba „Vyrovnat mezery mezi písmeny“), i u textu ve skice. Dvě číslice za sebou se nepřisouvají (čísla zůstanou rovnoměrná).
- **Text na válcovou plochu**: klepnutím na plášť válce (i na vnitřní stěnu otvoru) se text na plochu navine – písmena sledují zakřivení, nejsou to rovné desky. Postaví se doprostřed výšky pláště, tam, kam jste klepli; manipulátorem ho posunete kolem dokola i nahoru a dolů. Na ležícím válci (rukojeť, tužka) běží text podél osy (natočení 90°).
- **Text na ploše sleduje její hrany**: na vodorovné ploše natočeného tělesa (krabička otočená na stole) se text natočí podél dlouhých hran plochy.
- **Přizpůsobit velikost ploše**: tlačítko nastaví největší výšku písmen, při které se text i s okrajem vejde na plochu (rovnou i válcovou). Když text přes okraj plochy přečnívá, dialog upozorní.
- **Provedení: Vystouplý / Do hloubky**: na ploše tělesa může text místo nad plochu sahat do hloubky pod ni – vznikne těleso připravené k vyříznutí přes Tvar → Kombinovat → Odečíst.
- **Střed textu na ploše**: nově vložený text se vystředí podle pásu velkých písmen (diakritika a ocásky ho už neposouvají); text do oblouku se vystředí na střed oblouku, takže na kulatém víčku obíhá kolem jeho středu. Písmena v oblouku jsou rozmístěná v polovině výšky písmen, takže se nahoře nerozevírají a dole nesbíhají.
- **Rychlejší text**: dlouhý text se počítá řádově rychleji (120 znaků: z 11 s na ~1 s) – písmena, která se nedotýkají, se už nespojují booleanem.
- **Čistší síť po spojení a vyříznutí**: po kombinaci těles (a u starších textů se spojením / vyříznutím) se zacelí vlasové trhliny a odstraní zpětné hroty v plochách, které boolean občas nechal na hranách (lepší pro slicery).
- Dříve vytvořené texty zůstávají přesně tak, jak byly (kerning si můžete zapnout v úpravě kroku).

## Beta 2.83

- **Pružina spirálová – opraveno**: oko na vnějším konci sahalo na předchozí závit a pružinu v tom místě spojilo (zablokovalo); konec pásku navíc zasahoval do otvoru oka. Oko teď leží vně spirály s mezerou jako mezi závity, pásek vstupuje do náboje i oka šikmo a otvory zůstávají volné.

## Beta 2.82

- **Součásti › Pružina** – tři druhy pružin, které se tisknou bez podpěr a fungují:
  - **Tlačná** (šroubovitá, tiskne se nastojato): drát s kosočtverečným průřezem (spodní stěny pod 45°), krajní závity vyplněné do roviny – stojí rovně a má rovný vršek. Průměr, tloušťka drátu, volná délka a počet pracovních závitů; dialog ukáže stoupání, mezeru a o kolik se stlačí.
  - **Plochá** (cik-cak, naplocho): pruží v tahu i tlaku, patky s otvory na šroub.
  - **Spirálová** (hodinová, naplocho): náboj s otvorem (volitelně s plochou D) a oko na vnějším konci.
  - Mezi závity a ohyby zůstává nejméně 0,6 mm; dialog upozorní, kolik se jich vejde.
- Opraveno: pole bez jednotky (počty) už neukazují „mm“.

## Beta 2.81

- **Render › Otáčet – rychlost**: tlačítko Otáčet má nabídku s rychlostí Pomalu (otáčka za 30 s), Středně (15 s), Rychle (6 s), Vlastní rychlost… (3–120 s na otáčku) a Opačným směrem. Rychlost se řídí časem, ne výkonem počítače, a zůstane uložená.

## Beta 2.80

- **Render – model se už neztrácí v pozadí**: hlavní světlo svítí z boku a nové zadní světlo zvýrazní okraje, menší přesvícení barev, pozadí s jemnou vinětou. Nové pozadí **Automatické** (výchozí) volí šedé pod světlé modely a světlé pod tmavé či barevné; přibylo pozadí Šedé. Nová volba **Obrys modelu** (tenký / výrazný) obtáhne obrys modelu, i v obrázcích a videích.
- **Uložit video** – otáčející se model jako **MP4** (1080 × 1080, Full HD, na výšku pro Reels/TikTok, 1280 × 720; 30 snímků/s) nebo **GIF** (360–640 px, přehrává se dokola). Jedna nebo dvě otáčky, nebo kývání ±30°, délka 2–20 s; světlo se otáčí s modelem jako na otočném stolku.

## Beta 2.79

- **Simulace – Pohyb a kolize: táhlo v pohledu** – tělesy pohnete přímo myší nebo prstem: při posunu šipkou podél osy, při otáčení obloukem kolem osy, libovolně daleko i mimo rozsah Od–Do (otáčet jde i přes 360°). Nové pole Poloha ukazuje a přijímá přesnou hodnotu v mm nebo stupních; posuvník se jmenuje V rozsahu Od–Do. Kolize se ukazují průběžně.

## Beta 2.78

- **Zarovnat k hraně** – nový režim nástroje Zarovnat: přímou hranu tělesa na přímou hranu jiného tělesa (natočí rovnoběžně a srovná středy, začátky nebo konce hran, případně jen přisune na přímku) a kruhovou hranu na kruhovou (soustředně, s mezerou v ose). Otočit opačně obrátí směr.

## Beta 2.77

- **Barevný model do sliceru** – Otevřít ve sliceru i Export 3MF posílají barvy: každá barva je jeden filament, obarvené plochy jsou v 3MF jako vícebarevné malování pro PrusaSlicer, Bambu Studio a OrcaSlicer (plus standardní barvy 3MF). Dialog vypíše, který filament má jakou barvu; volbou Poslat barvy jde vypnout. Plochy rozdělené nástrojem Rozdělit plochu se exportují po částech.
- **Barvy těles i při modelování** – barva z Barvy tělesa je vidět i na záložce TĚLESO, takže se tělesa snadno rozliší. Nastavíte ji přes Nástroje › Barva nebo pravým tlačítkem na tělese › Barva tělesa…; volbou Barvy i při modelování jde vypnout.

## Beta 2.76

- **Nová záložka RENDER** – model ve skutečných barvách a materiálech, s osvětlením, odlesky a stínem.
  - **Barva tělesa**: paleta filamentových barev i vlastní barva; materiál Matný plast (PLA), Lesklý plast (PETG), Hedvábný plast, Kov, Pryž (TPU), Průhledný.
  - **Barva plochy**: obarvení jednotlivých ploch (i částí rozdělené plochy), barva drží i po změně rozměrů.
  - **Prostředí**: pozadí (světlé, bílé, tmavé, žádné), osvětlení Studio / Měkké / Kontrastní / Teplé, natočení světla, jas, stín pod modelem, zvýraznění hran.
  - **Otáčet**: model se pomalu otáčí dokola.
  - **Uložit obrázek**: PNG v rozlišení okna, Full HD, čtverec, na výšku nebo 4K, s vyhlazenými hranami; s pozadím Žádné průhledný.
  - Barvy a nastavení scény se ukládají do návrhu.

## Beta 2.75

- **Textura povrchu** – Natočení vzoru na válci teď vzor skutečně otočí (−90° až 90°), stejně jako na rovné ploše. Úhel se nepatrně doladí, aby vzor dokola navazoval bez švu (skutečný úhel ukáže poznámka v dialogu). Žebrování natočené o 90° vytvoří vodorovné prstence, jiné úhly šikmá žebra (šroubovici). U Kamínků se natočení na válci nepoužije.

## Beta 2.74

- **Vzhled** – tlačítko vzhledu otevírá nabídku: Automaticky, Světlý, Tmavý a tři nové styly rozhraní – **Grafit** (tmavý, oranžový), **Dílna** (teplý, petrolejový) a **Studio** (minimalistický). Volba se pamatuje.
- **Textura povrchu** – nové pole **Natočení vzoru** (°): na rovné ploše otočí celý vzor, na válcové ploše nastaví **sklon řad** (vzor se navine jako šroubovice, bez švu).

## Beta 2.73
- Nápověda v aplikaci: uživatelská příručka přímo v SkicaCAD (tlačítko s otazníkem v horní liště, Soubor › Nápověda, klávesa F1), funguje i offline. Vlevo kapitoly, nahoře hledání (Enter skočí na další výskyt), na telefonu kapitoly v řádku nahoře. Příručka je zatím jen česky.
- Otazník v záhlaví každého dialogu (a F1 při otevřeném dialogu, v paletě skici) otevře příručku rovnou u popisu daného nástroje a zvýrazní ho.
- Krátké nápovědy: po najetí myší na nástroj v pásu (i v rozbalovacích nabídkách) se ukáže jeho název, klávesa a krátký popis, česky i anglicky.
- Simulace a Pohyb a kolize sloučeny: jedno tlačítko Simulace, v dialogu volba Víko krabičky / Pohyb a kolize; model bez víka s pantem nebo západkou otevře rovnou Pohyb a kolize.
- Příručka se do aplikace generuje z exportu dokumentu příručky (tools/prirucka.md → js/manual.js skriptem tools/manual.py).

## Beta 2.72
- Rozdělit na díly (Těleso › Nástroje › Pro tisk, Organické › Pro tisk): model větší než tiskárna se rozdělí na mřížku dílů podle tiskové plochy (X, Y, výška) nebo podle počtu dílů v osách; díly drží rybinový zámek, kolík, snap-fit, nebo jsou bez spoje k slepení. Kde se spoj nevejde, řez zůstane rovný a dialog to hlásí. Díly se číslují zdola, zepředu a zleva (Těleso – díl 1, 2, …), v tomto pořadí se i skládají; náhled je rozložený.
- Orientace pro tisk: vyzkouší položení na největší rovné plochy i ve směrech os, odhadne podpěry (převisy nad 45° krát výška), výšku a plochu na podložce, nabídne nejlepší natočení a zobrazí převisy červeně; OK těleso otočí a položí na podložku (krok Přesunout).
- Pohyb a kolize: vybraná tělesa se otáčejí kolem osy (rovná hrana, osa kruhové hrany čepu či otvoru, nebo X / Y / Z) nebo posouvají v zadaném rozsahu; v krocích se hlídá průnik s ostatními viditelnými tělesy, výsledek vypíše rozsahy kolizí a posuvník ukáže libovolnou polohu s průnikem červeně. Model se nemění.
- Vazby ve skice (Skica › Vazby): Vodorovně, Svisle, Rovnoběžně, Kolmo, Stejná délka (i stejný poloměr kružnic), Soustředně, Shodný bod, Tečně (úsečka–kružnice, kružnice–kružnice), Pevně a Odebrat vazbu. Vazby se ukládají ve skice, platí i při tažení a úpravách rozměrů (řešič hýbe ostatními prvky, upravovaný drží), u prvků jsou značky H, V, ∥, ⊥, =, ◎, ●, T, ⚓; Zpět/Znovu je zahrnuje.
- Otevřít ve sliceru (Soubor, Těleso › Nástroje › Pro tisk): 3MF pro Bambu Studio, PrusaSlicer, OrcaSlicer nebo Curu; díly se položí na podložku vedle sebe (nebo jak jsou v modelu) a vystředí na podložku zvoleného rozměru, jako samostatné objekty nebo jeden objekt z dílů; náhled s obrysem podložky a varováním, když se nevejdou. Uloží se 3MF, na telefonu ho lze sdílet rovnou do aplikace sliceru.

## Beta 2.71
- Vnitřní hrany (zaoblení a zkosení), všechny kombinace:
  - Postupně (nejdřív dno kapsy, pak svislé vnitřní rohy): úprava dna teď obíhá nový roh až k podlaze. Dřív pod svislým zaoblením zůstal schod (u velkého poloměru rohu a malého zaoblení dna bylo těleso i děravé). Výsledek se od opačného pořadí liší jen o desetiny mm³.
  - Nejdřív svislé rohy, pak dno kolem zaobleného obrysu: zaoblení dna větší než poloměr rohu už nehlásí chybu „Poloměr je pro tuto hranu příliš velký“, přidaný materiál se v rohu sejde v ose; díly podél zaobleného obrysu se mírně překrývají, aby mezi nimi nezůstaly štěrbiny, a výsledek s vlasovou trhlinkou se přepočítá s jiným překryvem.
  - Nulové kousky hran v rozích (zbytky po předchozích operacích) se přeskočí; dřív mohly přidat velký kus materiálu navíc.
  - Vnitřní hrana končící na vnější stěně (L-profil) a úpravy všech hran najednou zůstávají beze změny.

## Beta 2.70
- Zaoblení a zkosení hran postupně: tvar rohu. Když se zaoblí (nebo zkosí) svislá hrana až po zkosení či zaoblení spodních hran, předchozí úprava teď obíhá nový roh ve stejné šířce (u zaoblení jako kuželový nebo prstencový pás). Dřív ji nová úprava jen protnula a zkosení se v rohu propadlo do tvaru V. Profil předchozí úpravy se změří na obou plochách a protáhne podél nového zaoblení; výsledek se liší od postupu v ideálním pořadí (nejdřív svislé hrany) jen o desetiny mm³. Na rovném zaobleném obrysu (např. horní hrana zaobleného kvádru) se nic nemění.

## Beta 2.69
- Zaoblení a zkosení hran postupně: když už má těleso upravenou sousední hranu (např. zkosené nebo zaoblené spodní hrany) a pak se upraví svislá hrana, nová úprava doběhne až do konce přes tu předchozí. Dřív se zastavila na jejím začátku a v rohu zůstal ostrý schod. Výsledek je stejný, jako kdyby se svislá hrana upravila před spodními. Hrana stojící na výstupku se dál zastaví přesně na něm. Zaoblení a zkosení jde takto i kombinovat.

## Beta 2.68
- Prohlížeč: přejmenování tělesa dvojklikem znovu funguje (první klepnutí překreslilo seznam, takže dvojklik nedošel). Pravé tlačítko (na telefonu dlouhý stisk) na tělese v Prohlížeči otevře stejnou nabídku jako na tělese v pohledu; na skice nabídne Upravit skicu a Skrýt / Zobrazit. Přejmenovat z nabídky v pohledu rozbalí Prohlížeč, pokud je sbalený.

## Beta 2.67
- Skrytá tělesa: operace Vyříznout, Spojit a Průnik (vysunutí, rotace, základní tělesa, díra, pant a další) se skrytých těles v Prohlížeči netýkají. Skrytá tělesa se uloží do prvku (skip), takže výsledek se při přepočtu nemění; při úpravě prvku se vezme viditelnost v tu chvíli.

## Beta 2.66
- Duplikovat (Ctrl+D) těleso: kopie zůstane na stejném místě jako originál (dřív se posunula vedle o šířku + 5 mm), stejně jako ve skice. Kopie je vybraná, přesune se nástrojem Přesunout nebo úpravou prvku v časové ose. Vložit (Ctrl+V) dál dává kopii vedle originálu.

## Beta 2.65
- Pant, Ohebný půlkruh: pásek už neleží na horní hraně, ale o r = mezera/π níž na vnějších stěnách. Po zavření víka se ohne do přesného půlkruhu o poloměru r kolem zadní hrany, ohyb je rozložený po celé délce (dřív se lámal v ostrém záhybu u hran). Mezera 3–25 mm, doporučeno 10–15 mm; dialog ukazuje poloměr a protažení pásku (varuje nad 4 / 6 %), volba Ukázat zavřenou zobrazí víko a pásek v zavřené poloze.

## Beta 2.64
- Pant: nový typ Ohebný (krabička a víko vedle sebe) – tenký pásek (výchozí 0,4 mm = 2 vrstvy) přes mezeru 0,8–8 mm na úrovni horní hrany spojí krabičku a víko v jedno těleso; délka pásku 0 = celá hrana bez 3 mm na koncích, počet 1–3, posun. Volitelný třecí lem na krabičce (výška, vůle 0,15 mm) drží víko zavřené; vynechá se u stěny s pantem. Kontroly mezery, výšky hran a opory pásku na stěnách.

## Beta 2.63
- Textura: načítání motivu ze souboru SVG / DXF odebráno; vlastní motiv se bere ze skici (SVG lze dál importovat do skici). Textury s motivem načteným dřív zůstávají funkční.
- Textura, vlastní motiv: rychlejší výpočet – jemné křivky se zjednoduší (0,01 mm), motivy, které se nepřekrývají, se nespojují booleanem a pás s motivy i rovná plocha se skládají přímo (triangulace earcut).

## Beta 2.62
- Textura, vlastní motiv: tlačítko Přizpůsobit šířku nastaví největší šířku, která se vejde (na válci podle obvodu a počtu dokola, na rovné ploše podle její šířky a počtu sloupců). Příliš široké SVG / DXF se po načtení zmenší samo; chyba „příliš široký“ radí, jak pokračovat.

## Beta 2.61
- Textura, Vyplnit k okraji: krajní buňky sahají přesně k okraji rozsahu (už ne 0,1 mm od něj).

## Beta 2.60
- Textura, Vyplnit k okraji: krajní (rozpůlené) buňky už nemají spáru u okraje rozsahu ani u okraje rovné plochy – sahají až k němu (zbude jen 0,1 mm), takže mezi vzorem a okrajem nezůstává pruh.

## Beta 2.59
- Textura: volba U okraje – Vyplnit k okraji (výchozí): řady se mírně protáhnou, aby přesně vyšly do rozsahu, a krajní řady jsou souměrně rozpůlené, takže vzor navazuje na okraj nahoře i dole bez prázdného místa; Jen celé buňky: řady se protáhnou tak, aby celé buňky sahaly od kraje ke kraji. Na rovné ploše se vzor přizpůsobí jejímu rozměru.

## Beta 2.58
- Textura: výchozí zaoblení je 0 % (ostré hrany buněk).

## Beta 2.57
- Textura: řady buněk se vycentrují v rozsahu (stejný okraj nahoře i dole) a nová volba Jen celé buňky (zapnutá) – buňky, které by okraj rozsahu nebo plochy usekl, se vynechají, takže dole nezůstanou useknuté buňky a nahoře výčnělky. Vypnutím se vrátí oříznuté buňky až k okraji.

## Beta 2.56
- Textura: Odsazení od kraje – vzor i vlastní motiv začíná zadaný kus od okraje plochy (na rovné ploše od jejího obrysu i otvorů, na válci od obou konců pláště).

## Beta 2.55
- Posuvníky přidané v 2.54 (Textura, Pole, Přesunout, Text) zase odebrány.

## Beta 2.54
- Posuvníky u dalších hodnot: Textura (velikost buňky, spára, výška, zaoblení, nepravidelnost, šířka motivu, počet dokola / sloupců, počet řad, mezera, natočení), Pole (počet, celkový úhel, počet v X a Y), Přesunout (počet kopií) a Text (šířka písmen, řádkování).

## Beta 2.53
- Textura i na rovných plochách (víčko, stěna krabičky…): hotové vzory pokryjí celou plochu a oříznou se jejím obrysem (i s otvory); vlastní motiv ze skici / SVG se rozmístí do sloupců a řad kolem středu plochy, s mezerou, posunem řad a natočením.

## Beta 2.52
- Nový nástroj Textura (TĚLESO › Vytvořit): vzor na vnější válcové ploše (plášť válce, nádoby). Hotové vzory Kamínky (Voronoi, nepravidelnost, jiné rozložení), Plástev, Kosočtverce (vroubkování), Trojúhelníky, Cihly, Čtverce, Puntíky a Žebrování – velikost buňky, spára, výška, zaoblení, rozsah od–do; vystouplé nebo vyryté. Vzor se navine bez švu. Vlastní motiv ze skici nebo načteného SVG / DXF: šířka, počet dokola, počet řad, mezera a posun řad, natočení a výška středu.

## Beta 2.51
- Skica: výběr více prvků – Ctrl (Cmd) + klepnutí přidá nebo odebere prvek, Shift + tažení vybere rámečkem (doprava celé uvnitř, doleva dotčené), Ctrl+A vybere všechny, Esc výběr zruší. Vybrané prvky se společně přesouvají tažením i šipkami, mažou, kopírují (Ctrl+C / Ctrl+V), duplikují (Ctrl+D) a přepínají na pomocné.

## Beta 2.50
- Skica s průhlednými tělesy: mřížka skici se kreslí přes tělesa a výrazněji (tmavší čáry), takže je dobře vidět i přes válec.

## Beta 2.49
- Skica na rovině, která prochází tělesem (např. XZ přes vycentrovaný válec): tělesa se ve skice zobrazí průhledně a čáry skici jsou vidět i uvnitř tělesa. V paletě skici to přepíná Průhledná tělesa.

## Beta 2.48
- Import DXF / SVG do skici: v panelu importu přibyl Posun X a Posun Y, vložený obrys tak posunete kamkoli ve skice (posun zůstane i při změně velikosti).

## Beta 2.47
- Import DXF / SVG do otevřené skici: v paletě skici se po vložení objeví Šířka, Výška, Měřítko a Vycentrovat na počátek, takže i velký soubor hned zmenšíte na potřebný rozměr; Hotovo panel zavře (zavře se i po jiné úpravě vložených prvků).

## Beta 2.46
- Vysunutí: tlačítka Vybrat vše a Zrušit výběr pro profily skici (i Ctrl+A), a výběr profilů rámečkem tažením se Shift (doprava celé uvnitř, doleva všechny dotčené) – např. všechny buňky importovaného Voronoi SVG najednou.

## Beta 2.45
- Součásti › Spona: nová volba Vycentrovaná (zapnutá pro novou sponu). Jazýčky samce jsou vysoké jako celý samec a samice je o dno, strop a vůli vyšší, takže po zapnutí z ní samec vychází přesně uprostřed; tiskne se dál naplocho bez podpěr. Kód zarovnané spony bez dna (2.39) odstraněn.

## Beta 2.44
- Jemný posun v ose Z: Ctrl+Shift+šipka nahoru / dolů posune vybraná tělesa o 0,1 mm nahoru / dolů (posun o 1 mm v rovině je teď Alt+Shift+šipka).

## Beta 2.43
- Kloubový model – Zapínání na koncích: nová volba Kloub. Na začátek řemínku přijdou dvě ramena s kuželovými důlky (samice), na konec jazýček s kuželovými čepy (samec), jako u kloubu Nahoru/dolů tištěného po dílech; po zacvaknutí se řemínek spojí do kruhu a jde zase rozepnout.

## Beta 2.42
- Spona: samice má zase uzavřené dno (otevřené dno z 2.39 dovolilo samce vylomit dolů). Zůstávají podříznuté háčky (tah sponu nerozepne), zaoblení u kořene jazýčků, kratší úzká spona a klouby hned za díly spony.

## Beta 2.41
- Jemný posun šipkami: s Ctrl (Cmd) nebo Alt posunou šipky (a PageUp / PageDown) vybraný prvek skici nebo tělesa o 0,1 mm, se Shift navíc o 1 mm; bez výběru jemně posunou pohled.

## Beta 2.40
- Kloubový model se sponou / jazykem: krajní klouby jsou hned za samcem a samicí (ne až o celý článek dál), takže se díly spony ohýbají s řemínkem; ostatní klouby jsou rovnoměrně mezi nimi.

## Beta 2.39
- Spona: samice je bez dna, takže jazýčky samce (tištěné na podložce) jsou v ní ve stejné výšce – spojená spona je zarovnaná nahoře i dole, bez skoku. Háčky začínají nad lištou pod okénky (spodek pod 45°, tisk bez podpěr) a drží samce i svisle.
- Spona: zachycovací plocha háčků je podříznutá o 15°, tah za řemínek háčky zatlačí hlouběji do okének – spona se rozepne jen stisknutím háčků.
- Spona: jazýčky jsou vyšší (pevnější), u kořene mají zaoblení; úzká spona je kratší (samec 12 mm místo 14 mm u 10mm řemínku).

## Beta 2.38
- **Délka spony:** nové pole Délka jazýčků spony (Kloubový model › Zapínání: Spona) a Délka jazýčků (Součásti › Spona). Kratší jazýčky zkrátí samce i samici stejně – např. na 10mm řemínku ze 14 / 13,3 mm (automaticky) až na 11 / 10,3 mm. Nejkratší jazýček je zobáček + 4 mm pružné části (u úzké spony 7 mm); 0 = automaticky jako dřív.
## Beta 2.37
- **Nízká spona (3,6–4,6 mm):** spona na tenkém řemínku (např. 4 mm) je teď stejně vysoká jako řemínek a nepřečnívá. U nízké spony se ztenčí dno a strop samice (až na 0,9 mm) a pružné jazýčky samce jsou nižší (až 1,2 mm). Nejnižší spona je 3,6 mm.
## Beta 2.36
- **Pole pro název:** klepnutí do názvu návrhu (i do přejmenování tělesa) označí celý název, takže ho stačí rovnou přepsat – na počítači i na telefonu.
## Beta 2.35
- **Spona / Jazyk a poutko na řemínku se zaoblenými konci:** velikost spony se brala z průřezu těsně u konce řemínku – u řemínku se zakulacenými nebo zúženými konci tak vyšla úzká (např. 9 mm na 20mm řemínku). Teď se řídí průřezem řemínku v místě, kde se spona napojuje, takže má plnou šířku řemínku. Ověřeno na rovném i zaobleném řemínku, podél os X i Y, mimo střed a s kotoučovými i ohybovými klouby.
## Beta 2.34
- **Typ kloubu Pant: výchozí vůle 0,5 mm** (Kloubový model i Kloubové díly; ostatní typy dál 0,4 mm). Přepnutím typu se vůle změní sama, jen pokud jste ji neupravili ručně.
## Beta 2.33
- **Úzká spona (9–14 mm):** spona na řemínku je teď stejně široká i u užších řemínků. Pod 14 mm se udělá úzká varianta – bez prostředního vodicího jazyka, se stěnami a pružnými jazýčky 1,2 mm, menšími zobáčky a delšími jazýčky (ohýbají se šetrněji). Drží slaběji než široká, na řemínek hodinek nebo náramek stačí. Nejužší spona je 9 mm (u užšího řemínku do stran přesahuje). Totéž platí pro samostatnou Sponu v Součástech.
## Beta 2.32
- **Kulový kloub v Konektorech vrácen** (Konektory › Kulový kloub funguje jako dřív). Z Kloubového modelu a Kloubových dílů zůstává odebraný.
## Beta 2.31
- **Odebrán kulový kloub** ze všech funkcí: Kloubový model (Typ kloubu), Součásti › Kloubové díly a Konektory. Starší návrhy, které ho používají, se otevřou dál – Kloubový model a Kloubové díly dostanou místo něj Kotouč, Konektory Kolík.
## Beta 2.30
- **Spona na řemínku (Kloubový model › Zapínání: Spona):** samec i samice mají automaticky stejnou šířku i výšku jako konec řemínku a na straně u řemínku hranaté rohy, takže na řemínek navazují v rovině a nepřesahují. Dřív měla spona vždy aspoň 14 × 7 mm a zaoblené rohy i u řemínku. Nejmenší možná spona je 14 mm široká a 4,6 mm vysoká (pro užší nebo tenčí řemínek zůstane přesah jen o tolik).
## Beta 2.29
- **Uříznuté popisky tlačítek:** tlačítka v řádcích dialogů (např. Duplikovat plochu v Modelovat) dlouhý název zalomí na dva řádky místo uříznutí; tlačítka v pásu s dlouhým jedním slovem (v angličtině Connectors, Construction) se rozšíří. Prošly se všechny dialogy (i všechny nástroje Modelovat), lišta ploch, kruhové menu, pás a jeho nabídky – česky i anglicky, na počítači i telefonu – a nic dalšího uříznuté není.
## Beta 2.28
- **Pás nástrojů:** tlačítka s dvouřádkovým názvem (Vytvořit skicu, Základní tělesa, Vybrat vše…) jsou vyšší, takže rámeček zvýraznění už nezasahuje do textu.
## Beta 2.27
- **Klávesové zkratky:** Vytvořit skicu je nově **D** (Draw), Měřítko **S** (Scale). Uvnitř skici zůstává D pro Drážku; v režimu Plochy s vybranou plochou D duplikuje a S mění velikost (Modelovat).
## Beta 2.26
- **Zobrazení hodnot X / Y / Z:** trojice polí (Poloha, Měřítko, Rozměry, Střed, Posun…) byla na počítači v dialogu jen asi 24 px široká a hodnoty se ořezávaly (např. „9(“ místo 90). Teď je řádek pod svým popiskem přes celou šířku dialogu a vejdou se i hodnoty jako -123,456. Prošlo se všech 45 dialogů a paleta skici – žádné pole už hodnotu neořezává.
- **Klepnutí do číselného pole označí celou hodnotu**, takže ji stačí rovnou přepsat (dialogy, paleta skici, úprava kót); druhé klepnutí umístí kurzor jako obvykle.
## Beta 2.25
- **Název návrhu na telefonu:** po klepnutí na název se pole roztáhne přes celou horní lištu (větší písmo, nic ho nepřekrývá a je vidět celý název); Enter nebo klepnutí jinam zadávání ukončí.
## Beta 2.24
- Odebrán řezný nástroj pro klouby z Beta 2.23 (Kloubové díly mají opět jen Díly).
## Beta 2.22
- **Kulový kloub (ohebné modely i součásti Kloubů) – tisk bez podpěr:** spodek kuličky má tvar kapky – pod 45° je kužel, zakončený kulovou ploškou jednu až dvě vrstvy (asi 0,24 mm) nad dnem jamky. Žádná vrstva kuličky už nezačíná ve vzduchu ani nepřevisá víc než 45°, slicer nehlásí plovoucí oblast a mezera pod kuličkou zůstává stejná v každé poloze kloubu.
## Beta 2.21
- **Modelovat – Velikost (S):** směr je vždy předvybraný na Vše (rovnoměrně), i když se nástroj spustí rovnou klávesou S z režimu Plochy; dřív zůstávala Normála, se kterou se plocha nezměnila.
## Beta 2.20
- **Modelovat – hrany a vrcholy:** přepínač Vybírat: Plochy / Hrany / Vrcholy. Vybrané hrany a vrcholy (i více najednou) jde Posunout (G), Otočit (R) a změnit Velikost (S) po normále nebo osách – okolní stěny se natáhnou jako v Blenderu (např. posunutá horní hrana udělá zkosenou stěnu, posunutý vrchol špičku). Najetím se hrana / vrchol zvýrazní; skryté za tělesem se nevyberou.
- **Duplikovat plochu (D, nebo Vsadit se šířkou 0 a Enter):** plocha dostane vlastní kopii; Posunout, Otočit a Velikost pak hýbou jen kopií a nové stěny ji spojí s původním obrysem – okolní stěny zůstanou beze změny. V rovině plochy (zmenšit, otočit) vznikne nový obrys jako u Vsadit.
- **Modelovat v pásu Těleso › Upravit:** spustí se i bez vybrané plochy – klepnutím vyberete těleso.
- Velikost (S) začíná vždy jako rovnoměrná (Vše).
## Beta 2.19
- **Modelovat plochy – Řez smyčkou (L nebo Ctrl+R):** najeďte na plochu poblíž hrany, kterou má řez křížit – ukáže se oranžový řez dokola tělesem (u prostředku hrany skočí doprostřed, jinak po krocích mřížky); klepnutím se těleso rozřízne. Části pak jdou vybrat a vytáhnout, posunout nebo zmenšit (např. zkosit jen horní pás). Počet řezů rozdělí hranu rovnoměrně.
- **Kruhové menu:** v režimu Plochy dlouhý stisk na ploše (telefon) nebo klávesa Q nabídne Vytáhnout, Vsadit, Posunout, Otočit, Velikost, Řez smyčkou, Rozdělit a Další…; uvnitř Modelovat plochy přepíná nástroje a nabízí Použít krok / Vrátit krok.
- **Zkratky:** Shift+R zopakuje poslední krok na nově vybraných plochách; Esc zruší rozpracovaný krok; během tažení úchytu se u ukazatele ukazuje hodnota. Kontextové menu ploch má položky Modelovat plochy a Kruhové menu.
## Beta 2.18
- **Nové: Modelovat plochy** (lišta Plochy › Modelovat, nebo v režimu Plochy klávesy E, I, G, R, S) – práce s plochami jako v Blenderu:
  - **Vytáhnout (E)** – plocha (i její část) se vytáhne ven nebo zatlačí dovnitř; vytažená plocha zůstane vybraná pro další krok.
  - **Vsadit (I)** – uvnitř plochy vznikne menší plocha s okrajem zadané šířky (vybere se rovnou, takže ji jde hned vytáhnout).
  - **Posunout (G), Otočit (R), Velikost (S)** – po normále nebo po ose X, Y, Z; okolní stěny se natáhnou nebo zkosí (např. E a pak S udělá zkosený výstupek).
  - Úchyt přímo na modelu (šipka, kulička, kroužek otočení) se táhne myší i prstem a skáče po krocích mřížky (Shift = jemně); hodnotu jde i napsat z klávesnice (např. E 5 Enter).
  - Kroky jdou za sebou bez potvrzování – další krok ten předchozí potvrdí. Vrátit krok, Rozšířit výběr o sousední plochy, výběr více ploch (Shift nebo volba v dialogu). OK uloží všechny kroky jako jednu položku časové osy, kterou jde později otevřít a upravit.
## Beta 2.17
- **Rozdělit plochu – více dělení najednou:** po dokončení dělicí čáry se nemusí potvrzovat. Klepnutím na první bod další čáry (u odsazení na další hranu, u křivky tlačítkem Další dělení) se hotové dělení odloží a kreslí se další. Klepnutím na jinou rovinnou plochu se pokračuje tam. Hotová dělení zůstávají vidět, tlačítko Vrátit poslední vrací krok zpět a OK použije všechna dělení najednou (na časové ose vznikne položka pro každé).
## Beta 2.16
- **Skica – úhly v kótách:** se zapnutou volbou Zobrazit kóty se teď ukazují i úhly, a to trvale, ne jen při kreslení čáry: v každém rohu čáry nebo uzavřeného obrysu je oblouček s hodnotou úhlu (u uzavřeného obrysu vnitřní úhel, pravý úhel jako malý čtvereček). Hladké body křivek a oblouky po oříznutí se přeskakují, hodnota se nepřekrývá s délkovými kótami.
- **Natočení tvarů:** mnohoúhelník, elipsa a drážka ukazují úhel natočení vůči ose X, když jsou natočené.
## Beta 2.15
- **Skica:** u vybrané čáry se už nezobrazují rámečky s délkou a úhlem úseček ani úhly v rozích – délky a úhly ukazuje jen volba Zobrazit kóty (a pole v paletě).
## Beta 2.14
- **Oprava exportu 3MF v náhledu v Claude:** tady se 3MF nedá uložit přímo, balí se do ZIP – jenže se do archivu vkládal chybně (prázdný, poškozený záznam), takže po rozbalení žádný soubor .3mf nebyl. Teď je v ZIPu platný soubor .3mf.
- **Samostatná verze (GitHub Pages):** 3MF se ukládá s vlastním typem souboru (model/3mf), aby ho telefon nepřejmenoval na .zip.
## Beta 2.13
- **Mobil: aplikace se už nepřibližuje ani neoddaluje** (sevření dvěma prsty, dvojité klepnutí, ani přiblížení při psaní do políčka na iPhonu). Pohled do 3D scény se dvěma prsty přibližuje dál jako dosud.
## Beta 2.12
- **Kombinovat – Rozdělit výsledek na samostatné díly:** každá oddělená část výsledku se stane samostatným tělesem (např. po vyříznutí nástrojem ohebného spoje vzniknou dva články „– díl 1“ a „– díl 2“); dutiny zůstanou u dílu, ve kterém leží. Lze kombinovat s volbou Výsledek jako nové těleso (pak zůstane i původní těleso a nástroj).
## Beta 2.11
- **Kombinovat – Výsledek jako nové těleso:** výsledek spojení, vyříznutí nebo průniku vznikne jako nové těleso a cílové i nástrojová tělesa zůstanou beze změny (např. vyříznout tvar a mít pořád i původní kus). Volba Ponechat nástrojová tělesa se pak skryje.
- Anglická verze: „1 těleso“ se ukazovalo jako „1 point“ – opraveno na „1 body“.
## Beta 2.10
- **Plochy › Žebra – Vytvořit: Nové těleso.** Žebra vzniknou jako samostatné těleso (Žebra 1, …), stále zapuštěná 0,4 mm do plochy, takže je lze nejdřív deformovat (Zkroutit, Zúžit, Ohnout…) a potom spojit s tělesem přes Kombinovat › Sjednotit.
## Beta 2.09
- **Plochy › Žebra:** žebra nebo drážky rovnou na vybrané ploše. Na válci (i ve vnitřní stěně otvoru) podél osy – s volitelným **zkroucením do spirály** – nebo jako **prstence** kolem dokola, v rozsahu Od–Do délky; na rovné ploše rovnoběžná žebra pod zvoleným úhlem, oříznutá podle obrysu plochy. Průřez hranatý, oblý nebo klínový; počet, šířka a výška (u drážek hloubka). Žebra se se tělesem rovnou spojí (zapuštěná 0,4 mm), drážky se vyříznou. Válec se přitom nedeformuje, takže jeho stěna zůstane čistá. Nabídka je v liště vybrané plochy i v kontextové nabídce.
## Beta 2.08
- **Rychlejší a lehčí Deformace (Zkroutit, Zúžit, Ohnout):** síť se dělí jen podél osy deformace (rovinami napříč), ne do všech směrů; u zkroucení navíc jen tak jemně, aby se tvar od přesné šroubovice lišil nejvýš o setiny mm, a napříč jen u širokých ploch. Zkroucených 50 žeber na válci má teď asi 27 tisíc plošek místo 560 tisíc, takže deformace, následné spojení s válcem i načtení modelu jsou mnohonásobně rychlejší (místo „příliš složité“ asi 6 s).
- **Pole se spojením s originálem:** kopie, které se ničeho nedotýkají, se jen přidají bez booleovské operace; 50 žeber se spojí za zlomek sekundy (dřív asi 8 s).
- **Booleovské operace:** dělení plochy mnoha řezy přeskočí kusy, kterých se řez netýká – odečtení válce od 50 žeber trvá místo 5 s necelou sekundu.
## Beta 2.07
- Odsazení osy u zkroucení (z Beta 2.06) odstraněno.
## Beta 2.05
- **Skica – Zrcadlit (M, v Úpravách skici):** osa svislá nebo vodorovná se zadanou polohou (tlačítko Osa na střed skici ji posadí doprostřed nakreslených tvarů), nebo libovolná rovná čára skici (i pomocná). Klepnutím na prvek vznikne jeho zrcadlový obraz. Zapnete-li **Kreslit zrcadlově**, každý nově nakreslený tvar (i jinými nástroji) se hned zrcadlí podle osy; osa je ve skice vidět oranžově. Obdélník se podle šikmé osy změní na obrys, text se jen přemístí (zůstane čitelný).
## Beta 2.04
- **Přichytávání k hranám a rohům modelu:** nové tlačítko v liště pohledu (pod přichytáváním k mřížce). Ve skice se body přichytí k rohům, středům hran a středům kružnic modelu ležícím v rovině skici a pak k jeho hranám – i když model neleží na mřížce. Platí i pro Rozdělit plochu. Tlačítkem se dá vypnout.
- **Přichytávání k mřížce** se dá jako dosud vypnout svým tlačítkem; nově to potvrdí krátké hlášení a vypnuté přichytávání k mřížce ve skice vypne i přitahování k průsečíkům mřížky. Vypnete-li obojí, body se umisťují zcela volně.
## Beta 2.03
- **Rozdělit plochu – Dělit: Čarou / Křivkou / Odsazením hrany.** Křivkou: klepejte body přes plochu, dělicí křivka jimi projde hladce. Odsazením hrany: klepněte na hranu plochy a zadejte Odsazení – hrana se posune dovnitř plochy a vznikne nová plocha (rovná hrana dá rovnou čáru, kruhová nebo oblouková hrana soustřednou křivku, např. okraj na víčku válce). Každou část pak vyberete v režimu Plochy a vysunete, posunete nebo z ní uděláte skicu.
- **Kloub Flexi se i zvětšuje:** nástroj se řídí průřezem tělesa – na tenkém se zmenší, na velkém zvětší (nejvýš 4×) i s mezerami; dřív zůstával na velkých modelech v původní velikosti.
## Beta 2.02
- Zakřivený řez kloubu Flexi (z Beta 2.01) odstraněn; Flexi má opět jen rovný řez.
## Beta 2.01
- Typ kloubu Očka (z Beta 2.00) odstraněn.
- **Kloub Flexi – Řez: Rovný / Zakřivený:** zakřivený řez je kolem misky rovný a dál od ní se v oblouku stáčí k předchozímu článku, takže články do sebe zapadají jako u tištěných ohebných zvířátek (tuleň). Mezera se směrem ven mírně rozevírá, aby se články mohly natáčet (ověřeno ±15° do stran, ±10–15° nahoru a dolů i kolem osy). Volba je v Kloubovém modelu i v Kloubových dílech › Kloubový spoj.
## Beta 1.99
- **Kloub Flexi stojí na podložce:** nástroj se už nestaví doprostřed výšky, ale tak, že dno misky je těsně pod podložkou – svislé očko vychází ze spodní stěny modelu a tiskne se přímo od podložky. Na kulatém tělese (válec), kde je dole úzko, se kloub zvedne výš (napůl nebo doprostřed), aby miska zůstala celá uvnitř; teprve když se nevejde ani tam, nástroj se zmenší. Pohyb (±15° ve všech osách) i držení se nemění.
## Beta 1.98
- **Kloub Flexi – rovné stěny mezery:** dodaný nástroj měl ve stěnách kotouče kolem misky nepatrný schod (asi 0,08 mm) a spoustu vnitřních vrcholů; na řezu po něm zůstával vystouplý kruh, který se ukázal hlavně po posunutí sousední plochy. Kotouč nástroje se teď skládá z přesného rovného válce a z modelu se bere jen prostředek s miskou a koulí, takže obě stěny mezery jsou rovné a posunutí ploch je nezkřiví. Pohyb a držení kloubu se nemění.
## Beta 1.97
- **Kloubový model – typ kloubu Flexi:** v místě kloubu se z tělesa vyřízne dodaný nástroj FlexiJoint Maker (tenký kotouč – mezera mezi články – s miskou kolem koule uprostřed). Zbudou dva články držené koulí v misce, tisknou se vcelku a kloub se natáčí do všech stran (ověřeno ±15° v každé ose). Nástroj se na tenkém tělese zmenší (nikdy nezvětšuje, aby zůstaly vůle); u tělesa širšího než kotouč se okolí prořízne deskou stejné tloušťky. Funguje i u Řezů a Podél křivky.
- **Kloubové díly › Kloubový spoj:** přibyl typ Flexi.
## Beta 1.96
- **Kulový kloub – odstraněn zásek na boku:** na kulatých tělesech se z druhého článku vedle mezery vyřezával mělký svislý klín (zbytek ořezu určeného pro jiné typy kloubů). Kulový kloub má vlastní prostor pro natočení, takže se ten ořez u něj už nepoužívá; povrch obou článků zůstává celý. Pohyblivost a držení kloubu se nemění.
## Beta 1.95
- **TĚLESO › Součásti › Kloubové díly:** Kloubový spoj a Kloubové díly jsou jedna nabídka; v okně se přepíná Druh: Kloubový spoj (všechny typy kloubů s vlastními rozměry) nebo Hotové díly (Článek s háčkem, Dva spojené články, Háček, Kapsa – negativ).
- **Kulový kloub – silnější krček:** krček se od koule kuželovitě rozšiřuje (kosočtverečný průřez, spodní hrana vodorovná, plochy pod 45°) a ústí jamky je kužel, který krček opisuje. Úhel krčku se volí co největší tak, aby okraj ústí zůstal užší než koule. Natočení je nejvýš 20° (dřív 25°); čím menší Natočení kloubu, tím silnější krček. Při výchozím nastavení je krček u koule asi o třetinu silnější a k článku se dál rozšiřuje.
## Beta 1.94
- **TĚLESO › Součásti › Kloubový spoj:** všechny typy kloubů kloubového modelu (Kotouč, Pant, Nahoru/dolů, Kulový) jako hotová součástka – dva díly už spojené v kloubu, tisknou se vcelku bez podpěr. Tvar Hranol (délka, šířka, výška) nebo Válec (délka, průměr), vůle, natočení, otočení a poloha (i klepnutím). Každý díl pak připojte k vlastnímu modelu (Kombinovat › Sjednotit). U typu Nahoru/dolů lze zvolit tisk po dílech a zacvaknutí.
- **Kulový kloub na kulatých tělesech (válec, koule):** jamka i její ústí se teď vejdou celé do tělesa (velikost a výška koule se hledají podle skutečného průřezu), takže na povrchu nevzniká výsek.
- **Zobrazení:** normály vrcholů se počítají váženě podle úhlů a nemíchají se s plochami jiného povrchu; zmizely tmavé pruhy podél válcových těles u kloubů (např. Kotouč).
## Beta 1.93
- **Kloubový model – typ kloubu Kulový:** koule na kosočtverečném krčku jednoho článku sedí v kulové jamce sousedního s vůlí kolem dokola; tiskne se vcelku. Článek se otáčí ve všech osách – do stran, nahoru a dolů i kolem své osy (ověřeno ±28° v každé ose i kombinovaně), v tahu i do stran drží. Natočení je omezené na 25° (aby ústí jamky zůstalo užší než koule). Jamka má střechu pod 45°, ústí je kužel, krček má plochy pod 45°; jen malá plôška pod koulí se tiskne přes mezeru. Velikost koule se řídí průřezem tělesa.
## Beta 1.92
- **Kloubový model (Kotouč, Pant): čistší povrch u kloubů.** Prostor pro natočení se teď z článku vyřízne, místo aby se článek skládal ze dvou kusů; skládání nechávalo na povrchu kulatých těles švy, které se zobrazovaly jako tečkované čáry a tmavé šmouhy. Tvar ani pohyblivost kloubů se nemění.
## Beta 1.91
- **TĚLESO › Součásti › Kloubové díly:** vložení hotových dílů přímo z dodaných modelů (Articulated_SinglePiece, ArticulatedTwoPiece, CircleHook, NegativePieceHoleAndCylinder) jako nová tělesa: **Článek s háčkem**, **Dva spojené články** (dvě tělesa do sebe zaháknutá), **Háček** (připojit ke svému modelu) a **Kapsa – negativ** (odečíst od svého modelu, čep zůstane). Velikost v %, otočení kolem svislé osy a poloha (i klepnutím). Díly jsou uložené v aplikaci (js/partslib.js), fungují i offline.
## Beta 1.90
- Kloub Háček a součást Háček a kapsa (z Beta 1.89) odstraněny.
## Beta 1.88
- **Kloubový model – Rozmístění kloubů: Podél křivky.** Klepáním naklikáte křivku podél zahnutého modelu (třeba had do S) od začátku ke konci; klouby (počet podle Počtu kloubů) se rozmístí rovnoměrně po křivce a každý stojí kolmo na ni, natočený až o 80°. Křivka nesmí dělat smyčky ani se vracet. Zapínání na koncích je jen u rovného řetězu.
- **Konektory – Způsob řezu: Křivkou.** Body klepete do pohledu přes těleso, řez vede křivkou ve směru pohledu (jako Rozříznout křivkou) a kolík nebo snap-fit se postaví na nejdelší rovný úsek křivky. Rybina, kulový a čepový kloub zůstávají jen u rovného řezu.
## Beta 1.87
- **Kloubový model (Kotouč a Pant) bez malých trojúhelníkových zářezů:** prostor pro natočení se dřív ořezával z obou článků, a u kulatých těles (ležící válec) tak vedle kloubu na boku vznikal malý trojúhelníkový zářez. Teď se celé zkosení do V udělá jen na jednom článku, druhý má rovné čelo. Natočení zůstává stejné.
## Beta 1.86
- **Typ kloubu Očka odstraněn z nabídky** Kloubového modelu. Zůstávají Kotouč, Pant a Nahoru/dolů. Starší modely, které Očka už používají, se dál přepočítají a typ se u nich v dialogu zobrazí.
## Beta 1.85
- **Očka bez velkých ořezů:** spára mezi články se už neotevírá šikmo podle skloněného očka (to ořezávalo velký klín ze spodku jednoho a z vrchu druhého článku), ale vodorovně a jen o úhel natočení – z modelu zůstanou jen výřezy pro očka a pro ohyb. Stojaté očko se přednostně opírá o podložku (zploštělý spodek); výš se zvedne jen tam, kde by jinak vylezlo z tělesa. Ohyb ±30° do stran i nahoru a dolů, v tahu drží.
## Beta 1.84
- **Očka už nepřesahují model:** velikost a výška oček se volí podle skutečného průřezu tělesa – vyzkouší se několik rozložení od největšího a vezme se první, při kterém obě očka (i se stěnou 0,3 mm) leží celá uvnitř tělesa. U kulatých těles (ležící válec, had) se očka zmenší nebo posunou do výšky, kde je těleso nejširší.
## Beta 1.83
- **Rozříznout křivkou** (TĚLESO › Tvar): těleso se rozřízne podél křivky naklikané po bodech, na dva díly.
  - **Ve směru pohledu:** body se klepají do pohledu přes těleso (třeba klikatě); řez vede křivkou rovně ve směru pohledu, jako vykrajovátko.
  - **Po obvodu ke středu:** body se klepají na povrch tělesa dokola kolem osy X/Y/Z; řez vede od křivky ke středu, takže válec se rozdělí na horní a spodní díl s tvarovanou spárou (zubatou nebo vlnitou).
  - Volby Hladká křivka (oblouky místo zlomů) a Mezera mezi díly (výchozí 0,3 mm, aby díly do sebe zapadly). Zpět o bod / Smazat body.
## Beta 1.82
- **Očka podle tištěného řetízku:** očko jednoho článku je skloněné o 40° dozadu, očko dalšího stojí podél řetězu a jeho spodek je zploštělý na podložce (jako u zaslaného modelu, změřeno z něj). Výřezy jako na modelu: vpředu svislý výřez do V, kam zapadá stojaté očko, vzadu vodorovná drážka do V pro skloněné očko; přední čelo článku je svislé. Ohyb do stran ±30°, nahoru a dolů ±40°, v tahu drží. U nízkých plochých řemínků zůstává první očko ležaté.
## Beta 1.81
- **Mřížka už neprosvítá tělesy:** při pohledu zespodu (nebo ze šikmého pohledu na spodní plochu ležící na podložce) se čáry mřížky a osy X/Y kreslily přes spodní plochu tělesa, nejvíc to bylo vidět na vybraném tělese. Mřížka a osy se teď kreslí pod tělesy, takže je tělesa vždy zakryjí.
## Beta 1.80
- **Soubor › Exportovat 3MF – jeden objekt s díly:** všechna viditelná tělesa se uloží jako díly jednoho objektu. V Bambu Studiu (i PrusaSliceru) je tak třeba kloubový řemínek jeden objekt složený na svém místě, jednotlivé články jsou jeho díly a každému lze dát jiný filament; Rozmístit je od sebe nerozhází. Původní Exportovat 3MF dál ukládá každé těleso jako samostatný objekt.
## Beta 1.79
- **Očka šikmo pod 45°** (podle zaslaného řetízku): kde to průřez dovolí (zhruba čtvercový nebo kulatý, asi od 8 × 7 mm), stojí obě očka šikmo pod 45° na opačné strany a žádné neleží naplocho, takže nic nevisí ve vzduchu. Spoj se dál ohýbá do stran i nahoru a dolů (kolem os oček ±40° a ±30°, šikmou kombinací do stran i nahoru a dolů nejméně ±20°) a v tahu drží. U plochých řemínků zůstává ležaté a stojaté očko.
## Beta 1.78
- **Kloubový model Nahoru/dolů – kuželové čepy:** místo kosočtverečných čepů v drážkách poskládaných po 10° má jazýček na bocích kuželové čepy a ramena kuželové důlky (vše pod 45°, tiskne se bez podpěr). Kloub je kulatý kolem osy, takže se otáčí hladce a bez drhnutí; rozsah ohybu omezují jen tvary článků.
- **Tisknout po dílech a zacvaknout** (jen u typu Nahoru/dolů, ne se sponou sklápěcí): články se rozloží vedle sebe a tisknou se zvlášť, třeba každý jinou barvou. Čepy jsou nižší a z čela ramen k důlkům vede mělký náběh; jazýček se zasune mezi ramena, ta se rozevřou asi o 0,4 mm a čepy zacvaknou.
- Ostatní typy kloubů beze změny.
## Beta 1.77
- **Řez tažením myší:** v Konektorech (Způsob řezu › Řez) i v Kloubovém modelu (Rozmístění kloubů › Řezy) se řez kreslí stisknutím levého tlačítka a tažením přes model; po puštění se řez provede. Pohled se v tu chvíli otáčí pravým tlačítkem.
- **Šikmé řezy u Kloubového modelu:** každý řez může vést šikmo (až 60°), kloub se natočí podle něj. Řez se kreslí na vodorovnou rovinu středem tělesa, takže stojí svisle bez ohledu na pohled. Konektory řežou šikmo podle čáry ve směru pohledu.
- **Kloubový model – typ Očka** (podle tištěných řetízkových hraček): ležaté kulaté očko jednoho článku je provlečené stojatým očkem druhého, každé prochází středem druhého. Články se ohýbají do stran i nahoru a dolů (ověřeno ±30°), v tahu drží. Stojaté očko stojí na podložce, ležaté vede štěrbina a kosočtverečná dutina pod 45°, tiskne se bez podpěr. Velikost oček se řídí průřezem (šířka asi od 8 mm, výška od 6 mm). Původní „Očka“ s můstky zůstávají jen u starších modelů.
## Beta 1.76
- **Díly s kolíky → Konektory.** Řez lze zadat kolmo na osu jako dřív, nebo **nakreslit čáru přes model** (dva body; rovina řezu jde čarou ve směru pohledu, takže řežete šikmo i napříč). Typy spoje:
  - **Kolík** – jako dosud, na spodním dílu nebo samostatné.
  - **Snap-fit** – rozříznutý kolík se zobáčkem projde zúženým otvorem a zacvakne za osazení v dutině.
  - **Rybina (dovetail)** – lichoběžníkový výstupek přes celý řez (20°), horní díl se nasune z boku; volba směru podél/napříč.
  - **Kulový kloub** – koule na krčku zacvakne do jamky s ústím o 0,25 mm užším; mezera a mírně kuželové plochy u spoje dovolí natočení i náklon (podle Natočení kloubu).
  - **Čepový kloub** – střídající se očka kolem osy v rovině řezu, otvor pro čep (čep se přidá jako samostatné těleso, nebo použijte filament), V odlehčení pro ohyb o zadaný úhel.
- **Kloubový model – Rozmístění kloubů: Čarami přes model.** Každá nakreslená čára (dva body) určí místo jednoho kloubu; osa řetězu se podle první čáry nastaví sama. Tlačítka Zpět o čáru / Smazat vše.
## Beta 1.75
- **Samec spony se tiskne bez podpěr:** jazyk a pružná ramena s háčky leží na podložce (dřív visela 1,5 mm nad ní, jen přichycená k základně, a bez podpěr by se prověsila). Platí pro samostatnou Sponu i pro spony na koncích řemínku; do samice zapadne stejně.
## Beta 1.74
- **Spona sklápěcí** (Kloubový model › Zapínání na koncích) místo „Jazyk a poutko“ – podle tištěných řemínků: samec leží naplocho na konci, samice se tiskne **nastojato** na začátku řemínku na úzké patce s kosočtverečnými čepy, které se otáčejí v otvorech ramen prvního článku. Po tisku se samice sklopí o 90° ven do roviny řemínku, ústím od něj. Tenká dutina samice tak nepotřebuje most a spona je jen o málo silnější než řemínek; délka řemínku zůstává stejná. „Jazyk a poutko“ zůstává jen u starších modelů.
## Beta 1.73
- **Zapínání na koncích řemínku už řemínek neprodlužuje:** konce se odříznou o délku samice a samce (nebo poutka a jazyku) a díly se připojí na jejich místo, takže celková délka zůstane stejná. Klouby se rozmístí rovnoměrně po zbylé délce.
## Beta 1.72
- **Kloubový model – typ Nahoru/dolů** (podle tištěných řemínků hodinek): jazýček článku sedí mezi dvěma rameny sousedního, na bocích má kosočtverečné čepy ve V drážkách (všechny plochy pod 45°, tiskne se naplocho bez podpěr); konce článků jsou z boku kulaté kolem osy. Články se ohýbají nahoru a dolů (kolem zápěstí), drží v tahu i do stran.
- **Zapínání na koncích:** Žádné / Spona / **Jazyk a poutko** – na začátku řemínku stojí úzké poutko tvaru U (s náběhem nahoře), na konci je plochý jazyk rozdělený na tři prsty; jazyk se zasune do poutka a drží v něm těsně.
## Beta 1.71
- **Kloubový model bez typu Očka:** zůstávají Kotouč a Pant (oba se otáčejí kolem svislé osy Z). Starší modely s Očky se dál počítají a při úpravě tuto volbu nabídnou.
## Beta 1.70
- **Spona – samice s výrazným vykrojením po stranách:** široký oblouk nad okénky (jako „pas“ spony na batohu), hlubší než boční stěna, takže háčky samce z boku vystupují a jdou snadno zmáčknout palcem a ukazovákem. Vykrojení končí přesně u přední hrany okénka, kde plná stěna dál drží háčky. Samice je kvůli tomu o něco delší.
## Beta 1.69
- **Spona** (TĚLESO › Součásti): boční rozepínací spona jako na batozích – samice (plochý pouzdro s bočními okénky) a samec (středový jazyk a dvě pružná ramena s háčky, které zapadnou do okének; rozepne se stisknutím háčků). Obě poloviny se tisknou naplocho, ramena pruží v rovině podložky. Šířka, výška, vůle a volitelný průvlek pro popruh.
- **Kloubový model: Spona na koncích (řemínek)** – na začátek řetězu se připojí samice, na konec samec, obě míří ven; šířka a výška se samy přizpůsobí konci řemínku (nebo se zadají).
## Beta 1.68
- **Kloubový model podle osvědčených tištěných kloubů:**
  - *Očka* přepracována jako skutečné články řetězu: dvě oblá očka střídavě podél a napříč, každé uzavřené krátkým mostem mezi sloupky stojícími na podložce; očko napříč je zvednuté nad spodní příčkou druhého, takže nic nevisí ve vzduchu ani se nedotýká. Očka mají místo na natočení (sloupky dál od sebe, delší očko).
  - *Pant* má místo kuželů průchozí svislý čep (tři klouby, lichý počet – bez axiální vůle; čep i otvor jsou v každé vrstvě kulaté).
  - *Kotouč* drží jistěji: krk jazýčku je užší než ústí štěrbiny i při plném natočení.
  - U všech typů jsou konce článků zkosené do klínu podle natočení kloubu, takže se články opravdu otočí o zadaný úhel (dřív se zasekly už kolem 10°). Na tenkém tělese se natočení samo zmenší, místo aby kloub nešel vytvořit.
## Beta 1.67
- **Kloubový model – typ kloubu:** k dosavadnímu *Kotouči* přibyl *Pant* (klouby nad sebou jako u dveřního pantu, drží je kuželové čepy, svislá osa) a *Očka* (dvě do sebe provlečená očka jako článek řetězu – volnější spoj, ohýbá se do stran i nahoru a dolů). Všechny se tisknou vcelku.
## Beta 1.66
- **Tažení po křivce a Přechod profilů skryjí použité skici** stejně jako Vysunutí (dráhu, průřez, profily). Skici zůstávají v prohlížeči a jdou kdykoli zobrazit.
## Beta 1.65
- **Kloubový model** (ORGANICKÉ › Pro tisk): těleso se rozdělí na články spojené klouby tištěnými vcelku – kulatý kloub na jednom článku, jazýček s kotoučem uvězněný ve štěrbině, vůle kolem dokola. Klouby se otáčejí kolem svislé osy (had, drak, ještěrka ležící na podložce). Nastavení: osa řetězu, počet kloubů, vůle (výchozí 0,4 mm), natočení kloubu.
- **Vytvořit skicu: Odsazení roviny** – skica se posune kolmo od vybrané roviny nebo plochy o zadanou vzdálenost (např. skici nad sebou pro Přechod profilů). Hodnota se pamatuje pro další skicu.
## Beta 1.64
- **Nová záložka ORGANICKÉ** (fialová, vedle TĚLESO) s nástroji pro postavičky a měkké tvary, jak se modelují v Blenderu a podobných programech:
  - **Tvořit:** *Měkké spojení* – koule, elipsoidy, kapsle, kvádry a prstence, které se v místě dotyku plynule slijí; tvary mohou i odebírat (oči, ústa), volba souměrnosti podle X a šablona postavičky. *Kostra* – „panáček z čárek“ s tloušťkou v každém bodě (ruce, nohy, ocasy), se šablonou. *Tažení po křivce* – kruh nebo profil ze skici podél otevřené čáry/křivky, se zkroucením a zúžením. *Přechod profilů* – plynulý tvar přes 2–5 profilů ze skic.
  - **Deformovat:** *Deformace* (zkroutit, zúžit, ohnout, i jen v části délky), *Mřížka* (body klece taženy manipulátorem), *Měkký posun* (místo táhne okolí v dosahu), *Vyhladit dělením* (Catmull–Clark, z hranatého oblé).
  - **Sochat:** *Sochat* štětci Nanést, Nafouknout, Vyhladit, Uchopit, Zploštit, Stáhnout (souměrně, obráceně, každý tah jde vrátit), *Přesíťovat* na rovnoměrnou síť s vyhlazením.
  - **Pro tisk:** *Plochá podstava*, *Díly s kolíky* (řez rovinou, 1–3 kolíky na dílu nebo samostatné, s vůlí), *Vydutit* (stěna dané tloušťky, otvor pro vytečení), *Kontrola tisku* (barevně převisy a tenké stěny, nic nemění).
- Všechny nové kroky jsou v časové ose a dají se upravit jako ostatní.
## Beta 1.63
- **Přihlášení v úvodní nabídce:** po spuštění (a v Moje návrhy) je nahoře tlačítko Přihlásit se Googlem; po přihlášení je tam účet se stavem synchronizace a tlačítko Odhlásit. Položky v menu Soubor zůstávají.
## Beta 1.63
- **Přihlášení v úvodní nabídce:** po spuštění (a v Moje návrhy) je nahoře tlačítko Přihlásit se Googlem; po přihlášení je tam účet se stavem synchronizace a tlačítko Odhlásit. Položky v menu Soubor zůstávají.
## Beta 1.62
- **Vlastní projekt Firebase „skicacad“:** synchronizace už nepoužívá projekt Filakalku (limity, pravidla a data jsou zvlášť). Po přechodu se přihlaste znovu; návrhy uložené v zařízeních se do nového projektu nahrají samy. `firestore.rules` obsahuje pravidla pro nový projekt.
## Beta 1.61
- **Přihlášení Googlem a synchronizace (jako ve Filakalku):** Soubor › Přihlásit se Googlem. Po přihlášení se celá knihovna návrhů (i s náhledy) a nastavení aplikace ukládá k účtu a drží stejná na všech zařízeních, kde jste přihlášeni. Smazání návrhu se projeví všude.
- Když se stejný návrh změní na dvou zařízeních (např. bez internetu), novější verze zůstane pod svým názvem a starší se uloží jako „… (kopie)“ – nic se neztratí.
- Bez internetu se dál pracuje normálně; změny se odešlou po připojení, nejdřív se ale načte stav účtu.
- Importované modely do 1 MB se synchronizují také, větší zůstanou jen v zařízení.
- Používá stejný projekt Firebase jako Filakalk (přihlášení je ale v každé aplikaci zvlášť). Ve Firestore je potřeba povolit podkolekce – pravidla jsou v souboru `firestore.rules`.
- V náhledu na claude.ai přihlášení není (běží jen v nainstalované aplikaci a na GitHub Pages).
## Beta 1.60
- **Zpět v Zaoblení a Zkosení funguje napoprvé:** pohyb myši přes hrany (zvýraznění pod ukazatelem) se počítal jako krok, takže první Zpět jen „vrátilo“ zvýraznění. Zvýraznění pod ukazatelem se do kroků nepočítá v žádném příkazu.
- Po Zpět / Znovu v Zaoblení a Zkosení jdou vybrané hrany dál klepnutím odebrat (dřív se vrácená hrana přidala podruhé).
- Kroky Zpět si nepamatují vlastní kreslení příkazů (šipka vysunutí, manipulátor); dřív mohlo Zpět ve Vysunutí skončit chybou.
- Prošel jsem Zpět ve všech příkazech (klepání do modelu, pohyb myší, pole v dialogu, manipulátor): každé Zpět vrátí právě jeden krok.
## Beta 1.59
- **Vysunutí a posunutí plochy začínají na 0:** nové Vysunutí (ze skici i z plochy) a Upravit plochu / Posunout plochy už samy nenastaví 10 nebo 2 mm. Vzdálenost zadáte v dialogu nebo, u vysunutí, tažením šipky; do té doby není náhled a OK je neaktivní. Úprava dřívějšího kroku si nechá svou hodnotu.
## Beta 1.58
- **Vysunutí už nenabízí zbytek dřív vysunuté skici:** když ze skici vysunete jen část (např. jen 2mm okraj odsazeného obrysu), zbylý profil se při dalším Vysunutí neukazuje a skica se nevybírá. Vysunout ho jde dál: vyberte skicu na časové ose, nebo ji zvolte v poli Skica v dialogu.
## Beta 1.57
- **Text je vždy nové těleso:** z dialogu Text zmizela volba Operace (Spojit / Vyříznout). Text vznikne jako samostatné těleso; na ploše tělesa na ní přesně sedí, nezasahuje do něj. Spojit nebo vyříznout ho můžete pak nástrojem Tvar → Kombinovat. Dříve vytvořené texty se spojením nebo vyříznutím fungují dál beze změny.
## Beta 1.56
- **Úprava textu na místě, kde je:** když text po vytvoření přesunete, otočíte nebo změníte jeho měřítko, úprava kroku Text (písmo, rozestup, natočení, text…) ho ukazuje tam a tak velký, jak je teď; zbytek modelu je zobrazený v aktuálním stavu. Manipulátor i klepnutí na plochu pracují v této poloze. Po potvrzení zůstane text na svém místě.
- **Text na ploše tělesa se vystředí:** po klepnutí na rovnou plochu se text postaví doprostřed plochy a zůstane vystředěný i po změně textu nebo písma (volba „Střed textu v bodě ukotvení“, jde použít i mimo plochu).
- Vráceno upozornění při úpravě dřívějšího kroku (pro ostatní kroky, které se upravují ve stavu své doby).
## Beta 1.55
- Odebráno upozornění při úpravě dřívějšího kroku (zakrývalo dialog, hlavně na telefonu); stav úprav ukazuje časová osa.
## Beta 1.54
- **Více písem a výběr s náhledem:** 10 písem – DejaVu Sans, DejaVu Serif, DejaVu Sans Mono, Inter, Poppins, Liberation Sans (jako Arial), Carlito (jako Calibri), Lora, Caladea (jako Cambria) a Liberation Serif (jako Times New Roman), každé obyčejné i tučné, s českou diakritikou. Ve výběru (nástroj Text i text ve skice) je název každého písma napsaný přímo tím písmem.
- **Přesunout, Otočit a Měřítko si pamatují svůj střed:** krok uloží bod, kolem kterého otáčí nebo mění velikost, takže pozdější úprava dřívějšího kroku (např. jiný text) už těleso neposune; text zarovnaný na střed zůstane na místě. Starší kroky bez uloženého středu fungují jako dřív.
## Beta 1.53
- **Písma na výběr** u nástroje Text i u textu ve skice: DejaVu Sans (bezpatkové, dosavadní), DejaVu Serif (patkové), DejaVu Sans Mono (strojopis), Poppins (geometrické) a Carlito (jako Calibri), každé obyčejné i tučné, s českou diakritikou. Písma jsou volně šiřitelná (licence Bitstream Vera / DejaVu a SIL Open Font License) a jsou v aplikaci přímo (soubor js/fonts-extra.js).
- **Úprava dřívějšího kroku:** při otevření kroku, za kterým následují další (např. text, potom měřítko a posun), aplikace upozorní, že model je zobrazený ve stavu tohoto kroku a pozdější kroky se po potvrzení znovu použijí. Opravena chyba, která se mohla objevit po potvrzení úpravy textu.
## Beta 1.52
- **Lišta:** Měřítko je znovu samostatné tlačítko mezi Přesunout a Otočit; v nabídce Uspořádat zůstalo Zarovnat, Zrcadlit a Pole.
## Beta 1.51
- **Zpět během úprav – opravy:** v příkazech Přesunout, Otočit a Měřítko se po kroku zpět vrátí i tělesa v pohledu a manipulátor (dřív se změnily jen hodnoty, nebo se nevrátilo nic). Výběr těles se vrací také. Kroky už nevznikají z hodnot, které si příkaz dopočítá sám až po chvíli (náhled, pomocné výpočty), takže jedno Zpět vrátí právě jednu změnu (dřív např. u Krychle se zachovaným poměrem stran nebo u Rozříznout zdánlivě nefungovalo). Ověřeno u 17 příkazů.
## Beta 1.50
- **Panty a západky na krabičce s lemem:** výška okraje se nově měří na vnější stěně, kde pant nebo západka je (horní hrana té stěny), ne podle nejvyššího bodu tělesa. Pant (krabička a víko vedle sebe, krabička navržená zavřená i skrytý pant) a západku tak jde přidat i po vytvoření lemu na krabičce nebo drážky ve víku; dřív hlásily, že krabička a víko nemají horní hranu ve stejné výšce, nebo počítaly s osou na horní hraně lemu.
## Beta 1.49
- **Rozříznout – natočená řezná rovina:** po natočení roviny manipulátorem (nebo posuvníky natočení) posouvá posuvník **Posun roviny** rovinu podél její vlastní (natočené) normály a posuvníky Posun plochy podél jejích vlastních os; dřív se pohybovala pořád podél původní osy (X, Y nebo Z). Natočení se otáčí kolem bodu na rovině, kde právě je, a Posun roviny ukazuje vzdálenost natočené roviny. Rovina se ukládá i s tímto bodem, takže se při úpravě kroku neposune.
## Beta 1.48
- **Zpět a Znovu i během úprav:** tlačítka Zpět / Znovu (a Ctrl+Z / Ctrl+Shift+Z) fungují i při otevřeném dialogu příkazu. Krokem je každá dokončená změna: hodnota v poli (po potvrzení nebo opuštění pole), volba v nabídce či přepínači, zaškrtnutí, klepnutí do modelu (výběr plochy, tělesa, umístění) a dokončené tažení šipkou nebo manipulátorem. Po zavření dialogu jde celý příkaz vrátit jako dřív jedním krokem. Ve skice zůstává její vlastní historie.
## Beta 1.47
- **Zaoblení a zkosení hrany na lemu:** hrana, která končí na ploše pokračující dál (např. svislá hrana lemu stojícího na okraji krabičky), se už u své paty nezařízne 0,05 mm pod plochu. Dřív tam vznikal malý schod.
- **Plochy se zaoblením:** v režimu Plochy jde vybrat i zaoblenou plochu, která je jen částí válce (zaoblený roh), a rovnou stěnu, která do zaoblení plynule přechází. **Posunout plochu** u nich posune celý plynule navazující pás (rovné stěny i zaoblené rohy) o stejnou vzdálenost; zaoblení si nechá střed a jeho poloměr se změní o posunutí. Hodí se pro vůli, např. lem zmenšený o 0,2 mm (výchozí −0,2 mm). V časové ose jako krok „Posunout plochy“, dá se upravit.
- Výběr více ploch s Ctrl nabízí Posunout plochy i u zaoblených ploch.
## Beta 1.46
- **Výběr více ploch:** v režimu Plochy přidáte klepnutím s klávesou **Ctrl** (na Macu Cmd) další plochu do výběru, opětovným klepnutím ji vyjmete. Lišta dole i informační řádek ukáží počet a celkovou plochu.
- Pro více rovných ploch jednoho tělesa: **Posunout plochy** (všechny o stejnou vzdálenost, v časové ose jako samostatné kroky) a **Skořepina s otevřenými plochami** (otevře rovnou vybrané plochy). Totéž nabízí pravé tlačítko.
## Beta 1.45
- **Nový nástroj Text** (Základní tělesa → Text): text rovnou jako těleso. Umístění vodorovně (XY), svisle zepředu (XZ), svisle zboku (YZ), nebo klepnutím **na rovnou plochu tělesa** (text se na ni položí a operace se přepne na Spojit). Výška písmen, výška textu (vysunutí) nebo hloubka vyrytí, zarovnání, rozestup a šířka písmen, natočení, sklon (kurzíva), řádkování, oblouk, tučné písmo, zrcadlově, poloha bodu ukotvení (i manipulátorem) a operace Nové těleso / Spojit (vystouplý text) / Vyříznout (vyrytý text). Text se dá kdykoli upravit z časové osy.
- Nástroj Text je odebraný z lišty skici; texty ve starších skicách zůstávají a dají se dál upravovat v paletě.
## Beta 1.44
- **Úpravy textu ve skice:** vložený text má v paletě skici vlastní editor s popsanými poli: víceřádkový text (nový řádek Enterem), poloha X/Y, **zarovnání** vlevo / na střed / vpravo k bodu ukotvení, výška písmen, **rozestup písmen**, **šířka písmen** (%), **natočení** kolem bodu ukotvení, **sklon (kurzíva)**, **řádkování**, **oblouk** (text po kružnici daného poloměru; kladný přes horní, záporný přes spodní stranu), tučné písmo a **zrcadlově** (např. pro text vyrytý do spodní plochy). Text se dá kdykoli opravit otevřením skici.
## Beta 1.43
- **Lišta:** Zaoblení a Zkosení jsou spolu v nové nabídce **Hrany** (na místě dřívějšího tlačítka Zaoblení, zkratka F zůstává); v nabídce Tvar zůstalo Kombinovat a Rozříznout.
## Beta 1.42
- **Výchozí rezerva pantu na stěně 0,15 mm** (dosud 0,125 mm) podle zkušebního tisku s vůlí 0,35 mm (0,13 / 0,14 / 0,15 mm, nejlépe vyšla 0,15). Zapuštěný pant má dál 0,15 mm.
## Beta 1.41
- **Sklopná západka tištěná vcelku** má háček (zobáček) zase dole u konce jazýčku jako ostatní a zkosení pod 45° na něj navazuje. Jazýček sahá na podložku (je dlouhý podle výšky víka), takže lišta na krabičce se posune níž; krabička proto musí být aspoň tak hluboká, jak dlouhý je jazýček (jinak dialog ohlásí, že je krabička na západku příliš nízká).
## Beta 1.40
- **Sklopná západka – konec jazýčku bez výstupku:** zkosení pod háčkem vede rovnou čarou od špičky háčku až k plochému konci jazýčku, krátký svislý výstupek na konci zmizel. U tištěné vcelku je zkosení strmější (jazýček sahá až na podložku) a spodek háčku je doplněný do stejné roviny; stačí víko vysoké asi 17,3 mm.
## Beta 1.39
- **Sklopná západka na ose – nový tvar konce jazýčku:** vnitřní strana jazýčku pod háčkem (zobáčkem) je zkosená pod 45° v jedné linii se spodní stranou háčku, až ke konci jazýčku; za konec se tak snadno dostane prst. Platí pro všechny sklopné západky, nově i pro **tištěnou vcelku** (ta dosud zkosení neměla, protože koncem stojí na podložce; její konec zůstává silný 2 mm, ostatní 1,2 mm). Jazýček je o několik desetin milimetru delší; tištěná vcelku potřebuje víko vysoké aspoň asi 18,1 mm.
## Beta 1.38
- **Základní tělesa – Zachovat poměr stran:** když je volba zaškrtnutá, přepsání jednoho rozměru v dialogu změní ve stejném poměru i ostatní (dosud to platilo jen při tažení šipkami). Např. krychle 30 mm → zadáte šířku 40 a hloubka i výška budou 40.
## Beta 1.37
- **Výchozí vůle pantů 0,35 mm** (dosud 0,3 mm) podle zkušebních tisků; západky mají dál výchozí vůli 0,3 mm. Vůle se týká nově vytvořených pantů, uložené panty si svou hodnotu nechají.
## Beta 1.36
- **Rezerva při zavření** (osa pantu nad okrajem) má podle zkušebních tisků nové výchozí hodnoty pro pant krabičky tištěný vcelku: **0,125 mm** u pantu na stěně a **0,15 mm** u zapuštěného (dosud 0 mm, víko u pantu lehce nedovíralo). Při změně umístění se výchozí rezerva přepne, dokud ji ručně nezměníte; uložené panty si svou hodnotu nechají.
## Beta 1.35
- **Délka západky:** nové pole „Délka západky (pod okrajem)“ u pružné na stěně, pružné zasunuté a sklopných západek na ose (kromě sklopné tištěné vcelku, kde délku určuje výška víka). Prázdné pole = výchozí délka daného provedení; dialog ukazuje, kolik západka sahá pod horní hranu krabičky a jaká je nejmenší možná délka. Delší západka posune lištu (u zasunuté drážku) níž.
## Beta 1.34
- **Dialogy a paleta skici:** volby, které se nevejdou vedle popisku, se zobrazí přes celou šířku (popisek nad nimi); tlačítka voleb, která se nevejdou ani tak, zalomí text na dva řádky místo oříznutí. Týká se např. osy sklopné západky (Samořezný M3 / Filament 1,75 / Tisk vcelku), provedení západky, umístění pantu, rychlých tlačítek Měřítka a voleb Odečíst/Sjednotit/Průnik/Rozdělit a Ven/Dovnitř ve skice.
- Výzvy v polích pro výběr tělesa (např. „Klepněte na krabičku“) se zalomí, místo aby se ořízly.
- Kratší názvy hlav šroubů (Válcová s drážkou (ISO 1207), Půlkulatá s křížem (ISO 7045), Šestihranná s drážkou, Šestihranná s křížem); políčko „Mez.“ u textu ve skice se už neořezává; v angličtině přeložen popisek „Poloha“.
## Beta 1.33
- **Skrytý pant** (Pant → Krabička navržená zavřená → Umístění **Skrytý**): u zavřené krabičky nic nevyčnívá. Osa leží v dělicí rovině uvnitř zadní stěny, klouby jsou celé za lícem stěny. Zadní horní hrana krabičky a zadní spodní hrana víka jsou zkosené o 50°, zkosení na sebe při otevření dosednou, takže se víko otevře o **100°** a opře se. Zevnitř je podél zadní stěny žebro s klouby a s kanálkem pro osu.
  - Osa je vždy **filament 1,75 mm** (víko se neotevře o 180°, proto se nedá tisknout vcelku). Filament se zasune otvorem v boční stěně a projde celou zadní hranou; volitelně se natlačí do krajních kloubů krabičky.
  - Krabička a víko se tisknou zvlášť bez podpěr (víko otevřenou stranou nahoru). Simulace otevírá víko jen do 100°.
## Beta 1.32
- **Víko bez vůle** vráceno na mezeru **0,05 mm** mezi háčkem a lištou (v 1.30 zvětšeno na 0,2 mm). Zkušební tisk ukázal, že víko vpředu nedrželo nahoře západka, ale pruživě ho zvedal zapuštěný pant (opraveno v 1.31), takže původní nastavení západky bylo v pořádku.

## Beta 1.31
- **Zapuštěný pant:** kapsa ve stěně, kterou prochází kloub druhého dílu, má o 0,2 mm víc místa (vůle + 0,2 mm). Na zkušebním tisku se zavřené víko po zmáčknutí vpředu zase zvedalo: kapsa se tiskne užší a kloub plnější, takže se o sebe opíraly.

## Beta 1.30
- Podle zkušebních krabiček:
  - **Víko bez vůle** nechává mezi háčkem a lištou svislou mezeru **0,2 mm** (dřív 0,05 mm). Při 0,05 mm háček kvůli nepřesnosti tisku držel víko vpředu nad okrajem.
  - **Otvory pro filament v západkách** (malá očka a očko jazýčku se tisknou těsněji než zkušební kostičky): natlačený 2,15 mm (dřív 2,00), volný 2,0 mm + vůle, tedy 2,3 mm (dřív 2,1). Zářez v kapse zapuštěné západky 1,6 mm (dřív 1,5). Panty mají otvory beze změny.
  - **Zapuštěná sklopná západka:** jazýček má v kapse o 0,2 mm víc místa na každé straně.

## Beta 1.29
- Dialogy rozlišují druh šroubu: u **pantů** (pant krabičky na kolík i samostatný pant) je to **klasický (strojní) šroub s maticí**, u **sklopné a otočné západky** **samořezný šroub M3**, který si vyřízne závit v očkách (matice není potřeba); volba osy západky se jmenuje Samořezný M3.
- Sklopná západka: doporučená délka samořezného šroubu je rovna šířce západky (při 16 mm M3 × 16), takže závit drží v obou očkách (dřív o 2 mm kratší).

## Beta 1.28
- Otvor pro **samořezný šroub M3** v očkách sklopné západky (a ve stěně starší otočné západky): **2,8 mm** (dřív 2,5 mm). Podle testu byl 2,5 mm příliš těsný, 2,6 mm šel, ale očko by mohlo prasknout, a 3,2 mm už je volný.

## Beta 1.27
- Otvory podle testu průchodnosti doplněny i tam, kde zůstaly původní: **samostatný pant na šroub** (osa měla průměr šroubu + 2 × vůle, při M3 3,6 mm; nově průměr + vůle − 0,1 mm, tedy 3,2 mm) a starší **otočná západka** (páčka: filament 2,10 mm, šroub M3 3,20 mm; natlačený filament ve stěně 2,00 mm).

## Beta 1.26
- Nabídka po pravém kliknutí na těleso: **Vycentrovat na střed**. Vybraná tělesa (víc najednou jako celek) se posunou tak, aby jejich střed v osách X a Y ležel v počátku; výška se nemění. Na časovou osu se přidá krok Zarovnat, který jde upravit nebo smazat.

## Beta 1.25
- Pant na šroub (pant krabičky s kolíkem Šroub M2 / M3 i samostatný pant na šroub): nová volba **Zapustit hlavu šroubu a matici**, u nového pantu zapnutá. Na začátku osy je válcové zahloubení pro válcovou nebo půlkulatou hlavu (průměr hlavy + vůle, hloubka d + 0,3 mm), na konci šestihranná kapsa pro matici (otvor + vůle, hloubka matice + 0,3 mm, rohem nahoru, takže strop se tiskne pod 60°). Klouby se zvětší tak, aby kolem zahloubení zůstal 1 mm materiálu; dialog napíše délku šroubu.

## Beta 1.24
- Otvory pro osu podle zkušebního tisku průchodnosti (vodorovné otvory se tisknou mírně do oválu), při vůli 0,3 mm:
  - filament, volně otočný: **2,10 mm** (1,8 mm + vůle; dřív 2,25 mm),
  - filament natlačený: 2,00 mm (beze změny, ověřeno),
  - šroub, volně otočný: **průměr + vůle − 0,1 mm** (M3: 3,20 mm, dřív 3,30 mm v pantu a 3,40 mm v jazýčku sklopné západky).
- Volba **Filament natlačit do krajních kloubů** je u nového pantu ve výchozím stavu vypnutá (zúžení funguje, ale není výchozí).

## Beta 1.23
- Pant tištěný vcelku: výchozí **Rezerva při zavření je 0 mm** (dřív 0,2 mm). Na zkušebních tiscích s vůlí 0,3 mm zůstávalo víko u pantu lehce pootevřené, protože se vytištěné klouby ve vůli neusadily tolik, kolik počítala simulace. Osa teď leží přesně v rovině okraje a víko po překlopení o 180° dosedne celé. Rezervu jde dál nastavit ručně.

## Beta 1.22
- Sklopná západka (na stěně i zapuštěná), opraveno podle zkušebního tisku: **lišta na krabičce se tiskla do vzduchu.** Její spodní strana je podříznutá a krabička se tiskne nastojato, takže lišta začínala na vnější hraně bez opory. Na obou koncích lišty jsou teď opěry se spodní stranou pod 45° a podříznutá část se mezi nimi tiskne jako most. Háček jazýčku je proto o 1,5 mm na každé straně užší.
- **Otvory pro osu z filamentu** (vodorovné otvory se tisknou trochu menší): natlačený filament 2,0 mm (dřív 1,8 mm, neprošel), volně otočný 1,95 mm + vůle (při 0,3 mm tedy 2,25 mm, dřív 2,0 mm, byl moc těsný). Platí pro očka a jazýček sklopné západky i pro pant na kolík z filamentu (volné klouby 1,95 mm + vůle, natlačené krajní klouby 2,0 mm).

## Beta 1.21
- **Ovládání myší vráceno na původní:** levé tlačítko otáčí, prostřední i pravé posouvá, kolečko přibližuje; klepnutí pravým bez tažení otevře místní nabídku. Výběrový rámeček se kreslí tažením levým tlačítkem se stisknutým **Shift** (zleva doprava tělesa celá uvnitř, zprava doleva všechna, kterých se rámeček dotkne) a přidává k výběru.

## Beta 1.20
- Pant krabičky na kolík z filamentu: nová volba **Filament natlačit do krajních kloubů (nevypadne)**, u nového pantu zapnutá. Krajní klouby mají otvor 1,8 mm, do kterého se filament 1,75 mm natlačí a drží; ostatní klouby mají volný otvor (1,75 mm + vůle), takže se pant točí. Při sudém počtu kloubů patří krajní klouby různým dílům, proto je těsný jen první. Konce už není potřeba zatavovat. Starší návrhy si volný otvor nechají.

## Beta 1.19
- **Výchozí vůle podle zkušebních tisků:** pant i západka mají nově výchozí vůli **0,3 mm** (dřív 0,4 mm).
- Západka: nová volba **Víko bez vůle (háček víko přitáhne)**, u nové západky zapnutá. Háček (u pružné zasunuté západky výstupek) se posune tak, že jeho horní plocha leží na spodní ploše lišty (drážky) na krabičce, jen 0,05 mm od ní. Zavřené víko tak nejde nadzvednout, boční vůle zůstává podle nastavení. Starší návrhy si původní vůli nechají.
- Sklopná zapuštěná západka: v simulaci se jazýček odklopí jen do vodorovné polohy (90°). Při 100° by jeho konec narazil do stěny víka nad kapsou; s vůlí 0,3 mm to simulace hlásila jako kolizi.

## Beta 1.18
- **Kompaktnější lišta funkcí.** Méně používané nástroje jsou sbaleny do rozbalovacích nabídek (tlačítko se šipkou ukazuje naposledy použitý nástroj): Základní tělesa (krychle, válec, koule, kužel, torus), Součásti (šroub, matice, pant, západka), Tvar (zkosení, kombinovat, rozříznout), Uspořádat (měřítko, zarovnat, zrcadlit, pole). Ve skice: Další tvary (elipsa, mnohoúhelník, drážka) a Úpravy skici (zaoblit rohy, odsadit, kombinovat, spojit). Skupiny Výběr, Kontrola a Vložit jsou sloučené do skupiny Nástroje. Tlačítka jsou užší, lišta se vejde na šířku 1280 px bez posouvání. Klávesové zkratky se nezměnily.

## Beta 1.17
- **Nové ovládání myší:** levé tlačítko označuje (tažením se kreslí výběrový rámeček; zleva doprava se vyberou tělesa celá uvnitř rámečku, zprava doleva všechna, kterých se rámeček dotkne; Shift nebo Ctrl přidává k výběru), kolečko přibližuje, prostřední tlačítko posouvá pohled a pravé tlačítko otáčí. Klepnutí pravým tlačítkem bez tažení dál otevře místní nabídku. Dotyk (prst) funguje jako dřív.

## Beta 1.16
- Sklopná západka (na stěně i zapuštěná): konec jazýčku je z vnitřní strany ztenčený pod 45° (na špičce 1,2 mm), takže se za něj dostane konec prstu nebo nehet a jazýček jde lehce odklopit. U jazýčku tištěného vcelku konec zůstává plný, protože na něm jazýček při tisku stojí.

## Beta 1.15
- Sklopná zapuštěná západka: pod jazýčkem je **výhrabek pro prst** (prohloubení, jehož dno se svažuje pod 45° ven, takže se tiskne bez podpěr). Prst se dostane za spodní okraj jazýčku a jazýček jde vyklopit.

## Beta 1.14
- Simulace: vedle volby nechat krabičku zavřenou je i **Po zavření dialogu nechat krabičku otevřenou**. Nabízí se vždy ta poloha, ve které víko právě není: zavřené víko (pant na kolík nebo šroub, nebo po kroku Zavřená krabička) jde nechat otevřené, otevřené víko zavřené. Na časovou osu se přidá krok **Otevřená krabička** nebo **Zavřená krabička**; kroky jdou za sebou kombinovat a západka přidaná po nich se spočítá na zavřené krabičce.

## Beta 1.13
- Simulace: jazýček sklopné západky tištěné vcelku se při otevírání přiklopí až do polohy, ve které se tiskne (180°, nahoru ke stěně víka). Otevřená krabička na konci simulace tak vypadá přesně jako při tisku; dřív zůstal jazýček odklopený jen o 150° a trčel šikmo pod podložku.

## Beta 1.12
- Sklopná západka na stěně: nová volba osy **Tisk vcelku**. Jazýček se tiskne s víkem (víko dnem dolů): je přiklopený nahoru ke stěně víka a stojí koncem na podložce, osu tvoří tištěné kuželové čepy 45° v očkách víka a kuželová lůžka v jazýčku (vůle jako u pantů). Jazýček se prodlouží tak, aby dosáhl na podložku; víko proto musí být vysoké aspoň asi 18 mm (dialog napíše přesnou hodnotu). Po tisku se jazýček sklopí dolů. U zapuštěné verze tisk vcelku není, jazýček by se při tisku nevešel do kapsy.
- **Otočné západky (páčka) odebrány** z nabídky. Starší návrh, který je používá, se dál přepočítá a dá se upravit.

## Beta 1.11
- Simulace: volba **Po zavření dialogu nechat krabičku zavřenou** (u víka odklopeného pantem pro tisk vcelku). Na časovou osu se přidá krok **Zavřená krabička**, který víko, jeho páčky a díly pantu otočí do zavřené polohy, jak ji ukázala simulace (i s usazením ve vůli kloubů). Další kroky (třeba západka) pak pracují se zavřenou krabičkou. Pro tisk krok stačí smazat nebo posunout značku na časové ose před něj; dvojklikem se znovu otevře simulace.

## Beta 1.10
- Pant krabičky (tisk vcelku, provedení na stěně): opravena příčina mezery u pantu. Při ose nad okrajem (Rezerva při zavření) sahala část pantu, která drží ve stěně, až do výšky osy, tedy nad okraj. Zavřené víko si na ni u pantu sedlo a zůstalo pootevřené. Teď tato část končí v rovině okraje.
- Rezerva při zavření má nově výchozí hodnotu **0,2 mm** (polovina vůle 0,4 mm). Víko při zavírání pořád dosedne nejdřív vpředu, ale ve vůli kloubů si pak sedne celé. Při 0,4 mm zůstane u pantu mezera asi 0,4 mm.
- Simulace: zavřené víko si sedne ve vůli kloubů (simulace najde, kam až může klesnout, než do něčeho narazí) a dialog napíše, jestli dosedne celé, nebo jak velká mezera u pantu zůstane.

## Beta 1.09
- Nový příkaz **Simulace** (skupina Kontrola): ukáže, jak se krabička otevírá a zavírá. Víko se otáčí na skutečné ose pantu krabičky (u osy nad okrajem se zavře o kousek přes 180°, až dosedne vpředu). Páčky a jazýčky západek na ose se nejdřív odklopí a pak jedou s víkem. Víko bez pantu se jen zvedne. Posuvník Průběh, tlačítka Otevřít, Zavřít a Dokola. Na pozadí se zkontrolují kolize v celém rozsahu (u zavřené polohy jemněji); tělesa, která do sebe narazí, zčervenají a dialog vypíše polohy. Zaskočení pružné západky těsně před zavřením se za kolizi nepočítá.
- Opraveno: západka přidaná **po pantu** krabičky brala za rovinu dělení vrchol kloubů pantu místo okraje krabičky, takže lišta a háček vyšly o pár milimetrů výš (na to přišla simulace). Teď se použije okraj krabičky uložený pantem.
- Více páček nebo jazýčků jedné západky (počet 2–3) jsou samostatná tělesa (Západka – jazýček 1, 2…), aby se v simulaci mohly otáčet každý na své ose.

## Beta 1.08
- Západka, nová provedení **Sklopná na ose na stěně** a **Sklopná na ose zapuštěná** (jako na kufru s nářadím): jazýček visí na ose ve dvou očkách víka, sklopí se shora dolů a jeho háček zajede pod lištu na krabičce. Spodní strana lišty je podříznutá (30°) a lišta leží tak nízko, že tah víka háček přitlačí ke stěně: západka se sama neotevře. Otevře se zatažením za spodní okraj jazýčku. Jazýček je samostatné těleso, tiskne se naležato na vnější ploše.
- Na stěně: osa ze šroubu M3 (samořezný do vzdálenějšího očka) nebo z kusu filamentu 1,75 mm natlačeného do oček. Zapuštěná: jazýček leží v kapse zarovnaný se stěnou, do jeho očka se vlepí kus filamentu a jazýček se zvenku zacvakne do zářezů na koncích kapsy; kde je stěna tenčí než kapsa, je zevnitř nálitek se zkosením 45°.

## Beta 1.07
- Západku jde přidat i **po pantu**: když je víko odklopené pantem krabičky (tisk vcelku), západka se spočítá na zavřené krabičce (víko se pro výpočet samo přiklopí) a víko zůstane odklopené.
- Západka, nová provedení **Otočná páčka na stěně** a **Otočná páčka zapuštěná**: páčka se otáčí na ose ve stěně víka (samořezný šroub M3 nebo kus filamentu 1,75 mm), visí dolů přes krabičku a výřezem na konci zachytí kolík na krabičce. Odklopením stranou o 90° se víko uvolní. Zapuštěná páčka leží v kapse zarovnaná se stěnou (stěna aspoň 2,7 mm). Páčka je samostatné těleso, tiskne se naležato; zevnitř víka je pod osou kuželový nálitek.
- Původní pružné západky se jmenují Pružná na stěně a Pružná zasunutá.

## Beta 1.06
- Pant krabičky (tisk vcelku): nová volba **Rezerva při zavření** (výchozí 0,4 mm). Osa pantu leží o tuto hodnotu nad okrajem krabičky, takže víko při zavírání nejdřív dosedne vpředu a u pantu má volno. Dřív ležela osa přesně v rovině okrajů: víko se pak opřelo o okraj u pantu a i nepatrná nepřesnost tisku ho nechala vpředu pootevřené (páka asi 10 : 1). U pantu na kolík/šroub se nepoužívá, tam stačí vůle díry.

## Beta 1.05
- Nový příkaz **Západka** (skupina Vytvořit) pro krabičku navrženou zavřenou: provedení **Na stěně** (pružný jazýček z víka se zobáčkem zaskočí pod lištu na krabičce) nebo **Zasunutá** (pružný jazýček zajede dovnitř krabičky a jeho výstupek zaskočí do drážky ve stěně, zvenku není vidět). Šířka, počet 1–3, posun podél hrany, vůle; výsledek přidat k tělesům nebo jako nová tělesa. Všechny převisy 45°, tiskne se bez podpěr. Západku přidejte dřív než pant navržený na zavřené krabičce.
- Pant: **2 klouby** (čep končí dvojitým kuželem zachyceným v kloubu, takže díly drží osově oběma směry), u pantu krabičky **posun podél hrany** a volba **Výsledek: nová tělesa** (díl krabičky a díl víka zůstanou samostatná tělesa; kapsy, žebra a díry pro čep se do krabičky a víka vyříznou).
- Zaoblení: kde se v jednom rohu potkají tři zaoblované hrany, roh je kulový (dřív tam zůstala špička).

## Beta 1.04
- Pant, nový typ **Krabička navržená zavřená**: krabičku a víko namodelujete zavřené (víko leží na krabičce, zadní stěny lícují), klepnete na zadní stěnu krabičky a pant se navrhne přímo pro zavřenou polohu, takže víko vždy dosedne.
  - **Tisk vcelku**: aplikace víko sama odklopí o 180° vedle krabičky (víko musí být stejně vysoké jako krabička).
  - **Kolík / šroub**: klouby mají průchozí díru pro kus filamentu 1,75 mm nebo šroub M2/M3; krabička a víko se tisknou zvlášť, víko může být nižší než krabička.
  - Umístění zapuštěné nebo na stěně, strana pantu ±X / ±Y.
- Výchozí vůle pantů je 0,4 mm.
- Zapuštěný pant: spodní hrana kloubu vychází šikmo 45° přímo z vlastní stěny, takže špička kloubu už nevisí v mezeře (tiskne se čistěji).
- Pravé tlačítko na PC už neotevírá i nabídku prohlížeče (týká se hlavně nabídky tělesa a časové osy).
- Shift při tažení zamkne směr: manipulátor posunu nechá jen převažující osu, ve skice se prvek nebo bod posune jen vodorovně nebo svisle.
- Ctrl při změně velikosti zachová poměr stran: rohy obdélníku a elipsa ve skice, obrysy ve skice a táhla měřítka manipulátoru.
- Měřit: klepnutí na válcovou plochu nebo kruhovou hranu hned ukáže průměr a poloměr.
- Rozříznout: po natočení řezné roviny táhly se posun drží natočené roviny a rovina se posune přesně o tažený kus.

## Beta 1.03
- Pant krabičky s víkem má nové umístění **Zapuštěný** (nově výchozí): klouby sedí na horní hraně a jsou zapuštěné do stěn krabičky i víka, takže za krabičkou nic netrčí a díly stojí těsně vedle sebe (mezera 0,4 mm až asi 4,8 mm pro čep Ø 3 mm).
  - Klouby mají tvar kapky (kruh se špičkou 45° dolů) a kapsy ve stěně druhého dílu stejný tvar s vůlí, takže se vše vytiskne vcelku bez podpěr.
  - Zevnitř zadních stěn přibude podél pantu žebro se šikmým spodkem, aby kapsa neprořízla tenkou stěnu.
  - Původní pant na stěně zůstává jako volba **Na stěně**.

## Beta 1.02
- Pant krabičky s víkem: kontrola výšky. Šikmá podpěra kloubu sahá pod horní hranu (u čepu Ø 3 mm asi 9 mm), u nižší krabičky by trčela pod podložku, proto dialog teď upozorní, jakou nejmenší výšku krabička potřebuje.

## Beta 1.01
- Pant, nový typ **Krabička s víkem**: krabička a víko stojí na podložce vedle sebe otevřené nahoru (horní hrany ve stejné výšce, mezera mezi nimi alespoň 2 × (poloměr kloubu + vůle), pro čep Ø 3 mm asi 6,8 mm). Klepnete na krabičku a na víko a panty se samy umístí doprostřed mezery na horní hranu a připojí ke stěnám obou těles.
  - Klouby drží na stěně šikmou podpěrou 45°, takže se vše vytiskne vcelku bez podpěr; víko se po tisku překlopí o 180° a dosedne na krabičku.
  - Volíte délku pantu, počet pantů (1–3), počet kloubů, průměr čepu a vůli.

## Beta 1.00
- Nový příkaz **Pant** (skupina Vytvořit): generátor pantu pro 3D tisk.
  - Typ **Tištěný vcelku**: tiskne se jako jeden kus bez podpěr. Čep patří ke křídlu B a kuželovými konci drží v jamkách krajních kloubů křídla A; mezi díly je všude vůle (výchozí 0,35 mm). Křídlo se otočí asi o 170°.
  - Typ **Na šroub**: v ose je díra pro šroub s maticí, dialog doporučí délku šroubu.
  - Parametry: délka, šířka a tloušťka křídla, 3/5/7 kloubů, průměr čepu, vůle, 0–3 otvory pro zápustné šrouby M2–M4 v každém křídle, osa podél X nebo Y.
  - Lze vytvořit celý pant, nebo jen křídlo A či B. Při operaci Spojit se křídlo připojí jen k tělesu, kterého se opravdu dotýká, takže krabička a víko zůstanou samostatná.

## Beta 0.99
- Nový příkaz **Díra** (H): klepnete na místo na rovné stěně a vyberete velikost šroubu M2–M24.
  - Typy díry: průchozí (ISO 273), se zahloubením pro imbus (DIN 974), zápustná 90° (ISO 15065), se závitem.
  - Díra jde skrz stěnu, nebo do zadané hloubky. Polohu lze zadat i číslem a tlačítkem dát díru do středu plochy.
  - Kapsa pro matici: na straně šroubu, na druhé straně, nebo boční vsuvka ve zvolené hloubce a směru. Volitelně pro nízkou matici a s vůlí kapsy.
- Nový příkaz **Skořepina**: z plného tělesa udělá duté se zadanou tloušťkou stěny. Klepnutím na rovné stěny je otevřete, takže vznikne např. krabička.
- Skica, nový nástroj **Odsadit** (O): vzdálenost a směr (ven / dovnitř) nastavíte v paletě a klepnete na obrys. Kružnice, obdélník, mnohoúhelník a drážka zůstávají svým tvarem, ostatní obrysy se odsadí jako čára.
- Skica, nový nástroj **Text**: zadáte text, výšku písmen a tučné písmo a klepnete na začátek. Písmena jsou uzavřené profily pro vysunutí nebo vyříznutí, včetně české diakritiky (písmo DejaVu Sans). Text, polohu, výšku, natočení a mezery upravíte v paletě.
- Soubor › **Exportovat 3MF**: formát pro moderní slicery (PrusaSlicer, Bambu Studio, OrcaSlicer). Každé viditelné těleso je samostatný objekt, jednotky mm.

## Beta 0.98
- Matice: nová volba Výška – Normální (ISO 4032) nebo Nízká (ISO 4035, pojistná matice). Nízká má přibližně poloviční výšku, např. M3 1,8 mm, M6 3,2 mm, M10 5 mm, M12 6 mm. Šířka klíče zůstává stejná.
- Těleso se jmenuje „Matice M6 nízká“.

## Beta 0.97
- Moje návrhy: dva návrhy už nemohou mít stejný název. Když zadáte název, který už existuje, aplikace k němu přidá pořadí, např. „Držák (2)“, a oznámí to.
- Totéž platí pro nový návrh „Bez názvu“ a pro otevřený soubor se stejným názvem. Během psaní názvu se nic nepřejmenovává, kontrola proběhne až po potvrzení.

## Beta 0.96
- Gizmo posunu: tažením za středový bod se tělesa posouvají jen v rovině X a Y, výška (Z) se nemění. Pro Z je dál modrá šipka.
- Rozříznout a Ohnout ponechávají volný pohyb středového bodu.

## Beta 0.95
- Skica: elipsa se kreslí na dvě klepnutí. Ze středu: střed, pak roh obdélníku, do kterého se vepíše. Z rohu: dva protější rohy. Natočení se nastavuje v paletě. Když je obdélník plochý, druhá osa dostane polovinu první, takže nevznikne „čára“.
- Šipky na klávesnici posouvají o krok mřížky, se Shiftem o 10 kroků:
  - ve skice vybraný prvek;
  - v příkazu Přesunout tělesa (PageUp / PageDown v ose Z);
  - u vybraných těles otevřou Přesunout s posunem.
- Když není nic vybráno, šipky posouvají pohled.

## Beta 0.94
- Výchozí vůle pro 3D tisk podle tiskového testu: šroub 0,15 mm, matice 0,35 mm.
- Příkaz Závit nastaví vůli podle vybrané plochy: čep 0,15 mm, díra 0,35 mm. Ručně zadaná hodnota se nepřepisuje a uložené prvky si vůli ponechávají.

## Beta 0.93
- Skica: u vybrané čáry se už nezobrazují rámečky s délkou a úhlem. Při zapnutých kótách jsou délky v kótách a u otevřené čáry je v kótě i úhel (oblouk od osy X). Při vypnutých kótách se rámečky ukazují dál.
- Při tažení za táhla tvaru se rámeček s rozměrem při zapnutých kótách neukazuje, kóty se mění přímo.

## Beta 0.92
- Skica: nástroj Vystřihnout je nahrazen nástrojem Kombinovat (X). V paletě zvolíte operaci: Odečíst, Sjednotit, Průnik nebo Rozdělit (čarou či křivkou). Klepnete na první tvar a pak na druhý tvar nebo čáru.
- Sjednotit spojí dva překrývající se tvary do jednoho obrysu jedním krokem. Oříznout (T) dál slouží k odstranění jednotlivých úseků čar.
- Výsledky Kombinovat a Oříznout ukazují kóty, táhla a řádky v paletě jen u rovných stran. Oblouky ani drobné zbytky u průsečíků se nevypisují.
- Anglicky: Kombinovat = Combine, Oříznout = Trim.

## Beta 0.91
- Skica: vybraný tvar má táhla pro změnu rozměrů jako kružnice. Obdélník: rohy a středy stran. Mnohoúhelník: vrchol (poloměr). Elipsa: konce obou os. Drážka: oba konce (délka) a bok (šířka). Popisky kót táhla nezakrývají.
- Skica: nový nástroj Oříznout (T). Klepnutím na úsek čáry mezi průsečíky se úsek odstraní a navazující čáry se spojí do jednoho obrysu (např. kružnice + obdélník → jeden tvar). Úsek, který se odstraní, se při najetí zvýrazní. Prvek bez průsečíku se odstraní celý.

## Beta 0.90
- Skica: při kreslení čáry a křivky se u kurzoru už nezobrazuje rámeček s délkou a úhlem. Délka i úhel (oblouk od osy X) jsou přímo v kótách. Když jsou kóty vypnuté, rámeček se ukazuje dál.

## Beta 0.89
- Otočit: volba Položit na podložku (Z = 0) je ve výchozím stavu znovu zapnutá. Otočit celý model zůstává vypnuté.

## Beta 0.88
- Otočit: u kruhů manipulátoru je stupnice úhlů v barvě osy – čárka po 5°, delší čárka po 15°. Po najetí na čárku se ukáže osa a úhel (např. „Z: −45°“), klepnutím se těleso kolem té osy natočí přesně na daný úhel. Barevná tečka na stupnici ukazuje aktuální úhel. Kde se stupnice dvou os kříží, vybere se ta, která je víc natočená k pohledu.

## Beta 0.87
- Jednotný název volby: „Šipkami měnit rovnoměrně všechny rozměry“ (základní tělesa) a „Tažením bodu měnit velikost rovnoměrně“ (paleta skici) se nově jmenují stejně jako u Měřítka: Zachovat poměr stran.

## Beta 0.86
- Rozříznout a Ohnout plochu používají přímo stejný manipulátor jako Přesunout, Otočit a Měřítko (šipky, kruhy a kostičky v barvách os, stejné ovládání i přichytávání).
  - Rozříznout: Posun = šipka ve směru normály (u zmenšené plochy i šipky v rovině), Natočení = dva kruhy kolem os v rovině, Velikost = kostičky měřítka v rovině plochy.
  - Ohnout: Natočení = kruh kolem osy ohybu (úhel) a kruh kolem normály plochy (směr ohybu), Poloměr = šipka od plochy.

## Beta 0.85
- Táhla u Rozříznout a Ohnout plochu mají tvar a barvy jako manipulátor Přesunout / Otočit / Měřítko: šipka posouvá, oblouk otáčí, kostička mění velikost; barva odpovídá ose (X červená, Y zelená, Z modrá, šikmo oranžová), táhlo pod kurzorem nebo při tažení zežloutne.
- V obou oknech přepínač Táhla ukáže jen táhla jednoho druhu (Rozříznout: Posun / Natočení / Velikost, Ohnout: Natočení / Poloměr), aby se nepletla.
- Ohnout plochu: nové táhlo pro směr ohybu (oblouk kolem normály plochy, přichytávání po 5°); úhel i směr jsou v režimu Natočení, který je výchozí.

## Beta 0.84
- Rozříznout: táhla přímo v modelu. Šipka ze středu posouvá rovinu, šipky na okrajích plochy ji natáčejí kolem obou os, táhlo v rohu mění velikost řezné plochy a u zmenšené plochy dvě šipky ve středu posouvají plochu v rovině. Hodnoty se při tažení zobrazují u kurzoru a zapisují do okna.
- Ohnout plochu: táhla v modelu pro úhel (táhlo na konci ohybu, otáčí se kolem osy ohybu, s přichytáváním po 5°) a pro poloměr ohybu (šipka na ose ohybu).
- Řezná plocha přes celé těleso se kreslí jen o něco větší než vybraná tělesa, aby táhla zůstala na obrazovce.

## Beta 0.83
- Rozříznout: řeznou rovinu lze posuvníky posunout (Posun roviny), natočit kolem obou os ležících v rovině (−90° až 90°) a zmenšit (Velikost řezné plochy). Zmenšená plocha odřízne jen část tělesa před sebou ve směru šipky a dá se posouvat v rovině. Šipka v náhledu ukazuje stranu „nad rovinou“. Rozsahy posuvníků se řídí velikostí vybraných těles a popisky ukazují skutečné osy.

## Beta 0.82
- Kužel: nové pole Horní průměr (výchozí 0 = špička). S nenulovou hodnotou vznikne komolý kužel, horní průměr může být i větší než spodní (obrácený kužel). Horní průměr má v náhledu vlastní táhlo a lze ho dodatečně upravit.

## Beta 0.81
- Drátový model kreslí hrany plošek, ze kterých se těleso skládá, místo všech trojúhelníků: krychle má jen 12 hran, válec svislé linky po obvodu a čisté podstavy, koule poledníky a rovnoběžky, rovné stěny jsou bez úhlopříček. Ostré hrany jsou výraznější, barvy odpovídají světlému i tmavému režimu. Tělesa jdou v drátovém modelu dál vybírat.

## Beta 0.80
- Skica na ploše tělesa (Vytvořit skicu, Skica z plochy, Prázdná skica, i na části rozdělené plochy): počátek skici a mřížky je uprostřed plochy, ne v průmětu počátku souřadnic (u těles mimo počátek ležel na kraji plochy nebo mimo ni). Souřadnice a přichytávání k mřížce se tak počítají od středu plochy.
- Kontrola modelů: krychle, válec, koule, kužel, torus, šroub i matice mají střed podstavy v počátku, uzavřenou síť a správný objem.
- Šroub: čistší síť. Závit končí 0,05 mm před hlavou (dřív končil přesně na ploše hlavy a vznikaly drobné vady sítě) a zkosení hrotu se vyřízne před závitem. U matic se závitem zůstává pár drobných vad sítě v zahloubení, slicery je opraví automaticky.

## Beta 0.79
- Plochy: oprava výběru válcové plochy vedle ohybu nebo jiné zakřivené plochy. Výběr „přetékal“ do sousední plochy (pruh v ohybu), takže nesouhlasila ani délka plochy. Teď se vybere jen samotný válec (stejná vzdálenost stěn od osy), délka i průměr odpovídají.

## Beta 0.78
- Drátový model ukazuje celou síť tělesa (všechny trojúhelníky slabou čarou, ostré hrany výrazně), takže jsou vidět i zakřivené plochy, ne jen základní obrysy.

## Beta 0.77
- Ohnout plochu: místo hrany se volí směr ohybu. Tlačítka nesou názvy os (+X, +Y, −X, −Y, u svislých ploch +Z/−Z) a posuvník Natočení směru (0–360°) dovolí ohnout libovolným směrem. Osa ohybu leží na okraji plochy v tomto směru, takže se u válce ohyb už nenatáčí kolem osy Z podle náhodné plošky kružnice. Klepnutí na hranu plochy nastaví směr kolmo k ní.
- Ohnout plochu: úhel (1–180°) a poloměr ohybu (0–20 mm) mají posuvník, výchozí poloměr je 2 mm. U zaoblených ploch okno upozorní, když je poloměr menší než 1 mm (ohyb se pak na vnitřní straně zúží do bodu).
- Okna příkazů umí u číselného pole zobrazit posuvník.

## Beta 0.76
- Ohnout plochu: u zaoblených ploch (podstava válce, kruhová plocha) se poloměr ohybu nastaví sám na polovinu šířky plochy, takže vznikne plynulé koleno jako u ohnuté tyče. S poloměrem 0 se ohyb kruhové plochy na vnitřní straně geometricky zužuje do jediného bodu (vypadá jako spoj); okno na to upozorní a doporučí poloměr. Zadaný poloměr se nepřepisuje.
- Ohnout plochu: oprava chyby „Profil protíná osu rotace“, když osa ležela na zaokrouhlené hraně kruhové plochy.

## Beta 0.75
- Ohnout plochu: oprava. U zaoblených ploch (např. podstava válce) s poloměrem ohybu 0 vznikalo na okraji „slepené“ místo (hrany sdílené čtyřmi plochami), protože se ohyb dotýkal stěny tělesa jen tečně. Ohyb teď začíná nepatrně uvnitř tělesa, výsledek je čisté uzavřené těleso při jakémkoli poloměru i úhlu a koncová plocha leží přesně v zadaném úhlu.

## Beta 0.74
- Nový příkaz Rozříznout (Upravit): rozřízne vybraná tělesa rovinou XY, XZ, YZ nebo rovinou vybrané plochy, s odsazením (u hlavních rovin začíná uprostřed výběru). Ponechá obě části jako samostatná tělesa, nebo jen část nad či pod rovinou. Náhled ukazuje obě části barevně a řeznou rovinu.
- Plochy: nová akce Ohnout (i v kontextové nabídce). Rovinná plocha (i část rozdělené plochy) se otočí kolem zvolené hrany o zadaný úhel, volitelně s poloměrem ohybu. Vznikne zaoblený přechod a koncová plocha pod úhlem, kterou lze dál vysunout (Plochy › Vysunout). Výchozí osa je spodní hrana plochy, klepnutím na jinou hranu se změní.
- Potvrzení klávesou Enter přímo v poli funguje i u příkazů, jejichž náhled se počítá se zpožděním (Ohnout, Rozříznout).

## Beta 0.73
- Plochy: nová akce Rozdělit plochu (v liště vybrané rovinné plochy i v kontextové nabídce). Dvěma body (přichytí se k rohům, středům hran, hranám po krocích mřížky, jinak k mřížce) nebo jedním bodem a tlačítkem Vodorovně / Svisle se vede dělicí čára. Části plochy se pak vybírají samostatně a dají se posunout, vysunout nebo převést na skicu. Rozdělení je krok v časové ose (lze upravit), dělicí čára se zobrazuje jako hrana a přenáší se při přesunu, otočení, měřítku, zarovnání, zrcadlení i poli. Tvar tělesa a export se nemění.
- Otočit: oprava chyby, kvůli které se náhled otočení (rychlá tlačítka, zadané úhly, manipulátor) překresloval až s další událostí. Po OK tělesa zůstanou na novém místě, neodskakují na chvíli zpět. Úhly a pokládání už zbytečně nepřepočítávají výběr.
- Otočit: ve výchozím stavu je vypnuté Položit na podložku i Otočit celý model.
- Přesunout: po OK tělesa neodskakují zpět, dokud se model nepřepočítá.
- Plochy: zvýraznění plochy pod kurzorem nezůstává po úpravě modelu viset na staré poloze.

## Beta 0.72
- Závit: nové pole Vůle pro 3D tisk (výchozí 0,2 mm, stejně jako u šroubu a matice). U čepu zmenší celý profil závitu, u díry ho zvětší, takže závit na čepu odpovídá šroubu a závit v díře matici se stejnou vůlí. Čep i díru stačí kreslit v jmenovitém rozměru (čep Ø = M, díra Ø = malý průměr matice, ten se nabídne sám). Dřívější závity si ponechají vůli 0.

## Beta 0.71
- Závity: kontrola rozměrů podle ISO 68-1 / 261 / 965 u nástroje Závit (čep i díra, M1,6–M30), u šroubů a matic (M2–M24). Stoupání, pravý směr, průměry a rozměry hlav a matic (ISO 4017, 4032, 4762, 1207, 7045) odpovídají.
- Oprava: vnější závit (šroub, závit na čepu) měl boky sklonu asi 56° místo 60°, takže střední průměr vycházel u větších velikostí pod tolerancí 6g (např. M10: 8,86 mm místo min. 8,86–8,99 mm, M24: 21,72 místo min. 21,80). Teď má profil 60° a střední průměr leží v toleranci 6g. Závit šroubu je proto nepatrně plnější (M6 o 0,08 mm na středním průměru), vůli dál určuje nastavení Vůle.

## Beta 0.70
- Měřit: měří se skutečná kolmá vzdálenost mezi objekty, ne jen mezi dvěma body. Hrana–hrana (rovnoběžné hrany: jejich vzdálenost, jinak nejkratší vzdálenost a úhel), bod–hrana, bod–plocha, hrana–plocha a plocha–plocha (rovnoběžné plochy: tloušťka, jinak úhel mezi plochami).
- Měřit: vybrané hrany a plochy zůstanou zvýrazněné, pomocné čárkované čáry ukazují, odkud se kolmice měří.

## Beta 0.69
- Měřit: přesnější přichytávání. Bod se přichytí k vrcholu, ke středu hrany, ke středu kružnice či oblouku (i otvoru) nebo k nejbližšímu bodu hrany, a to i když kurzor není přímo na tělese. Zakryté hrany a vrcholy se ignorují. Na dotykové obrazovce je dosah přichycení větší.
- Měřit: u kurzoru se ukazuje, k čemu se bod přichytí (Vrchol, Střed hrany, Hrana…), hrana pod kurzorem se zvýrazní a v okně se ukáže její délka nebo průměr kružnice.
- Měřit: po prvním bodu se vzdálenost ukazuje živě čárkovanou čarou a popiskem uprostřed čáry.

## Beta 0.68
- Šroub: další typy hlavy – šestihranná s drážkou a šestihranná s křížem (rozměr hlavy podle ISO 4017, jde utáhnout klíčem i šroubovákem).

## Beta 0.67
- Skica: kružnice má táhlo poloměru (oranžový bod vpravo na obvodu). Tažením se mění průměr, s přichytáváním po celých krocích mřížky. Ve skice z plochy (např. z podstavy válce) je táhlo vidět vždy, jinak u vybrané kružnice.

## Beta 0.66
- Šroub: nové typy hlavy – válcová s drážkou pro plochý šroubovák (rozměry podle ISO 1207) a půlkulatá s křížem pro křížový šroubovák (rozměry hlavy podle ISO 7045, křížová drážka zjednodušená na rovný kříž). Vůle pro 3D tisk rozšíří i drážku.

## Beta 0.65
- Šroub: zápich pod hlavou je ve výchozím stavu vypnutý, zapíná se zaškrtnutím v dialogu.

## Beta 0.64
- Šroub: volba Zápich pod hlavou (ve výchozím stavu zapnutá). Pod hlavou zůstane krátký hladký krček (2,5 × stoupání) o něco tenčí než dno závitu, takže matice dojede až k hlavě bez drhnutí v nejproblematičtějších vrstvách tisku. Závit pak končí nad zápichem.

## Beta 0.63
- Skica z plochy: rovnoměrná změna velikosti (tažením bodu se mění celý obrys) je zapnutá automaticky, i při pozdější úpravě takové skici.
- Rovnoměrná změna velikosti s přichytáváním: delší strana obrysu se mění po celých krocích mřížky (dřív např. 48,4 mm, teď 48 mm). U kurzoru se ukazuje i výsledný rozměr.
- Ověřeno přichytávání ve skice z plochy (horní i boční stěna, těleso mimo mřížku): k rohům obrysu, ke středům úseček, k mřížce i posun obrysu po celých krocích fungují.

## Beta 0.62
- Skica z plochy: původní obrys plochy zůstává ve skice jako šedý čárkovaný obrys. Když obrys přesunete, oranžová šipka ukazuje posun od původního místa i s hodnotou (např. Posun 9,43 mm (X 8 · Y 5)). Platí i při pozdější úpravě skici.

## Beta 0.61
- Manipulátor posunu: když se osa otočí na zápornou stranu (osa míří od pozorovatele), šipka teď míří ven do záporného směru. Dřív byla obrácená a mířila zpět do středu.

## Beta 0.60
- Vkládané objekty (krychle, válec, koule, kužel, torus, šroub, matice) se vždy vytvoří jako nové těleso, i když se překrývají s existujícím. Spojit / vyříznout / průnik jde dál zvolit v dialogu (Operace). Vysunutí a rotace skici volí operaci automaticky jako dosud.

## Beta 0.59
- Oprava: v náhledu v Claude nešel uložit samostatný soubor STL ani OBJ (náhled povoluje jen některé typy souborů). Soubor se tam teď uloží zabalený v ZIP. Ve verzi na GitHub Pages se ukládá přímo .stl / .obj.

## Beta 0.58
- Matice: zkosený náběh díry (zahloubení 90°) z obou stran, šroub snáz najde začátek závitu. Šroub: zkosená špička 45°. Obojí je ve výchozím stavu zapnuté a jde vypnout v dialogu.

## Beta 0.57
- Soubor: export rozdělen – Exportovat STL (.stl), Exportovat OBJ (.obj), nebo Exportovat vše (.zip se STL, OBJ a návrhem jako dosud).

## Beta 0.56
- Nové nástroje Šroub a Matice (sekce Vytvořit): metrické závity M2–M24 podle ISO. Šroub se šestihrannou hlavou (ISO 4017) nebo válcovou hlavou s imbusem (ISO 4762), volitelná délka dříku a délka závitu. Matice šestihranná (ISO 4032). Závit lze modelovat, nebo vynechat (hladký dřík / díra). Vůle pro 3D tisk (výchozí 0,2 mm) zmenší průměr šroubu, nebo zvětší díru matice. Klepnutím do pohledu se díl umístí, poloha jde měnit manipulátorem. Lze vytvořit jako nové těleso, připojit, nebo vyříznout (např. díra se závitem).

## Beta 0.55
- Knihovna návrhů: Zálohovat knihovnu (Soubor i Moje návrhy) uloží všechny návrhy včetně importovaných modelů a náhledů do jednoho souboru .zip. Obnovit ze zálohy ho načte zpět – i na jiném zařízení. Chybějící návrhy se doplní, existující se přepíšou jen novější verzí ze zálohy.
- Úložiště: v Moje návrhy je ukazatel zaplnění úložiště prohlížeče. Při 80 % a 95 % aplikace upozorní a doporučí zálohu.

## Beta 0.54
- Průsečíky mřížky: bod, který se při kreslení nebo posouvání přiblíží k průsečíku na pár pixelů, se na něj přesně přichytí (i bez přichytávání k mřížce). Zvýraznění se ukáže jen tehdy, když bod na průsečíku opravdu leží. Při přesunu celého prvku se přichytává jeho roh, střed nebo první bod.
- Zvýraznění průsečíku je menší.

## Beta 0.53
- Mřížka skici: průsečík mřížky se lehce modře zvýrazní (kroužek s tečkou) jen tehdy, když se k němu při kreslení nebo při posouvání bodu či prvku přiblížíte. Jinak se nic nezvýrazňuje. Při přiblížení s jemnou mřížkou platí pro průsečíky po 1 mm.

## Beta 0.52
- Oprava: obrys skici splýval s mřížkou (mřížka se od verze 0.50 kreslila přes čáry skici). Čáry, body a značky skici jsou teď zase nad mřížkou.

## Beta 0.51
- Mřížka skici: zrušeno zvýraznění průsečíků mřížky (z verze 0.50). Mřížka nad plochou tělesa a jemná mřížka po 1 mm při přiblížení zůstávají.

## Beta 0.50
- Skica na ploše tělesa: mřížka se kreslí vždy nad plochou, při přibližování už neproblikává ani nemizí.
- Mřížka skici: v místech, kde se čáry kříží, jsou lehce zvýrazněné body. Při větším přiblížení se doplní jemná mřížka po 1 mm.
- Ctrl+D (a tlačítko Duplikovat v paletě) vytvoří kopii na stejném místě jako originál, kopii pak přesunete tažením.
- Ctrl+C / Ctrl+V ve skice: kopie se vloží vedle originálu (o jeho šířku + 5 mm) – v ose X pro horní, přední a zadní pohled, v ose Y pro levý a pravý pohled. Další vložení pokračují stejným směrem.

## Beta 0.49
- Skica: pomocné prvky (konstrukční čáry). Kreslí se čárkovaně, netvoří profil k vysunutí, ale dají se k nim přichytávat body a fungují jako osa rotace. Tlačítko Pomocná (Q) v sekci Upravit: s vybraným nástrojem zapne pomocné kreslení (nové prvky budou pomocné), bez nástroje přepne vybraný prvek. V paletě má každý prvek volbu Pomocný prvek.

## Beta 0.48
- Mobil: nápověda nahoře na ploše už nepřekrývá pracovní plochu. Je přes celou šířku a nejvýš na dva řádky. Po prvním dotyku plochy se zmenší na malé „?“, klepnutím na něj se zobrazí celá. Při změně nápovědy (další krok, jiný nástroj) se znovu ukáže.

## Beta 0.47
- Skica: krok zpět a znovu během kreslení skici (tlačítka Zpět/Znovu v horní liště, Ctrl+Z / Ctrl+Y). Při rozkreslené čáře nebo křivce krok zpět odebere poslední bod, u rozkresleného tvaru ho zruší. Jinak vrací nakreslené prvky, přesuny, úpravy v paletě a v kótách, spojení, duplikace i mazání. Po dokončení skice se celá skica vrací jako jeden krok.

## Beta 0.46
- Skica: prvek (čáru, křivku i ostatní tvary) přesunete tažením – bez vybraného nástroje položte prst nebo myš na jeho obrys a táhněte. Posun se přichytává ke kroku mřížky. Druhý prst posun zruší.
- Paleta skici: u každého prvku tlačítko Duplikovat (kopie se vloží o 10 mm vedle, stejně jako Ctrl+D).
- Nový nástroj Spojit (J): klepněte na dvě otevřené čáry nebo křivky a jejich konce se propojí úsečkami do uzavřeného obrysu. Dvojí klepnutí na stejnou ji uzavře. Čáry zůstávají rovné a křivky zakřivené.
- Středy úseček: při kreslení se bod přichytí i ke středu čáry nebo strany obdélníku a střed se označí trojúhelníčkem. Bez nástroje se střed ukáže, když na něj najedete.

## Beta 0.45
- Skica: rozměr lze upravit přímo v kótě. Klepnutím na číslo kóty se otevře pole, Enter (nebo klepnutí jinam) změnu použije, Esc ji zruší. Funguje pro šířku a výšku obdélníku, průměr kružnice, poloměr i stranu mnohoúhelníku, osy elipsy, délku a šířku drážky a délky úseků čáry.
- Přichytávání k mřížce: poloměr kružnice, mnohoúhelníku a osy elipsy kreslené ze středu se zaokrouhlují na krok mřížky (dřív např. 9,899 mm při šikmém tahu). Bod přichycený k existujícímu bodu má přednost.
- Přichytávání k bodům má na dotykovém displeji větší dosah (16 px místo 10 px).
- Oprava: táhlo vysunutí přichytávalo ke kroku i při vypnutém přichytávání. Obdélník bez přichytávání se ukládal s chybou zaokrouhlení (23,499999…).

## Beta 0.44
- Skica: kreslení tažením. S vybraným nástrojem (obdélník, kružnice, elipsa, mnohoúhelník, drážka, čára, křivka) jeden prst nebo levé tlačítko myši kreslí: položení = první bod, puštění = druhý bod, tvar a kóty se průběžně překreslují. Klepání funguje dál. Dvěma prsty se pohled posouvá a přibližuje, druhý prst rozkreslený tvar zruší.
- Čára a křivka: každý tah přidá úsek, další tah navazuje na poslední bod. Dvojím klepnutím kreslení ukončíte (dosud jen Enter nebo pravé tlačítko).
- Křivka: v paletě volba Kreslit bod po bodu / od ruky. Od ruky se tah po puštění převede na hladkou křivku s několika body; když tah skončí u začátku, křivka se uzavře.

## Beta 0.43
- Horní lišta: nové tlačítko Vzhled přepíná automaticky (podle systému) → světlý → tmavý. Volba se pamatuje.
- Oprava: při kreslení čáry a křivky se rozkreslený tvar nezobrazoval, dokud se obrys neuzavřel (chyba od verze 0.35, nejvíc patrná na mobilu).

## Beta 0.42
- Skica: jemnější kóty – tenčí a průhlednější čáry, menší šipky a písmo, kóty blíž k tvaru.

## Beta 0.41
- Skica: kóty u všech prvků – obdélník (šířka a výška), kružnice (Ø), mnohoúhelník (R a délka strany), elipsa (obě osy), drážka (celková délka a šířka) a čáry (délka každého úseku). Kóty se ukazují i při kreslení. V paletě skici je lze vypnout volbou Zobrazit kóty.

## Beta 0.40
- Kostka pohledů: osy X, Y a Z vycházejí z rohu kostky a vyčnívají ven za její stěny, písmena jsou na jejich koncích. Kostka je o kus větší, aby se osy vešly.

## Beta 0.39
- Pracovní plocha: osy X (červená) a Y (zelená) vedou přes celou mřížku od kraje ke kraji, svislá osa Z se nekreslí. Počátek je malá kružnice místo kuličky.
- Kostka pohledů: osy jsou označené písmeny X, Y a Z v barvě osy.

## Beta 0.38
- Paleta skici, Drážka: nové pole R (rozteč středů zaoblení) vedle celkové délky L. Hodnoty jsou provázané (L = R + Š), změna jedné dopočítá druhou.

## Beta 0.37
- Skica, Drážka (režim Od konce ke konci, dřív Ze středu): první dvě klepnutí určují krajní body drážky, tedy celkovou délku, ne středy zaoblení. Třetí klepnutí určí šířku, zaoblení se vejde dovnitř.

## Beta 0.36
- Paleta skici, Drážka: místo středů obou oblouků (X1, Y1, X2, Y2) se zadává střed (X, Y), celková délka (L), šířka (Š) a natočení (∠). Při změně šířky zůstává celková délka zachovaná.

## Beta 0.35
- Skica: volba Kreslit z rohu / ze středu je u všech tvarů – obdélník, kružnice, elipsa, mnohoúhelník a drážka. Z rohu: tvar vyplní obdélník (u kružnice a mnohoúhelníku čtverec) mezi dvěma klepnutími. Ze středu: první klepnutí je střed. Volba se pamatuje pro každý nástroj zvlášť.

## Beta 0.34
- Skica, Obdélník: v paletě volba Kreslit z rohu / ze středu (první klepnutí určí střed, druhé roh).
- Skica, nový nástroj Vystřihnout (X): klepnete na uzavřený tvar a pak na
  - jiný uzavřený tvar (kružnici, obdélník, obrys naklikaný po bodech): ten se z tvaru vystřihne,
  - čáru (i lomenou přes více bodů): tvar se podél ní rozdělí a klepnutím zvolíte část, která se odstraní (Esc nechá obě).
  Výsledkem je obrys, jehož úsečky lze dál upravit v paletě.

## Beta 0.33
- Vycentrovat rozšířeno a přejmenováno na Zarovnat se třemi režimy:
  - Počátku: dosavadní vycentrování (X, Y, položení na podložku), beze změny.
  - Tělesu: pro každou osu zvolíte zarovnání začátků, středů nebo konců, případně přiložení za konec / před začátek (u osy Z položit navrch / dát pod), vybraná tělesa se zarovnají k vybranému tělesu.
  - Ploše: klepnete na plochu tělesa, které se má přesunout, a na cílovou plochu jiného tělesa; těleso se natočí a přisune tak, aby plochy dosedly (volitelně vystředit, otočit opačně, mezera). Dvě válcové plochy (válce, díry) se zarovnají do jedné osy.
- V režimu Plochy přibyla akce Zarovnat k… (lišta i nabídka), která rovnou předvybere zvolenou plochu.

## Beta 0.32
- Anglická verze: tlačítko CZ / EN v horní liště přepíná jazyk celé aplikace za běhu (pás nástrojů, dialogy, paleta skici, nabídky, hlášení, úvodní obrazovka, kostka pohledů). Volba se pamatuje; při prvním spuštění se jazyk řídí nastavením prohlížeče. V angličtině se čísla píší s desetinnou tečkou. Překlad je v souboru `js/i18n.js`.
- Šipky pro změnu rozměrů (základní tělesa, Vysunutí, Závit) mají stálou velikost na obrazovce a jsou menší (na dotykových zařízeních o něco větší, aby se daly chytit).
- Měřítko: manipulátor mění rozměr úměrně posunu ukazatele (v milimetrech) a stejně citlivě i při dalších taženích; dřív se změna s každým tažením násobila.

## Beta 0.31
- Samostatné tlačítko Upravit plochu odstraněno; vše s plochami je pod tlačítkem Plochy (G), které se přesunulo na jeho místo ve skupině Upravit. Po výběru stěny nabídne lišta Vysunout, Posunout plochu / Změnit průměr, Skicu z plochy, Prázdnou skicu a Závit. Dříve vytvořené úpravy ploch lze dál upravit dvojklikem na časové ose.

## Beta 0.30
- Vysunutí nabízí jen profily, které ještě nebyly vysunuté (už použitá skica se v nabídce neukáže; u skici s více profily zůstanou ty nepoužité). Když není co vysunout, aplikace poradí novou skicu nebo Vysunout z plochy.
- Režim Plochy: po výběru stěny se dole objeví lišta s akcemi (Vysunout, Posunout plochu / Změnit průměr, Skica z plochy, Prázdná skica, Závit), takže vše funguje i na mobilu bez pravého tlačítka.
- Nová akce Vysunout u rovinné plochy: obrys stěny se rovnou vysune (nové těleso, přidat nebo vyříznout) bez ruční práce se skicou. Při zrušení se pomocná skica zase smaže.
- Na dotykové obrazovce otevře podržení prstu na tělese nebo ploše stejnou nabídku jako pravé tlačítko.

## Beta 0.29
- Vysunutí: v dialogu je nové pole „Skica“, kterým vyberete libovolnou skicu, i takovou, která už byla použita a je skrytá. Skicu lze vybrat také klepnutím v Prohlížeči nebo na časové ose před spuštěním Vysunutí, případně klepnutím na její profil v pohledu.
- Bez výběru se nabídne nejnovější dosud nepoužitá skica (dřív vždy poslední vytvořená). Pokud má skica jediný uzavřený profil, vybere se rovnou.

## Beta 0.28
- Hrany těles se kreslí jemně (o odstín tmavší než těleso, poloprůhledně) místo téměř černé čáry. Výrazná barva zůstává jen u vybraného tělesa a pod kurzorem. Zaoblení se jako hrana nekreslí, čáry zůstávají jen na skutečných ostrých hranách.

## Beta 0.27
- Základní těleso Kvádr nahrazeno Krychlí: výchozí rozměry 30 × 30 × 30 mm a šipky ji ve výchozím stavu mění rovnoměrně, takže zůstane krychlí. Po vypnutí volby nebo ručním zadání rozměrů z ní lze dál udělat kvádr.

## Beta 0.26
- Měřítko: místo oranžových šipek stejný manipulátor jako u Přesunout a Otočit (v režimu měřítka). Kostičky na osách X, Y, Z mění velikost v dané ose, prostřední úchyt mění všechny osy najednou. Manipulátor stojí ve zvoleném středu změny, rozměry se přichytávají podle kroku mřížky a u kurzoru se ukazuje nový rozměr.

## Beta 0.25
- Oprava offline režimu: three.js (r128, licence MIT) je nově přímo v aplikaci ve složce `vendor/three` místo načítání z CDN. Service worker ho ukládá hned při instalaci, takže se aplikace spustí i bez internetu, také po aktualizaci (dřív se při každé nové verzi knihovna z mezipaměti smazala).
- Service worker: nová verze se aktivuje jen s úplnou mezipamětí (jinak zůstane funkční předchozí), stránka i soubory mají při pomalé síti časový limit 4 s a pak se použije uložená kopie. Písma mají vlastní trvalou mezipaměť.

## Beta 0.24
- Úvodní nabídka: u předchozích návrhů je náhled modelu (izometrický pohled). Náhled se vytvoří automaticky chvíli po každé změně návrhu; starší návrhy ho dostanou při prvním otevření.

## Beta 0.23
- Oznámení o nové verzi: když se za běhu stáhne aktualizace, objeví se lišta „Je k dispozici nová verze aplikace“ s tlačítky Obnovit / Později. Aplikace hledá aktualizace při návratu do popředí a každou půlhodinu.

## Beta 0.22
- Převzato z artefaktu SkicaCAD Beta 0.22: úvodní nabídka se zobrazí při každém spuštění, i když zatím nejsou žádné uložené návrhy (s textem, že se návrh uloží sám, jakmile začnete modelovat).
- PWA části (stahování souborů, instalace, service worker) zůstávají zachované.

## Beta 0.21
- Instalace jako aplikace v Androidu: service worker se registruje hned při otevření stránky (dřív až po načtení three.js), jeho instalace nespadne kvůli jednomu souboru a knihovny z CDN se ukládají až na pozadí. Manifest doplněn (display_override, dir) podle Filakalku.

## Beta 0.20
- Aplikace se vždy otevře s prázdnou plochou. Pokud jsou v prohlížeči uložené dřívější návrhy, zobrazí se úvodní nabídka: Nový návrh, Pokračovat v posledním návrhu a seznam předchozích návrhů (datum, počet kroků, mazání).
- Každý návrh se průběžně ukládá do knihovny v prohlížeči zvlášť (až 60 návrhů), prázdné návrhy se neukládají. Seznam je dostupný i přes Soubor › Moje návrhy.
- Dříve automaticky uložený návrh se při prvním spuštění přesune do knihovny.

## Beta 0.19
- Převzato z artefaktu SkicaCAD Beta 0.19, obsahuje:
  - Závit: začátek a konec závitu lze nastavit tažením šipek na válci (závit jen na části válce), volba „Měřit od“ spodního nebo horního konce.
  - Měřítko: oranžové šipky X, Y, Z pro změnu velikosti tažením (se zachováním poměru stran nebo jen v jedné ose).
  - Paleta skici: lze upravit všechny strany uzavřeného obrysu včetně uzavírací, změna délky tvar protáhne (obdélník zůstane obdélníkem).
  - Rovnoměrná změna velikosti tažením bodu obrysu nebo křivky a volba „Šipkami měnit rovnoměrně všechny rozměry“ u základních těles.
- PWA části (stahování souborů, instalace, service worker) zůstávají zachované.

## Beta 0.18
- Instalační tlačítko už nepotlačuje vlastní nabídku instalace v Chrome.

## Beta 0.17
- Tlačítko „Nainstalovat aplikaci“ v nabídce Soubor (u iOS návod).

## Beta 0.16
- Kvádr, válec, koule, kužel a anuloid: rozměry lze měnit tažením oranžových šipek přímo v pohledu (šířka, hloubka, výška, průměr, poloměry), během tažení se ukazuje aktuální rozměr.
- Polohu vkládaného tělesa lze posouvat manipulátorem stejně jako u Přesunout.

## Beta 0.15
- Po spuštění se už nenačítá ukázkový model, aplikace začíná prázdným návrhem. Ukázku lze načíst v nabídce Soubor.

## Beta 0.14
- Aplikace Beta 0.13 převedena na PWA: rozdělení do souborů, manifest, service worker (offline), ikony podle loga A.
- Ukládání projektu a exporty (STL, OBJ, ZIP) se stahují přímo v prohlížeči.
- Verze se bere z `version.js` (název, titulek, vytvářené soubory).
