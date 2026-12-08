# Soukromá V19 – volba článku v poslechové pauze

8. 12. 2026, 14:56 CET (Europe/Prague).

- Produkční V18 na telefonu otevřela obě hlavní sekce, ale následný hlasový výběr článku byl podle uživatele nespolehlivý.
- Seznam čeká s běžící poslechovou pauzou na aktivní zvukový vstup, je-li rozpoznávání povoleno. Zbývající čas pokračuje po obnovení zvuku a poslední položka má vlastní pauzu. Chybějící událost konce řeči nemůže pauzu zablokovat bez omezení. Volba v obou sekcích přijímá číslo a jednoznačný název.
- **PASS automatizace:** čtyři sady Node. Simulace v Chromium pro CZ/SK/EN/HU otevřela položku jménem v části Začínáme s diabetem a v Tématech ověřila otevření článku jménem i číslem po simulovaném výpadku vstupu.
- **PASS nasazení:** soukromá V19 `e4c3ee8a6ccee76c7a563d7b8e94246000079d45`. Předchozí soukromá V18 `35b0d268eee118423284118f6a3d2c06ff2128b5` je v historii Sites. Produkce a MASTER V18 zůstaly na `a24b224`.
- **BLOCKED fyzický test:** chování při skutečném mluvení na telefonu zatím nebylo ověřeno.

[Soukromá V19](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs&release=v19)
