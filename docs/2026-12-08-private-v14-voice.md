# Soukromá V14 – hlasová navigace

8. 12. 2026 v 09:41 CET (Europe/Prague)

## Výsledky

- **PASS Android Chrome, V13** — krátké přivítání a závěrečná nabídka zazněly podle uživatelského testu.
- **FAIL Android Chrome, V13** — „Dva“ a „Návrat“ zafungovaly podruhé. Volba článku číslem selhala. Varianta názvu tématu o výživě byla nespolehlivá.
- **PASS V14, automatizace** — čtyři sady Node a simulovaný průchod v Chrome pro češtinu, slovenštinu, angličtinu a maďarštinu, včetně volby článků podle čísla, alternativ přepisu, návratu, ochrany proti ozvěně a pozdě doručeného přepisu.
- **PASS soukromé nasazení** — HTML vrátilo HTTP 200 s identifikátorem změny. Hlasové moduly a čtyři nahrávky závěrečné nabídky odpovídají souborům nasazené revize.
- **BLOCKED fyzické ověření V14** — chybí test na skutečném zařízení. Prvotní příčina každého ztraceného povelu ve V13 bez přepisů z telefonu není prokázána.

## Změny

Číslování článků přijímá kombinace typu „Článek číslo jedna“. Při výběru se zohledňují jednoznačné alternativy přepisu. České a slovenské téma o výživě přijímá zkrácené názvy. Hlasový řadič vyhodnocuje pozdě doručené výsledky z poslechové pauzy v rámci stejné fáze a úlohy. Technologie mikrofonu, časování pauz a nahrávky závěrečné nabídky byly zachovány.

Zdroje Sites: `dist/index.html`, `dist/assets/assistant4/{accessibility.js,assistant.js,voice-articles.js,voice-controller.mjs}`, `audit/voice-menu-followup.mjs`.

Soukromá revize V14 `79a70547ca1cdf39896bad6c5b4dc1dc1936927e`. Obnovitelná verze V13 `3cbbc8998ba3687a427587fe6e4c5bb38e3018d8` zůstává v historii Sites. GitHub větev tohoto reportu archivuje výsledky, zdrojový commit V14 je v repozitáři Sites. Tento zásah se nedotkl produkce, hlasových MASTERů ani publikačních plánů.

[Soukromý test V14 v Android Chrome](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs)
