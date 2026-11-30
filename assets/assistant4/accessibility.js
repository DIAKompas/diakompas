import { createSpeech } from './speech.js?v=voice-v4-20261129';
import { createLocalArticleMicrophone } from './local-article-microphone.js?v=two-commands-20261130';
import { closingChoice, createArticleNavigation, normalizeVoice } from './voice-articles.js?v=local-v5-handoff-20261129';

const translations = {
  cs: {
    openTab: 'Otevřít hlasový režim přímo v prohlížeči',
    frameBlocked: 'Tento náhled nepovoluje mikrofon. Otevřete hlasový režim v samostatné kartě.',
    unavailable: 'Prohlížeč nenašel dostupný mikrofon. Zkontrolujte přístup v systému nebo napište otázku.',
    network: 'Rozpoznávání řeči se nepodařilo připojit. Zkuste mikrofon zapnout znovu nebo napište otázku.',
    title: 'Hlasový průvodce', voiceOn: 'Zapnout hlas', voiceOff: 'Vypnout hlas',
    micOn: 'Zapnout mikrofon', micOff: 'Vypnout mikrofon', replay: 'Přehrát hlasové přivítání',
    blocked: 'Prohlížeč zablokoval automatické přehrávání. Použijte tlačítko Přehrát hlasové přivítání.',
    audioError: 'Přivítání se nepodařilo přehrát. Zkuste přehrání znovu.',
    waiting: 'Čekám na mikrofon. Pokud prohlížeč požádá o přístup, potvrďte jej.',
    listening: 'Mikrofon je aktivní. Poslouchám vaši otázku.',
    denied: 'Mikrofon je zablokovaný. Povolte jej v nastavení prohlížeče, pak zvolte Zapnout mikrofon. Můžete také otázku napsat.',
    failed: 'Mikrofon neposlouchá. Zvolte Zapnout mikrofon nebo otázku napište.',
    micStopped: 'Mikrofon je vypnutý.'
  },
  sk: {
    openTab: 'Otvoriť hlasový režim priamo v prehliadači',
    frameBlocked: 'Tento náhľad nepovoľuje mikrofón. Otvorte hlasový režim v samostatnej karte.',
    unavailable: 'Prehliadač nenašiel dostupný mikrofón. Skontrolujte prístup v systéme alebo napíšte otázku.',
    network: 'Rozpoznávanie reči sa nepodarilo pripojiť. Skúste mikrofón zapnúť znova alebo napíšte otázku.',
    title: 'Hlasový sprievodca', voiceOn: 'Zapnúť hlas', voiceOff: 'Vypnúť hlas',
    micOn: 'Zapnúť mikrofón', micOff: 'Vypnúť mikrofón', replay: 'Prehrať hlasové privítanie',
    blocked: 'Prehliadač zablokoval automatické prehrávanie. Použite tlačidlo Prehrať hlasové privítanie.',
    audioError: 'Privítanie sa nepodarilo prehrať. Skúste to znovu.',
    waiting: 'Čakám na mikrofón. Ak prehliadač požiada o prístup, potvrďte ho.',
    listening: 'Mikrofón je aktívny. Počúvam vašu otázku.',
    denied: 'Mikrofón je zablokovaný. Povoľte ho v nastaveniach prehliadača a zvoľte Zapnúť mikrofón. Otázku môžete aj napísať.',
    failed: 'Mikrofón nepočúva. Zvoľte Zapnúť mikrofón alebo otázku napíšte.',
    micStopped: 'Mikrofón je vypnutý.'
  },
  en: {
    openTab: 'Open voice mode in a separate tab',
    frameBlocked: 'This preview blocks microphone access. Open voice mode in a separate tab.',
    unavailable: 'The browser found no available microphone. Check system access or type your question.',
    network: 'Speech recognition could not connect. Try turning the microphone on again or type your question.',
    title: 'Voice guide', voiceOn: 'Turn voice on', voiceOff: 'Turn voice off',
    micOn: 'Turn microphone on', micOff: 'Turn microphone off', replay: 'Play spoken welcome',
    blocked: 'Your browser blocked autoplay. Use the Play spoken welcome button.',
    audioError: 'The welcome could not play. Try playing it again.',
    waiting: 'Waiting for the microphone. If your browser asks for access, select Allow.',
    listening: 'The microphone is active. I’m listening for your question.',
    denied: 'The microphone is blocked. Allow it in browser settings, then select Turn microphone on. You can also type your question.',
    failed: 'The microphone is idle. Select Turn microphone on or type your question.',
    micStopped: 'The microphone is off.'
  },
  hu: {
    openTab: 'Hangos mód megnyitása új lapon',
    frameBlocked: 'Ez az előnézet tiltja a mikrofont. Nyissa meg a hangos módot külön lapon.',
    unavailable: 'A böngésző nem talált elérhető mikrofont. Ellenőrizze a rendszer beállításait, vagy írja be a kérdését.',
    network: 'A beszédfelismerés nem tudott csatlakozni. Kapcsolja be újra a mikrofont, vagy írja be a kérdését.',
    title: 'Hangos útmutató', voiceOn: 'Hang bekapcsolása', voiceOff: 'Hang kikapcsolása',
    micOn: 'Mikrofon bekapcsolása', micOff: 'Mikrofon kikapcsolása', replay: 'A hangos üdvözlés lejátszása',
    blocked: 'A böngésző letiltotta az automatikus lejátszást. Használja a hangos üdvözlés lejátszására szolgáló gombot.',
    audioError: 'Az üdvözlést nem sikerült lejátszani. Próbálja újra.',
    waiting: 'Várakozás a mikrofonra. Ha a böngésző hozzáférést kér, engedélyezze.',
    listening: 'A mikrofon aktív. Várom a kérdését.',
    denied: 'A mikrofon le van tiltva. Engedélyezze a böngésző beállításaiban, majd válassza a Mikrofon bekapcsolása lehetőséget. Be is írhatja a kérdését.',
    failed: 'A mikrofon nem figyel. Kapcsolja be a mikrofont, vagy írja be a kérdését.',
    micStopped: 'A mikrofon ki van kapcsolva.'
  }
};

