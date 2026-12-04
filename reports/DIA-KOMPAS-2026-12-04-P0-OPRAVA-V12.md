# DIA Kompas 4.0 — P0, cílená oprava V12

Ověřeno **2026-12-04 08:21:34 CET (Europe/Prague)**.

- [Soukromá verze 13 pro Android Chrome](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs). Odkaz používá stávající přístup oprávněného účtu.
- Větev `fix/v12-five-voice-regressions-20261204`, commit kódu `85bd8fea401aa9352620c05e9c33cf51274af2cf`. Výchozí větev přirozené navigace končila commitem `0e887d6f2f394a778adaa124b440faecb0f31c92`.
- Soukromá nasazená revize `3cbbc8998ba3687a427587fe6e4c5bb38e3018d8`, nasazení `appgdep_6b12693a2da48191b2dc9c3790e46019`. Stávající privátní režim s jedním oprávněným účtem zůstal zachován.

## Pět závad a cílené opravy

Původní uživatelský výsledek V12 na telefonu byl 8 PASS, 5 FAIL, 0 BLOCKED. Níže jsou příčiny a rizikové cesty doložené kódem a simulací. Pro konkrétní vstupy z telefonu nebyly k dispozici nezpracované přepisy ani události syntézy.

| Závada | Zjištění ve V12 | Cílená oprava |
| --- | --- | --- |
| 4 – Dva | Čistý přepis „dva“ už měl správnou mapu. Při rozděleném přepisu nebo názvu volby mimo podporované tvary se k tématům nedošlo a některé použitelné alternativy se ignorovaly. | Přijímají se konkrétní krátké varianty a alternativy. Přesměrování zůstává omezené kontextem hlavní nabídky. „Jedna“ zůstává na původní trase. |
| 9 – Závěrečná nabídka | Přehrání záviselo jen na syntéze a její koncové události. Bez události mohl přechod uváznout až do dlouhého časového limitu. Chybějící událost je reprodukovaná závada, přesný průběh na původním telefonu nebylo možné doložit. | Závěr má čtyři nahrávky schváleného textu a syntetickou zálohu při chybě přehrání. Syntéza má záložní dokončení po dvou potvrzeních nečinnosti. Po závěru zůstávají připomenutí po 5 a 10 s a poté ticho. |
| 10 – Opakovat | Čtečka zkoušela pouze první návrh přepisu a filtr mohl odmítnout správný povel shodný s právě dočteným slovem. | První platný přepis má přednost, jednoznačná alternativa pomůže u krátkého nejistého přepisu. Nový začátek řeči v tiché pauze může přijmout povel hned po dočtení. Přijaté „Opakovat“ čte stejný článek od titulku. |
| 11 – Návrat | Platí stejné omezení prvního návrhu a filtru. Pokud povel neprošel, akce návratu se nespustila. | Povel se zpracuje ve stavu článku nebo jeho závěru a použije uloženou rodičovskou nabídku. |
| 12 – Okamžité zastavení | Odmítnutý přepis původní frontu nezrušil. Pozdní události je nutné oddělit od nového čtení, zejména po přidání přehrávače závěru. | Přijatý povel před přechodem ruší pauzu, časovač, frontu a aktivní syntézu nebo nahrávku. Opožděné události staré hlasové úlohy jsou ignorované. |

Pokud stránka právě vyslovuje shodný povel, filtr jej nadále může odmítnout jako vlastní ozvěnu. Čerstvý začátek řeči v pauze a správný přepis v této situaci mají samostatný test. Původní Web Speech API, počet relací a hodnoty obou pauz jsou zachované.

## Všech 13 scénářů

**Interní součet V13: 13 PASS / 0 FAIL / 0 BLOCKED. Opakování na fyzickém Androidu: BLOCKED.** Prohlížečové průchody používají skutečné rozhraní webu se simulovaným přepisem a událostmi mikrofonu, syntézy a přehrávání. Přesné časování ověřují testy s řízenými hodinami.

