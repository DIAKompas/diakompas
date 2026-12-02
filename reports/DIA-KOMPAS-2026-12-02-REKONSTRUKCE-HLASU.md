# DIA Kompas 4.0 — rekonstrukce hlasového modulu

Kontrola: **2026-12-02 09:21:38 CET (Europe/Prague)**

- [Ověřený soukromý test pro Android Chrome](https://dia-kompas-recepty-p1.fairydepot64.chatgpt.site/?dk4view=blind&lang=cs), soukromé nasazení 11.
- Vývojová větev `fix/voice-reconstruction-20261202`, revize `dcf7877c0f9de4a72b014b209f42211ca8a84ff1`.
- Soukromý zdroj `5ef086e4171b983ccfff677b8a2cb343d4d7dc74`, nasazení `appgdep_6b0fd4967738819198df9f46d4bc6009`. Před rekonstrukcí soukromá verze 10, zdroj `81470aba454c89a7d98c54b47b3bda5b1d1c7c6c`.
- Obnovitelná produkční záloha `backup/main-before-voice-reconstruction-20261202` ověřena na revizi `d93281cf73563e2e0eb5d73b4c6544fdcc31d041`. Po nasazení soukromé verze ukazovala produkční větev `main` na stejnou revizi. MASTER V5, MASTER v30, produkční SEO, redakční běhy a sociální sítě byly při rekonstrukci beze změn.

## Příčina a implementace

Původní Web Speech posluchač byl explicitně uvolněn při předčítání seznamů. Při čtení článku byl samostatný lokální rozpoznávač dostupný až po uložení šesti vzorků. Pokud nebyl natrénovaný, vstup se zkoušel jen v mezerách mezi částmi. Dialog přidával samostatné skupiny pro pět povelů a závěrečné volby.

Jeden řadič nově vlastní stav přivítání, nabídek, článku, závěrečné nabídky a mluvené odpovědi poradny. Volby směruje podle stavu. Po přivítání a ukončení rozpoznávání automaticky obnovuje vstup. Zpracuje i opožděný konečný přepis po události `end`. Během výčtu kroků i čtení ponechá stejný rozpoznávač běžet a sleduje skutečné události `audiostart` a `audioend`. Stav se při vypnutí nebo zamítnutí oprávnění odpovídajícím způsobem změní. Žádné ukládání vlastních hlasových vzorků.

Čtečka článku i hlasově otevřeného receptu má hlavní tlačítka **Opakovat** a **Návrat**. Hlas, mikrofon a zavření dialogu mají samostatné ovládání. Po dočtení průvodce řekne oba povely. Názvosloví zůstává součástí webu a v hlavní nabídce dostupné vlastním hlasovým povelem. Tituly a obsah článků, běžné rozhraní a fotografie se úpravou nemění.

## Srovnání rozpoznávání

| Technologie | Výsledek | Důvod |
| --- | --- | --- |
| Web Speech API, nativní vstup Chrome na Androidu | Vybráno pro soukromý test | Žádná kalibrace nebo stahování modelu a zachované čtyři jazykové konfigurace. Stránka nedostává nastavení akustického potlačení ozvěny z interní stopy. Rozpoznávání může podle prohlížeče probíhat online. Fyzická latence během syntézy zbývá změřit. |
| Web Speech `start(audioTrack)` a `getUserMedia` s AEC | Vybráno pro podporované desktopové Chromium | Vlastní stopa umožňuje číst nastavení potlačení ozvěny a její stav. Na Androidu nepoužito kvůli nepodporovanému přetížení tohoto volání. |
| Whisper tiny / base / small, kvantizovaný ONNX | FAIL, laboratorní prototyp | Kvantizované váhy s licencí MIT mají přibližně 39, 74 a 238 MiB. Stejné váhy pro lokální webové WASM provedení byly skutečně spuštěny na CPU. Vstupy obsahovaly oba povely a samostatnou řeč ve čtyřech jazycích, plus řeč přimíchanou na 10 % a 44 % RMS povelu. Tiny a base opakovaně chybovaly i v čistých slovenských a maďarských příkazech. Small některé výsledky zlepšil, ale oba povely ve čtyřech jazycích neprošly a inference typicky trvala několik sekund. WebGPU na telefonu nezkoušeno. |
| Vosk WASM a modely Vosk | BLOCKED pro čtyři jazyky | V oficiálním katalogu je čeština (44 MB, MIT). Odpovídající oficiální modely pro slovenštinu a maďarštinu se nepodařilo doložit. Výkonnost na Androidu nebyla měřena. |
| Kalibračně nezávislá detekce krátkých povelů, Web Audio / AudioWorklet a předpřipravené šablony | FAIL, laboratorní prototyp | Šablony eSpeak NG s odlišnou rychlostí a hlasem byly vyzkoušeny i na nezávislém vstupu od Piper. V některých jazycích se vzdálenosti povelů překrývaly nebo byl nesouvisející výraz blíže než povel. Při silném překryvu se chyby zhoršily. Žádné šablony nejsou v nasazení. |

Dokumentace: [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [podpora audioTrack](https://caniuse.com/mdn-api_speechrecognition_start_audiotrack), [Whisper – licence a modely](https://huggingface.co/ggerganov/whisper.cpp), [oficiální modely Vosk](https://alphacephei.com/vosk/models).

Textový filtr proti ozvěně porovnává přepis s aktuálním a posledním předčítaným textem včetně variant obou povelů a číselných synonym. Okno 700 ms se může dotknout také skutečného povelu, pokud uživatel zopakuje výraz, který čtečka právě řekla. Filtr pracuje pouze s přepisem. Schopnost nativního Androidu oddělit vlastní hlas od reproduktoru při silném souběhu tím není změřena.

## Ověření

| Test | Stav | Doklad |
| --- | --- | --- |
| Přivítání, automatická aktivace, jedna a osm kroků | PASS — simulace | Čtyři prohlížečové scénáře s řízenými událostmi syntézy a rozpoznávání. |
| Dva, osm témat, výběr článku a správný návrat | PASS — simulace | Čtyři další scénáře. Návrat obnovil seznam článků zvoleného tématu. |
| Čtení, Opakovat dvakrát, Návrat, přepis slov vlastního zakončení | PASS — simulace | Ve všech čtyřech jazycích odstartoval původní titulek celkem třikrát. Slova z právě předčítané závěrečné nabídky neprovedla žádnou akci. |
| Jediný rozpoznávač, zánik vstupu, obnovení a opožděný přepis | PASS — simulace | V každém průchodu byl aktivní nejvýše jeden rozpoznávač. Průchod po simulovaném zániku a znovuobnovení vstupu pokračoval. Automatický jednotkový test je v `audit/voice-reconstruction.mjs`. |
| Odmítnutí mikrofonu a návrat k tlačítkům | PASS — simulace | Zobrazen stav odmítnutí. Ruční výběr spustil čtení nabídky. |
| Běžný režim a zachování obsahu | PASS — prohlížečová regrese | Hlasový panel skrytý a žádný start rozpoznávání. Viditelná témata mají osm karet a datová sada obsahuje 44 receptů. |
| Funkčnost soukromého HTTPS | PASS | Autorizované HTTPS 200 pro domovskou stránku v hlasovém režimu, řadič, přístupnost a navigaci článku. Soubory odpovídají lokálnímu sestavení po bajtech. |
| Skutečný záznam na Android Chrome a slabý/silný akustický překryv v nasazené variantě | BLOCKED | Cloudové testy používají řízené přepisy. Účinnost potlačení ozvěny a odezva nativního vstupu vyžadují reproduktor a mikrofon telefonu. |

Pro ověření na telefonu otevřít odkaz po přihlášení k oprávněnému účtu, povolit mikrofon a po přivítání vyslovit „Jedna“. Během předčítání seznamu vybrat „Krok jedna“. Uprostřed článku vyslovit jednou „Opakovat“, při novém čtení jednou „Návrat“. Zaznamenat stav mikrofonu, případné nutné opakování a reakci při překryvu reproduktoru s hlasem.
