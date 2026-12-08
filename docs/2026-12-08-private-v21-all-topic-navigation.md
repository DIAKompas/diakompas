# Soukromá V21 – hlasový výběr ve všech osmi tématech

8. 12. 2026, 15:14 CET (Europe/Prague).

- V20 v simulaci odmítla právě předčtený název, pokud prohlížeč dodal výsledek bez události začátku řeči. V21 v seznamu Témat a v seznamech jejich článků odděluje hlasový výstup a poslech. Čeká na aktivní zvukový vstup a až potom odpočítá pauzu. Opožděný výsledek z ukončené relace se ignoruje.
- **PASS automatizace:** čtyři sady Node. Simulace v Chromium ve všech čtyřech jazycích prošla všech osm tematických karet podle názvu a otevřela první článek v každém tématu podle názvu. Celkem 32 dvojic téma–článek. Ověřen návrat a zachování poslechu při čtení článku.
- **PASS soukromé nasazení:** V21 `19de8c2c0c443bae236745175c69561d71ff13a8`. Předchozí V20 `343561060993cc77c69eaad7aa410c4b9897f6c4` je v historii Sites. Produkce dál používá MASTER V18 `a24b224`.
- **BLOCKED fyzický test:** simulace používá přepisy z testu, akustické ověření Android Chrome čeká na uživatelský test.

[Soukromá V21](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs&release=v21)
