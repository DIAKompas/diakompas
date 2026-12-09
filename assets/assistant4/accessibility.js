import { dialogue } from './voice-dialogue.mjs?v=voice-topic-hints-i18n-20261208';
import { createSpeech } from './speech.js?v=p0-20261204';
import { createVoiceController } from './voice-controller.mjs?v=blind-menu-deep-20261209';
import { closingChoice, createArticleNavigation, normalizeVoice, readerAction } from './voice-articles.js?v=blind-menu-deep-20261209';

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
const secondChoice = {
  cs: /^(?:d va|dv a|d v a|d ve|dv e|d v e|dva|dve|2|druha(?: moznost| volba)?|druhou(?: moznost| volbu)?|temata|tema ta|tema|otevri sekci temata|otevri temata|otevrit temata|prejdi na temata|prejit na temata)$/,
  sk: /^(?:d va|dv a|d v a|d ve|dv e|d v e|dva|dve|2|druha(?: moznost| volba)?|druhu(?: moznost| volbu)?|temy|otvor temy|otvorit temy|prejst na temy)$/,
  en: /^(?:two|second|2|topics|open topics|go to topics)$/,
  hu: /^(?:ketto|ket|masodik|2|temak|temak megnyitasa)$/
};
const welcomeNavigation = {
  cs: {
    options: [/^(jedna|jeden|1|zacinam(?:e)?(?: s diabetem| s cukrovkou)?|zacneme s diabetem|zacni s diabetem|zacni nam s diabetem|zaciname s diabetes)$/, secondChoice.cs],
    back: /^(navrat|vrat se|vratit se|(?:vratit se |vrat se |vratte se )?zpet(?: do (?:predchoziho )?menu)?)$/,
    glossary: /^nazvoslovi$/
  },
  sk: {
    options: [/^(jeden|jedna|1|zacinam(?:e)?(?: s diabetom| s cukrovkou)?|zacneme s diabetom)$/, secondChoice.sk],
    back: /^(navrat|vrat sa|vratit sa|(?:vrat sa |vratit sa )?spat(?: do (?:predchadzajuceho )?menu)?)$/,
    glossary: /^nazvoslovie$/
  },
  en: {
    options: [/^(one|1|getting started(?: with diabetes)?)$/, secondChoice.en],
    back: /^(back|go back|return)$/,
    glossary: /^glossary$/
  },
  hu: {
    options: [/^(egy|1|elso lepesek(?: a cukorbetegseggel)?)$/, secondChoice.hu],
    back: /^vissza$/,
    glossary: /^szojegyzek$/
  }
};

export function navigationDestination(command, lang, isMainMenu) {
  const menu = welcomeNavigation[lang];
  if (isMainMenu) {
    const option = menu.options.findIndex(pattern => pattern.test(command.replace(/^(?:prosim|please|kerem) /, '').replace(numberedPrefixes[lang], '').replace(/ (?:prosim|please|kerem)$/, '')));
    if (option !== -1) return option;
  }
  if (menu.back.test(command)) return 2;
  if (menu.glossary.test(command)) return 3;
  return -1;
}

const numberedPrefixes = { cs: /^(cislo|moznost|volba|bod) /, sk: /^(cislo|moznost|volba|bod) /,
  en: /^(number|choice|option) /, hu: /^(szam|valasztas) / };
const navigationCommandPrefixes = {
  cs: /^(?:prosim )?(bod|krok|tema|temata|clanek|cislo)(?: |$)/,
  sk: /^(?:prosim )?(bod|krok|tema|temy|clanok|cislo)(?: |$)/,
  en: /^(point|step|topic|article|number)(?: |$)/,
  hu: /^(pont|lepes|tema|cikk|szam)(?: |$)| (pont|lepes|tema|cikk|szam)$/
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
    cs: /^(?:zacin[a-z]{0,8}|zacin(?:ame|am) s (?:dia[a-z]{0,10}|cukr[a-z]{0,8})|temat|(?:jed|jden|dv|d va|d ve|do va|do ve|dava|dvoj|va|ve)[a-z]{0,4})$/,
    sk: /^(?:zacin[a-z]{0,8}|zacin(?:ame|am) s (?:dia[a-z]{0,10}|cukr[a-z]{0,8})|(?:jed|jden|dv|d va|d ve|do va|do ve|dava|dvoj|va|ve)[a-z]{0,4})$/,
    en: /^(won|wan|too|to|tu)$/,
    hu: /^(eg|egy|ket|keto)[a-z]{0,3}$/
  };
  if (!top || uncertain[lang].test(top) || /^(?:[a-z] ?){1,2}$/.test(top)) {
    const alternatives = Array.from(result || []).slice(1).map(entry => {
      const question = entry.transcript?.trim() || '';
      return { question, destination: navigationDestination(normalizeVoice(question), lang, true) };
    }).filter(option => option.destination === 0 || option.destination === 1);
    if (new Set(alternatives.map(option => option.destination)).size === 1) return alternatives[0];
  }
  return { question: primary, destination: -1 };
}

