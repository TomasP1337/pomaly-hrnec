// Celé recepty. Postupy jsou psané vlastními slovy, u převzatých vede odkaz na původní recept.
// Suroviny 'oddíl:název=množství': m maso a ryby, z ovoce a zelenina, l chlazené, o ostatní, d bývá doma, p až k podávání (nepočítá se do náplně hrnce)
// 'Nadpis|podrobnost'. p = LO, HI, STEAM; h = hodiny (u STEAM minuty); hi = hodiny na HI, když jde i rychleji
// br = opékání [°C, minuty, kroky]; put = co vložit; ev = [zbývá minut, co udělat]; thick = zahuštění varem bez poklice; pm = minuty práce předem

const CHEFS = {
  G: { n: 'GreenPan', by: 'oficiální recept GreenPan', note: 'Nastavení a čas jsou z knížky receptů GreenPan. Míry jsem převedl na gramy a tekutinu přidáváš až po vypnutí opékání, jak chce návod.', url: 'https://www.williams-sonoma.com/netstorage/pdf/GreenPan-SlowCooker-Recipe-Book.pdf' },
  J: { n: 'Jamie Oliver', by: 'podle Jamieho Olivera', note: 'Jamie recept napsal přímo pro pomalý hrnec a zkoušel ho v 6,5l. Čas je jeho, opékání je převedené z pánve do hrnce.' },
  P: { n: 'Zdeněk Pohlreich', by: 'podle Zdeňka Pohlreicha', note: 'Původní recept je na plotnu. Nastavení a čas pro pomalý hrnec dopočítala aplikace.' },
  R: { n: 'Gordon Ramsay', by: 'podle Gordona Ramsayho', note: 'Původní recept je do trouby. Nastavení a čas pro pomalý hrnec dopočítala aplikace.' },
  B: { n: 'BBC Good Food', by: 'podle BBC Good Food', note: 'Recept je napsaný přímo pro pomalý hrnec a čas je z něj. Opékání je převedené z pánve do hrnce.' },
  C: { n: 'Česká klasika', by: 'česká klasika', note: 'Běžný domácí recept s obvyklým časem pro pomalé hrnce.' },
  L: { n: 'Jednoduché', by: 'jednoduché jídlo', note: 'Běžný domácí recept s obvyklým časem pro pomalé hrnce.' }
};
const JO = 'https://www.jamieoliver.com/recipes/', PF = 'https://fresh.iprima.cz/';
const AISLE = { m: 'Maso a ryby', z: 'Ovoce a zelenina', l: 'Chlazené', o: 'Ostatní', p: 'K podávání', d: 'Nejspíš máš doma' };
const RG = ['Hovězí', 'Vepřové a králík', 'Kuře a drůbež', 'Polévky a vývary', 'Luštěniny a bez masa', 'Přílohy', 'Sladké', 'Na páře a ryby'];
const SKROB = 'zamíchej škrob rozmíchaný ve dvou lžících studené vody';

