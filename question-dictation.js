(() => {
  'use strict';
  const input = document.getElementById('search');
  const ask = document.getElementById('searchBtn');
  const entry = input?.closest('.search');
  if (!entry || !ask || entry.querySelector('#dk-question-mic')) return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || !window.isSecureContext) return;

  const copies = {
    cs: ['cs-CZ','Zapnout mikrofon','Vypnout mikrofon','Poslouchám. Řekněte svůj dotaz.','Nepodařilo se rozpoznat řeč. Zkuste to znovu nebo dotaz napište.','Přístup k mikrofonu není povolen. Dotaz můžete napsat.','Řeč může zpracovat služba prohlížeče. Nediktujte osobní údaje ani zdravotní výsledky.'],
    sk: ['sk-SK','Zapnúť mikrofón','Vypnúť mikrofón','Počúvam. Povedzte svoju otázku.','Reč sa nepodarilo rozpoznať. Skúste to znova alebo otázku napíšte.','Prístup k mikrofónu nie je povolený. Otázku môžete napísať.','Reč môže spracovať služba prehliadača. Nediktujte osobné údaje ani zdravotné výsledky.'],
    en: ['en-GB','Turn on microphone','Turn off microphone','Listening. Say your question.','Speech was not recognized. Try again or type your question.','Microphone access is not allowed. You can type your question.','Your browser’s service may process speech. Do not dictate personal details or medical results.'],
    hu: ['hu-HU','Mikrofon bekapcsolása','Mikrofon kikapcsolása','Figyelek. Mondja el a kérdését.','Nem sikerült felismerni a beszédet. Próbálja újra, vagy írja be a kérdést.','A mikrofonhoz nincs hozzáférés. A kérdést beírhatja.','A beszédet a böngésző szolgáltatása dolgozhatja fel. Ne diktáljon személyes adatokat vagy egészségügyi leleteket.'],
  };
  const root = document.documentElement;
  const copy = () => copies[root.lang] || copies.cs;
  const prompts = {
    cs: ['Interaktivní průvodce','Napište nebo řekněte svůj dotaz.'],
    sk: ['Interaktívny sprievodca','Napíšte alebo povedzte svoju otázku.'],
    en: ['Interactive guide','Type or say your question.'],
    hu: ['Interaktív útmutató','Írja be vagy mondja el a kérdését.'],
  };
  const standard = () => root.dataset.dk4View !== 'blind' &&
    new URLSearchParams(location.search).get('dk4view') !== 'blind';

  const mic = document.createElement('button');
  mic.type = 'button';
  mic.id = 'dk-question-mic';
  mic.setAttribute('aria-describedby', 'dk-question-mic-privacy');
  const feedback = document.createElement('div');
  feedback.className = 'dk-question-mic-feedback';
  const privacy = document.createElement('small');
  privacy.id = 'dk-question-mic-privacy';
  const status = document.createElement('div');
  status.setAttribute('role','status');
  feedback.append(privacy,status);
  ask.after(mic,feedback);
  const prompt = document.createElement('div');
  prompt.className = 'dk-question-mic-prompt';
  prompt.setAttribute('aria-hidden','true');
  const promptTitle = document.createElement('strong');
  const promptHint = document.createElement('span');
  prompt.append(promptTitle,promptHint);
  input.after(prompt);

  // Session stays on within this visible standard page, not across page loads.
  const sessionLabels = {
    cs: ['Mikrofon je zapnutý v této kartě.','Mikrofon je dočasně pozastavený.'],
    sk: ['Mikrofón je zapnutý v tejto karte.','Mikrofón je dočasne pozastavený.'],
    en: ['Microphone is on in this tab.','Microphone is temporarily paused.'],
    hu: ['A mikrofon be van kapcsolva ezen a lapon.','A mikrofon átmenetileg szünetel.'],
  };
  const labels = () => sessionLabels[root.lang] || sessionLabels.cs;
  const bars = new Map();
  let enabled = false, session = null, message = 0, wakeAt = 0, loop = null;
  let idleRetries = 0, settling = false;
  const ordinaryDialogs = '#dk4-answer-reader, #dk-modal-reader';
  const speaking = () => Boolean(window.speechSynthesis?.speaking || window.speechSynthesis?.pending ||
    [...document.querySelectorAll('audio,video')].some(media => !media.paused && !media.ended && !media.muted && media.volume > 0));
  const canListen = () => standard() && !document.hidden &&
    !document.querySelector('dialog[open]:not(#dk4-answer-reader):not(#dk-modal-reader)') && !speaking();

  function bar(host) {
    if (bars.has(host)) return bars.get(host);
    const wrap = document.createElement('div');
    wrap.className = 'dk-question-session-bar';
    if (host === document.body) wrap.classList.add('dk-question-session-floating');
    else wrap.classList.add('dk-question-session-modal');
    const caption = document.createElement('span');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.addEventListener('click', switchMic);
    wrap.append(caption,toggle);
    wrap.hidden = true;
    const articleHead = host.querySelector(':scope > .dk-modal-shell > .dk-modal-header');
    if (articleHead) articleHead.after(wrap);
    else if (host.id === 'dk4-answer-reader') host.querySelector('#dk-dialog-panel')?.before(wrap);
    else host.append(wrap);
    const state = {wrap,caption,toggle};
    bars.set(host,state);
    return state;
  }
  function text(el,value) {
    if (el.textContent !== value) el.textContent = value;
  }
  function paint() {
    const visible = standard();
    const strings = copy();
    const [title,hint] = prompts[root.lang] || prompts.cs;
    text(promptTitle,title);
    text(promptHint,hint);
    mic.hidden = feedback.hidden = !visible;
    entry.classList.toggle('dk-question-dictation',visible);
    text(mic,strings[enabled ? 2 : 1]);
    mic.setAttribute('aria-pressed',String(enabled));
    text(privacy,strings[6]);
    text(status,message ? strings[message] : '');
    if (enabled || message >= 4) {
      bar(document.body);
      document.querySelectorAll('dialog[open]').forEach(node => {
        if (node.matches(ordinaryDialogs)) bar(node);
      });
    }
    const modalOpen = Boolean(document.querySelector('dialog[open]'));
    for (const [host,state] of bars) {
      state.wrap.hidden = !visible || !(enabled || message >= 4) ||
        (host === document.body ? modalOpen : !host.open);
      text(state.caption,enabled ? labels()[session ? 0 : 1] : strings[message] || '');
      text(state.toggle,strings[enabled ? 2 : 1]);
      state.toggle.setAttribute('aria-pressed',String(enabled));
    }
  }
  function release(abort) {
    const old = session;
    session = null;
    clearTimeout(old?.timer);
    if (abort && old) {
      try { old.rec.abort(); } catch {}
    }
  }
  function endSession(state = 0) {
    enabled = false;
    release(true);
    clearInterval(loop);
    loop = null;
    idleRetries = 0;
    message = state;
    paint();
  }
  function rest(delay, abort = true) {
    release(abort);
    wakeAt = performance.now() + delay;
    message = 0;
    paint();
  }

  const spokenSections = {
    cs: {
      prefix: /^(?:otevri|otevrete|prejdi na|prejdete na|zobraz|zobrazte) /,
      start: ['zacinam s diabetem','zaciname s diabetem','zacni s diabetem','zacni nam s diabetem','zacinam s cukrovkou','zaciname s cukrovkou'],
      topics: ['temata'],
    },
    sk: {
      prefix: /^(?:otvor|otvorte|prejdi na|prejdite na|zobraz) /,
      start: ['zacinam s diabetom','zaciname s diabetom','zacinam s cukrovkou','zaciname s cukrovkou'],
      topics: ['temy'],
    },
    en: {
      prefix: /^(?:open|show|go to) /,
      start: ['getting started with diabetes','start with diabetes'],
      topics: ['topics'],
    },
    hu: {
      prefix: /^(?:nyisd meg|mutasd) /,
      start: ['kezdes cukorbetegseggel'],
      topics: ['temak'],
    },
  };
  function openSpokenSection(transcript) {
    const vocabulary = spokenSections[root.lang] || spokenSections.cs;
    const value = transcript.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
      .replace(/[^a-z0-9]+/g,' ').trim().replace(vocabulary.prefix,'');
    const target = vocabulary.start.includes(value) ? '#zacinam'
      : vocabulary.topics.includes(value) ? '#topics' : null;
    if (!target || !standard() || typeof window.dkShow !== 'function') return false;
    const section = document.querySelector(target);
    const heading = section?.querySelector('h2');
    if (!heading) return false;
    document.querySelector('#dk4-answer-reader[open] > button')?.click();
    window.dkShow();
    history.replaceState(history.state,'',target);
    document.querySelectorAll('#nav .active').forEach(item => item.classList.remove('active'));
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    const header = document.querySelector('header');
    const offset = header && ['sticky','fixed'].includes(getComputedStyle(header).position)
      ? header.getBoundingClientRect().height + 12 : 12;
    window.scrollTo({top:Math.max(0,window.scrollY+heading.getBoundingClientRect().top-offset),behavior:'instant'});
    return true;
  }

  function beginUtterance() {
    let rec;
    try { rec = new Recognition(); } catch { endSession(4); return; }
    const current = {rec};
    session = current;
    rec.lang = copy()[0];
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => {
      if (session !== current) return;
      message = 3;
      paint();
    };
    rec.onresult = ({results,resultIndex}) => {
      if (session !== current || !enabled || !canListen()) return;
      const transcript = Array.from(results).slice(resultIndex || 0)
        .filter(row => row.isFinal).map(row => row[0]?.transcript?.trim()).filter(Boolean).join(' ');
      if (!transcript) return;
      idleRetries = 0;
      // Abort the current browser capture before asking, but keep the user's session on.
      rest(650);
      settling = true;
      try {
        document.querySelector('#dk-modal-reader[open] .dk-modal-x')?.click();
        if (!openSpokenSection(transcript)) {
          entry.dispatchEvent(new CustomEvent('dk:dictated-question',{detail:transcript}));
        }
      } finally {
        settling = false;
        paint();
      }
    };
    rec.onerror = ({error}) => {
      if (session !== current) return;
      if (error === 'no-speech' || error === 'aborted') {
        rest(Math.min(2500,350+250*idleRetries++),false);
        return;
      }
      endSession(['not-allowed','service-not-allowed','audio-capture'].includes(error) ? 5 : 4);
    };
    rec.onend = () => {
      if (session === current) rest(Math.min(2500,350+250*idleRetries++),false);
    };
    current.timer = setTimeout(() => {
      if (session === current) rest(500);
    },20000);
    try { rec.start(); paint(); } catch (error) {
      endSession(error?.name === 'NotAllowedError' ? 5 : 4);
    }
  }
  function cycle() {
    if (!enabled) return;
    if (!standard() || document.hidden) { endSession(); return; }
    if (!canListen()) {
      if (session) rest(450);
      else paint();
      return;
    }
    if (!session && !settling && performance.now() >= wakeAt) beginUtterance();
  }
  function switchMic() {
    if (enabled) { endSession(); return; }
    if (!standard() || document.hidden) return;
    enabled = true;
    message = 0;
    wakeAt = 0;
    loop = setInterval(cycle,250);
    paint();
    cycle(); // First browser request occurs in the user's button activation.
  }
  function boundary() {
    if (!standard()) { endSession(); return; }
    if (enabled && !settling) rest(400);
    else paint();
  }
  mic.addEventListener('click',switchMic);
  document.addEventListener('dk:guide-state',event => {
    if (enabled && !settling && event.detail?.state === 'thinking') rest(650);
  });
  document.addEventListener('dk4:view-changed',boundary);
  document.addEventListener('visibilitychange',() => { if (document.hidden && enabled) endSession(); });
  window.addEventListener('pagehide',() => { if (enabled) endSession(); });
  window.addEventListener('hashchange',boundary);
  document.addEventListener('play',() => { if (enabled && speaking()) rest(450); },true);
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && enabled && !document.querySelector('dialog[open]')) endSession();
  },true);
  new MutationObserver(boundary).observe(root,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(records => {
    if (!enabled && message < 4) return;
    if (records.some(record => record.target.matches('dialog'))) paint();
  }).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
  paint();
})();
