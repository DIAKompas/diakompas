# Nasazení V14 a obnovení publikačních úloh

8. 12. 2026, 09:56 CET (Europe/Prague)

## Web

- **PASS nasazení** — GitHub Pages zveřejnil revizi `825e84f17f50c6a98b08b4a53af9ef5ad2eab99d`. Veřejná HTML odpověď odpovídá kontrolovanému souboru včetně metadat. Čtyři dotčené hlasové soubory byly porovnány bajt po bajtu.
- **PASS testy** — čtyři sady hlasové regrese v Node a kontrola mobilního rozložení v Chromium na veřejném webu. Veřejný regresní test interakcí v Chromium také prošel.
- **BLOCKED fyzický test** — ověření povelů na skutečném zařízení Android Chrome čeká na uživatelský test.
- **Zálohy** — `backup/pre-v14-20261208` v webovém repozitáři odkazuje na `d93281cf73563e2e0eb5d73b4c6544fdcc31d041`, v redakčním na `55547fd7e52a8203a7b0900ca3855bc843761c49`. Nasazení přesunulo pouze produkční větve main. Soukromá V14 a MASTER větve zůstaly zachovány.

[Veřejný hlasový režim](https://diakompas.github.io/diakompas/?dk4view=blind&lang=cs&v=825e84f)

## Publikování

- **PASS redakční oprava** — redakční main `648cabb0814d670825e3320b4cd0ab75693bcd22`, 12 cílených testů prošlo místně a validační workflow prošlo v GitHub Actions. Přímý anonymní terminál při čtení soukromé fronty vracel HTTP 404. Načtení fronty proběhlo autorizovaným GitHub konektorem, následný dry-run použil uložený ověřený snapshot a veřejné stránky.
- **PASS kontrola duplicit** — dry-run zastavil opětovné vydání obou známých článků. U článku o sluchu přeskočil všechny tři kanály podle existujících záznamů, u článku o chřipce přeskočil sociální fázi kvůli minulému datu vydání. Čtyři jazykové adresy obou historických článků byly dostupné.
- **PASS aktivace** — obnoveny původní úlohy 09:00 a 15:00 s kontrolou úplnosti fronty a potvrzené veřejné publikace. Nejbližší sociální běh 8. 12. v 15:00, první plný cyklus 9. 12. v 09:00 a 15:00.
- **BLOCKED potvrzení provozu** — plánované úlohy ještě neprovedly první plný cyklus. V rámci nasazení bylo vydáno 0 článků a 0 příspěvků. Výsledek sociální fáze počítej až po ověření skutečné publikace na cílovém účtu.