const REC = [
  // ---------- GreenPan ----------
  { id: 'g-ragu', n: 'Hovězí ragú na víně s bramborami', c: 'G', g: 0, k: ['hovkostky', 'brambory', 'mrkev', 'zampiony'], rx: 'ragu|beef stew', serv: 8, p: 'LO', h: 8, pm: 30,
    ing: 'm:hovězí plec nebo krk=900 g;z:malé brambory=450 g;z:žampiony=225 g;z:mrkev=3 ks;z:cibule=1 ks;z:petrželka=0,5 svazku;o:červené víno=240 ml;o:hovězí vývar=480 ml;o:rajčatový protlak=60 g;d:hladká mouka=40 g;d:olej=3 lžíce;d:tymián=3 snítky;d:bobkový list=2 ks;d:sůl;d:pepř',
    prep: ['Nakrájej maso na kostky 4 cm|Osuš je, osol, opepři a obal v polovině mouky.', 'Nakrájej zeleninu|Brambory a žampiony rozpul, mrkev na kusy 2 až 3 cm, cibuli na kostky.'],
    br: [205, 20, ['Opeč maso po částech|Asi 3 minuty z každé strany. Hotové dávej na talíř.', 'Opeč zeleninu s protlakem 3 minuty|Zapraš ji zbytkem mouky a zamíchej.']],
    put: ['Vrať maso a přilij víno s vývarem|Přidej tymián a bobkový list a zamíchej.'], fin: ['Vyndej bylinky a posyp petrželkou'], thick: 'Když chceš hustší omáčku' },
  { id: 'g-pecene', n: 'Dušená hovězí pečeně s kořenovou zeleninou', c: 'G', g: 0, k: ['hovcelek', 'korenova', 'brambory', 'mrkev'], rx: 'pot roast|hovez\\w* pecen\\w*', serv: 6, fix: 1, p: 'LO', h: 8, pm: 30,
    ing: 'm:hovězí plec v celku=1800 g;z:mrkev a pastinák=700 g;z:malé červené brambory=450 g;z:cibule=1 ks;z:česnek=6 stroužků;o:červené víno=360 ml;o:kuřecí vývar=240 ml;o:rajčatový protlak=1 lžíce;d:vinný ocet=1 lžíce;d:rozmarýn=2 snítky;d:tymián=3 snítky;d:bobkový list=2 ks;d:máslo=30 g;d:hladká mouka=2 lžíce;d:olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Rozkroj maso na dva stejné kusy|Osuš je, osol a opepři.', 'Nakrájej zeleninu na kusy 5 cm|Dej ji do lednice, přijde do hrnce až v půlce.'],
    br: [205, 15, ['Opeč oba kusy masa ze všech stran|Jeden po druhém, pak je dej na talíř.', 'Opeč cibuli s česnekem 3 minuty|Přidej protlak a míchej ještě 2 minuty.']],
    put: ['Přilij víno, vývar a ocet|Seškrábni dřevěnou vařečkou, co se připeklo.', 'Vrať maso a přidej bylinky'], ev: [[240, 'otoč maso a přidej zeleninu s bramborami']],
    fin: ['Vyndej maso a zeleninu na talíř', 'Zahusti omáčku|Rozmačkej máslo s moukou a po kouscích ho vmíchej do vroucí šťávy.'], thick: 'Aby omáčka zhoustla', thickAt: 1 },
  { id: 'g-zebra', n: 'Hovězí žebra na červeném víně', c: 'G', g: 0, k: ['hovzebra'], rx: 'short ribs', serv: 6, p: 'LO', h: 7, pm: 30,
    ing: 'm:hovězí žebra s kostí=2000 g;z:česnek=6 stroužků;z:cibule=1 ks;z:řapíkatý celer=3 ks;z:mrkev=2 ks;z:petrželka=1 svazek;o:suché červené víno=480 ml;o:hovězí vývar=720 ml;o:rajčatový protlak=3 lžíce;d:vinný ocet=2 lžíce;d:tymián=4 snítky;d:bobkový list=2 ks;d:olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Osuš, osol a opepři žebra', 'Nakrájej zeleninu na kostky'],
    br: [205, 20, ['Opeč žebra po částech dohněda', 'Opeč zeleninu s protlakem|Než protlak ztmavne, pár minut.']],
    put: ['Přilij víno, ocet a vývar', 'Vrať žebra a přidej bylinky'], fin: ['Vyndej žebra a seber z omáčky tuk', 'Přelij žebra omáčkou a posyp petrželkou'] },
  { id: 'g-cassoulet', n: 'Cassoulet, francouzské fazole s masem', c: 'G', g: 4, k: ['fazsuch', 'stehna', 'plec', 'klobasa'], rx: 'cassoulet|kasule', serv: 6, p: 'HI', h: 6, pm: 50, safe: 74, note: 'Knížka fazole nenamáčí. Tady je kvůli bezpečnosti nejdřív namočíš a převaříš.',
    ing: 'm:kuřecí stehna celá=3 ks;m:bílé klobásy=3 ks;m:vepřová plec=450 g;m:slanina v celku=170 g;z:cibule=1 ks;z:mrkev=2 ks;z:česnek=4 stroužky;z:petrželka=0,5 svazku;o:suché bílé fazole=225 g;o:krájená rajčata v plechovce=400 g;o:kuřecí vývar=950 ml;d:vinný ocet=2 lžíce;d:tymián=4 snítky;d:bobkový list=2 ks;d:olivový olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Večer předem namoč fazole', 'Slij vodu a fazole povař na plotně|V čerstvé vodě, prudce 30 minut. Vodu zase slij.', 'Nakrájej maso a zeleninu|Stehna rozděl v kloubu, plec na kostky 5 cm.'],
    br: [205, 20, ['Opeč kuře ze všech stran', 'Opeč klobásy a dej je ke kuřeti']],
    put: ['Vlož fazole, zeleninu, rajčata a bylinky|Přilij vývar a ocet a zamíchej.', 'Vlož všechno maso|Musí být ponořené, případně dolij vodu.'], fin: ['Ochutnej, dosol a posyp petrželkou'] },
  { id: 'g-knedlicky', n: 'Kuřecí polévka s nadýchanými noky', c: 'G', g: 3, k: ['stehnarizky', 'mrkev'], rx: 'dumplings|polevk\\w* s nok\\w*|noky', serv: 8, p: 'LO', h: 5, pm: 30, safe: 74,
    ing: 'm:kuřecí stehna bez kosti a kůže=8 ks;z:řapíkatý celer=2 ks;z:mrkev=2 ks;z:cibule=1 ks;z:česnek=3 stroužky;o:kuřecí vývar=950 ml;o:rajčatový protlak=1 lžíce;l:mléko=240 ml;l:máslo=60 g;d:hladká mouka=280 g;d:prášek do pečiva=1 lžíce;d:vinný ocet=1 lžíce;d:tymián=2 snítky;d:bobkový list=2 ks;d:olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Osuš, osol a opepři stehna', 'Nakrájej zeleninu nadrobno', 'Odlož si 30 g mouky na zahuštění|Zbytek bude na noky.'],
    br: [175, 20, ['Opeč stehna dozlatova|4 minuty z první strany, 2 z druhé. Dej je na talíř.', 'Opeč zeleninu 3 minuty|Přidej česnek s protlakem a pak odloženou mouku.']],
    put: ['Po troškách vmíchej vývar a ocet|Míchej, ať se neudělají hrudky.', 'Vrať kuře a přidej bylinky'],
    ev: [[120, 'přidej noky|Těsně předtím smíchej mouku, prášek do pečiva a sůl s mlékem a rozpuštěným máslem. Těsto dávej do polévky po lžících.']], fin: ['Roztrhej kuře vidličkou a vyndej bobkový list'] },
  { id: 'g-tagine', n: 'Kuřecí tažín s dýní a meruňkami', c: 'G', g: 2, k: ['stehna', 'dyne'], rx: 'taz?in\\w*|tagin\\w*', serv: 8, p: 'LO', h: 4, pm: 25, safe: 74,
    ing: 'm:malá kuřecí stehna s kostí=8 ks;z:menší máslová dýně=800 g;z:červená cibule=1 ks;z:česnek=6 stroužků;z:zázvor=20 g;z:citron=1 ks;z:petrželka=0,5 svazku;o:sušené meruňky=150 g;o:kuřecí vývar=480 ml;o:kurkuma=1,5 lžičky;d:uzená paprika=2 lžičky;d:římský kmín=1 lžička;d:skořice celá=1 ks;d:mletý hřebíček=1 špetka;d:olej=2 lžíce;d:sůl;d:pepř;p:kuskus=300 g;p:mandlové plátky=40 g',
    prep: ['Osuš, osol a opepři stehna', 'Nakrájej dýni na měsíčky 2,5 cm|Cibuli, česnek a zázvor nadrobno, meruňky rozpul.'],
    br: [205, 20, ['Opeč stehna kůží dolů 5 minut|Po částech, pak je dej na talíř.', 'Opeč dýni, meruňky, cibuli, zázvor a česnek|Asi 5 minut, nakonec vmíchej koření.']],
    put: ['Přilij vývar a šťávu z půlky citronu|Dýni rovnoměrně rozhrň po dně.', 'Polož na ni kuře kůží nahoru'], fin: ['Dochuť citronem a posyp petrželkou|Podávej s kuskusem a mandlemi.'] },
  { id: 'g-cina', n: 'Trhané vepřové po čínsku', c: 'G', g: 1, k: ['plec'], rx: 'cinsk\\w*( veprov\\w*)?|bbq', serv: 10, fix: 1, p: 'HI', h: 5, pm: 30, safe: 63,
    ing: 'm:vepřová plec bez kosti=2000 g;z:jarní cibulka=6 ks;z:zázvor=1 lžíce;z:česnek=5 stroužků;o:omáčka hoisin=2 lžíce;o:rýžové víno nebo suché sherry=2 lžíce;o:rýžový ocet=2 lžíce;o:sezamový olej=1 lžíce;o:koření pěti vůní=1 lžička;d:sójová omáčka=4 lžíce;d:med=2 lžíce;d:olej=2 lžíce;p:rýže nebo housky',
    prep: ['Rozkroj maso na dva kusy a odřízni tuk', 'Nakrájej cibulku|Bílé části na kousky, zelené najemno a stranou.'],
    br: [175, 20, ['Opeč maso ze všech stran dozlatova|Dej ho na talíř.', 'Opeč bílou cibulku, zázvor a česnek minutu']],
    put: ['Smíchej v nádobě všechny omáčky, med, koření a 120 ml vody', 'Vrať maso a obal ho v omáčce'], fin: ['Vyndej maso a roztrhej ho vidličkami', 'Vrať maso do omáčky a přidej zelenou cibulku'], thick: 'Nech omáčku zhoustnout, maso měj zatím venku', thickAt: 1 },
  { id: 'g-coq', n: 'Coq au vin, kuře na víně', c: 'G', g: 2, k: ['stehna', 'zampiony', 'mrkev'], rx: 'coq( au vin)?|kure na vin\\w*', serv: 6, p: 'LO', h: 5, pm: 30, safe: 74,
    ing: 'm:kuřecí stehna s kostí=8 ks;m:slanina=120 g;z:malé cibulky=150 g;z:česnek=4 stroužky;z:mrkev=4 ks;z:žampiony=200 g;z:petrželka=0,5 svazku;o:suché červené víno=360 ml;o:kuřecí vývar=240 ml;o:rajčatový protlak=2 lžíce;d:tymián=5 snítek;d:bobkový list=2 ks;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Osuš, osol a opepři kuře', 'Nakrájej zeleninu a slaninu'],
    br: [175, 20, ['Opeč slaninu dokřupava|5 minut. Dej ji do lednice, přijde nahoru na konci.', 'Opeč kuře po částech|4 minuty z každé strany, pak na talíř.']],
    put: ['Vlož zeleninu, protlak, tymián, víno a vývar|Zamíchej a osol.', 'Polož nahoru kuře a bobkový list'], fin: ['Vyndej bylinky, posyp slaninou a petrželkou|Hodí se k němu kaše nebo pečené brambory.'], thick: 'Když je omáčka řídká' },
  { id: 'g-maroko', n: 'Marocké kuře s olivami a citronem', c: 'G', g: 2, k: ['stehnarizky'], rx: 'marock\\w*( kur\\w*)?', serv: 6, p: 'HI', h: 2.5, pm: 25, safe: 74,
    ing: 'm:kuřecí stehna bez kosti a kůže=900 g;z:červená cibule=1 ks;z:česnek=3 stroužky;z:citron=0,5 ks;z:koriandr=1 hrst;z:máta=1 hrst;o:olivy bez pecky=150 g;o:rozinky=75 g;o:kuřecí vývar=240 ml;o:kurkuma=1 lžička;d:uzená paprika=1 lžička;d:římský kmín=1 lžička;d:mletý zázvor=1 lžička;d:skořice celá=2 ks;d:olivový olej=2 lžíce;d:sůl;d:pepř;p:kuskus nebo rýže',
    prep: ['Osuš, osol a opepři kuře', 'Nakrájej cibuli a česnek, citron na tenká kolečka'],
    br: [205, 20, ['Opeč kuře po částech|4 minuty z první strany, 2 z druhé. Dej ho na talíř.', 'Opeč cibuli 3 minuty|Přidej česnek a koření a minutu míchej.']],
    put: ['Vrať kuře a obal ho v koření', 'Navrch dej olivy, rozinky a citron|Zalij vývarem.'], fin: ['Posyp bylinkami a podávej s kuskusem'] },
  { id: 'g-puding', n: 'Jablečná žemlovka z croissantů', c: 'G', g: 6, k: [], rx: 'zemlovk\\w*|bread pudding', serv: 8, p: 'LO', h: 3.5, pm: 35,
    ing: 'z:pevná jablka=3 ks;l:mléko=480 ml;l:smetana ke šlehání=240 ml;l:vejce=6 ks;l:máslo=30 g;o:croissanty ze včerejška=7 ks;o:rozinky=75 g;o:třtinový cukr=200 g;d:skořice=1 lžička;d:vanilkový extrakt=1 lžička;d:mletý kardamom=0,5 lžičky;d:sůl=1 špetka;p:vanilková zmrzlina;p:ořechy',
    prep: ['Nakrájej croissanty a jablka na kostky', 'Rozšlehej mléko, smetanu, vejce, cukr, máslo a koření'],
    put: ['Vlož croissanty, jablka a rozinky', 'Zalij je a zamíchej|Nech 20 minut nasáknout a urovnej povrch.'], fin: ['Píchni doprostřed nožem|Má vyjít čistý. Když je uvnitř tekutina, přidej 30 minut.', 'Podávej teplé'] },
  { id: 'g-sneci', n: 'Skořicoví šneci s pomerančem', c: 'G', g: 6, k: [], rx: '(skoric\\w* )?sne(k|c)\\w*', serv: 10, fix: 1, p: 'HI', h: 2, pm: 40,
    ing: 'l:máslo=115 g;l:mléko=3 lžíce;z:pomeranč=1 ks;o:sušené droždí=1 lžíce;d:hladká mouka=440 g;d:med=80 g;d:cukr=100 g;d:hnědý cukr=100 g;d:skořice=1 lžíce;d:muškátový oříšek=0,5 lžičky;d:sůl=1 lžička;d:moučkový cukr=300 g',
    prep: ['Vymaž nádobu máslem a vlož papír na pečení', 'Zadělej těsto|Smíchej 240 ml vlažné vody, droždí a med, po 5 minutách mouku a sůl. Hněť 5 minut.', 'Smíchej náplň|Zbylé máslo, oba cukry a koření.', 'Vyválej těsto na 25 × 35 cm, potři a sroluj|Nakrájej na 10 šneků.'],
    put: ['Rozlož šneky řezem nahoru'], fin: ['Vyndej je i s papírem a nech vychladnout', 'Polij polevou|Moučkový cukr, 2 lžíce pomerančové šťávy, kůra a mléko.'] },
  { id: 'g-salat', n: 'Salát s tuňákem, vejci a fazolkami', c: 'G', g: 7, k: ['brambory', 'vejce', 'fazolky'], rx: 'nicois\\w*|salat s tunak\\w*|tunak\\w*', serv: 6, p: 'STEAM', h: 45, pm: 20, safe: 63,
    ing: 'm:steaky z tuňáka=700 g;z:malé brambory=450 g;z:zelené fazolky=340 g;z:cherry rajčata=300 g;z:červená cibule=1 ks;z:listový salát=1 ks;z:bazalka=1 hrst;l:vejce=6 ks;o:černé olivy=150 g;d:dijonská hořčice=1,5 lžíce;d:česnek=3 stroužky;d:vinný ocet=1,5 lžíce;d:olivový olej=7 lžic;d:sůl;d:pepř',
    prep: ['Větší brambory rozpul, fazolkám odřízni konce', 'Smíchej zálivku|Hořčice, česnek, ocet, olej, sůl a pepř.'],
    put: ['Polož na rošt brambory'], ev: [[20, 'vyndej brambory a dej na rošt vejce|Dolij vodu, když jí ubylo.'], [8, 'vyndej vejce do studené vody a dej na rošt fazolky, na ně tuňáka']], fin: ['Oloupej vejce a tuňáka natrhej', 'Promíchej všechno se zálivkou a dej na salát'] },

  // ---------- Jamie Oliver: psané pro pomalý hrnec ----------
  { id: 'j-chilli', n: 'Chilli con carne z hovězího', c: 'J', g: 0, k: ['hovkostky', 'fazkons', 'rajcata'], rx: 'chil+i( con carne)?|cili', url: JO + 'beef/slow-cooker-chilli-con-carne/', serv: 6, p: 'LO', h: 8, pm: 25,
    ing: 'm:hovězí hrudí=1000 g;z:cibule, mrkev a celer nadrobno=500 g;o:loupaná rajčata v plechovce=800 g;o:černé fazole v plechovce=800 g;o:hovězí vývar=500 ml;d:římský kmín=1 lžička;d:semínka koriandru=1 lžička;d:chilli=1 lžička;d:bobkový list=2 ks;d:hladká mouka=1 lžíce;d:olivový olej=1 lžíce;d:sůl;p:zakysaná smetana=150 g',
    prep: ['Nakrájej maso na kostky 2 až 3 cm', 'Rozdrť koření se solí a moukou|Maso v tom obal.'], br: [205, 15, ['Opékej maso 10 minut dohněda|Radši na dvě části.']],
    put: ['Přidej rajčata a rozmačkej je', 'Přidej zeleninu, fazole i s nálevem a vývar|Zamíchej.'], fin: ['Podávej se zakysanou smetanou'] },
  { id: 'j-hovezi', n: 'Trhané hovězí hrudí v rajčatech', c: 'J', g: 0, k: ['hovcelek', 'rajcata'], rx: 'trhan\\w* hovez\\w*|hrud\\w*', url: JO + 'beef/slow-cooker-beef', serv: 6, fix: 1, p: 'LO', h: 8, pm: 15,
    ing: 'm:rolované hovězí hrudí=1500 g;z:červená cibule=2 ks;z:mrkev=2 ks;z:řapíkatý celer=2 ks;z:česnek=1 palička;o:rajčatová passata=690 g;o:hovězí vývar=500 ml;d:hnědý cukr=2 lžíce;d:sladká paprika=2 lžíce;d:tymián a rozmarýn=6 snítek;d:olivový olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej zeleninu nahrubo|Česnek jen rozpul napříč.', 'Potři maso olejem, paprikou, solí a pepřem'],
    put: ['Vlož zeleninu, česnek a bylinky', 'Přilij passatu a vývar, vmíchej cukr', 'Polož maso na zeleninu'], fin: ['Vyndej maso a roztrhej ho', 'Přeceď omáčku a maso do ní vrať'] },
  { id: 'j-kari', n: 'Hovězí kari s kokosovým mlékem', c: 'J', g: 0, k: ['hovkostky', 'paprika'], rx: '(hovez\\w* )?(kari|curry)', url: JO + 'beef/slow-cooker-beef-curry', serv: 4, p: 'LO', h: 8, hi: 3, pm: 20,
    ing: 'm:hovězí na kostky=500 g;z:cibule=1 ks;z:česnek=2 stroužky;z:zázvor=20 g;z:papriky=2 ks;z:cherry rajčata=100 g;z:koriandr=0,5 svazku;o:kari pasta=90 g;o:kokosové mléko=200 ml;d:olivový olej=2 lžíce;d:sůl;d:pepř;p:rýže=300 g',
    prep: ['Nasekej cibuli, česnek, zázvor a stonky koriandru', 'Nakrájej papriky a rozpul rajčata'], br: [205, 15, ['Opékej maso 5 minut', 'Přidej zeleninu a kari pastu, míchej 2 minuty']],
    put: ['Přilij asi 200 ml vody|Maso má být zakryté.'], fin: ['Vmíchej kokosové mléko', 'Posyp koriandrem a podávej s rýží'] },
  { id: 'j-kure', n: 'Kuře se zeleninou a citronem', c: 'J', g: 2, k: ['stehna', 'brambory', 'mrkev', 'korenova'], rx: '', url: JO + 'chicken/slow-cooker-chicken', serv: 4, p: 'LO', h: 8, hi: 4, pm: 25, safe: 74,
    ing: 'm:kuřecí stehna a paličky=1000 g;z:malé brambory=750 g;z:řapíkatý celer=2 ks;z:malé mrkve=4 ks;z:pastinák=2 ks;z:červená cibule=1 ks;z:česnek=1 palička;z:citron=1 ks;d:rozmarýn, tymián=5 snítek;d:olivový olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej zeleninu na velké kusy|Loupat ji nemusíš, jen umýt. Větší brambory rozpul.', 'Promíchej kuře s olejem, solí a pepřem'], br: [205, 15, ['Opékej kuře s rozpůleným citronem 10 minut|Obracej, ať zezlátne. Dej ho na talíř.']],
    put: ['Vlož dolů všechnu zeleninu s bylinkami', 'Polož na ni kuře a přilij 200 ml horké vody'], fin: ['Podávej se zeleninou a šťávou ze dna'] },
  { id: 'j-klobasy', n: 'Klobásový hrnec s bílými fazolemi', c: 'J', g: 1, k: ['klobasa', 'fazkons', 'mrkev'], rx: 'klobas\\w* (hrn\\w*|gulas\\w*)', url: JO + 'sausage/slow-cooker-sausage-casserole/', serv: 9, p: 'LO', h: 8, pm: 25, safe: 71,
    ing: 'm:syrové vepřové klobásy=12 ks;z:cibule=4 ks;z:mrkev=4 ks;z:pórek=4 ks;z:šalvěj=1 svazek;o:bílé fazole v plechovce=1600 g;o:loupaná rajčata v plechovce=800 g;o:Marmite nebo sójová omáčka=1 lžíce;d:hořčice=2 lžíce;d:olivový olej=2 lžíce;d:pepř;p:bramborová kaše',
    prep: ['Vymačkej klobásy ze střívek na kuličky', 'Nakrájej zeleninu|Cibuli nadrobno, mrkev a pórek na kolečka 2 až 3 cm.'], br: [175, 15, ['Opeč listy šalvěje 2 minuty a schovej je', 'Opeč kuličky dozlatova|Nakonec vmíchej Marmite a hořčici.']],
    put: ['Přidej zeleninu a fazole i s nálevem', 'Přidej rajčata, rozmačkej je a dolij vodu|Na 8 porcí asi 350 ml.'], fin: ['Posyp křupavou šalvějí'] },
  { id: 'j-zeli', n: 'Červené zelí s jablky', c: 'J', g: 5, k: ['zeli'], rx: 'cerven\\w* zel\\w*', url: JO + 'christmas/slow-cooker-red-cabbage/', serv: 9, p: 'LO', h: 3, pm: 15,
    ing: 'z:červené zelí=1000 g;z:červená cibule=1 ks;z:jablka=4 ks;z:mandarinka=1 ks;l:máslo=25 g;d:červený vinný ocet=75 ml;d:cukr=2 lžíce;d:fenyklová semínka=1 lžička;d:perníkové koření=1 lžička;d:rozmarýn=2 snítky;d:sůl;d:pepř',
    prep: ['Nakrouhej zelí a cibuli najemno', 'Oloupej jablka a nakrájej je na kostky'], put: ['Vlož zelí, cibuli, jablka, cukr a koření', 'Přidej kůru a šťávu z mandarinky, máslo a ocet|Zamíchej.'], fin: ['Ochutnej, dosol nebo doslaď'] },
  { id: 'j-kruta', n: 'Krůtí prsa v celku s omáčkou', c: 'J', g: 2, k: ['kruta'], rx: 'krut\\w* prs\\w*|krut\\w* v celku', url: JO + 'turkey/slow-cooker-turkey-crown', serv: 8, fix: 1, p: 'HI', h: 4, pm: 25, safe: 74,
    ing: 'm:krůtí prsa s kostí a kůží=1750 g;z:mandarinka=1 ks;z:řapíkatý celer=2 ks;z:mrkev=2 ks;z:cibule=1 ks;z:česnek=1 palička;l:máslo=50 g;o:bílé víno nebo jablečný džus=175 ml;o:kuřecí vývar=500 ml;d:šalvěj a rozmarýn=6 snítek;d:hřebíček=3 ks;d:badyán=1 ks;d:skořice celá=0,5 ks;d:olivový olej=1 lžíce;d:škrob=2 lžíce;d:sůl;d:pepř',
    prep: ['Smíchej máslo s nasekanými bylinkami a mandarinkovou kůrou|Vetři ho pod kůži.', 'Nakrájej zeleninu nahrubo', 'Potři maso olejem, solí a pepřem'],
    put: ['Vlož dolů zeleninu, víno, vývar a koření', 'Polož maso kůží nahoru'], fin: ['Nech maso 15 minut odpočinout', 'Přeceď šťávu a na plotně ji zahusti škrobem'] },

  // ---------- BBC Good Food: psané pro pomalý hrnec ----------
  { id: 'b-masala', n: 'Kuře tikka masala', c: 'B', g: 2, k: ['stehnarizky', 'rajcata'], rx: '(kur\\w* )?(na )?(tikka|tika|tiki)?( )?mas+al\\w*( (s )?kur\\w*)?|(kur\\w* )?tik+a|kur\\w* (na )?(kari|curry)|(kari|curry) (s )?kur\\w*|butter chicken', url: 'https://bbcgoodfoodme.com/recipes/slow-cooker-chicken-tikka-masala', serv: 4, p: 'LO', h: 6, hi: 4, pm: 25, safe: 74, note: 'Náhradu za pastu doplnila aplikace, v původním receptu není.',
    ing: 'm:kuřecí stehna bez kosti a kůže=900 g;z:cibule=1 ks;z:česnek=2 stroužky;z:zázvor=20 g;z:koriandr=1 hrst;l:smetana ke šlehání=100 ml;o:pasta tikka masala=3 lžíce;o:rajčatová passata=500 g;o:rajčatový protlak=1 lžíce;o:kardamom celý=5 ks;d:skořice celá=1 ks;d:ocet=1 lžíce;d:hnědý cukr=1 lžíce;d:olej=2 lžíce;d:sůl;d:pepř;p:rýže basmati=300 g;p:limetka;p:placky naan',
    prep: ['Rozkroj každé stehno na 3 kusy|Osuš je, osol a opepři.', 'Nakrájej cibuli, česnek a zázvor nadrobno', 'Nemáš pastu? Smíchej si koření|2 lžíce garam masaly, lžíci sladké papriky, lžičku kurkumy a 2 lžíce oleje.'],
    br: [205, 20, ['Opeč kuře dohněda|Na dvě části, ať se nedusí. Hotové dej na talíř.', 'Opékej cibuli, česnek a zázvor 3 minuty|Míchej, ať se česnek nepřipálí.']],
    put: ['Vlož pastu, passatu, protlak, ocet a cukr|Seškrábni dřevěnou vařečkou, co se připeklo.', 'Vrať kuře, přidej skořici a kardamom a zamíchej'], ev: [[15, 'vmíchej smetanu']], fin: ['Vyndej skořici a kardamom', 'Ochutnej a dolaď solí, cukrem nebo octem', 'Posyp koriandrem a podávej s rýží'], thick: 'Když je omáčka řídká' },

  // ---------- Pohlreich, Ramsay ----------
  { id: 'p-hovezi', n: 'Dušené hovězí se zeleninou', c: 'P', g: 0, k: ['hovkostky', 'brambory', 'paprika', 'rajcata'], rx: 'dusen\\w* hovez\\w*', url: PF + 'recepty/dusene-hovezi-se-zeleninou-z-jednoho-hrnce-podle-zdenka-pohlreicha', serv: 4, p: 'LO', h: 8, hi: 5, pm: 20,
    ing: 'm:hovězí kýta nebo kližka=750 g;z:brambory=3 ks;z:mrkev=1 ks;z:paprika=1 ks;z:cibule=1 ks;o:loupaná rajčata v plechovce=400 g;d:hladká mouka=2 lžíce;d:bobkový list=2 ks;d:olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Nakrájej maso na kostky, osol, opepři a obal v mouce', 'Nakrájej zeleninu na menší kostky|Cibuli nadrobno.'], br: [205, 20, ['Opeč cibuli dozlatova', 'Přidej maso a opeč ho']],
    put: ['Přidej brambory, mrkev a bobkový list', 'Zalij rajčaty a 150 ml vody'], ev: [[90, 'přidej papriku']], fin: ['Dochuť solí a pepřem'] },
  { id: 'p-krkovice', n: 'Dušená krkovice s rajčaty a hráškem', c: 'P', g: 1, k: ['krkovice', 'mrkev', 'hrasek', 'rajcata'], rx: 'dusen\\w* krkov\\w*', url: PF + 'recepty/dusena-veprova-krkovice-se-zeleninou-z-jednoho-hrnce', serv: 5, p: 'LO', h: 7, hi: 4, pm: 20, note: 'Zdroj sám doporučuje pomalý hrnec na 4 až 8 hodin.',
    ing: 'm:vepřová krkovice=1200 g;z:mrkev=2 ks;z:česnek=2 stroužky;o:loupaná rajčata v plechovce=800 g;o:mražený hrášek=200 g;d:tymián=2 snítky;d:olivový olej=3 lžíce;d:sůl;d:pepř;p:chléb nebo brambory',
    prep: ['Nakrájej maso na plátky 3 cm a ty na větší kusy|Osol a opepři.', 'Nakrájej mrkev šikmo na plátky'], br: [205, 20, ['Opeč maso 3 minuty z každé strany', 'Přidej na minutu nakrájený česnek']],
    put: ['Přidej mrkev, rajčata a tymián'], ev: [[30, 'přidej hrášek']], fin: ['Podávej s chlebem nebo brambory'] },
  { id: 'p-burg', n: 'Hovězí po burgundsku', c: 'P', g: 0, k: ['hovkostky', 'zampiony', 'mrkev'], rx: 'burgund\\w*|bourguignon|hovez\\w* na vin\\w*', url: PF + 'hovezi-bourguignon-0', serv: 5, p: 'LO', h: 8, hi: 5, pm: 40,
    ing: 'm:hovězí kýta=1000 g;m:slanina=150 g;z:cibule=1 ks;z:mrkev=1 ks;z:žampiony=250 g;z:petrželka=1 hrst;o:červené víno=500 ml;o:malé nakládané cibulky=10 ks;o:koňak=50 ml;l:máslo=2 lžíce;d:olivový olej=2 lžíce;d:majoránka=1 lžička;d:rozmarýn=2 snítky;d:tymián=4 snítky;d:bobkový list=2 ks;d:celý pepř=4 ks;d:sůl',
    prep: ['Den předem naložíš maso|Velké kusy masa, cibuli, mrkev a bylinky zalij vínem a dej do lednice.', 'Slij víno do misky a maso osuš|Osol ho a opepři.'],
    br: [205, 25, ['Opeč slaninu, cibulky a zeleninu z marinády|Dej je na talíř.', 'Opeč maso dohněda|Moc ho nemíchej.']],
    put: ['Vrať zeleninu a přilij víno'], fin: ['Osmaž na pánvi žampiony na másle|Přilij koňak mimo plamen a nech ho vyvařit.', 'Vmíchej žampiony a posyp petrželkou'] },
  { id: 'p-kralik', n: 'Králičí stehna na dijonské hořčici', c: 'P', g: 1, k: ['kralik'], rx: 'kral\\w*( steh\\w*)?( na \\w+)?', url: PF + 'recepty/kralici-stehna-na-dijonske-horcici', serv: 2, p: 'LO', h: 6, hi: 3.5, pm: 25, safe: 71, note: 'Zdroj neuvádí množství všech surovin, doplnila je aplikace.',
    ing: 'm:králičí stehna=2 ks;z:řapíkatý celer=1 ks;z:mrkev=1 ks;z:šalotka=2 ks;z:pórek=0,5 ks;z:česnek=1 stroužek;o:bílé víno=100 ml;o:kuřecí vývar=250 ml;l:smetana ke šlehání=50 ml;l:máslo=30 g;d:dijonská hořčice=2 lžíce;d:rozmarýn=1 snítka;d:škrob=1 lžíce;d:olej=1 lžíce;d:sůl;d:pepř',
    prep: ['Osol a opepři stehna', 'Nakrájej zeleninu na kostičky'], br: [175, 20, ['Opeč stehna dozlatova|Dej je na talíř.', 'Opeč zeleninu doměkka']],
    put: ['Vrať stehna a přidej rozmarýn', 'Přilij víno a vývar'], ev: [[30, SKROB]], fin: ['Vyndej maso a omáčku přeceď', 'Vmíchej hořčici, smetanu a máslo|Podávej s bramborem nebo těstovinami.'] },
  { id: 'r-zebra', n: 'Hovězí žebra se slaninou a žampiony', c: 'R', g: 0, k: ['hovzebra', 'zampiony'], rx: '', url: 'https://www.gordonramsay.com/gr/recipes/slow-cooked-beef-short-ribs/', serv: 4, p: 'LO', h: 8, hi: 5, pm: 40, note: 'Vína a vývaru je méně než v původním receptu, protože se v hrnci neodpaří.',
    ing: 'm:masitá hovězí žebra=6 ks;m:pancetta nebo slanina=150 g;z:česnek=1 palička;z:malé žampiony=250 g;z:petrželka=1 hrst;o:červené víno=400 ml;o:hovězí vývar=400 ml;o:rajčatový protlak=1 lžíce;d:olivový olej=2 lžíce;d:sůl;d:pepř',
    prep: ['Svař víno na plotně na polovinu', 'Osol a opepři žebra, česnek rozpul napříč'], br: [205, 25, ['Opékej žebra 10 až 15 minut dohněda', 'Přidej česnek řezem dolů a protlak|Míchej minutu.']],
    put: ['Přilij svařené víno a vývar'], fin: ['Osmaž na pánvi slaninu a žampiony', 'Vymačkej česnek do omáčky a seber tuk', 'Přelij žebra omáčkou, navrch slaninu a houby'] },

  // ---------- Česká klasika ----------
  { id: 'c-gulas', n: 'Hovězí guláš', c: 'C', g: 0, k: ['hovkostky', 'cibule'], rx: '(hovez\\w* )?gulas\\w*', serv: 4, p: 'LO', h: 8, hi: 5, pm: 30,
    ing: 'm:hovězí kližka=800 g;z:cibule=500 g;z:česnek=4 stroužky;o:rajčatový protlak=2 lžíce;o:hovězí vývar=350 ml;d:sladká paprika=2 lžíce;d:kmín=1 lžička;d:majoránka=1 lžíce;d:sádlo=2 lžíce;d:sůl;d:pepř;p:houskový knedlík nebo chléb',
    prep: ['Nakrájej maso na kostky 4 cm', 'Nakrájej cibuli nadrobno'], br: [175, 30, ['Opékej cibuli 10 minut dozlatova', 'Přidej maso a opeč ho']], put: ['Do zchladlé nádoby vmíchej papriku, kmín a protlak|Paprika se nesmí připálit, zhořkla by.', 'Přilij vývar a osol|Maso nemusí být celé ponořené.'], fin: ['Vmíchej prolisovaný česnek a majoránku'], thick: 'Když chceš hustší šťávu' },
  { id: 'c-svickova', n: 'Svíčková na smetaně', c: 'C', g: 0, k: ['hovcelek', 'korenova', 'mrkev'], rx: 'svickov\\w*( na smetan\\w*)?', serv: 5, p: 'LO', h: 8, hi: 5.5, pm: 30,
    ing: 'm:hovězí zadní nebo falešná svíčková=1000 g;m:slanina=80 g;z:mrkev=3 ks;z:petržel=2 ks;z:celer=200 g;z:cibule=2 ks;z:citron=0,5 ks;l:smetana ke šlehání=250 ml;l:máslo=30 g;o:hovězí vývar=400 ml;d:hořčice=1 lžíce;d:cukr=1 lžíce;d:ocet=1 lžíce;d:hladká mouka=2 lžíce;d:bobkový list=3 ks;d:nové koření=4 ks;d:celý pepř=5 ks;d:sůl;p:houskový knedlík;p:brusinky',
    prep: ['Prošpikuj maso slaninou a osol ho', 'Nakrájej zeleninu na kostky'], br: [205, 20, ['Opeč maso ze všech stran|Dej ho na talíř.', 'Opékej zeleninu na másle 8 minut|Přidej cukr, nech ho zkaramelizovat.']],
    put: ['Přidej koření, hořčici, ocet a vývar', 'Polož maso na zeleninu'],
    fin: ['Vyndej maso, bobkový list a koření', 'Rozmixuj omáčku v jiném hrnci|Kovový mixér do keramické nádoby nepatří.', 'Zahusti ji smetanou s moukou a 5 minut povař na plotně|Dochuť citronem, solí a cukrem.'] },
  { id: 'c-rajska', n: 'Rajská omáčka s hovězím', c: 'C', g: 0, k: ['hovcelek', 'rajcata'], rx: 'rajsk\\w*( omack\\w*)?', serv: 4, p: 'LO', h: 8, hi: 5, pm: 25,
    ing: 'm:hovězí plec=800 g;z:cibule=1 ks;z:mrkev=2 ks;z:celer=100 g;o:rajčatová passata=700 g;o:rajčatový protlak=3 lžíce;o:hovězí vývar=300 ml;l:máslo=30 g;d:cukr=2 lžíce;d:skořice=1 špetka;d:bobkový list=2 ks;d:nové koření=4 ks;d:škrob=1 lžíce;d:olej=1 lžíce;d:sůl;p:knedlík nebo těstoviny',
    prep: ['Osol maso, zeleninu nakrájej na kostky'], br: [205, 15, ['Opeč maso ze všech stran', 'Přidej zeleninu a opékej 5 minut']], put: ['Přidej passatu, protlak, vývar, cukr a koření'],
    ev: [[30, SKROB]], fin: ['Vyndej maso a nakrájej ho', 'Omáčku přeceď a vmíchej máslo'] },
  { id: 'c-znojmo', n: 'Znojemská pečeně', c: 'C', g: 0, k: ['hovcelek', 'cibule'], rx: 'znojem\\w*( pecen\\w*| gulas\\w*)?', serv: 4, p: 'LO', h: 8, hi: 5, pm: 25,
    ing: 'm:hovězí zadní na plátky=800 g;m:slanina=60 g;z:cibule=2 ks;o:kyselé okurky=4 ks;o:hovězí vývar=350 ml;d:hořčice=1 lžíce;d:hladká mouka=2 lžíce;d:olej=2 lžíce;d:sůl;d:pepř;p:rýže nebo knedlík',
    prep: ['Naklepej plátky, osol, opepři a potři hořčicí|Obal je z jedné strany v mouce.'], br: [205, 20, ['Opeč slaninu s cibulí', 'Opeč plátky masa z obou stran']], put: ['Zalij vývarem'], ev: [[30, 'přidej nakrájené okurky']], fin: ['Dochuť lákem z okurek'] },
  { id: 'c-ptacek', n: 'Španělské ptáčky', c: 'C', g: 0, k: ['hovcelek'], rx: 'spanel\\w*( ptac\\w*)?|ptac(ek|k\\w*)', serv: 4, p: 'LO', h: 7, hi: 4.5, pm: 35, safe: 71,
    ing: 'm:hovězí zadní na plátky=4 ks;m:párek nebo klobása=1 ks;m:slanina=4 plátky;z:cibule=2 ks;l:vejce=1 ks;o:kyselé okurky=2 ks;o:hovězí vývar=350 ml;d:hořčice=2 lžíce;d:hladká mouka=1 lžíce;d:olej=2 lžíce;d:sůl;d:pepř;p:rýže',
    prep: ['Uvař vejce natvrdo a rozčtvrť ho', 'Naklepej maso, osol a potři hořčicí', 'Naplň, sroluj a převaž nití|Slanina, vejce, okurka, párek.'], br: [205, 20, ['Opeč cibuli dozlatova', 'Opeč ptáčky dokola']], put: ['Zapraš moukou a zalij vývarem'], fin: ['Sundej nit a podávej s rýží'] },
  { id: 'c-segedin', n: 'Segedínský guláš', c: 'C', g: 1, k: ['plec', 'zeli'], rx: 'seg?edin\\w*( gulas\\w*)?', serv: 5, p: 'LO', h: 7, hi: 4, pm: 25,
    ing: 'm:vepřová plec=800 g;z:cibule=2 ks;o:kysané zelí=500 g;o:vývar=200 ml;l:smetana ke šlehání=200 ml;d:sladká paprika=2 lžíce;d:kmín=1 lžička;d:bobkový list=2 ks;d:hladká mouka=1 lžíce;d:sádlo=1 lžíce;d:cukr=1 lžička;d:sůl;p:houskový knedlík',
    prep: ['Nakrájej maso na kostky 3 cm', 'Zelí vymačkej a překrájej|Hodně kyselé propláchni.'], br: [175, 20, ['Opeč cibuli dozlatova', 'Přidej maso a opeč ho']], put: ['Do zchladlé nádoby vmíchej papriku', 'Přidej zelí, kmín, bobkový list a vývar'],
    ev: [[30, 'vmíchej smetanu rozšlehanou s moukou']], fin: ['Dochuť solí a cukrem'] },
  { id: 'c-vrabec', n: 'Moravský vrabec', c: 'C', g: 1, k: ['krkovice', 'bucek'], rx: '(moravsk\\w* )?vrab\\w*', serv: 5, p: 'LO', h: 7, hi: 4, pm: 20,
    ing: 'm:vepřová krkovice=700 g;m:vepřový bůček=300 g;z:cibule=3 ks;z:česnek=5 stroužků;d:kmín=1 lžíce;d:hladká mouka=1 lžíce;d:sádlo=1 lžíce;d:sůl;p:dušené zelí;p:knedlík',
    prep: ['Nakrájej maso na velké kostky|Promíchej ho se solí, kmínem a česnekem.'], br: [205, 20, ['Opeč maso po částech dohněda', 'Přidej cibuli a opékej 5 minut']], put: ['Přilij 150 ml vody'], fin: ['Zapraš šťávu moukou rozmíchanou ve vodě a povař ji'], thick: 'Šťávu zahusti', thickAt: 1 },
  { id: 'c-plec', n: 'Vepřová plec na kmíně a česneku', c: 'C', g: 1, k: ['plec', 'cibule'], rx: 'vepro( knedlo( zelo)?)?|vepr\\w* pecen\\w*|na kmin\\w*', serv: 5, fix: 1, p: 'LO', h: 8, hi: 5, pm: 15,
    ing: 'm:vepřová plec v celku=1200 g;z:cibule=2 ks;z:česnek=6 stroužků;o:vývar=200 ml;d:kmín=1 lžíce;d:sádlo=1 lžíce;d:sůl;p:kysané zelí;p:knedlík',
    prep: ['Potři maso česnekem, solí a kmínem'], br: [205, 15, ['Opeč maso ze všech stran']], put: ['Vlož pod maso cibuli na kolečka a přilij vývar'], fin: ['Nakrájej maso a přelij ho šťávou|Kdo chce křupavou kůrku, dá ho na 10 minut pod gril v troubě.'] },
  { id: 'c-koleno', n: 'Vepřové koleno na černém pivu', c: 'C', g: 1, k: ['koleno'], rx: '(?<!jehneci )kolen\\w*( na \\w+)?', serv: 3, fix: 1, p: 'LO', h: 9, hi: 6, pm: 10,
    ing: 'm:zadní vepřové koleno=1400 g;z:cibule=2 ks;z:česnek=5 stroužků;z:mrkev=1 ks;o:černé pivo=330 ml;d:kmín=1 lžička;d:bobkový list=2 ks;d:nové koření=4 ks;d:med=1 lžíce;d:hořčice=1 lžíce;d:sůl;p:křen, hořčice a chléb',
    prep: ['Zkontroluj, že na koleno dolehne poklice', 'Nařízni kůži, osol a potři česnekem'], put: ['Vlož cibuli, mrkev a koření', 'Polož koleno a přilij pivo'], fin: ['Potři koleno medem s hořčicí a dej na 15 minut do trouby na 220 °C|Kůže zkřupne. Keramickou nádobu do trouby nedávej, použij pekáč.'] },
  { id: 'c-zebra', n: 'Medová žebírka', c: 'C', g: 1, k: ['zebra'], rx: '(medov\\w* )?zebirk\\w*', serv: 4, p: 'LO', h: 7, hi: 4, pm: 15,
    ing: 'm:vepřová žebra=1500 g;z:česnek=5 stroužků;z:zázvor=10 g;o:kečup=100 g;d:med=3 lžíce;d:sójová omáčka=3 lžíce;d:hořčice=1 lžíce;d:uzená paprika=1 lžíce;d:sůl;p:chléb nebo brambory',
    prep: ['Rozřež žebra po dvou až třech kostech', 'Smíchej omáčku ze všeho ostatního'], put: ['Obal žebra v omáčce a naskládej je na výšku', 'Přilij 100 ml vody'], fin: ['Přelij žebra omáčkou|Pro křupavý povrch je dej na 5 minut pod gril.'] },
  { id: 'c-trhane', n: 'Trhané vepřové', c: 'C', g: 1, k: ['plec'], rx: 'trhan\\w*( veprov\\w*| mas\\w*)?|pulled pork', serv: 8, fix: 1, p: 'LO', h: 9, hi: 6, pm: 15,
    ing: 'm:vepřová plec=1600 g;z:cibule=2 ks;z:česnek=4 stroužky;o:barbecue omáčka=250 g;o:jablečný džus=150 ml;d:uzená paprika=2 lžíce;d:hnědý cukr=2 lžíce;d:římský kmín=1 lžička;d:sůl;d:pepř;p:housky a zelný salát',
    prep: ['Rozkroj maso na dva kusy', 'Vetři do něj cukr, koření a sůl'], put: ['Vlož dolů cibuli a česnek, na ně maso', 'Přilij jablečný džus'], fin: ['Slij většinu šťávy do hrnku', 'Roztrhej maso a vmíchej barbecue omáčku|Šťávu přidávej podle chuti.'] },
  { id: 'c-papriky', n: 'Plněné papriky v rajské', c: 'C', g: 1, k: ['mlete', 'paprika', 'rajcata'], rx: 'plnen\\w* papr\\w*|papr\\w* plnen\\w*', serv: 6, p: 'LO', h: 6, hi: 3.5, pm: 35, safe: 71,
    ing: 'm:mleté maso=600 g;z:menší papriky=6 ks;z:cibule=1 ks;l:vejce=1 ks;o:vařená rýže=150 g;o:rajčatová passata=700 g;o:vývar=250 ml;d:cukr=2 lžíce;d:majoránka=1 lžička;d:bobkový list=2 ks;d:škrob=1 lžíce;d:sůl;d:pepř;p:knedlík nebo rýže',
    prep: ['Smíchej maso, rýži, vejce, půlku cibule a koření', 'Vydlab papriky a naplň je'], put: ['Smíchej v nádobě passatu, vývar, cukr, cibuli a bobkový list', 'Postav do ní papriky'], ev: [[30, SKROB]], fin: ['Ochutnej omáčku, dosol a doslaď'] },
  { id: 'c-bolognese', n: 'Boloňská omáčka', c: 'C', g: 0, k: ['mlete', 'rajcata', 'mrkev'], rx: 'bolo(n|g)\\w*( omack\\w*)?|spaget\\w*|lasagn\\w*', serv: 6, p: 'LO', h: 7, hi: 4, pm: 25, safe: 71,
    ing: 'm:mleté hovězí=700 g;m:slanina=80 g;z:cibule=1 ks;z:mrkev=2 ks;z:řapíkatý celer=2 ks;z:česnek=3 stroužky;o:krájená rajčata v plechovce=800 g;o:rajčatový protlak=3 lžíce;o:červené víno=100 ml;d:oregano=1 lžička;d:bobkový list=1 ks;d:olivový olej=1 lžíce;d:sůl;d:pepř;p:špagety=500 g;p:parmazán=60 g',
    prep: ['Nakrájej zeleninu a slaninu nadrobno'], br: [205, 20, ['Opeč slaninu se zeleninou 5 minut', 'Přidej maso a opékej, až není růžové']], put: ['Přidej rajčata, protlak, víno a koření'], fin: ['Podávej se špagetami a parmazánem|Zbytek jde dobře zamrazit.'], thick: 'Když je omáčka řídká' },
  { id: 'c-paprika', n: 'Kuře na paprice', c: 'C', g: 2, k: ['stehna'], rx: '(kure\\w* )?(na )paprice|paprikas\\w*', serv: 4, p: 'LO', h: 5, hi: 3, pm: 20, safe: 74,
    ing: 'm:kuřecí stehna=1000 g;z:cibule=2 ks;l:smetana ke šlehání=250 ml;l:máslo=20 g;o:kuřecí vývar=250 ml;d:sladká paprika=2 lžíce;d:hladká mouka=2 lžíce;d:citronová šťáva=1 lžíce;d:olej=1 lžíce;d:sůl;p:knedlík nebo těstoviny',
    prep: ['Osol stehna, cibuli nakrájej nadrobno'], br: [175, 20, ['Opeč stehna dozlatova|Dej je na talíř.', 'Opékej cibuli na másle 5 minut']], put: ['Do zchladlé nádoby vmíchej papriku', 'Přilij vývar a vrať stehna'], ev: [[30, 'vmíchej smetanu rozšlehanou s moukou']], fin: ['Dochuť citronem a solí|Hladkou omáčku uděláš přeceděním.'] },
  { id: 'c-smetana', n: 'Kuře na smetaně s houbami', c: 'C', g: 2, k: ['stehnarizky', 'zampiony'], rx: 'kure\\w* na (smetan\\w*|houb\\w*|zampion\\w*)', serv: 4, p: 'LO', h: 5, hi: 2.5, pm: 15, safe: 74,
    ing: 'm:kuřecí stehna bez kosti=700 g;z:žampiony=300 g;z:cibule=1 ks;z:česnek=2 stroužky;l:smetana ke šlehání=200 ml;o:kuřecí vývar=150 ml;d:tymián=2 snítky;d:škrob=1 lžíce;d:máslo=20 g;d:sůl;d:pepř;p:rýže=300 g',
    prep: ['Nakrájej houby na plátky, cibuli nadrobno'], br: [175, 15, ['Opeč cibuli s houbami na másle', 'Přidej kuře a krátce ho opeč']], put: ['Přidej česnek, tymián a vývar'], ev: [[30, 'vmíchej smetanu se škrobem']], fin: ['Podávej s rýží'] },
  { id: 'c-celekure', n: 'Celé kuře na zelenině', c: 'C', g: 2, k: ['celekure', 'brambory', 'mrkev'], rx: 'cel\\w* kur\\w*|pecen\\w* kur\\w*', serv: 4, fix: 1, p: 'HI', h: 5, pm: 15, safe: 74,
    ing: 'm:celé kuře=1500 g;z:brambory=600 g;z:mrkev=3 ks;z:cibule=1 ks;z:citron=0,5 ks;z:česnek=4 stroužky;l:máslo=40 g;d:sladká paprika=1 lžíce;d:tymián=3 snítky;d:sůl;d:pepř',
    prep: ['Potři kuře máslem, paprikou a solí|Dovnitř dej citron, česnek a tymián.', 'Nakrájej zeleninu na kusy 3 cm'], put: ['Vlož dolů zeleninu a přilij 150 ml vody', 'Polož kuře prsy nahoru'], fin: ['Změř maso ve stehně u kosti', 'Pro křupavou kůži dej kuře na 10 minut do trouby na 220 °C|Na plech, keramickou nádobu ne.'] },
  { id: 'c-kachna', n: 'Kachní stehna na červeném zelí', c: 'C', g: 2, k: ['kachna', 'zeli'], rx: 'kach\\w*( se zel\\w*)?', serv: 4, p: 'LO', h: 7, hi: 4, pm: 20, safe: 74,
    ing: 'm:kachní stehna=4 ks;z:červené zelí=700 g;z:jablka=2 ks;z:cibule=1 ks;o:jablečný džus=150 ml;d:ocet=3 lžíce;d:cukr=2 lžíce;d:kmín=1 lžička;d:sůl;p:bramborový knedlík',
    prep: ['Propíchej kůži, osol a okmínuj stehna', 'Nakrouhej zelí, nakrájej jablka a cibuli'], br: [175, 20, ['Opékej stehna kůží dolů 8 minut|Tuk slij do hrnku, olej není potřeba.']], put: ['Vlož dolů zelí, jablka, cibuli, cukr, ocet a džus', 'Polož na ně stehna'], fin: ['Seber přebytečný tuk|Kůži můžeš na 5 minut dát pod gril.'] },
  { id: 'c-krutagulas', n: 'Krůtí guláš s paprikami', c: 'C', g: 2, k: ['kruta', 'paprika'], rx: 'krut\\w* gulas\\w*|kurec\\w* gulas\\w*', serv: 4, p: 'LO', h: 6, hi: 3.5, pm: 20, safe: 74,
    ing: 'm:krůtí stehenní maso=700 g;z:cibule=2 ks;z:papriky=2 ks;z:česnek=2 stroužky;o:rajčatový protlak=2 lžíce;o:kuřecí vývar=300 ml;d:sladká paprika=1 lžíce;d:majoránka=1 lžička;d:olej=1 lžíce;d:sůl;p:chléb nebo těstoviny',
    prep: ['Nakrájej maso na kostky 3 cm'], br: [175, 20, ['Opeč cibuli dozlatova', 'Přidej maso a opeč ho']], put: ['Do zchladlé nádoby vmíchej mletou papriku', 'Přidej protlak a vývar'], ev: [[90, 'přidej papriky na proužky']], fin: ['Vmíchej česnek a majoránku'] },

  // ---------- Polévky ----------
  { id: 'c-hovvyvar', n: 'Hovězí vývar', c: 'C', g: 3, k: ['hovzebra', 'korenova', 'mrkev'], rx: '(hovez\\w* )?vyvar\\w*|hovez\\w* polev\\w*', serv: 6, p: 'LO', h: 10, pm: 15,
    ing: 'm:hovězí žebro a oháňka=1000 g;z:mrkev=2 ks;z:petržel=1 ks;z:celer=100 g;z:cibule=1 ks;z:česnek=2 stroužky;d:celý pepř=8 ks;d:nové koření=4 ks;d:bobkový list=2 ks;d:sůl;p:nudle=150 g;p:pažitka',
    prep: ['Spař maso na plotně|Zalij ho vodou, přiveď k varu, vodu slij a maso propláchni. Vývar bude čirý.', 'Zeleninu nech ve velkých kusech, cibuli rozpul'], put: ['Vlož všechno a zalij 2,5 litru vody|Hladina musí být aspoň 3 cm pod okrajem.'], fin: ['Vývar přeceď a maso obírej', 'Uvař nudle zvlášť a podávej'] },
  { id: 'c-kurvyvar', n: 'Kuřecí vývar', c: 'C', g: 3, k: ['stehna', 'korenova', 'mrkev'], rx: '(kurec\\w*|slepic\\w*) (vyvar\\w*|polev\\w*)|slepic\\w*', serv: 6, p: 'LO', h: 8, hi: 5, pm: 10, safe: 74,
    ing: 'm:kuřecí stehna a skelet=1200 g;z:mrkev=2 ks;z:petržel=1 ks;z:celer=100 g;z:cibule=1 ks;d:celý pepř=6 ks;d:bobkový list=1 ks;d:sůl;p:nudle=150 g;p:petrželka',
    prep: ['Zeleninu oloupej a nech ve velkých kusech'], put: ['Vlož všechno a zalij 2,3 litru vody|Hladina musí být aspoň 3 cm pod okrajem.'], fin: ['Vývar přeceď, maso obírej z kostí', 'Uvař nudle zvlášť a podávej'] },
  { id: 'c-gulasovka', n: 'Gulášová polévka', c: 'C', g: 3, k: ['hovkostky', 'brambory', 'cibule'], rx: 'gulasov\\w*( polev\\w*)?', serv: 6, p: 'LO', h: 8, hi: 5, pm: 25,
    ing: 'm:hovězí kližka=500 g;z:brambory=500 g;z:cibule=2 ks;z:česnek=4 stroužky;o:hovězí vývar=1200 ml;o:rajčatový protlak=2 lžíce;d:sladká paprika=2 lžíce;d:kmín=1 lžička;d:majoránka=1 lžíce;d:sádlo=1 lžíce;d:sůl;p:chléb',
    prep: ['Nakrájej maso na kostky 1,5 cm, brambory na 2 cm'], br: [175, 20, ['Opeč cibuli dozlatova', 'Přidej maso a opeč ho']], put: ['Do zchladlé nádoby vmíchej papriku s protlakem', 'Přidej brambory a kmín, zalij vývarem'], fin: ['Vmíchej česnek a majoránku'] },
  { id: 'c-cockova', n: 'Čočková polévka s klobásou', c: 'C', g: 3, k: ['cocka', 'klobasa', 'mrkev'], rx: 'cockov\\w*( polev\\w*)?', serv: 6, p: 'LO', h: 6, hi: 3.5, pm: 15, safe: 71,
    ing: 'm:klobása=200 g;z:mrkev=2 ks;z:brambory=2 ks;z:cibule=1 ks;z:česnek=3 stroužky;o:čočka=250 g;o:vývar=1500 ml;d:majoránka=1 lžíce;d:bobkový list=1 ks;d:ocet=1 lžíce;d:sůl',
    prep: ['Propláchni čočku, zeleninu nakrájej na kostičky'], put: ['Vlož zeleninu, čočku, klobásu na kolečka a bobkový list', 'Zalij vývarem'], fin: ['Vmíchej česnek, majoránku a ocet|Sůl přidej až teď.'] },
  { id: 'c-hrachova', n: 'Hrachová polévka s uzeným', c: 'C', g: 3, k: ['hrach', 'mrkev'], rx: 'hrachov\\w*( polev\\w*)?|hrachovk\\w*', serv: 6, p: 'LO', h: 8, hi: 5, pm: 10,
    ing: 'm:uzené maso nebo žebírka=300 g;z:mrkev=2 ks;z:cibule=1 ks;z:česnek=3 stroužky;o:půlený hrách=350 g;o:vývar=1600 ml;d:majoránka=1 lžíce;d:bobkový list=1 ks;d:sůl;p:osmažený chléb',
    prep: ['Propláchni hrách, zeleninu nakrájej na kostičky'], put: ['Vlož všechno kromě majoránky a zalij vývarem'], fin: ['Vyndej uzené a natrhej ho zpátky', 'Přidej majoránku a dosol'] },
  { id: 'c-fazolova', n: 'Fazolová polévka', c: 'C', g: 3, k: ['fazkons', 'klobasa'], rx: 'fazolov\\w*( polev\\w*)?|fazolack\\w*', serv: 6, p: 'LO', h: 6, hi: 3, pm: 15, safe: 71,
    ing: 'm:klobása=200 g;z:cibule=1 ks;z:mrkev=2 ks;z:brambory=2 ks;z:česnek=3 stroužky;o:fazole v plechovce=800 g;o:vývar=1000 ml;o:rajčatový protlak=2 lžíce;d:sladká paprika=1 lžíce;d:majoránka=1 lžička;d:sůl;p:chléb',
    prep: ['Propláchni fazole, zeleninu nakrájej na kostičky'], put: ['Vlož všechno do nádoby a zamíchej'], fin: ['Dochuť majoránkou a solí'] },
  { id: 'c-bramboracka', n: 'Bramboračka s houbami', c: 'C', g: 3, k: ['brambory', 'zampiony', 'mrkev'], rx: 'brambor(ack\\w*|ov\\w* polev\\w*)', serv: 6, p: 'LO', h: 7, hi: 4, pm: 20,
    ing: 'z:brambory=800 g;z:mrkev=2 ks;z:celer=150 g;z:cibule=1 ks;z:česnek=4 stroužky;o:sušené houby=20 g;o:zeleninový vývar=1400 ml;d:hladká mouka=2 lžíce;d:máslo=30 g;d:majoránka=2 lžíce;d:sůl;d:pepř',
    prep: ['Namoč houby na 20 minut do hrnku vody', 'Nakrájej zeleninu na kostky 2 cm'], br: [150, 15, ['Opeč cibuli na másle', 'Zapraš ji moukou a minutu míchej']], put: ['Po troškách vmíchej vývar', 'Přidej zeleninu a houby i s vodou'], fin: ['Vmíchej česnek a majoránku'] },
  { id: 'c-zelnacka', n: 'Zelňačka s klobásou', c: 'C', g: 3, k: ['zeli', 'brambory', 'klobasa'], rx: 'zelnack\\w*|zeln\\w* polev\\w*|kapustnic\\w*', serv: 6, p: 'LO', h: 7, hi: 4, pm: 15, safe: 71,
    ing: 'm:klobása=250 g;z:brambory=400 g;z:cibule=1 ks;z:česnek=2 stroužky;o:kysané zelí=500 g;o:vývar=1200 ml;l:zakysaná smetana=200 g;d:sladká paprika=1 lžíce;d:kmín=1 lžička;d:bobkový list=2 ks;d:hladká mouka=1 lžíce;d:sůl',
    prep: ['Nakrájej brambory na kostky 2 cm, klobásu na kolečka'], put: ['Vlož dolů brambory, na ně zelí, klobásu a koření', 'Zalij vývarem'], ev: [[30, 'vmíchej smetanu rozmíchanou s moukou']], fin: ['Dochuť solí a špetkou cukru'] },
  { id: 'l-dyne', n: 'Dýňová polévka', c: 'L', g: 3, k: ['dyne', 'mrkev'], rx: 'dynov\\w*( polev\\w*)?', serv: 5, p: 'LO', h: 5, hi: 3, pm: 15,
    ing: 'z:dýně hokkaidó=1000 g;z:mrkev=2 ks;z:cibule=1 ks;z:zázvor=20 g;z:česnek=2 stroužky;o:zeleninový vývar=800 ml;l:smetana ke šlehání=150 ml;d:sůl;d:pepř;p:dýňová semínka=40 g',
    prep: ['Nakrájej dýni i mrkev na kostky|Hokkaidó neloupej.'], put: ['Vlož zeleninu a zalij vývarem'], fin: ['Rozmixuj polévku v jiném hrnci|Kovový mixér do keramické nádoby nepatří.', 'Vmíchej smetanu a dosol'] },

  // ---------- Bez masa, přílohy ----------
  { id: 'c-cocka', n: 'Čočka na kyselo', c: 'C', g: 4, k: ['cocka'], rx: 'cock\\w* na kysel\\w*', serv: 4, p: 'LO', h: 6, hi: 3, pm: 10,
    ing: 'z:cibule=2 ks;z:česnek=2 stroužky;o:čočka=400 g;d:bobkový list=2 ks;d:ocet=3 lžíce;d:cukr=1 lžíce;d:hladká mouka=1 lžíce;d:olej=2 lžíce;d:sůl;p:vejce=4 ks;p:kyselé okurky',
    prep: ['Propláchni čočku'], put: ['Vlož čočku, půlku cibule a bobkový list', 'Zalij 1 litrem vody'], fin: ['Osmaž na pánvi zbytek cibule s moukou a vmíchej ji', 'Dochuť octem, cukrem a solí|Sůl a ocet až nakonec, jinak čočka zůstane tvrdá.'] },
  { id: 'c-bramgulas', n: 'Bramborový guláš s klobásou', c: 'C', g: 4, k: ['brambory', 'klobasa', 'cibule'], rx: '(brambor\\w*|burt\\w*) gulas\\w*|burtgulas\\w*', serv: 5, p: 'LO', h: 7, hi: 4, pm: 20, safe: 71,
    ing: 'm:klobása nebo buřty=300 g;z:brambory=1200 g;z:cibule=2 ks;z:česnek=3 stroužky;o:vývar=600 ml;o:rajčatový protlak=2 lžíce;d:sladká paprika=2 lžíce;d:kmín=1 lžička;d:majoránka=1 lžíce;d:sádlo=1 lžíce;d:sůl;p:chléb',
    prep: ['Nakrájej brambory na kostky 3 cm'], br: [175, 15, ['Opeč cibuli s klobásou']], put: ['Do zchladlé nádoby vmíchej papriku', 'Přidej brambory, protlak a kmín, zalij vývarem'], fin: ['Vmíchej česnek a majoránku|Pár brambor rozmačkej, guláš zhoustne.'] },
  { id: 'l-cizrna', n: 'Cizrnové kari', c: 'L', g: 4, k: ['cizrna', 'rajcata'], rx: 'cizrn\\w* kari|kari z cizrn\\w*|zelenin\\w* kari', serv: 4, p: 'LO', h: 5, hi: 2.5, pm: 15,
    ing: 'z:cibule=1 ks;z:batáty=400 g;z:česnek=3 stroužky;z:zázvor=20 g;z:baby špenát=100 g;o:cizrna v plechovce=800 g;o:krájená rajčata v plechovce=400 g;o:kokosové mléko=400 ml;d:kari koření=2 lžíce;d:sůl;p:rýže=300 g',
    prep: ['Nakrájej cibuli nadrobno, batáty na kostky 2 cm', 'Propláchni cizrnu'], put: ['Vlož všechno kromě špenátu a kokosového mléka'], ev: [[30, 'vmíchej kokosové mléko a špenát']], fin: ['Podávej s rýží'] },
  { id: 'c-fazole', n: 'Fazole v rajčatové omáčce', c: 'C', g: 4, k: ['fazkons', 'rajcata'], rx: 'fazol\\w* (v|na) (rajc\\w*|tomat\\w*)|pecen\\w* fazol\\w*', serv: 4, p: 'LO', h: 5, hi: 2.5, pm: 10,
    ing: 'z:cibule=1 ks;z:česnek=2 stroužky;o:bílé fazole v plechovce=800 g;o:rajčatová passata=500 g;o:rajčatový protlak=1 lžíce;d:hnědý cukr=1 lžíce;d:hořčice=1 lžička;d:uzená paprika=1 lžička;d:ocet=1 lžíce;d:sůl;p:chléb',
    prep: ['Propláchni fazole, cibuli nakrájej najemno'], put: ['Vlož všechno a zamíchej'], fin: ['Ochutnej a dosol'] },
  { id: 'l-ratatouille', n: 'Ratatouille', c: 'L', g: 4, k: ['cuketa', 'paprika', 'rajcata'], rx: 'ratatou\\w*|ratatuj\\w*', serv: 4, p: 'LO', h: 5, hi: 2.5, pm: 20,
    ing: 'z:lilek=1 ks;z:cuketa=2 ks;z:papriky=2 ks;z:cibule=1 ks;z:česnek=3 stroužky;o:krájená rajčata v plechovce=400 g;d:tymián=3 snítky;d:olivový olej=3 lžíce;d:sůl;d:pepř;p:chléb nebo rýže',
    prep: ['Nakrájej zeleninu na kostky 3 cm'], put: ['Promíchej všechno v nádobě|Vodu nepřidávej, zelenina jí pustí dost.'], fin: ['Dochuť solí a olivovým olejem'] },
  { id: 'c-leco', n: 'Lečo s klobásou', c: 'C', g: 4, k: ['paprika', 'rajcata', 'klobasa'], rx: 'leco|leca|lecem', serv: 4, p: 'LO', h: 4, hi: 2, pm: 20, safe: 71,
    ing: 'm:klobása=250 g;z:papriky=6 ks;z:rajčata=500 g;z:cibule=2 ks;l:vejce=4 ks;d:sladká paprika=1 lžička;d:olej=1 lžíce;d:sůl;d:pepř;p:chléb',
    prep: ['Nakrájej papriky, rajčata a cibuli'], br: [175, 15, ['Opeč cibuli s klobásou']], put: ['Přidej papriky a rajčata|Vodu nepřidávej.'], ev: [[20, 'vmíchej rozšlehaná vejce|Mají úplně ztuhnout.']], fin: ['Dosol a podávej s chlebem'] },
  { id: 'c-zeli', n: 'Dušené kysané zelí', c: 'C', g: 5, k: ['zeli', 'cibule'], rx: '(dusen\\w*|kysan\\w*) zel\\w*', serv: 6, p: 'LO', h: 5, hi: 2.5, pm: 10,
    ing: 'z:cibule=2 ks;z:jablka=1 ks;o:kysané zelí=1000 g;d:kmín=1 lžíce;d:cukr=2 lžíce;d:sádlo=2 lžíce;d:hladká mouka=1 lžíce;d:sůl',
    prep: ['Zelí vymačkej a překrájej, jablko nastrouhej'], put: ['Vlož všechno kromě mouky a přilij 200 ml vody'], ev: [[30, 'vmíchej mouku rozmíchanou v trošce vody']], fin: ['Dochuť cukrem a solí'] },
  { id: 'c-kase', n: 'Bramborová kaše', c: 'C', g: 5, k: ['brambory'], rx: 'brambor\\w* kas\\w*|\\bkasi\\b', serv: 5, p: 'HI', h: 4, pm: 15,
    ing: 'z:brambory=1500 g;l:mléko=200 ml;l:máslo=80 g;o:vývar=200 ml;d:sůl;d:muškátový oříšek=1 špetka',
    prep: ['Oloupej brambory a nakrájej je na kostky 2 cm'], put: ['Vlož brambory, osol a přilij vývar|Zamíchej je, ať nezhnědnou.'], fin: ['Rozmačkej brambory plastovým nebo dřevěným šťouchadlem|Kovové by poškrábalo povrch.', 'Vmíchej teplé mléko a máslo'] },

  // ---------- Sladké, ryby, pára ----------
  { id: 'c-ryze', n: 'Krémová rýžová kaše', c: 'C', g: 6, k: [], rx: 'ryzov\\w*( kas\\w*| nakyp\\w*)?|mlecn\\w* ryz\\w*', serv: 5, p: 'HI', h: 2.5, pm: 5,
    ing: 'l:mléko=1200 ml;l:máslo=40 g;o:kulatozrnná rýže=220 g;d:cukr=3 lžíce;d:vanilkový cukr=1 lžíce;d:sůl=1 špetka;p:skořice a ovoce',
    prep: ['Vymaž nádobu máslem', 'Propláchni rýži'], put: ['Vlož všechno a zamíchej'], ev: [[60, 'promíchej kaši|Rychle, ať neuteče teplo.']], fin: ['Podávej se skořicí a ovocem|Při stání houstne, zřeď ji mlékem.'] },
  { id: 'c-jablka', n: 'Plněná jablka s ořechy', c: 'C', g: 6, k: [], rx: '(plnen\\w* |pecen\\w* )?jabl\\w*', serv: 4, p: 'LO', h: 3, hi: 2, pm: 15,
    ing: 'z:větší jablka=4 ks;l:máslo=40 g;o:vlašské ořechy=60 g;o:rozinky=40 g;o:jablečný džus=150 ml;d:med=3 lžíce;d:skořice=1 lžička;p:vanilková zmrzlina nebo jogurt',
    prep: ['Vykroj jádřince, dno nech celé', 'Smíchej ořechy, rozinky, med a skořici a naplň jablka'], put: ['Postav jablka do nádoby, navrch dej máslo', 'Přilij na dno džus'], fin: ['Přelij jablka šťávou ze dna'] },
  { id: 'c-kompot', n: 'Teplý švestkový kompot', c: 'C', g: 6, k: [], rx: 'kompot\\w*|svestk\\w*', serv: 6, p: 'HI', h: 2, pm: 10,
    ing: 'z:švestky=1200 g;d:cukr=80 g;d:skořice celá=1 ks;d:hřebíček=3 ks;d:citronová šťáva=1 lžíce',
    prep: ['Vypeckuj švestky'], put: ['Vlož všechno a přilij 150 ml vody'], fin: ['Vyndej koření a ochutnej, jestli je dost sladký'] },
  { id: 'l-losos', n: 'Losos s brokolicí na páře', c: 'L', g: 7, k: ['losos', 'brokolice'], rx: '', serv: 2, max: 3, p: 'STEAM', h: 10, pm: 10, safe: 63,
    ing: 'm:losos=320 g;z:brokolice=300 g;z:citron=0,5 ks;l:máslo=20 g;d:sůl;p:brambory nebo rýže',
    prep: ['Osol lososa, brokolici rozeber na růžičky'], put: ['Polož na rošt brokolici a lososa kůží dolů'], fin: ['Přidej máslo a zakápni citronem'] },
  { id: 'l-lososkopr', n: 'Losos v koprové smetaně', c: 'L', g: 7, k: ['losos'], rx: 'loso\\w* (na|v) (kopr\\w*|smetan\\w*)', serv: 4, p: 'LO', h: 2, pm: 10, safe: 63,
    ing: 'm:losos=640 g;z:kopr=1 svazek;z:citron=1 ks;l:smetana ke šlehání=200 ml;o:zeleninový vývar=150 ml;d:škrob=1 lžíce;d:sůl;d:pepř;p:brambory',
    prep: ['Osol a opepři lososa'], put: ['Vlož lososa kůží dolů a přilij vývar'], fin: ['Vyndej lososa na talíř', 'Povař na plotně smetanu se šťávou a škrobem|Přidej kopr a citron.'] },
  { id: 'l-kureparou', n: 'Kuřecí prsa se zeleninou na páře', c: 'L', g: 7, k: ['prsa', 'mrkev', 'brokolice'], rx: '', serv: 2, max: 3, p: 'STEAM', h: 20, pm: 15, safe: 74,
    ing: 'm:kuřecí prsa=340 g;z:mrkev=2 ks;z:brokolice=250 g;d:olivový olej=1 lžíce;d:citronová šťáva=1 lžíce;d:sůl;d:pepř',
    prep: ['Rozkroj silná prsa na polovinu a osol je', 'Nakrájej mrkev na kolečka 1 cm'], put: ['Polož na rošt mrkev a kuře vedle sebe'], ev: [[8, 'přidej brokolici']], fin: ['Zakápni olejem a citronem'] }
];
const RBY = Object.fromEntries(REC.map(r => [r.id, r]));