const locales = { cs: 'cs-CZ', sk: 'sk-SK', en: 'en-GB', hu: 'hu-HU' };
const welcomeNavigation = {
  cs: {
    prompt: 'Začínám s diabetem – řekněte jedna. Témata – řekněte dva.',
    labels: ['Začínám s diabetem', 'Témata'],
    options: [/^(jedna|jeden|1|zacinam s diabetem)$/, /^(dva|dve|2|temata)$/],
    back: /^(navrat|vrat se|vratit se|(?:vratit se |vrat se |vratte se )?zpet(?: do (?:predchoziho )?menu)?)$/,
    glossary: /^nazvoslovi$/
  },
  sk: {
    prompt: 'Začínam s diabetom – povedzte jeden. Témy – povedzte dva.',
    labels: ['Začínam s diabetom', 'Témy'],
    options: [/^(jeden|jedna|1|zacinam s diabetom)$/, /^(dva|dve|2|temy)$/],
    back: /^(navrat|vrat sa|vratit sa|(?:vrat sa |vratit sa )?spat(?: do (?:predchadzajuceho )?menu)?)$/,
    glossary: /^nazvoslovie$/
  },
  en: {
    prompt: 'Getting started with diabetes – say one. Topics – say two.',
    labels: ['Getting started with diabetes', 'Topics'],
    options: [/^(one|1|getting started with diabetes)$/, /^(two|2|topics)$/],
    back: /^(back|go back|return)$/,
    glossary: /^glossary$/
  },
  hu: {
    prompt: 'Első lépések a cukorbetegséggel – mondja: egy. Témák – mondja: kettő.',
    labels: ['Első lépések a cukorbetegséggel', 'Témák'],
    options: [/^(egy|1|elso lepesek a cukorbetegseggel)$/, /^(ketto|ket|2|temak)$/],
    back: /^vissza$/,
    glossary: /^szojegyzek$/
  }
};

export function navigationDestination(command, lang, isMainMenu) {
  const menu = welcomeNavigation[lang];
  if (isMainMenu) {
    const option = menu.options.findIndex(pattern => pattern.test(command.replace(numberedPrefixes[lang], '')));
    if (option !== -1) return option;
  }
  if (menu.back.test(command)) return 2;
  if (menu.glossary.test(command)) return 3;
  return -1;
}

