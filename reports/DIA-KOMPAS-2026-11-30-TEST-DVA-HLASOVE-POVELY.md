# DIA Kompas 4.0 – test dvou hlasových povelů

30. 11. 2026, 15:01 CET (Europe/Prague)

| Oblast | Stav | Výsledek |
| --- | --- | --- |
| Výchozí kód | PASS | `fix/two-voice-commands-20261130` a schválený commit `0e514ff9e14fdf07a8732026017ff5c3e6892d08`. Kompletní porovnání potvrdilo shodu všech 246 webových souborů. |
| Funkční a regresní test | PASS v simulaci | 16 kontrol v každém z CZ, SK, EN a HU. Prošlo uvítání, aktivace navádění, uložení nácviku dvěma skupinami po třech zvukových vzorcích, navigace, opakování a návrat během syntézy, ignorování nenacvičeného vzorku Stop, výstup z článku a návrat k Názvosloví. Dalších 9 kontrol v CZ simulovalo absenci potlačení ozvěny. AudioWorklet ověřen s testovacím signálem na 16, 44,1 a 48 kHz. |
| Fyzický mikrofon Android Chrome | BLOCKED | Pro stav a audio vstup byl použit testovací prohlížeč se simulovaným zvukem. Spolehlivost na telefonu je třeba posoudit samostatně. |
| Nasazení | PASS | Soukromá verze 9, commit hostingu `8d5e1b44fbd058bc1b78c6f78d0e16c2e2e83e37`, nasazení `appgdep_6b0d819147788191ad517a17a25627ef`. Přímá HTTPS adresa do českého režimu pro nevidomé odpověděla bránou a zachovala oba parametry po přihlášení. |
| Produkce a MASTER V5 | PASS | `main` i `master-v5-20261129` ověřeny na `4d5022cc704136ef713f6bde287f35e3718b5b8e`. Předchozí soukromý MASTER zůstal uložený jako verze 8. |
