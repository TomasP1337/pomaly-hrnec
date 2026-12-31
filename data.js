// Data pro pomalý hrnec GreenPan 6 l (tlačítka SLOW COOK, BROWN/SAUTÉ, STEAM, TIME, TEMP).
// Programy podle oficiálního návodu k 6l modelu. Časy v hodinách, u páry v minutách.
// src: G = knížka receptů GreenPan, J = Jamie Oliver (zkoušeno v 6,5l hrnci), O = běžná hodnota pro pomalé hrnce, N = návod GreenPan

const SRC = {
  G: 'Čas vychází z knížky receptů GreenPan k tomuhle hrnci.',
  J: 'Čas vychází z receptů Jamieho Olivera zkoušených v 6,5l pomalém hrnci.',
  O: 'Běžný čas pro pomalé hrnce, ne z návodu GreenPan. Napoprvé zkontroluj měkkost před podáváním.',
  N: 'Nastavení podle návodu GreenPan.',
  X: 'Přepočet podle obecného pravidla pro pomalé hrnce, ber ho jako odhad.'
};
const CATS = ['Hovězí', 'Vepřové a zvěřina', 'Kuře a drůbež', 'Zelenina', 'Luštěniny', 'Ryby', 'Na páře', 'Ohřívání'];
const FAM = {
  hovezi:  { rx: 'hovez\\w*( mas\\w*)?', def: 'hovkostky' },
  veprove: { rx: 'veprov\\w*( mas\\w*)?', def: 'plec' },
  kure:    { rx: 'kurec\\w*( mas\\w*)?|kure|kuret\\w*|kurat\\w*|drubez\\w*', def: 'stehna' },
  fazole:  { rx: 'fazol\\w*', def: 'fazkons' },
  ryba:    { rx: 'ryb\\w*', def: 'losos' }
};
// [id, rodina, varianta, název, 4. pád, kategorie, LO h, HI h, pára min, vrstva (z dole, m maso, p přidat později, o vařit zvlášť), bezpečná °C, g na osobu, zdroj, slova, příprava, extra]
const RAW = [
  ['hovkostky', 'hovezi', 'Na kostky', 'Hovězí na kostky', 'hovězí', 0, 8, 5, 0, 'm', 63, 200, 'G', '(hovez\\w* )?(kliz\\w*|plec na kostky|na kostky)', 'Nakrájej ho na kostky 3 až 4 cm.', { br: 1 }],
  ['hovcelek', 'hovezi', 'V celku', 'Hovězí v celku', 'hovězí v celku', 0, 8, 5.5, 0, 'm', 63, 250, 'G', 'hovez\\w* (v celku|pecen\\w*|zadni|krk\\w*|plec\\w*)|falesn\\w* svick\\w*|rosten\\w*|teleci\\w*( mas\\w*)?', 'Kus nad 1,5 kg rozkroj na dva, ať se prohřeje.', { br: 1 }],
  ['licka', 'hovezi', 'Líčka', 'Hovězí líčka', 'líčka', 0, 8, 5.5, 0, 'm', 63, 250, 'O', '(hovez\\w* |veprov\\w* )?lic(ka|ek|ko)\\w*', 'Odřízni tvrdé blány.', { br: 1 }],
  ['hovzebra', 'hovezi', 'Žebra', 'Hovězí žebra', 'žebra', 0, 7, 5, 0, 'm', 63, 350, 'G', 'hovez\\w* (zeb\\w*|ohan\\w*)|ohank\\w*', 'Osuš je, ať se dobře opečou.', { br: 1 }],
  ['mlete', '', '', 'Mleté maso', 'mleté maso', 0, 6, 3.5, 0, 'm', 71, 150, 'O', '(hovez\\w* |veprov\\w* )?mlet\\w*( mas\\w*)?', 'Mleté vždycky nejdřív opeč, nesmí zůstat růžové.', { br: 1 }],
  ['plec', 'veprove', 'Plec', 'Vepřová plec', 'vepřovou plec', 1, 8, 5, 0, 'm', 63, 220, 'G', '(veprov\\w* )?(plec\\w*|plecko\\w*|kyt\\w*)', 'Kus nad 1,5 kg rozkroj na dva, ať se prohřeje.', { br: 1 }],
  ['krkovice', 'veprove', 'Krkovice', 'Vepřová krkovice', 'krkovici', 1, 7, 4, 0, 'm', 63, 220, 'O', '(veprov\\w* )?krkov\\w*', 'Nakrájej ji na plátky 3 cm.', { br: 1 }],
  ['bucek', 'veprove', 'Bůček', 'Vepřový bůček', 'bůček', 1, 8, 5, 0, 'm', 63, 200, 'O', '(veprov\\w* )?(buc\\w*|bok\\w*)', 'Kůži nařízni.', { br: 1 }],
  ['zebra', 'veprove', 'Žebra', 'Vepřová žebra', 'žebra', 1, 7, 4, 0, 'm', 63, 350, 'O', '(veprov\\w* )?zeb(ra|er|ir)\\w*', 'Rozřež je po dvou až třech kostech.', {}],
  ['koleno', 'veprove', 'Koleno', 'Vepřové koleno', 'koleno', 1, 9, 6, 0, 'm', 63, 400, 'O', '(veprov\\w* )?kolen\\w*', 'Vyber kus, na který dolehne poklice.', {}],
  ['kralik', '', '', 'Králík', 'králíka', 1, 6, 3.5, 0, 'm', 71, 250, 'O', 'kralik\\w*|kralic\\w*( steh\\w*)?', 'Rozděl ho na porce.', { br: 1 }],
  ['zverina', '', '', 'Zvěřina', 'zvěřinu', 1, 8, 5, 0, 'm', 71, 200, 'O', 'zverin\\w*|srnc\\w*|kanc\\w*|divoc\\w*|jelen\\w*|danc\\w*', 'Odřízni blány a nakrájej ji na kostky 3 až 4 cm.', { br: 1 }],
  ['jehneci', '', '', 'Jehněčí', 'jehněčí', 1, 8, 5, 0, 'm', 63, 220, 'O', 'jehn\\w*( mas\\w*| plec\\w*| kolin\\w*| kolen\\w*)?', 'Odřízni přebytečný tuk.', { br: 1 }],
  ['klobasa', '', '', 'Klobásy', 'klobásy', 1, 5, 2.5, 0, 'm', 71, 120, 'O', 'klobas\\w*|parky|parek|parku', 'Nakrájej je na silná kolečka.', { br: 1 }],

  ['stehna', 'kure', 'Stehna s kostí', 'Kuřecí stehna', 'stehna', 2, 5, 3, 0, 'm', 74, 250, 'G', '(kurec\\w* )?(steh(na|no|en|ny)\\w*|ctvrtk\\w*|palic\\w*)', 'Osuš je. Kdo nechce mastnou omáčku, stáhne kůži.', { br: 1 }],
  ['stehnarizky', 'kure', 'Stehna bez kosti', 'Kuřecí stehna bez kosti', 'stehna bez kosti', 2, 5, 2.5, 0, 'm', 74, 180, 'G', '(kurec\\w* )?stehen\\w* rizk\\w*|(kurec\\w* )?steh\\w* bez kost\\w*|vykosten\\w* steh\\w*', 'Nech je vcelku, po uvaření se sama rozpadnou.', { br: 1 }],
  ['prsa', 'kure', 'Prsa', 'Kuřecí prsa', 'kuřecí prsa', 2, 4, 2, 20, 'm', 74, 170, 'O', '(kurec\\w* )?prs(a|ou|ic\\w*)', 'Nech je vcelku. Prsa se vaří krátce, jinak vyschnou.', {}],
  ['celekure', 'kure', 'Celé kuře', 'Celé kuře', 'celé kuře', 2, 0, 5, 0, 'm', 74, 350, 'O', '(cel\\w*|pecen\\w*) (kure\\b|kuret\\w*|kurat\\w*)', 'Do 1,6 kg. Vyndej vnitřnosti a polož ho prsy nahoru.', {}],
  ['kruta', '', '', 'Krůtí maso', 'krůtí maso', 2, 6, 3.5, 0, 'm', 74, 180, 'O', 'krut\\w*( prs\\w*| mas\\w*| steh\\w*)?', 'Nakrájej ho na kostky 3 cm.', { br: 1 }],
  ['kachna', '', '', 'Kachní stehna', 'kachní stehna', 2, 7, 4, 0, 'm', 74, 300, 'O', 'kach\\w*( steh\\w*)?|hus(a|i|u)\\b( steh\\w*)?', 'Kůži propíchej, vypečený tuk pak slij.', { br: 1 }],

  ['brambory', '', '', 'Brambory', 'brambory', 3, 7, 4, 25, 'z', 0, 200, 'G', 'brambor\\w*', 'Nakrájej je na kusy 3 cm. Dej je dolů, ať jsou ponořené.', {}],
  ['mrkev', '', '', 'Mrkev', 'mrkev', 3, 7, 4, 12, 'z', 0, 80, 'G', 'mrk(ev|v)\\w*', 'Nakrájej ji na kolečka 2 cm.', {}],
  ['korenova', '', '', 'Kořenová zelenina', 'kořenovou zeleninu', 3, 7, 4, 15, 'z', 0, 120, 'G', 'koren\\w* zelen\\w*|petrzel\\w*|pastin\\w*|celer\\w*|tur[ií]n\\w*|zelenin\\w*', 'Nakrájej ji na kusy 2 cm.', {}],
  ['cibule', '', '', 'Cibule', 'cibuli', 3, 5, 2.5, 0, 'z', 0, 60, 'G', 'cibul\\w*', 'Nakrájej ji nadrobno.', {}],
  ['zeli', '', '', 'Zelí', 'zelí', 3, 6, 3, 0, 'z', 0, 180, 'J', '(kysan\\w*|cerven\\w*|bil\\w*)? ?zel(i|im|nou|ny|ne)\\b', 'Nakrouhej ho najemno. Kysané trochu vymačkej.', {}],
  ['dyne', '', '', 'Dýně', 'dýni', 3, 5, 3, 15, 'z', 0, 180, 'G', 'dyn\\w*|hokkaid\\w*', 'Nakrájej ji na kusy 3 cm. Hokkaidó se neloupe.', {}],
  ['batat', '', '', 'Batáty', 'batáty', 3, 6, 3, 18, 'z', 0, 180, 'O', 'batat\\w*', 'Nakrájej je na kusy 3 cm.', {}],
  ['zampiony', '', '', 'Houby', 'houby', 3, 6, 3, 0, 'z', 0, 80, 'G', 'zampion\\w*|houb\\w*|hub(y|ami|ach)\\b|hrib\\w*', 'Menší nech vcelku, větší rozpul.', {}],
  ['paprika', '', '', 'Papriky', 'papriky', 3, 4, 2, 8, 'p', 0, 100, 'O', 'paprik(y|a|u|ami|ou)\\b|lusk\\w* paprik\\w*', 'Nakrájej je na proužky.', {}],
  ['rajcata', '', '', 'Rajčata', 'rajčata', 3, 6, 3, 0, 'z', 0, 120, 'O', 'rajc\\w*|protlak\\w*|passat\\w*', 'Čerstvá nakrájej, z plechovky přidej i se šťávou.', {}],
  ['cuketa', '', '', 'Cuketa', 'cuketu', 3, 2, 1, 7, 'p', 0, 120, 'O', 'cuket\\w*|lilek|lilk\\w*', 'Nakrájej ji na kolečka 2 cm.', {}],
  ['hrasek', '', '', 'Hrášek', 'hrášek', 3, .5, .5, 8, 'p', 0, 60, 'O', 'hrasek|hrask\\w*', 'Může být rovnou z mrazáku.', { frz: 1 }],
  ['brokolice', '', '', 'Brokolice', 'brokolici', 3, 1, .5, 8, 'p', 0, 130, 'O', 'brokol\\w*', 'Rozeber ji na růžičky.', { frz: 1 }],
  ['kvetak', '', '', 'Květák', 'květák', 3, 2, 1, 10, 'p', 0, 150, 'O', 'kvetak\\w*', 'Rozeber ho na růžičky.', { frz: 1 }],
  ['fazolky', '', '', 'Zelené fazolky', 'fazolky', 3, 2, 1, 8, 'p', 0, 100, 'G', '(zelen\\w* )?fazolk\\w*|lusk(y|u)\\b', 'Odřízni konce.', { frz: 1 }],
  ['kukurice', '', '', 'Kukuřice', 'kukuřici', 3, 2, 1, 12, 'p', 0, 120, 'O', 'kukuric\\w*', 'Klas překroj na půl.', { frz: 1 }],

  ['cocka', '', '', 'Čočka', 'čočku', 4, 6, 3, 0, 'z', 0, 80, 'O', 'cock\\w*', 'Propláchni ji. Namáčet ani předvařovat ji nemusíš.', { liq: 3 }],
  ['fazkons', 'fazole', 'Z plechovky', 'Fazole z plechovky', 'fazole', 4, 4, 2, 0, 'z', 0, 130, 'O', 'fazol\\w* (z plechovky|v plechovce|z konzervy|v konzerve)', 'Propláchni je. Jsou uvařené, stačí je prohřát v omáčce.', {}],
  ['fazsuch', 'fazole', 'Suché', 'Suché fazole', 'fazole', 4, 8, 6, 0, 'z', 0, 80, 'G', '(such\\w*|namocen\\w*|cerven\\w*|bil\\w*) fazol\\w*', 'Přes noc je namoč a vodu slij. Pak je na plotně v čerstvé vodě prudce vař 30 minut a vodu zase slij. Syrové, hlavně červené, jsou jedovaté a pomalý hrnec je sám nezneškodní.', { liq: 3, boil: 1 }],
  ['hrach', '', '', 'Hrách', 'hrách', 4, 8, 5, 0, 'z', 0, 80, 'O', 'hrach\\w*|hrachov\\w*', 'Půlený hrách propláchni. Celý přes noc namoč.', { liq: 3 }],
  ['cizrna', '', '', 'Cizrna z plechovky', 'cizrnu', 4, 5, 2.5, 0, 'z', 0, 130, 'O', 'cizrn\\w*', 'Propláchni ji. Suchou musíš přes noc namočit a na plotně 10 minut prudce vařit.', {}],

  ['losos', 'ryba', 'Losos', 'Losos', 'lososa', 5, 2, 1, 10, 'p', 63, 160, 'O', 'loso\\w*', 'Kůží dolů. Ryba jde do hrnce až nakonec.', {}],
  ['file', 'ryba', 'Bílé filé', 'Rybí filé', 'rybu', 5, 2, 1, 9, 'p', 63, 170, 'O', '(rybi )?file\\w*|tresk\\w*|kapr\\w*|pstruh\\w*|candat\\w*', 'Dej ji do hrnce až nakonec, ať se nerozpadne.', {}],

  ['vejce', '', '', 'Vejce natvrdo', 'vejce', 6, 0, 0, 11, 'o', 0, 110, 'G', 'vejc\\w*|vajic\\w*|vajec', 'Rovnou z lednice. Po uvaření je dej do studené vody.', {}],
  ['knedlik', '', '', 'Knedlíky', 'knedlíky', 6, 0, 0, 15, 'o', 0, 150, 'O', '(houskov\\w* |bramborov\\w* )?knedl\\w*', 'Hotové nakrájej na plátky, ohřejí se za 10 až 15 minut.', {}],
  ['buchty', '', '', 'Buchty na páře', 'buchty', 6, 0, 0, 12, 'o', 0, 180, 'O', 'bucht\\w*|kynut\\w*|parene? buch\\w*', 'Nech mezi nimi místo, zvětší se. Během vaření neotvírej.', {}],

  ['ohrev', '', '', 'Ohřátí hotového jídla', 'jídlo', 7, 0, 0, 0, 'o', 74, 350, 'N', 'ohrat\\w* jidl\\w*', 'Jen jídlo, které už bylo uvařené a stálo v lednici.', { prog: 'REHEAT', h: 1 }],
  ['teple', '', '', 'Udržení v teple', 'jídlo', 7, 0, 0, 0, 'o', 0, 350, 'N', 'udrz\\w*( v)?( tepl\\w*)?|drzet teple|na oslavu', 'Jen jídlo, které je už horké. Studené v tomhle programu neohřívej.', { prog: 'SIMMER', h: 4 }]
];
const DB = RAW.map(r => ({ id: r[0], fam: r[1], v: r[2], n: r[3], a: r[4], cat: r[5], lo: r[6], hi: r[7], st: r[8], lay: r[9], safe: r[10], g: r[11], src: r[12], rx: r[13], prep: r[14], ...r[15] }));
const BY = Object.fromEntries(DB.map(d => [d.id, d]));
