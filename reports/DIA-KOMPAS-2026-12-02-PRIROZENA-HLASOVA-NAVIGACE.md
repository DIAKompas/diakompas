# DIA Kompas 4.0 — přirozená hlasová navigace

Ověřeno **2026-12-02 14:55:38 CET (Europe/Prague)**.

- [Soukromá verze 12 pro Android Chrome](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs). Odkaz vyžaduje oprávněný účet.
- Vývojová větev `fix/natural-voice-navigation-20261202` a revize `51a2de96046a21c56e1eabac490156d18bee8ac6`.
- Soukromá revize `3ae448631244677cc490517b93e8607ac04753f6` a nasazení `appgdep_6b1022ebb8f08191b0fb963fca4272ba`.

## Navázání a záloha

Po obnovení byla na hostingu soukromá verze 11 na revizi `5ef086e4171b983ccfff677b8a2cb343d4d7dc74` a rozpracovaná větev vycházela ze schválené revize `dcf7877c0f9de4a72b014b209f42211ca8a84ff1`. Implementace pokračovala v oddělené pracovní kopii. Soukromá verze 11 má obnovitelný archiv u hostingu a samostatnou zálohu `private-v11-5ef086e.bundle` s úplnou historií. Ověřen zkušební klon, výsledný HEAD i `git fsck`. SHA-256 zálohy: `ad3649cc3478f042f21767de5110f25da2a13e859cbbe2910a4f21cfb67487d6`.

MASTER `master-voice-active-reading-20261202` stále ukazuje na `dcf7877c0f9de4a72b014b209f42211ca8a84ff1`, MASTER V5 je `4d5022cc704136ef713f6bde287f35e3718b5b8e`. MASTER v30 a dřívější zálohy zůstaly zachované. Produkční `main` před i po soukromém nasazení ukazoval na `d93281cf73563e2e0eb5d73b4c6544fdcc31d041`. Změny nezasahují do SEO, redakční automatizace ani sociálních sítí.

## Realizace

- Přesné české přivítání a obě volby hlavní nabídky jsou generované z jednoho textového zdroje a přehrávají se jako jedna souvislá nahrávka. Stejný postup je v CZ, SK, EN a HU. Délka čtyř souborů je přibližně 11 až 14 sekund. Přivítání již neobsahuje návod na ruční ovládání hlasu nebo mikrofonu. Tlačítka zůstala.
- Centrální časování má 3 s mezi názvy kroků, témat a článků a 2 s mezi odstavci čteného článku. Delší odstavec se může technicky rozdělit na kratší úseky bez dvousekundové pauzy uvnitř odstavce. Rozpoznávač zůstává zapnutý i při syntéze a v pauzách. Začne-li prohlížeč hlásit řeč před koncem čekání, časovač ustoupí. Po skončení výpovědi je ještě prostor pro konečný přepis.
- Hlavní nabídka a závěrečná nabídka článku mají nejvýš dvě připomenutí po 5 a 10 sekundách skutečně hlášeného aktivního vstupu. Jestliže Chrome vstup dočasně ukončí, čekání na připomenutí se pozastaví a po obnovení pokračuje. Po druhém připomenutí průvodce čeká na uživatele bez automatického výběru.
- Platný povel zruší původní řeč, frontu a plánované časovače. Opakování funguje pro nabídku i článek. Návrat obnoví rodičovskou nabídku. V hlavní nabídce oznámí aktuální polohu. Podřízené nabídky hlasově uvedou obě ovládací možnosti. Současná technologie Chrome, jediný vlastník mikrofonu a ruční ovládání zůstaly zachované bez nové kalibrace.
- Stávající filtr syntézy má po předchozím úseku 700 ms ochrany. Při zkoušce bez čekání v SK filtr správně odmítl bezprostředně zopakované slovo z výstupu průvodce. Po uplynutí tohoto okna prošel stejný výběr ve všech jazycích.

## Výsledky schválených testů

| Bod | Výsledek | Ověření |
| --- | --- | --- |
| 1–2. Přivítání a plynulá hlavní nabídka | PASS | Přesné české řetězce automaticky ověřeny. Čtyři skutečné zvukové soubory vygenerovány z příslušného textu, čitelné přes ffmpeg. Digitální kontrola neuvedla žádné ticho delší než 1 s při hranici −48 dB. Prohlížeč vybral správný soubor pro všechny čtyři jazyky. |
| 3. Automatická aktivace | PASS — simulace | Zkouška události `ended` přivítání a následné události `audiostart`. Začátek připomenutí počká na aktivní stav. |
| 4–8. Jedna, Dva, volba kroků, témat a článků | PASS — prohlížeč se simulovanými přepisy | Průchod oběma větvemi a otevření článku ve všech čtyřech jazycích. V češtině vyzkoušeno všech osm kroků i osm témat. Prvních sedm kroků otevřelo konkrétní článek, osmý rozbalil praktickou nabídku. |
| 9. Aktivita mikrofonu při předčítání | PASS — simulace | Během čtení i pauzy byl zaznamenán aktivní stav a nejvýš jedna souběžná relace. |
| 10–11. Přesné pauzy a okamžité přerušení | PASS — řízený čas | Ověřeno 3000 a 2000 ms. Simulovaná řeč zahájená milisekundu před koncem pauzy dostala prostor na dokončení. Platný povel zrušil starou frontu a spustil cílovou akci. |
| 12–14. Vizuální synchronizace, Opakovat, Návrat | PASS — simulovaný přepis v prohlížeči | Ověřeno otevření modálu, začátek článku při opakování, zavření modálu, správná předchozí nabídka a bezpečný návrat v hlavní nabídce. |
| 15–16. Nejvýš dvě připomenutí a delší nečinnost | PASS — řízený čas | Ověřeno 5 a 10 s v hlavní i závěrečné nabídce. Po 60 s nebylo další připomenutí. Průvodce následně přijal volbu. Ověřeno pozastavení odpočtu při restartu mikrofonu. |
| 17–18. Regrese a jazyky | PASS | Oba testy v adresáři `audit` prošly. V CZ, SK, EN, HU zůstalo osm témat a 44 receptů. V běžném režimu se hlasový panel a mikrofon samy nespustily. Při simulovaném zamítnutí oprávnění zůstal funkční výběr tlačítkem. |
| Soukromé nasazení | PASS | Autorizované HTTPS 200 pro titulní stránku, šest modulů a čtyři MP3. Všech 11 odpovědí se po bajtech shodovalo se sestavením. |
| Fyzický telefon a akustické ověření | BLOCKED | Aktuální verze nebyla zkoušena na fyzickém Androidu. Zbývá ověřit povolení mikrofonu, skutečnou odezvu a rozpoznávání při souběhu s reproduktorem. |

Pro ověření na telefonu lze nejprve nechat zaznít obě připomenutí, poté říct „Jedna“ nebo „Dva“ a zvolit položku v třísekundové pauze. U článku zkusit „Opakovat“ v pauze a „Návrat“ při dalším čtení.
