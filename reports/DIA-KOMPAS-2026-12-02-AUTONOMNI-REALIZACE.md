# DIA Kompas 4.0 — technický report za 2. prosince 2026

Záznam ověření: 2026-12-02 08:46:05 CET (Europe/Prague).

- Produkční web: [DIA Kompas](https://diakompas.github.io/diakompas/).
- Soukromý HTTPS test: [Hlasový režim pro Android Chrome](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs). Náhled má omezený přístup.
- Vyšlo **1 nové téma ve 4 jazykových verzích** (čeština, slovenština, angličtina a maďarština) a **3 sociální příspěvky**.

| Úkol | Stav | Výsledek |
| --- | --- | --- |
| 1. Sociální sítě | PASS | Jeden příspěvek na Facebooku, jeden na Instagramu a jeden YouTube Short. Metricool u všech zaznamenal publikaci. Samostatná kontrola veřejných adres vrátila HTTP 200 a odpovídající metadata příspěvků. |
| 2. Redakční automatizace | BLOCKED | Ruční průchod od zdrojů přes čtyři veřejné jazykové verze po tři potvrzené sociální příspěvky prošel. Oba opravené automatické běhy jsou zapnuté a jejich vykonání po změně zatím nebylo zaznamenáno. |
| 3. Mikrofon | BLOCKED | Soukromá verze 10 je nasazená. Ovládací prvky, navigace a simulovaná ochrana před ozvěnou prošly. Fyzický mikrofon a hlasové povely během čtení v Android Chrome čekají na zkoušku na zařízení. |
| 4. Stabilita a bezpečnost | PASS | GitHub Pages nasazeny a porovnány se zdroji. 96 mobilních a responzivních kontrol a 56 kontrol Issue #30 prošlo. Opraveny dva odborné odkazy, osm karet a zálohy jsou zachovány. |
| 5. SEO | BLOCKED | Produkční metadata, sitemap a strukturovaná data byly ověřeny. Chybí přístup k ověřené službě Google Search Console pro tuto adresu. Žádost o indexaci nebyla podána a stav v indexu nebyl potvrzen. |

## Publikace a redakční evidence

- Živý článek [Diabetes a sluch](https://diakompas.github.io/diakompas/cs/clanky/diabetes-a-sluch-20261202/) vyšel z jednoho společného podkladu pro čtyři jazykové verze. Kontrola zahrnula historii témat, odborné zdroje CDC a NIDCD, vazby z titulní stránky a jazykových přehledů, metadata a vlastní ilustrační obrázek (označený v článku).
- Facebook [publikovaný příspěvek](https://facebook.com/122100759387513360/posts/122123416131513360), Metricool 450564501. Instagram [publikovaný příspěvek](https://www.instagram.com/p/DgcBLzVDzi3/), Metricool 450564560. YouTube [publikovaný Short](https://www.youtube.com/shorts/tngcRRFfAHg), Metricool 450564536. Metricool u všech uvádí 08:28 Europe/Prague. U Facebooku a Instagramu odpovídá veřejný popis, u YouTube potvrdilo oEmbed veřejný název a autora DIA Kompas. Popisy odkazují na vydaný článek; použitý obrázek a video byly vytvořeny pro tuto publikaci.
- Redakční repozitář `DIAKompas/DIAKompas-Editorial`: převod zdrojového obsahu pro vydání `113382eb0170e9eb5f7ec3246fffd04d7f10e38c`, doklady o vydání a publikaci `1a911e6ef527141ff0234b78a58c3849b9b74c78`. Dodatečně ověřen starší článek o chřipce ve čtyřech jazycích a opraven jeho stav ve frontě, commit `1b73577d18f1db473c1cb7de16b540314400f3d2`. Stávající strukturální validátor v obou případech PASS.
- Existující úloha v 09:00 Europe/Prague ověřuje vydání na webu. Úloha v 15:00 pracuje s již potvrzenými veřejnými stránkami, kontroluje duplicity a ukládá doklad o publikaci pro každý účet. Poslední evidované samostatné běhy 30. 11. selhaly. Aktualizované rozvrhy jsou aktivní. Ruční spuštění se provádělo v této relaci, samostatný plánovaný běh po opravě zatím chybí.

## Soukromá hlasová verze

- Výchozí zdroj `0e514ff9e14fdf07a8732026017ff5c3e6892d08`, soukromá revize testu `81470aba454c89a7d98c54b47b3bda5b1d1c7c6c`, nasazení `appgdep_6b0fc816c7b88191898941a58ce62d7a`. Předchozí soukromá verze 9 zůstává dostupná k obnově u poskytovatele.
- Zůstává stávající lokální zpracování vstupu mikrofonu přes AudioWorklet a potlačení akustické ozvěny v prohlížeči. Rozpoznávač nově kontroluje, zda variantu povelu „Opakovat“ nebo „Návrat“ neobsahuje aktuální či nedávno přečtená věta, s 1,8sekundovou rezervou. Běžná hlasová navigace a čtyři jazyky zůstávají dostupné. Změny mikrofonu jsou v soukromém prostředí.
- Prohlížečové testy ověřily 64 scénářů ve čtyřech jazycích. Lokální simulace se syntetickými zvukovými vzorky ve všech čtyřech jazycích rozpoznala oba povely, při odpovídající větě odmítla vlastní ozvěnu a zachovala aktivní simulovaný vstup. Povel shodný s právě nebo nedávno čteným textem může filtr v tomto okně odfiltrovat i při ručním vyslovení. Lokální režim před prvním použitím vyžaduje nastavení přes „Nastavit povely během čtení“ a tři vzorky každého ze dvou povelů pro daný jazyk. Po nastavení se při zkoušce vysloví každý povel jednou během běžícího čtení. Součástí technické kontroly byly také tři vzorkovací frekvence. Ve zkoušce bez prohlížečového potlačení ozvěny zůstala samotná syntéza bez povelu správně bez reakce. Při přímém smíchání obou hlasů (pozadí s RMS 44 % úrovně povelu) detektor v žádném ze čtyř jazyků nepřijal povel. Při přimíchaném pozadí s RMS 3 % prošly oba vzorky ve všech jazycích, při 10 % byl výsledek různý podle jazyka a povelu. Tyto zkoušky neověřují účinnost potlačení ozvěny na Androidu. Schopnost zachytit reálný hlas přes reproduktor a mikrofon telefonu během čtení zůstává otevřená.

## Produkce, testy a zálohy

- Článek, technické SEO a aktualizace regresí `f76ca30b09618c981a3502e2a3c0549350bc54aa`. Revize `08daae865af6fc8c6a6cc7b6bfbece86a29142d1` přidala cílené zvětšení mobilních nápisů z 11 na 12 px. Finální `main` má revizi `d93281cf73563e2e0eb5d73b4c6544fdcc31d041`, která mění pouze čekání regresního testu na shodu nasazeného HTML s revizí. V prvním běhu se český scénář spustil s předchozí stránkou. Opakování po nasazení prošlo s výsledkem 96 PASS. Navazující změna zachovala čtyři sloupce a osm tematických karet. Prohlížeč při šířce 393 px ověřil 24 textových prvků v každém ze čtyř jazyků bez nechtěného ořezu a vodorovného přetečení.
- GitHub Actions: [GitHub Pages](https://github.com/DIAKompas/diakompas/actions/runs/46834382962) PASS. [Mobilní a responzivní kontroly](https://github.com/DIAKompas/diakompas/actions/runs/46834384423) 96 PASS, 0 FAIL, 0 BLOCKED. [Regrese Issue #30](https://github.com/DIAKompas/diakompas/actions/runs/46833679166) 56 PASS, 0 FAIL, 0 BLOCKED. Ověřena shoda surové produkční titulní stránky s finální revizí, shoda s vydáním pro čtyři stránky článku, sitemapu, robots.txt, aktualizované odborné odkazy, obrázek a video. Ruční prohlížečové zkoušky zahrnuly mobil, tablet a desktop, osm tematických karet, čtyři jazyky a 44 receptů.
- Opravené odborné odkazy směřují na stejné publikace ADA v PubMed Central (`PMC12690172` a `PMC12690173`). Redakční validace je oddělená od testů hlasového asistenta.
- Obnovitelná produkční záloha `backup/verified-production-20261201` ukazuje na `eccd2d0eb87bd90c7f04279332e0360c214d9e74`. MASTER V5 `master-v5-20261129` zůstává `4d5022cc704136ef713f6bde287f35e3718b5b8e`. ZIP MASTER v30 je zachován se SHA-256 `57cb138b54f0d55f2a4d5314afb1a07c266a13fc155a3d18ee040b648a6b13b6`.

## SEO a indexace

- Titulní stránka a její jazykové verze rozšiřují popis skutečných funkcí a témat, včetně přístupnosti pro nevidomé a slabozraké, hlasového průvodce, měření glykémie a CGM, moderní léčby, výživy a receptů. Titulní popisy a Open Graph odpovídají obsahu. Specifické fráze o AI byly pokryty popisem dostupného interaktivního asistenta bez příslibu generativních odpovědí.
- Ověřena funkční `robots.txt`, kanonické adresy, `hreflang` (čtyři jazyky plus `x-default` u nového článku) a strukturovaná data `Article`. Sitemap má 113 jedinečných adres oproti dřívějším 109. Všech 113 adres vrátilo HTTP 200.
- Ověřená služba pro produkční web se v dostupném připojení Search Console nezobrazila. Veřejná dostupnost a sitemap byly potvrzeny. Kontrola v indexu a žádost o indexaci zůstávají zablokované.
