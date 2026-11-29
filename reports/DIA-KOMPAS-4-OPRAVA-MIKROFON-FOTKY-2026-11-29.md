# DIA Kompas 4.0 – oprava spuštění mikrofonu a náhledy nejnovějších článků

29. 11. 2026, 14:50 CET (Europe/Prague)

| Oblast | Stav | Výsledek |
| --- | --- | --- |
| Uživatelská zkouška na revizi v4 | FAIL | Po doznění uvítání se na uživatelově zařízení mikrofon nespustil. Ze samotného hlášení nelze určit, zda Chrome vrátil chybu, čekal na oprávnění, nebo neotevřel zvukový vstup. |
| Předání zvuku mezi uvítáním a mikrofonem | PASS v simulaci | Po události `ended` čeká modul 450 ms na uvolnění zvuku a spustí Web Speech API. U přechodných chyb před otevřením zvukového vstupu používá omezené opakování. Výslovné zamítnutí oprávnění opakování zastaví. Fyzická aktivace se v UI oznamuje až po `audiostart`. |
| Ověření na fyzickém Androidu | BLOCKED | Nebylo dostupné cílové zařízení se skutečným mikrofonem. Příčina původního selhání na telefonu ani úspěch opravy na tomto telefonu nejsou fyzicky potvrzené. |
| Nejnovější články | PASS | Čtyři originální, fotorealistické AI obrázky WebP pro bazální a bolusový inzulín, budoucnost inzulínové léčby, moderní léčbu diabetu 1. typu a druhy inzulínu. Každý má jiný soubor a 840 × 560 px. Prohlížeč načetl všechny čtyři obrázky v CZ, SK, EN a HU. Ověřeno otevření prvního článku z náhledu a zobrazení původního schématu ve čtečce. |
| Regrese souborů | PASS | Git diff zahrnuje jen domácí náhledy, čtyři nové assety, přechod na mikrofon a aktualizaci verze importu. Soubory receptů, jejich fotografie, odborná schémata a produkční konfigurace zůstaly v původní revizi. Prošel `git diff --check` a kontrola syntaxe modulu. |
| Soukromé nasazení | PASS | Aktivní nasazení appgdep_6b0c2d764e888191aae1f94547177aa0, Sites verze 5. HTTPS adresa otevřela přihlašovací bránu ChatGPT. Obsah ověřen v Chromu na lokálním náhledu ze stejné revize. |

### Provedené simulace

Chrome se simulovaným rozpoznávačem ověřil běžný start až po skončení reprodukce, zotavení po `audio-capture` a `network`, respektování `not-allowed`, uložený vypnutý mikrofon a zrušení čekající aktivace klávesou Escape. Všech šest scénářů prošlo. Testovací soubor není součástí nasazení.

### Revize a obnova

- Předchozí obnovitelná revize `2709e60bb39690e6f548cbb896288c9b70e7c228`, Sites verze 4, nasazení `appgdep_6b0bf169b7f081918c8641f134e8bf44`. Záložní archiv v4 má SHA-256 `a6713aef7dc30b35b4fdb9fe3973258243009ad4f62580f4a99fa119c3e90c6d`.
- Nasazená revize `2d5d9a74891ea206a491cb8b6de5b3268b02c612`, archiv `sha256:d6c2098afd365b8cf87915708466b3e2b1e085fddf8b3d937145465657825fbc`.
- Zálohy MASTER v30, verze 2 a verze 3 se při této opravě neupravovaly. Produkční GitHub main nebyl v této práci měněn.
- Stávající testovací adresa https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/
