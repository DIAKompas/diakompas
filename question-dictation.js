(() => {
  'use strict';
  const input = document.getElementById('search');
  const ask = document.getElementById('searchBtn');
  const entry = input?.closest('.search');
  if (!entry || !ask || entry.querySelector('#dk-question-mic')) return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || !window.isSecureContext) return;

  const copies = {
    cs: ['cs-CZ','Zapnout mikrofon','Vypnout mikrofon','Poslouchám. Řekněte svůj dotaz.','Text je v poli. Upravte ho nebo odešlete.','Nepodařilo se rozpoznat řeč. Zkuste to znovu nebo dotaz napište.','Přístup k mikrofonu není povolen. Dotaz můžete napsat.','Řeč může zpracovat služba prohlížeče. Nediktujte osobní údaje ani zdravotní výsledky.'],
    sk: ['sk-SK','Zapnúť mikrofón','Vypnúť mikrofón','Počúvam. Povedzte svoju otázku.','Text je v poli. Upravte ho alebo odošlite.','Reč sa nepodarilo rozpoznať. Skúste to znova alebo otázku napíšte.','Prístup k mikrofónu nie je povolený. Otázku môžete napísať.','Reč môže spracovať služba prehliadača. Nediktujte osobné údaje ani zdravotné výsledky.'],
    en: ['en-GB','Turn on microphone','Turn off microphone','Listening. Say your question.','The text is in the box. Edit it or submit it.','Speech was not recognized. Try again or type your question.','Microphone access is not allowed. You can type your question.','Your browser’s service may process speech. Do not dictate personal details or medical results.'],
    hu: ['hu-HU','Mikrofon bekapcsolása','Mikrofon kikapcsolása','Figyelek. Mondja el a kérdését.','A szöveg a mezőben van. Szerkesztheti vagy elküldheti.','Nem sikerült felismerni a beszédet. Próbálja újra, vagy írja be a kérdést.','A mikrofonhoz nincs hozzáférés. A kérdést beírhatja.','A beszédet a böngésző szolgáltatása dolgozhatja fel. Ne diktáljon személyes adatokat vagy egészségügyi leleteket.'],
  };
  const root = document.documentElement;
  const copy = () => copies[root.lang] || copies.cs;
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

  let session = null, message = 0;
  function paint() {
    const visible = standard();
    const strings = copy();
    mic.hidden = feedback.hidden = !visible;
    entry.classList.toggle('dk-question-dictation',visible);
    mic.textContent = strings[session ? 2 : 1];
    mic.setAttribute('aria-pressed',String(Boolean(session)));
    if (privacy.textContent !== strings[7]) privacy.textContent = strings[7];
    const value = message ? strings[message] : '';
    if (status.textContent !== value) status.textContent = value;
  }
  function finish(state = 0, abort = false) {
    const old = session;
    session = null;
    clearTimeout(old?.timer);
    if (abort && old) {
      try { old.rec.abort(); } catch {}
    }
    message = state;
    paint();
  }
  function start() {
    if (!standard() || document.visibilityState === 'hidden') return;
    if (session) {
      const current = session;
      try { current.rec.stop(); } catch { finish(0,true); }
      return;
    }
    let rec;
    try { rec = new Recognition(); } catch { finish(5); return; }
    const current = {rec, result: false};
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
      if (session !== current || !standard() || document.visibilityState === 'hidden') return;
      const transcript = Array.from(results).slice(resultIndex || 0)
        .filter(row => row.isFinal).map(row => row[0]?.transcript?.trim()).filter(Boolean).join(' ');
      if (!transcript) return;
      const value = [input.value.trimEnd(), transcript].filter(Boolean).join(' ');
      input.value = input.maxLength > 0 ? value.slice(0,input.maxLength) : value;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      current.result = true;
      message = 4;
      paint();
    };
    rec.onerror = ({error}) => {
      if (session !== current) return;
      finish(['not-allowed','service-not-allowed','audio-capture'].includes(error) ? 6 : error === 'aborted' ? 0 : 5,true);
    };
    rec.onend = () => {
      if (session === current) finish(current.result ? 4 : 5);
    };
    current.timer = setTimeout(() => {
      if (session === current) finish(current.result ? 4 : 5,true);
    },20000);
    try { rec.start(); paint(); } catch (error) {
      finish(error?.name === 'NotAllowedError' ? 6 : 5,true);
    }
  }
  mic.addEventListener('click',start);
  ask.addEventListener('click',() => { if (session) finish(0,true); },true);
  entry.addEventListener('keydown',event => {
    if (session && (event.key === 'Escape' || event.target === input && event.key === 'Enter')) finish(0,true);
  },true);
  document.addEventListener('dk4:view-changed',() => standard() ? paint() : finish(0,true));
  document.addEventListener('visibilitychange',() => { if (document.hidden && session) finish(0,true); });
  window.addEventListener('pagehide',() => { if (session) finish(0,true); });
  window.addEventListener('hashchange',() => { if (session) finish(0,true); });
  new MutationObserver(() => session ? finish(0,true) : paint())
    .observe(root,{attributes:true,attributeFilter:['lang']});
  paint();
})();