export function pickReaderCommand(result, lang) {
  const commands = Array.from(result, entry => normalizeVoice(entry.transcript.trim()));
  const first = commands[0];
  if (!first) return null;
  if (readerAction(first, lang)) return first;
  if (first.split(' ').length > 2) return null;
  const valid = commands.slice(1).filter(command => readerAction(command, lang));
  const actions = new Set(valid.map(command => readerAction(command, lang)));
  return actions.size === 1 ? valid[0] : null;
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

const listeningCopy = {
  cs: ['Mikrofon poslouchá.', 'Mikrofon při čtení zatím neposlouchá. Můžete použít tlačítka.', 'Rozpoznávání řeči zajišťuje prohlížeč a podle jeho nastavení může posílat zvuk ke zpracování online.'],
  sk: ['Mikrofón počúva.', 'Mikrofón počas čítania zatiaľ nepočúva. Môžete použiť tlačidlá.', 'Rozpoznávanie reči zabezpečuje prehliadač a podľa nastavenia môže odosielať zvuk na spracovanie online.'],
  en: ['The microphone is listening.', 'The microphone is not yet listening during reading. You can use the buttons.', 'Your browser handles speech recognition and may send audio online for processing.'],
  hu: ['A mikrofon figyel.', 'A mikrofon még nem figyel a felolvasás alatt. A gombok továbbra is használhatók.', 'A beszédfelismerést a böngésző végzi, és feldolgozásra az internetre küldheti a hangot.']
};

export function mountCommunication(anchor, search, navigateWelcome) {
  let microphoneEnabled = preference(microphoneKey);
  let snapshot = { state: 'idle', phase: 'off' };
  let welcomeMessage = '';
  let showReplay = false;
  const inBlindMode = () => document.documentElement.dataset.dk4View === 'blind';
  const region = document.createElement('section');
  region.id = 'dk4-accessibility';
  region.className = 'dk4-communication';
  region.innerHTML = `
    <div class="dk4-buttons dk4-preferences"></div>
    <p id="dk4-welcome-status" class="dk4-communication-status" role="status" aria-atomic="true"></p>
    <p id="dk4-microphone-status" class="dk4-communication-status" role="status" aria-atomic="true"></p>
    <p id="dk4-microphone-privacy" class="dk4-communication-status"></p>
    <a class="dk4-microphone-link" target="_blank" rel="noopener" hidden></a>
    <audio preload="none"></audio>
    <div class="dk4-buttons dk4-welcome-navigation"></div>`;
  const preferences = region.querySelector('.dk4-preferences');
  const welcomeStatus = region.querySelector('#dk4-welcome-status');
  const microphoneStatus = region.querySelector('#dk4-microphone-status');
  const privacy = region.querySelector('#dk4-microphone-privacy');
  const navigation = region.querySelector('.dk4-welcome-navigation');
  const openTab = region.querySelector('.dk4-microphone-link');
  const embedded = window.top !== window;
  const policy = document.permissionsPolicy || document.featurePolicy;
  const blockedByPolicy = () => policy?.allowsFeature('microphone') === false;
  const standalone = new URL(location.href);
  standalone.searchParams.set('dk4view', 'blind');
  standalone.hash = '';
  openTab.href = standalone.href;

  function addButton(parent, action, callback) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.action = action;
    button.addEventListener('click', callback);
    parent.append(button);
    return button;
  }
  const voice = addButton(preferences, 'voice', () => {
    voiceEnabled = !voiceEnabled;
    savePreference(voiceKey, voiceEnabled);
    document.dispatchEvent(new CustomEvent('dk4:communication-mode', { detail: { voiceEnabled } }));
    if (voiceEnabled && articles.state() === 'hlavní nabídka') playWelcome();
    else {
      const wasWelcome = controller.isSpeaking('welcome');
      controller.interrupt();
      if (wasWelcome) controller.setPhase('menu');
      if (!voiceEnabled) {
        articles.suspendReading();
        controller.setPhase('menu');
      }
      controller.resume();
    }
    render();
  });
  const microphone = addButton(preferences, 'microphone', () => {
    const needsRetry = ['denied', 'failed', 'network', 'unavailable'].includes(snapshot.state) || blockedByPolicy();
    microphoneEnabled = !microphoneEnabled || needsRetry;
    savePreference(microphoneKey, microphoneEnabled);
    syncMicrophone();
  });
  microphone.setAttribute('aria-describedby', 'dk4-microphone-status dk4-microphone-privacy');
  const replay = addButton(preferences, 'welcome', playWelcome);
  const navigationButtons = [0, 1].map(index => addButton(navigation, 'navigation', () => selectDestination(index)));

  const speech = createSpeech({
    onState: state => { if (state === 'error') controller.speechFailed(); },
    onEnd: () => controller.speechEnded(),
    onVoices: () => {}
  });
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Android uses the browser's own input. The desktop Chromium overload
  // accepts an explicit capture track with echo cancellation.
  const chromeVersion = Number(/(?:Chrome|Chromium)\/(\d+)/.exec(navigator.userAgent)?.[1]);
  const trackSupported = chromeVersion >= 135 && !/Android/i.test(navigator.userAgent) &&
    Boolean(navigator.mediaDevices?.getUserMedia);
  const controller = createVoiceController({
    player: region.querySelector('audio'),
    speech,
    getStream: () => navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
    }),
    newRecognition: () => Recognition && new Recognition(),
    trackSupported, nativeMenuSingleShot: true,
    locale: () => ({ key: language(), tag: locales[language()] }),
    normalize: normalizeVoice,
    onState: state => { snapshot = state; render(); },
    onResult: recognize
  });

  function render() {
    const lang = language();
    const copy = translations[lang];
    const labels = listeningCopy[lang];
    const policyBlocked = blockedByPolicy();
    const failed = ['denied', 'failed', 'network', 'unavailable'].includes(snapshot.state);
    region.setAttribute('aria-label', copy.title);
    region.dataset.voicePhase = snapshot.phase;
    region.dataset.voiceEnabled = String(voiceEnabled);
    region.dataset.echoCancellation = String(Boolean(snapshot.echoCancellation));
    region.dataset.microphoneState = policyBlocked ? 'denied' : snapshot.state;
    region.dataset.articleMicrophone = snapshot.phase === 'article' && snapshot.active ? 'active' : 'idle';
    voice.textContent = voiceEnabled ? copy.voiceOff : copy.voiceOn;
    microphone.textContent = microphoneEnabled && !failed && !policyBlocked ? copy.micOff : copy.micOn;
    replay.textContent = copy.replay;
    replay.hidden = !voiceEnabled || !showReplay;
    navigationButtons.forEach((button, index) => {
      button.textContent = dialogue[lang].sections[index];
    });
    const text = policyBlocked ? copy[embedded ? 'frameBlocked' : 'denied']
      : snapshot.state === 'active' ? labels[0]
      : failed ? copy[snapshot.state]
      : snapshot.state === 'off' ? copy.micStopped
      : snapshot.state === 'waiting' ? copy.waiting
      : snapshot.playback === 'article' ? labels[1] : '';
    openTab.textContent = copy.openTab;
    openTab.hidden = !embedded || !policyBlocked && !failed;
    if (privacy.textContent !== labels[2]) privacy.textContent = labels[2];
    if (welcomeStatus.textContent !== (copy[welcomeMessage] || '')) welcomeStatus.textContent = copy[welcomeMessage] || '';
    if (microphoneStatus.textContent !== text) microphoneStatus.textContent = text;
  }

  function syncMicrophone() {
    controller.setEnabled(microphoneEnabled && !blockedByPolicy());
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

  function selectDestination(index) {
    controller.interrupt();
    const introduction = navigateWelcome(index, true);
    if (index < 2) articles.start(index);
    else if (index === 2) articles.announceMain();
    else articles.announceOverview(introduction || [], () => {
      navigateWelcome(2, true);
      articles.restoreMenu();
    });
  }

  function recognize(result, { phase, speaking, queueActive }) {
    const lang = language();
    if (phase === 'article' || phase === 'article-end') {
      const command = pickReaderCommand(result, lang);
      return command ? articles.handleReading(command) : false;
    }
    const main = articles.state() === 'hlavní nabídka';
    const { question, destination } = pickWelcomeOption(result, lang, main);
    const command = normalizeVoice(question);
    const alternatives = result.slice(1).map(entry => normalizeVoice(entry.transcript.trim()));
    if (articles.handle(command, destination, queueActive, alternatives)) return true;
    if (destination !== -1) {
      selectDestination(destination);
      return true;
    }
    else if (!speaking && closingChoice(command, lang) < 0 && !navigationCommandPrefixes[lang].test(command)) {
      controller.interrupt();
      controller.setPhase('answer');
      submitQuestion(question);
      return true;
    }
    return false;
  }

  function speak(lines, { locale = language(), done, failed, article, phase, onBoundary, reminders, expireReminders, waitForMenuInput, menuEcho, isolateMenuCapture } = {}) {
    if (!voiceEnabled) {
      controller.setPhase('menu');
      done?.();
      return;
    }
    controller.speak(lines, { locale, done, failed, onBoundary, reminders, expireReminders, waitForMenuInput, menuEcho, isolateMenuCapture,
      phase: phase || (article ? 'article' : 'menu') });
  }

  const articles = createArticleNavigation({
    language, speak, resume: controller.resume, microphone, microphoneStatus, voice,
    interruptReading: controller.interrupt,
    returnToMain: () => selectDestination(2)
  });
  const playWelcomeFinish = () => {
    controller.setPhase('menu');
    syncMicrophone();
    articles.announceMain({ afterWelcome: true });
  };
  function playWelcome() {
    if (!voiceEnabled || !inBlindMode() || document.hidden) return;
    articles.reset();
    showReplay = false;
    welcomeMessage = '';
    controller.welcome(new URL('./welcome/' + language() + '-named-menu.mp3?v=2', import.meta.url).href, {
      done: playWelcomeFinish,
      failed(error) {
        showReplay = true;
        welcomeMessage = error?.name === 'NotAllowedError' ? 'blocked' : 'audioError';
        controller.setPhase('menu');
        syncMicrophone();
      }
    });
  }
  function suspend() {
    controller.setPhase('off');
    articles.reset();
  }

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !inBlindMode() || document.querySelector('dialog[open]')) return;
    microphoneEnabled = false;
    savePreference(microphoneKey, false);
    syncMicrophone();
  });
  function enter() {
    region.hidden = !inBlindMode();
    suspend();
    if (region.hidden || document.hidden) return;
    syncMicrophone();
    if (voiceEnabled) playWelcome();
    else controller.setPhase('menu');
  }
  let lastLanguage = language();
  const observer = new MutationObserver(() => {
    const nextLanguage = language();
    if (nextLanguage === lastLanguage) return;
    lastLanguage = nextLanguage;
    enter();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (snapshot.phase === 'welcome' || snapshot.state !== 'waiting')) suspend();
    if (!document.hidden && inBlindMode() && snapshot.phase === 'off') controller.setPhase('menu');
  });
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', event => {
    if (event.persisted && inBlindMode()) controller.setPhase('menu');
  });
  document.addEventListener('dk4:spoken-answer-finished', () => {
    if (inBlindMode()) controller.setPhase('menu');
  });
  search.ownerDocument.addEventListener('dk:guide-state', ({ detail }) => {
    if (!inBlindMode()) return;
    if (detail.state === 'thinking') {
      controller.interrupt();
      controller.setPhase('answer');
    } else if (detail.state === 'reset') controller.setPhase('menu');
  });
  // The answer dialog uses the same playback slot as the welcome and articles.
  function readAnswer(text, locale, voiceId, done, failed) {
    controller.speak(text, { phase: 'answer', locale, voiceId, done, failed });
  }
  function stopAnswer() {
    if (!controller.isSpeaking('answer')) return;
    controller.interrupt();
    controller.setPhase('menu');
  }
  anchor.before(region);
  document.addEventListener('dk4:view-changed', enter);
  region.hidden = !inBlindMode();
  render();
  return { region, speech, readAnswer, stopAnswer };
}