// Some recognizers finish capturing before delivering the final transcript.
const recognitionResultGrace = 650;
const recognitionRestartDelay = 450;
const localCopy = {
  cs: ['Nastavit povely během čtení', 'Zrušit nastavení', 'Povolte mikrofon. Každý ze dvou povelů vyslovte třikrát. Hlas se nikam neposílá.', 'Vyslovte', 'Zkuste stejný povel znovu', 'Mikrofon se nepodařilo použít.', 'Místní povely jsou připravené.', 'Povely jsou připravené pro tuto návštěvu.'],
  sk: ['Nastaviť príkazy počas čítania', 'Zrušiť nastavenie', 'Povoľte mikrofón. Každý z dvoch príkazov vyslovte trikrát. Hlas sa nikam neposiela.', 'Vyslovte', 'Skúste rovnaký príkaz znova', 'Mikrofón sa nepodarilo použiť.', 'Miestne príkazy sú pripravené.', 'Príkazy sú pripravené pre túto návštevu.'],
  en: ['Set up commands during reading', 'Cancel setup', 'Allow microphone access. Say each of the two commands three times. Your audio stays on this device.', 'Say', 'Try the same command again', 'The microphone could not be used.', 'Local commands are ready.', 'Local commands are ready for this visit.'],
  hu: ['Felolvasási parancsok beállítása', 'Beállítás megszakítása', 'Engedélyezze a mikrofont. Mindkét parancsot háromszor mondja ki. A hang az eszközén marad.', 'Mondja ki', 'Mondja ki újra ugyanazt', 'A mikrofon nem használható.', 'A helyi parancsok használhatók.', 'A parancsok erre a látogatásra használhatók.']
};
const localFeedback = {
  cs: { incomplete: 'Nácvik vypršel. Povely se neuložily.', denied: 'Chrome nepovolil přístup k mikrofonu.', noEcho: 'Chrome neposkytl potlačení ozvěny. Během čtení použijte tlačítka.', unavailable: 'Poslech během čtení se nespustil. Použijte tlačítka nebo zkuste mikrofon zapnout znovu.', untrained: 'Povely během čtení ještě nejsou nastavené.', starting: 'Spouštím poslech během čtení.', listening: 'Mikrofon poslouchá během čtení.', configured: 'Povely během čtení jsou nastavené. Nastavit znovu' },
  sk: { incomplete: 'Nácvik vypršal. Príkazy sa neuložili.', denied: 'Chrome nepovolil prístup k mikrofónu.', noEcho: 'Chrome neposkytol potlačenie ozveny. Počas čítania použite tlačidlá.', unavailable: 'Počúvanie počas čítania sa nespustilo. Použite tlačidlá alebo skúste mikrofón zapnúť znova.', untrained: 'Príkazy počas čítania ešte nie sú nastavené.', starting: 'Spúšťam počúvanie počas čítania.', listening: 'Mikrofón počúva počas čítania.', configured: 'Príkazy počas čítania sú nastavené. Nastaviť znova' },
  en: { incomplete: 'Setup timed out. The commands were not saved.', denied: 'Chrome did not allow microphone access.', noEcho: 'Chrome did not provide echo cancellation. Use the playback buttons during reading.', unavailable: 'Listening during reading did not start. Use the playback buttons or try turning the microphone on again.', untrained: 'Commands during reading have not been set up.', starting: 'Starting listening during reading.', listening: 'The microphone is listening during reading.', configured: 'Commands during reading are set up. Set up again' },
  hu: { incomplete: 'A beállítás ideje lejárt. A parancsok nem lettek mentve.', denied: 'A Chrome nem adott hozzáférést a mikrofonhoz.', noEcho: 'A Chrome nem biztosít visszhangszűrést. Felolvasás alatt használja a gombokat.', unavailable: 'Felolvasás közben nem indult el a figyelés. Használja a gombokat vagy kapcsolja be újra a mikrofont.', untrained: 'A felolvasási parancsok még nincsenek beállítva.', starting: 'A figyelés elindítása felolvasás közben.', listening: 'A mikrofon figyel felolvasás közben.', configured: 'A felolvasási parancsok be vannak állítva. Új beállítás' }
};
const numberedPrefixes = { cs: /^(cislo|moznost) /, sk: /^(cislo|moznost) /,
  en: /^(number|choice) /, hu: /^(szam|valasztas) / };
const navigationCommandPrefixes = {
  cs: /^(?:prosim )?(bod|krok|tema|temata|clanek|cislo)(?: |$)/,
  sk: /^(?:prosim )?(bod|krok|tema|temy|clanok|cislo)(?: |$)/,
  en: /^(point|step|topic|article|number)(?: |$)/,
  hu: /^(pont|lepes|tema|cikk|szam)(?: |$)| (pont|lepes|tema|cikk|szam)$/
};

const microphoneCommands = {
  cs: ['zapni mikrofon', 'zapnout mikrofon'],
  sk: ['zapni mikrofon', 'zapnut mikrofon'],
  en: ['turn on the microphone', 'turn the microphone on'],
  hu: ['kapcsold be a mikrofont', 'kapcsolja be a mikrofont']
};
const language = () => Object.hasOwn(translations, document.documentElement.lang) ? document.documentElement.lang : 'cs';
export function pickWelcomeOption(result, lang, isMainMenu) {
  const primary = result?.[0]?.transcript?.trim() || '';
  const top = normalizeVoice(primary);
  if (!isMainMenu) return { question: primary, destination: navigationDestination(top, lang, false) };
  const first = navigationDestination(top, lang, true);
  if (first !== -1 || closingChoice(top, lang) >= 0) return { question: primary, destination: first };
  // Short uncertain transcripts can include a valid alternative. Never replace a spoken question,
  // a labeled article choice or a context-specific phrase with a lower-ranked main-menu command.
  const uncertain = {
    cs: /^(jed|dv|jden)[a-z]{0,4}$/,
    sk: /^(jed|dv|jden)[a-z]{0,4}$/,
    en: /^(won|wan|too|to|tu)$/,
    hu: /^(eg|egy|ket|keto)[a-z]{0,3}$/
  };
  if (!top || uncertain[lang].test(top)) {
    for (const alternative of Array.from(result || []).slice(1)) {
      const question = alternative.transcript?.trim() || '';
      const destination = navigationDestination(normalizeVoice(question), lang, true);
      if (destination === 0 || destination === 1) return { question, destination };
    }
  }
  return { question: primary, destination: -1 };
}

const voiceKey = 'dk4-voice-enabled';
const microphoneKey = 'dk4-microphone-enabled';

function preference(key) {
  try {
    const value = localStorage.getItem(key);
    if (value === 'off' || value === 'on') return value === 'on';
    // Mode 2 was the previous text-only opt-out.
    return localStorage.getItem('dk4-communication-mode') !== '2';
  } catch {
    return true;
  }
}