// 'm:losos=250 g' → { a:'m', n:'losos', q:250, u:'g' }
const ings = (r, serv) => r.ing.split(';').map(s => {
  const [, a, n, , am] = s.match(/^(\w):([^=]+)(=(.+))?$/), m = am && am.match(/^([\d,]+) (.+)$/);
  return { a, n, q: m ? +m[1].replace(',', '.') * serv / r.serv : 0, u: m ? m[2] : '' };
});
const UNIT = { ks: ['ks', 'ks', 'ks'], lžíc: ['lžíce', 'lžíce', 'lžic'], lžičk: ['lžička', 'lžičky', 'lžiček'], stroužk: ['stroužek', 'stroužky', 'stroužků'], snítk: ['snítka', 'snítky', 'snítek'], plátk: ['plátek', 'plátky', 'plátků'], svaz: ['svazek', 'svazky', 'svazků'], hrst: ['hrst', 'hrsti', 'hrstí'], špetk: ['špetka', 'špetky', 'špetek'], paličk: ['palička', 'paličky', 'paliček'] };
const HALF = { lžíc: 'lžíce', lžičk: 'lžičky', stroužk: 'stroužku', snítk: 'snítky', plátk: 'plátku', svaz: 'svazku', hrst: 'hrsti', špetk: 'špetky', paličk: 'paličky', ks: 'ks' };
const ukey = u => /^lžic$/.test(u) ? 'lžíc' : u.startsWith('stroužek') ? 'stroužk' : u.startsWith('plátek') ? 'plátk' : u.startsWith('svaz') ? 'svaz' : /^snít/.test(u) ? 'snítk' : Object.keys(UNIT).find(k => u.startsWith(k)) || u;
function amount(q, u) {
  if (!q) return '';
  const k = ukey(u);
  if (!UNIT[k]) { if (q >= 1000) { q /= 1000; u = u === 'g' ? 'kg' : 'l'; } else q = q > 20 ? Math.round(q / 5) * 5 : Math.round(q); return String(Math.round(q * 100) / 100).replace('.', ',') + '\u00a0' + u; }
  if (k === 'špetk' || k === 'snítk') q = Math.max(1, Math.round(q));
  q = Math.max(.25, Math.round(q * 4) / 4);
  const w = Math.floor(q), f = { 0: '', .25: '¼', .5: '½', .75: '¾' }[q - w];
  return (w ? w + (f ? '\u00a0' + f : '') : f) + '\u00a0' + (f ? HALF[k] : UNIT[k][q === 1 ? 0 : q < 5 ? 1 : 2]);
}

