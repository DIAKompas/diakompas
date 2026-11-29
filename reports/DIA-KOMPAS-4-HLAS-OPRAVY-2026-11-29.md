# DIA Kompas 4.0 – dvě opravy hlasového průvodce

**29. 11. 2026 09:28:50 CET (Europe/Prague)**  
**Celkový stav BLOCKED pro ověření fyzického hlasového přerušení. Společná soukromá verze 3 je nasazena.**

[Testovací prostředí](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/)

| Kontrola | Stav | Výsledek |
| --- | --- | --- |
| Hlasové přerušení během čtení | PASS v simulaci, BLOCKED pro fyzické ověření | Desktopový Chromium 135+ používá samostatnou mikrofonní stopu s požadovaným a ověřeným nastavením potlačení ozvěny a průběžné `SpeechRecognition.start(audioTrack)`. Během syntézy bere pouze povely pro právě čtený článek a filtruje výsledky obsažené v aktuálním nebo nedávno čteném textu. Tato filtrace snižuje riziko ozvěny, skutečný akustický výkon závisí na zařízení. V simulaci na skutečném DOM prošly zastavení, pozastavení, pokračování, opakování a návrat. Skutečný reproduktor a mikrofon jsem v této úloze neověřil. |
| Hlasové přerušení na Chrome pro Android | FAIL pro povely uvnitř řeči v této verzi | Android nemá variantu `SpeechRecognition.start(audioTrack)`. Výchozí rozpoznávač neposkytuje aplikaci možnost předat filtrovanou mikrofonní stopu. Web zachovává dosavadní hlasové povely v pauzách a okamžité ruční ovládání. Tím není splněn požadavek na hlasové přerušení uprostřed řeči na Androidu. |
| Konflikt hlavní a závěrečné nabídky | PASS v automatizovaném testu CZ, SK, EN a HU | České uvítání čte „Začínám s diabetem – řekněte jedna. Témata – řekněte dva.“ Hlavní nabídka používá samostatná čísla, závěrečná používá označené volby pro opakování, Názvosloví a návrat. Přepínač směru se řídí stavem, v němž byla věta rozpoznána. „Bod dva“ po uvítání neotevře Témata. Holé „dva“ po článku neotevře ani Témata, ani Názvosloví. Zachován číselný výběr kroků, témat a článků. |
| Regrese uvítání, startu mikrofonu a výběru článku | PASS v simulaci na verzi 3 | Vstup do režimu pro nevidomé ověřen i bez simulace z běžné stránky. Automatické přehrání a start běžného rozpoznávače, následné kroky a témata a otevření článku ověřeny v simulaci ve všech čtyřech jazycích. Uživatel potvrdil skutečný zvuk a mikrofon u verze 2. To nedokládá fyzický výsledek verze 3. |
| Ochrana obsahu a nasazení | PASS | 23 nových článků, 44 receptů celkem, schémata, fotografie, hologram, uvítací nahrávky a styly se proti verzi 2 nezměnily. Upraveny pouze hlasové moduly a verze jejich URL v HTML. Ověřen stav úspěšného soukromého nasazení a funkční přihlašovací brána na stejné adrese. Obsah a automatické testy byly ověřeny před nasazením na téže revizi. |

## Technické zkoušky a omezení

- 48 kontrol oddělení směrování ve čtyřech jazycích. Samostatný test ověřil potlačení rozpoznaného povelu, pokud jej obsahovala syntetizovaná věta, průchod skutečného vstupu testovacího scénáře a uvolnění stopy.
- Chromium se simulovanou syntézou, rozpoznávačem a mikrofonní stopou. Čtyři úplné průchody a dvě kontroly náhradního režimu pro hlášený Android a chybějící potlačení ozvěny. Ověřen i návrat po časném zavření článku, při kterém se mikrofon obnoví až po dokončení předchozího ukončení relace.
- Pokračování po pauze využívá poslední hranici slova, kterou syntéza oznámila. Pokud ji prohlížeč neposkytne, začne od aktuálního úseku. Po zastavení je pokračování od začátku článku. Fyzický retest na desktopovém Chromu vyžaduje nahlas vyslovit jednotlivé povely během delší věty a ověřit, že čtení samo žádný povel nespustí.
- Dokumentace [SpeechRecognition.start](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/start), [kompatibilita audioTrack](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json), [echoCancellation](https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints/echoCancellation).

## Záloha a revize

- Záloha vznikla před úpravami. Archiv `DIA-Kompas-4-v2-zaloha-20261129.zip` obsahuje úplný Git bundle, zdrojový archiv, pokyny k obnově a SHA-256 součty. Ověřena integrita ZIP, Git bundle i všech tří souborů. SHA-256 ZIP je `e2a212a2ab3693168b4cd9710a651f630a1d1f599b43fc9901bc612f5ad24ee3`. [Obnovitelná záloha verze 2](https://chatgpt.com/library?file_id=libfile_5888a3f18198819195c3ef9ae536cbda&account_id=personal).
- Verze 2 `f5475c1b8a7b3e990d71536cbaae59fc9ea06b7a`. Verze 3 `93b2c9a696c2699f659fe26334f6a867da5806d8`, identifikátor nasazení `appgdep_6b0be200a8ac8191802f4e80975c73d0`.
- MASTER v30 zůstal na `a1d429dae3375e5afb0d51683aadfdcce2955f56`. Veřejný GitHub `main` byl po nasazení stále na `c29ccde00c2540e775476ac20c8245117c307e3f`. Report je v neprodukční větvi `reports/diakompas4-voice-20261129`.
