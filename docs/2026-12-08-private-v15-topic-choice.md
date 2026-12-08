# Soukromá V15 – povel „Dva“ po přivítání

8. 12. 2026 v 11:16 CET (Europe/Prague)

Uživatel potvrdil funkční volbu „Jedna“ a výběr článků. Hlasová volba Témat na úvodu produkční V14 selhala.

- **PASS automatizované testy.** Čtyři sady Node. Osm sekcí je zachováno. V simulaci událostí rozpoznávání v Chromium pro CZ, SK, EN a HU povel pro druhou volbu otevřel Témata napoprvé, přesunul fokus na nadpis a fungoval přechod zpět. Prošly také „Jedna“, otevření článků, opakování a návrat. Nahrávka ani opožděné rozpoznání nahrávky samostatně Témata neotevřely.
- **PASS soukromé nasazení.** V15 `1095525bd1734a8a1a5fe79fcd612fc6cc5eb14f`, předchozí V14 `79a70547ca1cdf39896bad6c5b4dc1dc1936927e` zůstává v historii Sites.
- **BLOCKED fyzický test.** Bez záznamu událostí z Androidu nelze potvrdit, že pozdní start mikrofonu byl jedinou příčinou. V15 otevírá stejnou relaci rozpoznávání před koncem přivítání a odmítá výsledky ze samotné nahrávky. Rozšiřuje přesné varianty druhé volby v hlavní nabídce.
- Produkční web, redakční úlohy a MASTER se při této opravě neměnily.

[Soukromá V15 v hlasovém režimu](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs)