// Odhad objemu v litrech: kilogram jídla je zhruba litr
const PIECE = [[/kuřecí stehna celá/, 300], [/bez kosti a kůže/, 110], [/kuřecí stehna s kostí|malá kuřecí/, 170], [/kachní|králičí/, 300], [/masitá hovězí žebra/, 350], [/hovězí zadní na plátky/, 170], [/klobás|párek/, 100], [/cibulka/, 15], [/cibulky|koření|pepř|list|badyán|hřebíček|skořice/, 3], [/šalotka/, 40], [/cibule/, 120], [/mrkve|mrkev/, 90], [/petržel|pastinák/, 100], [/řapíkatý/, 50], [/pórek/, 150], [/croissant/, 60], [/lilek|cuketa/, 280], [/papriky|paprika/, 130], [/jablka/, 170], [/brambory/, 130], [/citron|mandarin|okurk/, 70], [/vejce/, 55], [/salát/, 0]];
const DRY = /čočka|hrách|suché|rýže/;
function volume(r, serv) {
  const v = { z: 0, m: 0, t: 0 };
  const water = (r.put || []).join(' ').match(/(\d+(?:,\d)?) (ml|litr)\S* (?:horké )?vody|zalij (\d,?\d*) litr/i);
  if (water) v.t += (water[3] ? +water[3].replace(',', '.') : water[2] === 'ml' ? water[1] / 1000 : +water[1].replace(',', '.')) * (r.fix ? 1 : serv / r.serv);
  for (const x of ings(r, serv)) {
    if (x.a === 'p' || !x.q) continue;
    let g = x.u === 'g' || x.u === 'ml' ? x.q : x.u === 'ks' ? x.q * (PIECE.find(p => p[0].test(x.n)) || [0, 60])[1] : x.u.startsWith('lžíc') ? x.q * 15 : 0;
    if (DRY.test(x.n)) g *= 1.6;
    v[x.a === 'm' ? 'm' : x.u === 'ml' || /rajčat|passata|protlak|kečup|omáčka/.test(x.n) && x.a !== 'z' ? 't' : 'z'] += g / 1000;
  }
  v.sum = v.z + v.m + v.t;
  return v;
}
if (typeof module !== 'undefined') Object.assign(globalThis, { REC, RBY, CHEFS, AISLE, RG, ings, amount, volume });