| # | Scénář | Interní stav | Doklad |
| --- | --- | --- | --- |
| 1 | Krátké přivítání | PASS | Zachované nahrávky a správná volba jazyka ve čtyřech průchodech. |
| 2 | Automatické zapnutí mikrofonu | PASS | Po simulovaném konci přivítání jediný potvrzený vstup. |
| 3 | Jedna | PASS | Přechod do kroků v CZ, SK, EN a HU. |
| 4 | Dva | PASS | Témata i pro krátký nejistý přepis s platnou alternativou. Povely podnabídek nedostaly mapu hlavní nabídky. |
| 5 | Třísekundové pauzy | PASS | 3000 ms, začátek řeči před koncem odloží pokračování. |
| 6 | Nejvýš dvě připomenutí a ticho | PASS | Přesných 5 a 10 s, příkaz i po další minutě. |
| 7 | Aktivní mikrofon při čtení | PASS | Simulovaná relace aktivní při čtení článku i závěru, nejvýš jeden posluchač. |
| 8 | Dvousekundové pauzy | PASS | Časovaný test odstavců ověřil 2000 ms a pozastavení při začátku povelu. |
| 9 | Závěrečná nabídka | PASS | Dočtení otevřelo správnou nahrávku ve všech jazycích. Ověřená také chyba přehrávání, záložní syntéza a chybějící koncová událost syntézy. |
| 10 | První Opakovat | PASS | První platný přepis v pauze obnovil aktuální článek od titulku. Vlastní hlas nabídky jej nespustil. |
| 11 | První Návrat | PASS | Článek se zavřel a obnovila se předchozí nabídka. Návrat z kroků otevřel hlavní nabídku. |
| 12 | Okamžité zastavení | PASS | Starý článek se po návratu znovu nerozběhl ani po dodání staré koncové události přehrávače nebo syntézy. |
| 13 | Vizuální a hlasová synchronizace | PASS | Trasy kroků a témat, otevření správného modálu a jeho zavření. |

Jednotkové sady `audit/voice-reconstruction.mjs`, `audit/natural-voice-navigation.mjs` a `audit/v12-voice-regressions.mjs` prošly. Všechna čtyři MP3 závěru byla dekódovatelná. Autorizovaný HTTPS požadavek s cache revalidací vrátil HTTP 200 s odkazem na nový modul v HTML. Pět upravených JavaScriptových modulů a čtyři nahrávky se shodovaly se sestavením po bajtech. HTML mělo po cestě rozdílnou délku, proto u něj ověřujeme značku revize a požadovanou adresu. Cloudový Chrome bez oprávněného přihlášení správně zobrazil přihlašovací bránu.

## Skutečně změněné soubory

- `index.html`, `assets/assistant4/assistant.js` — odkazy na odpovídající verzi modulů.
- `assets/assistant4/accessibility.js`, `assets/assistant4/voice-controller.mjs`, `assets/assistant4/voice-articles.js`, `assets/assistant4/speech.js` — cílená oprava přepisu, zakončení, čtení a rušení.
- `assets/assistant4/welcome/README.md`, `assets/assistant4/welcome/cs-article-end.mp3`, `assets/assistant4/welcome/sk-article-end.mp3`, `assets/assistant4/welcome/en-article-end.mp3`, `assets/assistant4/welcome/hu-article-end.mp3` — nahrávky a návazná atribuce.
- `audit/v12-voice-regressions.mjs` — regresní test. Tento report byl přidán samostatným archivním commitem.

## Ochrana prostředí

- Před zahájením bylo ověřeno, že privátní verze 12 vychází z `3ae448631244677cc490517b93e8607ac04753f6`. Její obnovitelný archiv zůstal na hostingu (`sha256:6da3fb3954bd5b405d8f0903a4fd050a313db9b0345457f58c30db458842cdb0`). Navíc prošel zkušební klon úplného Git bundle a `git fsck`.
- `main` před i po nasazení `d93281cf73563e2e0eb5d73b4c6544fdcc31d041`. Záloha `backup/main-before-voice-reconstruction-20261202` nadále ukazuje na stejnou revizi. `master-voice-active-reading-20261202` nadále ukazuje na `dcf7877c0f9de4a72b014b209f42211ca8a84ff1` a MASTER V5 na `4d5022cc704136ef713f6bde287f35e3718b5b8e`. Žádný MASTER včetně v30 ani starší zálohy nebyly upraveny nebo smazány.
- V produkci se nic nenasazovalo. Oprava je pouze v soukromé verzi a na vývojové větvi.

Zbývá opakovat původních 13 scénářů s mikrofonem telefonu. Pro pět oprav nejdřív zkusit „Dva“ v hlavní nabídce, dočíst jeden článek, po závěru pronést jednou „Opakovat“ a při dalším čtení jednou „Návrat“. Zaznamenat, zda se původní článek po návratu ještě ozval.
