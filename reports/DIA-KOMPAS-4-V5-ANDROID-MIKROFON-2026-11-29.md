# DIA Kompas – navázání poslechu po nácviku ve verzi 5

29. 11. 2026, 15:36:49 CET (Europe/Prague)

| Kontrola | Stav | Výsledek |
| --- | --- | --- |
| Původní verze na Androidu | FAIL | Uživatel ohlásil, že v samostatném Chrome fungoval vstup při nácviku a poslech se při čtení neobnovil. Na snímku v Chrome je vidět aktivní nácvik a opakování povelu. V náhledu ChatGPT je zaznamenaná samostatná obecná chyba mikrofonu. Snímky nedokládají potvrzení uložení profilu ani příčinu nezdařeného poslechu. |
| Nácvik, předání zvuku a ovladače | PASS v simulaci | Jeden vzorek pro každý z pěti povelů, zachování dříve uložených dvojic. Znovu se použije zvukový kontext vytvořený klepnutím při nácviku a mikrofonní stream se znovu otevře pro čtení. Tlačítko ve čtečce umožňuje zopakovat nezdařený start. Stav poslechu a důvody neúspěchu se oznamují přímo ve čtečce. Náhradní režim při chybějícím potlačení ozvěny prošel. |
| Regrese | PASS v simulaci | 16 kontrol na jazyk v CZ, SK, EN a HU. Na syntetických vzorcích 20/20 čistých povelů, 16/20 při zeslabeném rušení, 0/20 při plném rušení. Při samotném testovacím čtení nebyl zjištěn falešný povel. Syntaxe a git diff --check prošly. |
| Opravená revize na fyzickém Androidu | BLOCKED | Bez přístupu k telefonu a jeho živému mikrofonu jsem nemohl ověřit souběh poslechu s reproduktorem ani určit definitivní příčinu předchozího selhání. |
| Soukromé nasazení | PASS | https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/ otevřel přihlašovací bránu. Interní verze 7, revize `ff64b918749df2731b17f6471a6a993d4924b9b4`, nasazení `appgdep_6b0c387656b08191808d38489e237c7f`. |

Návrat k původnímu testu v5 je možný přes soukromou revizi `bff95b50a1df68f77417f9901b825de70b003d18`, nasazení `appgdep_6b0c345dbab881918b7b6afc06672e93`. Záloha v4 identifikovaná v reportu v5, MASTER v30 a veřejná produkce zůstaly beze změn. Snímky uživatele nejsou součástí repozitáře ani nasazení.