function savePreference(key, enabled) {
  try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
}

let voiceEnabled = preference(voiceKey);
export const shouldSpeak = () => voiceEnabled && document.documentElement.dataset.dk4View === 'blind';

export function mountCommunication(anchor, search, navigateWelcome) {
  let microphoneEnabled = preference(microphoneKey);
  const inBlindMode = () => document.documentElement.dataset.dk4View === 'blind';
  let microphoneState = 'idle';
  let microphoneMessage = '';
  let manualMicRequired = false;
  let startingAfterWelcome = false;
  let welcomeMicrophoneTimer;
  let recognition;
  let recognitionTimeout;
  let recognitionEnded = false;
  let resultGraceTimer;
  let listeningRetryTimer;
  let listeningRetryCount = 0;
  let listeningGeneration = 0;
  let welcomeAttempt;
  let welcomeState = 'idle';
  let welcomeMessage = '';
  let showReplay = false;

  const region = document.createElement('section');
  region.id = 'dk4-accessibility';
  region.className = 'dk4-communication';
  region.setAttribute('aria-label', translations[language()].title);
  region.innerHTML = `
    <div class="dk4-buttons dk4-preferences"></div>
    <p id="dk4-welcome-status" class="dk4-communication-status" role="status" aria-atomic="true"></p>
    <p id="dk4-microphone-status" class="dk4-communication-status" role="status" aria-atomic="true"></p>
    <a class="dk4-microphone-link" target="_blank" rel="noopener" hidden></a>
    <audio preload="none"></audio>
    <div class="dk4-buttons dk4-welcome-navigation" hidden></div>`;
  const controls = region.querySelector('.dk4-preferences');
  const welcomeStatus = region.querySelector('#dk4-welcome-status');
  const microphoneStatus = region.querySelector('#dk4-microphone-status');
  const player = region.querySelector('audio');
  const navigation = region.querySelector('.dk4-welcome-navigation');
  const navigationButtons = welcomeNavigation.cs.labels.map((_, index) => {
    const control = document.createElement('button');
    control.type = 'button';
    control.addEventListener('click', () => {
      const introduction = navigateWelcome(index, true);
      if (index < 2) articles.start(index);
      else if (index === 2) articles.announceMain();
      else articles.announceOverview(introduction || [], () => {
        navigateWelcome(2, true);
        articles.restoreMenu();
      });
    });
    navigation.append(control);
    return control;
  });
  let navigationPromptActive = false;
  let navigationPromptTimeout;
  let navigationLines = [];
  let navigationDone;
  let navigationFailed;
  let navigationLanguage;
  let navigationBoundary;
  let captureRequested = false;
  let articleLine;
  let articleMicFailure;
  let microphoneDrain = null;
  let readingGap;
  let navigationGeneration = 0;
  const navigationSpeech = createSpeech({
    onState: state => { if (state === 'error') finishNavigationPrompt(false); },
    onVoices: () => {},
    onEnd: readNavigationLine
  });


  const localStatus = document.createElement('p');
  localStatus.className = 'dk4-communication-status';
  localStatus.setAttribute('role', 'status');
  localStatus.setAttribute('aria-atomic', 'true');
  navigation.before(localStatus);
  const articleMicrophone = createLocalArticleMicrophone({
    onChange: render,
    onCommand: command => articles.handleReading(command),
    onFailure(reason) { articleMicFailure = reason; render(); },
    onTraining(state, command, number) {
      const copy = localCopy[language()];
      const messages = {
        waiting: copy[2], say: command && copy[3] + ' „' + command + '“ (' + number + '/6)',
        ready: copy[6], sessionReady: copy[7]
      };
      localStatus.textContent = messages[state] || localFeedback[language()][state] || copy[5];
      if (!articleMicrophone.training) resumeMenuMicrophone();
    }
  });
  const openTab = region.querySelector('.dk4-microphone-link');
  const standaloneUrl = new URL(location.href);
  const debugOutput = standaloneUrl.searchParams.get('dk4voiceqa') === '1'
    ? document.createElement('p') : null;
  if (debugOutput) {
    debugOutput.id = 'dk4-voice-diagnostic';
    debugOutput.textContent = 'Diagnostika hlasu: čekám na přepis příkazu.';
    region.append(debugOutput);
  }

  function reportRecognition(locale, state, outcome, result) {
    if (!debugOutput) return;
    const transcripts = result ? Array.from(result).slice(0, 3)
      .map(item => '„' + item.transcript.trim().slice(0, 100) + '“') : [];
    debugOutput.textContent = [
      'Rozpoznávač: ' + locale, 'Stav: ' + state, 'Výsledek: ' + outcome,
      ...transcripts
    ].join(' · ');
  }
  standaloneUrl.searchParams.set('dk4view', 'blind');
  standaloneUrl.hash = '';
  openTab.href = standaloneUrl.href;
  const embedded = window.top !== window;
  const microphonePolicy = document.permissionsPolicy || document.featurePolicy;
  const policyBlocksMicrophone = () => microphonePolicy?.allowsFeature('microphone') === false;

  function button(action, description, handler) {
    const control = document.createElement('button');
    control.type = 'button';
    control.dataset.action = action;
    control.setAttribute('aria-describedby', description);
    control.addEventListener('click', handler);
    controls.append(control);
    return control;
  }

  const voice = button('voice', welcomeStatus.id, () => {
    voiceEnabled = !voiceEnabled;
    savePreference(voiceKey, voiceEnabled);
    document.dispatchEvent(new CustomEvent('dk4:communication-mode', { detail: { voiceEnabled } }));
    if (voiceEnabled) playWelcome();
    else {
      showReplay = false;
      articles.suspendReading();
      stopWelcome();
      navigation.hidden = false;
      requestMicrophone();
    }
  });
  const microphone = button('microphone', microphoneStatus.id, () => {
    // A pending first start may be stuck: a click must retry, not disable it.
    microphoneEnabled = microphoneState !== 'active' && !articleMicrophone.running;
    savePreference(microphoneKey, microphoneEnabled);
    if (microphoneEnabled) {
      manualMicRequired = false;
      if (articleLine !== undefined) {
        captureRequested = false;
        articleMicFailure = undefined;
        if (readingGap) advanceReading(readingGap);
        else startArticleMicrophone();
        render();
        return;
      }
      articles.suspendReading();
      stopWelcome();
      const drain = releaseMicrophone();
      listeningRetryCount = 0;
      if (drain) drain.then(requestMicrophone);
      else requestMicrophone();
    } else {
      captureRequested = false;
      articleMicFailure = undefined;
      articleMicrophone.stop();
      stopListening('micStopped');
    }
  });
  const replay = button('welcome', welcomeStatus.id, playWelcome);
  const setup = button('local-commands', microphoneStatus.id, () => {
    if (articleMicrophone.training) {
      articleMicrophone.stop();
      localStatus.textContent = '';
      resumeMenuMicrophone();
      return;
    }
    stopWelcome();
    navigation.hidden = false;
    microphoneEnabled = true;
    savePreference(microphoneKey, true);
    const drain = releaseMicrophone();
    if (!drain) stopListening();
    // Request the local stream within the actual button gesture.
    articleMicrophone.train(language());
  });
  const articles = createArticleNavigation({
    language, speak: speakNavigation,
    resume: resumeMenuMicrophone,
    microphone, microphoneStatus, listenBetweenParts, interruptReading,
    mainPrompt: () => welcomeNavigation[language()].prompt,
    returnToMain: () => {
      navigateWelcome(2, true);
      articles.announceMain();
    }
  });

  function render() {
    const lang = language();
    const copy = translations[lang];
    navigationButtons.forEach((control, index) => {
      const label = welcomeNavigation[lang].labels[index];
      if (control.textContent !== label) control.textContent = label;
    });
    region.setAttribute('aria-label', copy.title);
    region.dataset.voiceEnabled = String(voiceEnabled);
    region.dataset.microphoneState = articleMicrophone.active ? 'active' : microphoneState;
    region.dataset.articleMicrophone = articleMicrophone.active ? 'active' : 'idle';
    region.dataset.welcomeState = welcomeState;
    voice.textContent = voiceEnabled ? copy.voiceOff : copy.voiceOn;
    microphone.textContent = microphoneState === 'active' || articleMicrophone.running ? copy.micOff : copy.micOn;
    const calibration = localCopy[lang];
    const feedback = localFeedback[lang];
    setup.textContent = articleMicrophone.training ? calibration[1]
      : articleMicrophone.configured(lang) ? feedback.configured : calibration[0];
    setup.hidden = !articleMicrophone.available() || policyBlocksMicrophone();
    replay.textContent = copy.replay;
    replay.hidden = !voiceEnabled || !showReplay;
    const welcomeText = copy[welcomeMessage] || '';
    let microphoneText = copy[microphoneMessage] || '';
    if (articleLine !== undefined && microphoneEnabled) {
      if (articleMicrophone.active) microphoneText = feedback.listening;
      else if (articleMicFailure) microphoneText = feedback[articleMicFailure];
      else if (articleMicrophone.running) microphoneText = feedback.starting;
      else if (!articleMicrophone.configured(lang)) microphoneText = feedback.untrained;
    }
    openTab.textContent = copy.openTab;
    openTab.hidden = !embedded || !['frameBlocked', 'denied', 'unavailable', 'failed'].includes(microphoneMessage);
    if (welcomeStatus.textContent !== welcomeText) welcomeStatus.textContent = welcomeText;
    if (microphoneStatus.textContent !== microphoneText) microphoneStatus.textContent = microphoneText;
  }

  function finishNavigationPrompt(completed = true) {
    if (!navigationPromptActive) return;
    const callback = completed ? navigationDone : navigationFailed;
    stopNavigation();
    navigation.hidden = false;
    if (callback) callback();
    else if (microphoneEnabled) requestMicrophone();
  }

  function stopNavigation() {
    navigationGeneration++;
    if (!navigationPromptActive) return;
    navigationPromptActive = false;
    navigationLines = [];
    clearTimeout(navigationPromptTimeout);
    navigationSpeech.stop();
  }

  function clearReadingGap() {
    if (!readingGap) return;
    clearTimeout(readingGap.timer);
    readingGap = undefined;
  }

  function stopArticleCapture() {
    captureRequested = false;
    articleLine = undefined;
    articleMicFailure = undefined;
    if (articleMicrophone.training) localStatus.textContent = '';
    articleMicrophone.stop();
  }

  function interruptReading() {
    clearReadingGap();
    stopArticleCapture();
    stopNavigation();
  }

  function advanceReading(gap) {
    if (readingGap !== gap) return;
    clearReadingGap();
    gap.next();
  }

  function listenBetweenParts(next) {
    if (articleMicrophone.running || !voiceEnabled || !microphoneEnabled || manualMicRequired || policyBlocksMicrophone()) {
      next();
      return;
    }
    const gap = { next, timer: setTimeout(() => advanceReading(gap), 3500) };
    readingGap = gap;
    requestMicrophone();
  }

  function stopWelcome() {
    clearTimeout(welcomeMicrophoneTimer);
    startingAfterWelcome = false;
    stopArticleCapture();
    stopNavigation();
    // Clear the attempt before pause so a rejected superseded play cannot change the UI.
    welcomeAttempt = undefined;
    player.pause();
    welcomeState = 'idle';
    welcomeMessage = '';
    render();
  }

  function welcomeFailed(attempt, error) {
    if (welcomeAttempt !== attempt) return;
    welcomeAttempt = undefined;
    welcomeState = 'blocked';
    navigation.hidden = false;
    showReplay = true;
    welcomeMessage = error?.name === 'NotAllowedError' ? 'blocked' : 'audioError';
    render();
    requestMicrophone();
  }

  function playWelcome() {
    if (!voiceEnabled || !inBlindMode() || document.hidden) return;
    stopWelcome();
    navigation.hidden = true;
    const generation = navigationGeneration;
    const drain = releaseMicrophone();
    const source = new URL('./welcome/' + language() + '-menu.mp3?v=4', import.meta.url).href;
    if (player.src !== source) player.src = source;
    else player.currentTime = 0;
    if (drain) {
      drain.then(() => { if (generation === navigationGeneration) playWelcome(); });
      return;
    }
    const attempt = {};
    welcomeAttempt = attempt;
    welcomeState = 'pending';
    render();
    // Call play within the button event for browsers that require user activation.
    player.play().then(() => {
      if (welcomeAttempt !== attempt) return;
      welcomeState = 'playing';
      render();
    }).catch(error => welcomeFailed(attempt, error));
  }

  player.addEventListener('error', () => {
    if (welcomeAttempt && player.error) welcomeFailed(welcomeAttempt, player.error);
  });

  player.addEventListener('ended', () => {
    if (!welcomeAttempt) return;
    const restoreFocus = document.activeElement === replay;
    showReplay = false;
    stopWelcome();
    if (restoreFocus) microphone.focus();
    navigation.hidden = false;
    articles.reset();
    if (!microphoneEnabled || !inBlindMode()) return;
    // Let the browser release the player's audio focus before acquiring input.
    startingAfterWelcome = true;
    listeningRetryCount = 0;
    microphoneMessage = 'waiting';
    render();
    welcomeMicrophoneTimer = setTimeout(requestMicrophone, recognitionRestartDelay);
  });

  function readNavigationLine() {
    clearTimeout(navigationPromptTimeout);
    const line = navigationLines.shift();
    if (line === undefined) {
      finishNavigationPrompt();
      return;
    }
    navigationPromptTimeout = setTimeout(() => finishNavigationPrompt(false), 45000);
    if (articleLine !== undefined) articleLine = line;
    articleMicrophone.readingLine(line);
    navigationSpeech.read(line, navigationLanguage, undefined, navigationBoundary);
  }

  function releaseMicrophone() {
    if (recognition) stopListening();
    return microphoneDrain;
  }

  function startArticleMicrophone() {
    if (!voiceEnabled || !microphoneEnabled || captureRequested || policyBlocksMicrophone()) return;
    if (!articleMicrophone.configured(language())) return;
    captureRequested = true;
    const ready = articleMicrophone.start(language());
    articleMicrophone.readingLine(articleLine || '');
    return ready;
  }

  function speakNavigation(value, { locale = language(), done, failed, article = false, onBoundary } = {}) {
    if (!article) stopArticleCapture();
    else {
      articleLine = '';
      render();
    }
    stopNavigation();
    const generation = navigationGeneration;
    navigationPromptActive = true;
    navigationLines = typeof value === 'string' ? [value] : [...value];
    navigationDone = done;
    navigationFailed = failed;
    navigationLanguage = locale;
    navigationBoundary = onBoundary;
    const begin = () => {
      if (generation !== navigationGeneration) return;
      const read = () => {
        if (generation !== navigationGeneration) return;
        if (voiceEnabled) readNavigationLine();
        else finishNavigationPrompt();
      };
      const ready = article && startArticleMicrophone();
      if (ready) ready.then(read);
      else read();
    };
    const drain = releaseMicrophone();
    if (drain) drain.then(begin);
    else begin();
  }

  function stopListening(message = '', abort = true) {
    const active = recognition;
    const shouldAbort = active && abort && !recognitionEnded;
    recognition = undefined;
    recognitionEnded = false;
    clearTimeout(resultGraceTimer);
    clearTimeout(welcomeMicrophoneTimer);
    clearTimeout(recognitionTimeout);
    clearTimeout(listeningRetryTimer);
    listeningGeneration++;
    microphoneState = 'idle';
    microphoneMessage = message;
    if (shouldAbort) {
      microphoneDrain = new Promise(resolve => {
        const settle = () => {
          clearTimeout(fallback);
          active.onend = null;
          setTimeout(() => {
            microphoneDrain = null;
            resolve();
          }, recognitionRestartDelay);
        };
        const fallback = setTimeout(settle, 1000);
        active.onend = settle;
      });
      try { active.abort(); } catch { active.onend?.(); }
    }
    render();
  }

  function submitQuestion(question) {
    search.value = question
      .replace(/\b(?:h\s*b\s*a\s*1\s*c|hb1ac|h\s*b\s*a\s*jedna\s*c[eé])\b/giu, 'HbA1c')
      .replace(/\b(?:c\s*g\s*m|c[eé]\s*g[eé]\s*em)\b/giu, 'CGM');
    search.dispatchEvent(new Event('input', { bubbles: true }));
    const form = search.closest('form');
    if (form) form.requestSubmit();
    else search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
  }

  function microphoneFailure(code) {
    if (policyBlocksMicrophone() && embedded) return 'frameBlocked';
    if (['not-allowed', 'service-not-allowed', 'NotAllowedError', 'PermissionDeniedError', 'SecurityError'].includes(code)) return 'denied';
    if (['audio-capture', 'NotFoundError', 'NotReadableError'].includes(code)) return 'unavailable';
    return code === 'network' ? 'network' : 'failed';
  }

  function requestMicrophone() {
    // SpeechRecognition acquires its own audio input. A separate getUserMedia
    // probe immediately released before start() caused a fragile hand-off.
    // The explicit button click calls start() synchronously in its user gesture.
    if (policyBlocksMicrophone()) {
      stopListening(embedded ? 'frameBlocked' : 'denied');
      return;
    }
    startListening();
  }

  function resumeMenuMicrophone() {
    if (microphoneDrain) retryListening();
    else requestMicrophone();
  }

  function retryListening() {
    const generation = listeningGeneration;
    const restart = () => {
      if (generation === listeningGeneration) startListening();
    };
    if (microphoneDrain) microphoneDrain.then(restart);
    else listeningRetryTimer = setTimeout(restart, recognitionRestartDelay);
  }

  function startListening() {
    if (!inBlindMode() || !microphoneEnabled || manualMicRequired || recognition || welcomeAttempt || navigationPromptActive || articleMicrophone.running || microphoneDrain || document.hidden) return;
    if (policyBlocksMicrophone()) {
      stopListening(embedded ? 'frameBlocked' : 'denied');
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      stopListening('failed');
      return;
    }
    const lang = language();
    const attempt = new Recognition();
    recognition = attempt;
    recognitionEnded = false;
    const mainAtStart = articles.state() === 'hlavní nabídka';
    microphoneState = 'pending';
    microphoneMessage = 'waiting';
    render();
    attempt.lang = locales[lang];
    attempt.interimResults = false;
    if (mainAtStart || lang === 'cs' || lang === 'sk') attempt.maxAlternatives = 3;

    function failed(event, ended = false) {
      if (recognition !== attempt) return;
      const error = event?.error || event?.name || '';
      if (readingGap) {
        const gap = readingGap;
        if (error && !['no-speech', 'aborted', 'timeout'].includes(error)) manualMicRequired = true;
        stopListening(manualMicRequired ? microphoneFailure(error) : '', !ended);
        advanceReading(gap);
        return;
      }
      // Android may briefly report capture or service errors while starting.
      const transientStartupError = startingAfterWelcome && [
        'audio-capture', 'network', 'InvalidStateError', 'NotReadableError'
      ].includes(error);
      const retryLimit = mainAtStart ? 4 : 2;
      const retry = (!error || transientStartupError || ['no-speech', 'aborted', 'timeout'].includes(error)) &&
        listeningRetryCount < retryLimit && microphoneEnabled && inBlindMode();
      if (retry) listeningRetryCount++;
      stopListening(retry ? 'waiting' : microphoneFailure(error), !ended);
      if (retry) {
        manualMicRequired = false;
        retryListening();
      } else {
        startingAfterWelcome = false;
        manualMicRequired = true;
      }
    }

    attempt.onaudiostart = () => {
      if (recognition !== attempt) return;
      startingAfterWelcome = false;
      if (document.hidden) {
        stopListening();
        return;
      }
      clearTimeout(recognitionTimeout);
      recognitionTimeout = setTimeout(() => failed({ error: 'timeout' }), 30000);
      microphoneState = 'active';
      microphoneMessage = 'listening';
      if (readingGap) {
        const gap = readingGap;
        clearTimeout(gap.timer);
        gap.timer = setTimeout(() => advanceReading(gap), 1500);
      }
      render();
    };
    attempt.onspeechstart = () => {
      if (recognition !== attempt || !readingGap) return;
      const gap = readingGap;
      clearTimeout(gap.timer);
      gap.timer = setTimeout(() => advanceReading(gap), 4500);
    };
    attempt.onaudioend = () => {
      if (recognition !== attempt) return;
      microphoneState = 'pending';
      microphoneMessage = '';
      render();
    };
    attempt.onresult = event => {
      if (recognition !== attempt) return;
      const result = Array.from(event.results).slice(event.resultIndex || 0)
        .find(item => item.isFinal !== false && Array.from(item).some(option => option.transcript?.trim()));
      if (!result) return;
      const state = articles.state();
      const { question, destination } = pickWelcomeOption(result, lang, state === 'hlavní nabídka');
      if (!question) return;
      clearTimeout(resultGraceTimer);
      listeningRetryCount = 0;
      const command = normalizeVoice(question);
      const microphoneCommand = microphoneCommands[lang].includes(command);
      const outcome = microphoneCommand ? null : articles.handle(command, destination);
      if (outcome) {
        reportRecognition(attempt.lang, state, outcome, state === 'názvosloví' && destination === -1 ? null : result);
        if (recognition === attempt && recognitionEnded) {
          stopListening('', false);
          retryListening();
        }
        return;
      }
      if (readingGap) {
        advanceReading(readingGap);
        return;
      }
      if (destination !== -1) {
        const routes = ['osm kroků', 'témata', 'návrat', 'názvosloví'];
        reportRecognition(attempt.lang, state, routes[destination], result);
        const introduction = navigateWelcome(destination, true);
        if (destination < 2) articles.start(destination);
        else if (destination === 2) articles.announceMain();
        else articles.announceOverview(introduction || [], () => {
          navigateWelcome(2, true);
          articles.restoreMenu();
        });
      } else if (microphoneCommand) {
        reportRecognition(attempt.lang, state, 'povel mikrofonu', result);
        const restart = () => {
          if (recognition !== attempt) return;
          stopListening('', false);
          retryListening();
        };
        if (recognitionEnded) restart();
        else attempt.onend = restart;
      } else if (closingChoice(command, lang) >= 0 || navigationCommandPrefixes[lang].test(command)) {
        reportRecognition(attempt.lang, state, 'neplatný navigační povel', result);
        stopListening('waiting');
        retryListening();
      } else {
        reportRecognition(attempt.lang, state, 'dotaz pro poradnu, přepis skrytý');
        stopListening();
        submitQuestion(question);
      }
    };
    attempt.onerror = event => {
      if (recognition === attempt) reportRecognition(attempt.lang, articles.state(), 'chyba rozpoznávače: ' + event.error);
      failed(event, true);
    };
    attempt.onend = () => {
      if (recognition !== attempt) return;
      recognitionEnded = true;
      if (readingGap) {
        failed({ error: 'no-speech' }, true);
        return;
      }
      microphoneState = 'pending';
      microphoneMessage = 'waiting';
      render();
      resultGraceTimer = setTimeout(() => failed({ error: 'no-speech' }, true), recognitionResultGrace);
    };
    recognitionTimeout = setTimeout(() => failed({ error: 'timeout' }), startingAfterWelcome ? 8000 : 30000);
    try { attempt.start(); } catch (error) { failed(error, true); }
  }

  function suspend() {
    clearReadingGap();
    articles.reset();
    stopWelcome();
    stopListening();
  }

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || (!recognition && !startingAfterWelcome && !articleMicrophone.running) || document.querySelector('dialog[open]')) return;
    microphoneEnabled = false;
    startingAfterWelcome = false;
    savePreference(microphoneKey, false);
    articleMicrophone.stop();
    stopListening('micStopped');
  });
  new MutationObserver(() => {
    suspend();
    if (!inBlindMode()) return;
    if (voiceEnabled) playWelcome();
    else if (microphoneDrain) retryListening();
    else requestMicrophone();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Avoid cancelling the browser's permission UI during the first start.
      if (!startingAfterWelcome) suspend();
      return;
    }
    if (!inBlindMode() || !microphoneEnabled) return;
    navigation.hidden = false;
    if (microphoneDrain) retryListening();
    else requestMicrophone();
  });
  window.addEventListener('pagehide', () => {
    suspend();
    articleMicrophone.dispose();
  });
  document.addEventListener('dk4:spoken-answer-finished', () => {
    if (microphoneDrain) retryListening();
    else startListening();
  });
  search.ownerDocument.addEventListener('dk:guide-state', ({ detail }) => {
    if (detail.state === 'thinking' || detail.state === 'reset') suspend();
  });

  anchor.before(region);
  document.addEventListener('dk4:view-changed', () => {
    if (!inBlindMode()) { suspend(); region.hidden = true; }
    else {
      region.hidden = false;
      manualMicRequired = false;
      listeningRetryCount = 0;
      navigation.hidden = false;
      render();
      if (voiceEnabled) playWelcome();
      else requestMicrophone();
    }
  });
  region.hidden = !inBlindMode();
  render();
  return region;
}
