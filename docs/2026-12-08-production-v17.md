# Nasazení hlasové V17

08. 12. 2026 14:03 CET (Europe/Prague)

- **PASS nasazení** — veřejný web podává obsah produkčního commitu `9cb8971bd4b17bf5c1ae835da81af84cf5adcc06`. Ověřeno HTTP 200 a shoda úvodní stránky a čtyř hlasových modulů.
- **PASS regresní testy** — čtyři sady Node, čtyři simulované hlasové průchody v Chromium a osm kontrol článku na mobilní a desktopové šířce. Ověřená dostupnost čtyř veřejných jazykových verzí nového článku. Publikační automatizace se neměnily.
- **PASS uživatelský test soukromé V17** — vstup do Témat a výběr „Výživa a recepty“ v Android Chrome. Spolehlivost výběru napoprvé, zejména u článku, zůstává otevřená. Fyzický test byl na soukromé V17.
- **Obnova** — `backup/pre-v17-20261208` odkazuje na předchozí `e4b52a6aa9efc2ff98e098bf0e350b8125aa1c4a` včetně nového článku. Soukromá V17 a existující MASTER větve zůstaly zachované.

[Produkční hlasový režim](https://diakompas.github.io/diakompas/?dk4view=blind&lang=cs&v=9cb8971)
