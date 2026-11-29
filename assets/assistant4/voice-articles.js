import { createRecipeNavigation } from './voice-recipes.js?v=shared-20261126';

const copy = {
  cs: {
    prefixes: ['krok', 'tema', 'clanek|cislo'],
    numbers: ['jedna|jeden', 'dva|dve', 'tri', 'ctyri', 'pet', 'sest', 'sedm', 'osm', 'devet', 'deset', 'jedenact', 'dvanact', 'trinact', 'ctrnact', 'patnact'],
    menu: ['Řekněte číslo kroku, například krok jedna.', 'Řekněte číslo nebo název tématu.', 'Řekněte číslo nebo název článku.'],
    choices: ['Bod jedna: přečíst článek znovu.', 'Bod dva: vysvětlit pojem v Názvosloví.', 'Bod tři: zpět do předchozí nabídky.'],
    term: 'Který pojem nebo zkratku chcete vysvětlit?',
    invalid: 'Tuto volbu jsem nerozpoznal.',
    unavailable: 'Text se nepodařilo otevřít nebo přečíst.', find: 'Vyhledat pojem'
  },
  sk: {
    prefixes: ['krok', 'tema', 'clanok|cislo'],
    numbers: ['jeden|jedna', 'dva|dve', 'tri', 'styri', 'pat', 'sest', 'sedem', 'osem', 'devat', 'desat', 'jedenast', 'dvanast', 'trinast', 'strnast', 'patnast'],
    menu: ['Povedzte číslo kroku, napríklad krok jeden.', 'Povedzte číslo alebo názov témy.', 'Povedzte číslo alebo názov článku.'],
    choices: ['Bod jeden: prečítať článok znova.', 'Bod dva: vysvetliť pojem v Názvosloví.', 'Bod tri: späť do predchádzajúcej ponuky.'],
    term: 'Ktorý pojem alebo skratku chcete vysvetliť?',
    invalid: 'Túto voľbu som nerozpoznal.',
    unavailable: 'Text sa nepodarilo otvoriť alebo prečítať.', find: 'Vyhľadať pojem'
  },
  en: {
    prefixes: ['step', 'topic', 'article|number'],
    numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'],
    menu: ['Say the step number, for example step one.', 'Say the topic number or title.', 'Say the article number or title.'],
    choices: ['Option one: read the article again.', 'Option two: explain a glossary term.', 'Option three: return to the previous menu.'],
    term: 'Which word or abbreviation would you like me to explain?',
    invalid: 'I did not recognize that choice.',
    unavailable: 'The text could not be opened or read.', find: 'Look up term'
  },
  hu: {
    prefixes: ['lepes', 'tema', 'cikk|szam'],
    numbers: ['egy|elso|egyes', 'ket|ketto|masodik|kettes', 'harom|harmadik|harmas', 'negy|negyedik|negyes', 'ot|otodik|otos', 'hat|hatodik|hatos', 'het|hetedik|hetes', 'nyolc|nyolcadik|nyolcas', 'kilenc', 'tiz', 'tizenegy', 'tizenketto', 'tizenharom', 'tizennegy', 'tizenot'],
    menu: ['Mondja a lépés számát, például: első lépés.', 'Mondja a téma számát vagy címét.', 'Mondja a cikk számát vagy címét.'],
    choices: ['Első pont: a cikk újraolvasása.', 'Második pont: kifejezés magyarázata a szójegyzékből.', 'Harmadik pont: vissza az előző menübe.'],
    term: 'Melyik kifejezést vagy rövidítést szeretné megérteni?',
    invalid: 'Nem ismertem fel a választást.',
    unavailable: 'A szöveget nem sikerült megnyitni vagy felolvasni.', find: 'Kifejezés keresése'
  }
};

const articleControls = {
  cs: ['Zastavit', 'Pozastavit', 'Pokračovat', 'Zopakovat', 'Vrátit se',
    /^(stop|zastav|zastavit)$/, /^(pauza|pozastav|pozastavit)$/, /^(pokracuj|pokracovat)$/, /^(zopakuj|zopakovat|opakuj|opakovat)$/, /^(zpet|navrat|vrat se|vratit se)$/],
  sk: ['Zastaviť', 'Pozastaviť', 'Pokračovať', 'Zopakovať', 'Vrátiť sa',
    /^(stop|zastav|zastavit)$/, /^(pauza|pozastav|pozastavit)$/, /^(pokracuj|pokracovat)$/, /^(zopakuj|zopakovat|opakuj|opakovat)$/, /^(spat|navrat|vrat sa|vratit sa)$/],
  en: ['Stop', 'Pause', 'Continue', 'Repeat', 'Go back',
    /^stop$/, /^pause$/, /^(continue|resume)$/, /^repeat$/, /^(back|go back|return)$/],
  hu: ['Leállítás', 'Szünet', 'Folytatás', 'Ismétlés', 'Vissza',
    /^(allj|leallitas)$/, /^szunet$/, /^folytatas$/, /^(ismeteld|ismetles)$/, /^vissza$/]
};
const readingStatus = {
  cs: ['Čtení je zastavené.', 'Čtení je pozastavené.'],
  sk: ['Čítanie je zastavené.', 'Čítanie je pozastavené.'],
  en: ['Reading has stopped.', 'Reading is paused.'],
  hu: ['A felolvasás leállt.', 'A felolvasás szünetel.']
};

const articlePauseHint = {
  cs: 'Pokud mikrofon během čtení neposlouchá, použijte tlačítka nebo řekněte povel v pauze.',
  sk: 'Ak mikrofón počas čítania nepočúva, použite tlačidlá alebo povedzte príkaz v prestávke.',
  en: 'If the microphone is unavailable during reading, use the buttons or speak during a pause.',
  hu: 'Ha a mikrofon felolvasás közben nem figyel, használja a gombokat, vagy mondja a parancsot a szünetben.'
};

const closing = {
  cs: {
    lines: [
      'Čtení bylo dokončeno. Máte tři možnosti.',
      'Bod jedna – zopakovat článek.',
      'Bod dva – vysvětlit odborné výrazy a zkratky v Názvosloví.',
      'Bod tři – zpět do předchozí nabídky.'
    ],
    commands: [/^(precist|precist jeste jednou|znovu)$/, /^(vyhledat pojmy|vysvetlit pojmy)$/, /^navrat$/],
    missing: 'Tento pojem jsem nenašel v dočteném textu a současně v Názvosloví.',
    backFromTerms: 'K původnímu textu se vrátíte příkazem návrat.'
  },
  sk: {
    lines: [
      'Čítanie bolo dokončené. Máte tri možnosti.',
      'Bod jeden – zopakovať článok.',
      'Bod dva – vysvetliť odborné výrazy a skratky v Názvosloví.',
      'Bod tri – späť do predchádzajúcej ponuky.'
    ],
    commands: [/^(precitat|precitat este raz|znova)$/, /^(vyhladat pojmy|vysvetlit pojmy)$/, /^navrat$/],
    missing: 'Tento pojem som nenašiel v dočítanom texte a zároveň v Názvosloví.',
    backFromTerms: 'K pôvodnému textu sa vrátite príkazom návrat.'
  },
  en: {
    lines: [
      'Reading is complete. You have three options.',
      'Option one – read the article again.',
      'Option two – explain terms and abbreviations in the glossary.',
      'Option three – return to the previous menu.'
    ],
    commands: [/^(read again|read|reread)$/, /^(look up terms|explain terms)$/, /^go back$/],
    missing: 'I could not find that term in both the text you just heard and the glossary.',
    backFromTerms: 'Say go back to return to the original text.'
  },
  hu: {
    lines: [
      'A felolvasás befejeződött. Három lehetőség közül választhat.',
      'Első pont – a cikk újraolvasása.',
      'Második pont – kifejezések és rövidítések magyarázata a szójegyzékben.',
      'Harmadik pont – vissza az előző menübe.'
    ],
    commands: [/^(olvasd ujra|ujraolvasas)$/, /^(keress kifejezeseket|magyarazd el a kifejezeseket)$/, /^vissza$/],
    missing: 'A kifejezés a felolvasott szövegben és a szójegyzékben együtt nem található.',
    backFromTerms: 'Az eredeti szöveghez mondja: vissza.'
  }
};

const closingNumbers = {
  cs: [/^bod (jedna|jeden|1)$/, /^bod (dva|dve|2)$/, /^bod (tri|3)$/],
  sk: [/^bod (jeden|jedna|1)$/, /^bod (dva|dve|2)$/, /^bod (tri|3)$/],
  en: [/^(option|point|step) (one|1)$/, /^(option|point|step) (two|2)$/, /^(option|point|step) (three|3)$/],
  hu: [/^(elso|egy|egyik|1) (pont|lehetoseg)$/, /^(masodik|ket|kettes|2) (pont|lehetoseg)$/, /^(harmadik|harom|3) (pont|lehetoseg)$/]
};

export function closingChoice(command, lang) {
  const numbered = closingNumbers[lang].findIndex(pattern => pattern.test(command));
  return numbered >= 0 ? numbered : closing[lang].commands.findIndex(pattern => pattern.test(command));
}

const select = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const text = node => (node?.innerText || node?.textContent)?.replace(/\s+/g, ' ').trim() || '';
export const normalizeVoice = value => value.toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function numberFor(command, menu, lang) {
  const prefix = copy[lang].prefixes[menu];
  let number = command.replace(new RegExp('^(?:' + prefix + ') '), '');
  if (lang === 'hu') number = number.replace(new RegExp(' (?:' + prefix + ')$'), '');
  if (/^\d+$/.test(number)) return Number(number);
  return copy[lang].numbers.findIndex(forms => forms.split('|').includes(number)) + 1;
}

function titleMatch(command, items, kind, lang) {
  const prefix = copy[lang].prefixes[kind];
  const requested = command.replace(new RegExp('^(?:' + prefix + ') '), '');
  const connectors = /^(a|i|aj|vs|versus|and|es)$/;
  const words = value => normalizeVoice(value).split(' ').filter(word => !connectors.test(word))
    .map(word => numberFor(word, kind, lang) || word);
  const spoken = words(requested);
  const named = items.map(item => ({ item, title: words(item.title) }));
  const exact = named.filter(({ title }) => title.join(' ') === spoken.join(' '));
  if (exact.length === 1) return exact[0].item;
  if (exact.length || spoken.length < 2) return undefined;
  const matches = named.filter(({ title }) => title.some((_, index) =>
    spoken.every((word, offset) => word === title[index + offset])));
  return matches.length === 1 ? matches[0].item : undefined;
}

function readingLines(body) {
  const clone = body.cloneNode(true);
  clone.querySelectorAll('nav,footer,button,[hidden],[aria-hidden="true"],script,style').forEach(node => node.remove());
  const blocks = 'article,section,div,h1,h2,h3,h4,h5,h6,p,li,dt,dd,caption,tr,th,td,blockquote,br';
  const extract = node => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    if (node.matches('img[alt],svg[role="img"][aria-label]') && !node.closest('figure')?.querySelector('figcaption')) {
      const label = node.getAttribute('alt') ?? node.getAttribute('aria-label');
      return label?.trim() ? '\n' + label.trim() + '\n' : '';
    }
    const contents = Array.from(node.childNodes, extract).join('');
    return node.matches(blocks) ? '\n' + contents + '\n' : contents;
  };
  return extract(clone).split(/\n+/).flatMap(line => {
    const chunks = [];
    let chunk = '';
    for (const word of line.trim().split(/\s+/)) {
      if (chunk && chunk.length + word.length > 150) {
        chunks.push(chunk);
        chunk = '';
      }
      chunk += (chunk ? ' ' : '') + word;
    }
    if (chunk) chunks.push(chunk);
    return chunks;
  });
}

export function createArticleNavigation({ language, speak, resume, microphone, microphoneStatus, mainPrompt, returnToMain, listenBetweenParts, interruptReading }) {
  let menu;
  let article;
  let reading;
  let glossary = false;
  let finished;
  let controls;
  let termForm;
  let load;

  const recipes = createRecipeNavigation({
    language, speak, silence: interruptReading, listen: listenBetweenParts,
    smallNumber: (command, lang) => numberFor(command, 2, lang),
    matchTitle: (command, entries, lang) => titleMatch(command, entries, 2, lang)
  });

  const words = () => copy[language()];
  const ending = () => closing[language()];
  const reader = () => document.getElementById('dk-modal-reader');
  const closeArticle = () => {
    reading = undefined;
    article = undefined;
    glossary = false;
    finished = undefined;
    load?.abort();
    load = undefined;
    controls?.remove();
    controls = undefined;
    termForm = undefined;
    window.DKModalReader.close();
  };

  function offerChoices(context) {
    finished = context;
    glossary = false;
    if (termForm) termForm.hidden = true;
    if (controls) controls.hidden = false;
    speak(ending().lines, { failed: resume });
  }

  function readContent(context, prefix = []) {
    finished = undefined;
    glossary = false;
    if (termForm) termForm.hidden = true;
    if (controls) controls.hidden = true;
    speak([...prefix, ...context.lines], {
      locale: context.locale,
      done: () => {
        if (context.kind === 'overview') finished = context;
        resume();
      },
      failed: resume
    });
  }

  function announceMain() {
    menu = undefined;
    finished = undefined;
    glossary = false;
    speak(mainPrompt());
  }

  function announceOverview(lines, back) {
    readContent({ kind: 'overview', lines, back });
  }

  function announceMenu(prefix = []) {
    const lines = [menu.title,
      ...menu.items.map((item, index) => (index + 1) + '. ' + item.title),
      words().menu[menu.kind]];
    readContent({ kind: 'menu', lines, back: backFromMenu }, prefix);
  }

  function restoreMenu() {
    if (!menu) {
      announceMain();
      return;
    }
    if (menu.kind === 2 &&
        (menu.parent.kind === 1 || menu.source.getAttribute('aria-expanded') === 'false')) menu.source.click();
    announceMenu();
  }

  function backFromMenu() {
    if (!menu?.parent) {
      returnToMain();
      return;
    }
    const { parent, source } = menu;
    menu = parent;
    if (menu.kind === 1) window.dkShow();
    source.focus({ preventScroll: true });
    source.scrollIntoView({ block: 'nearest' });
    announceMenu();
  }

  function start(index) {
    if (recipes.active()) recipes.reset();
    const nodes = index === 0
      ? select('#zacinam > .wrap > .dk-start-grid > .dk-start-card, #zacinam > .wrap > .dk-start-grid > .dk-start-practical > button')
      : select('#topics .topic');
    menu = {
      kind: index,
      title: text(document.querySelector(index === 0 ? '#dk-start-title' : '#topics [data-i18n="topics"]')),
      items: nodes.map(node => ({ title: text(node.querySelector('h3')), node }))
    };
    announceMenu();
  }

  function selectItem(item) {
    if (item.recipeLink) {
      recipes.open(item.node, message => announceMenu(message ? [message] : []));
      return;
    }
    if (menu.kind === 1 || item.node.matches('.dk-start-practical > button')) {
      const parent = menu;
      const topic = menu.kind === 1;
      if (topic || item.node.getAttribute('aria-expanded') === 'false') item.node.click();
      const nodes = topic
        ? select('#articles-view [data-article-cat][data-open-article]:not([hidden])')
        : select('#zacinam .dk-start-practical-panel a[data-dk-journey-article]');
      menu = {
        parent, kind: 2, title: item.title, source: item.node,
        items: nodes.map(node => ({ title: text(node.querySelector('h2,h3') || node), node }))
      };
      const recipeLink = topic && item.node.querySelector('.dk-recipes-direct[data-open-recipes]');
      if (recipeLink) menu.items.push({
        node: recipeLink,
        title: text(recipeLink).replace(/\s*→$/, ''),
        recipeLink: true
      });
      announceMenu();
      return;
    }
    openArticle(item.node);
  }

  function goBack() {
    interruptReading();
    closeArticle();
    announceMenu();
  }

  function suspendReading() {
    if (reading?.active) {
      reading.active = false;
      interruptReading();
    }
    recipes.pause();
  }

  function runArticle(context, index = 0, offset = 0) {
    interruptReading();
    const attempt = { context, index, offset, active: true };
    reading = attempt;
    finished = undefined;
    glossary = false;
    termForm.hidden = true;
    controls.hidden = true;
    const next = () => {
      if (reading !== attempt || !attempt.active) return;
      if (attempt.index >= context.lines.length) {
        reading = undefined;
        offerChoices(context);
        return;
      }
      const from = attempt.offset;
      speak(context.lines[attempt.index].slice(from), {
        locale: context.locale,
        article: true,
        onBoundary: index => { attempt.offset = from + index; },
        done: () => {
          if (reading !== attempt || !attempt.active) return;
          attempt.index++;
          attempt.offset = 0;
          if (attempt.index < context.lines.length) listenBetweenParts(next);
          else next();
        },
        failed: () => {
          if (reading !== attempt) return;
          attempt.active = false;
          finished = context;
          controls.hidden = false;
          // Preserve all three choices if the browser's reading voice fails.
          speak([words().unavailable, ...ending().lines.slice(1)], { failed: resume });
        }
      });
    };
    next();
  }

  function readArticle() {
    runArticle({ ...article, kind: 'article', back: goBack });
  }

  function controlReading(action) {
    if (action === 4) goBack();
    else if (action === 3) readArticle();
    else if (action === 2 && reading && !reading.active) {
      runArticle(reading.context, reading.index, reading.offset);
    } else if (action < 2 && reading) {
      suspendReading();
      if (action === 0) {
        reading.index = 0;
        reading.offset = 0;
      }
      speak(readingStatus[language()][action]);
    }
  }

  function handleReading(command) {
    if (!reading) return false;
    const action = articleControls[language()].slice(5).findIndex(pattern => pattern.test(command));
    if (action === -1 || (action === 2 && reading.active)) return false;
    controlReading(action);
    return true;
  }

  function glossaryNames(entry) {
    const title = text(entry.querySelector('h2'));
    return [entry.id.slice(6), title, ...title.split(/[:–—()]| - /)]
      .map(normalizeVoice).filter(Boolean);
  }

  function lookup(value) {
    if (!finished) return;
    const key = normalizeVoice(value);
    const compact = key
      .replace(/^(ce ge em|cee gee em)$/, 'cgm')
      .replace(/^ha be a (jedna|jeden|egy|1) ce$/, 'hba1c')
      .replace(/ /g, '');
    const source = ' ' + normalizeVoice(finished.lines.join(' ')) + ' ';
    const entry = select('#glossary-view article[id^="pojem-"]').find(candidate => {
      const names = glossaryNames(candidate);
      return names.some(name => key === name || compact === name) &&
        names.some(name => source.includes(' ' + name + ' '));
    });
    const explanation = text(entry?.querySelector('p'));
    if (!explanation) {
      glossary = true;
      speak([ending().missing, words().term, ending().backFromTerms]);
      return;
    }
    glossary = true;
    if (termForm) termForm.hidden = true;
    speak([text(entry.querySelector('h2')), explanation, ending().backFromTerms]);
  }

  function askTerm() {
    if (!finished && reading) {
      const context = reading.context;
      suspendReading();
      finished = context;
    }
    if (!finished) return;
    glossary = true;
    if (termForm) termForm.hidden = false;
    speak([words().term, ending().backFromTerms]);
  }

  function handleEnding(command, destination) {
    if (!finished) return false;
    const choice = destination === 3 ? 1 : closingChoice(command, language());
    if (choice === 0) {
      if (finished.kind === 'article') readArticle();
      else readContent(finished);
    }
    else if (choice === 1) askTerm();
    else if (choice === 2) {
      if (glossary) offerChoices(finished);
      else finished.back();
    } else if (glossary) lookup(command);
    else return false;
    return true;
  }

  function openArticle(source) {
    interruptReading();
    source.click();
    const dialog = reader();
    const content = dialog?.querySelector('.dk-modal-content');
    if (!dialog?.open || !content) {
      announceMenu([words().unavailable]);
      return;
    }
    const controller = new AbortController();
    load = controller;
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      interruptReading();
      closeArticle();
      resume();
    }, { signal: controller.signal });

    const prepare = () => {
      const body = content.firstElementChild;
      if (!body) return false;
      if (body.matches('a')) return false;
      const lines = readingLines(body);
      if (!lines.length) return false;
      article = { lines, locale: body.lang.split('-')[0] || language() };
      controls = document.createElement('div');
      controls.className = 'dk4-article-choices';
      [readArticle, askTerm, goBack].forEach((action, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = words().choices[index];
        button.addEventListener('click', action);
        controls.append(button);
      });
      termForm = document.createElement('form');
      termForm.hidden = true;
      const term = document.createElement('input');
      term.type = 'search';
      term.required = true;
      term.setAttribute('aria-label', words().term);
      const submit = document.createElement('button');
      submit.type = 'submit';
      submit.textContent = words().find;
      termForm.append(term, submit);
      termForm.addEventListener('submit', event => {
        event.preventDefault();
        lookup(term.value);
      });
      controls.append(termForm);
      const playback = document.createElement('div');
      playback.className = 'dk4-article-choices';
      const hint = document.createElement('p');
      hint.textContent = articlePauseHint[language()];
      playback.append(hint);
      articleControls[language()].slice(0, 5).forEach((label, index) => {
        const action = document.createElement('button');
        action.type = 'button';
        action.textContent = label;
        action.addEventListener('click', () => controlReading(index));
        playback.append(action);
      });
      const mic = document.createElement('button');
      mic.type = 'button';
      const status = document.createElement('p');
      status.id = 'dk4-reader-microphone-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-atomic', 'true');
      mic.setAttribute('aria-describedby', status.id);
      playback.prepend(status);
      const syncMicrophone = () => {
        if (mic.textContent !== microphone.textContent) mic.textContent = microphone.textContent;
        if (status.textContent !== microphoneStatus.textContent) status.textContent = microphoneStatus.textContent;
      };
      syncMicrophone();
      mic.addEventListener('click', () => microphone.click());
      const micObserver = new MutationObserver(syncMicrophone);
      micObserver.observe(microphone, { childList: true });
      micObserver.observe(microphoneStatus, { childList: true });
      const readerObserver = new MutationObserver(() => {
        if (content.firstElementChild === body || !dialog.open) return;
        interruptReading();
        controller.abort();
        load = undefined;
        reading = undefined;
        article = undefined;
        glossary = false;
        finished = undefined;
        controls.remove();
        mic.remove();
        controls = undefined;
        termForm = undefined;
        resume();
      });
      readerObserver.observe(content, { childList: true });
      controller.signal.addEventListener('abort', () => {
        readerObserver.disconnect();
        micObserver.disconnect();
        playback.remove();
        mic.remove();
      });
      dialog.querySelector('.dk-modal-x').before(mic);
      content.before(playback);
      content.after(controls);
      readArticle();
      return true;
    };
    if (prepare()) return;
    const observer = new MutationObserver(() => {
      if (prepare()) finish();
      else if (content.firstElementChild?.matches('a')) unavailable();
    });
    const finish = () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
    const unavailable = () => {
      closeArticle();
      announceMenu([words().unavailable]);
    };
    const timeout = setTimeout(unavailable, 15000);
    controller.signal.addEventListener('abort', finish, { once: true });
    observer.observe(content, { childList: true });
  }

  function handle(command, destination) {
    if (recipes.active()) {
      const recipeChoice = closingChoice(command, language());
      return recipes.handle(command, recipeChoice >= 0 ? recipeChoice : destination)
        ? 'hlasová navigace receptů' : false;
    }
    if (handleReading(command)) return 'ovládání čtení článku';
    if (reading?.active) return false;
    if (handleEnding(command, destination)) return 'závěrečná hlasová nabídka';
    if (finished?.kind === 'overview') {
      if (destination === 2) finished.back();
      else speak(words().invalid);
      return 'povel přehledu';
    }
    if (article || (load && reader()?.open)) {
      if (destination === 2) goBack();
      else if (finished?.kind === 'article') speak([words().invalid, ...ending().lines]);
      else resume();
      return 'povel článku';
    }
    if (menu && destination === 2) {
      backFromMenu();
      return 'návrat z nabídky';
    }
    if (menu && destination === -1) {
      const lang = language();
      const item = menu.items[numberFor(command, menu.kind, lang) - 1] ||
        (menu.kind === 0 ? undefined : titleMatch(command, menu.items, menu.kind, lang));
      if (item) selectItem(item);
      else announceMenu([words().invalid]);
      return 'výběr z nabídky';
    }
    return false;
  }

  return {
    start, handle, handleReading, announceMain, announceOverview, restoreMenu, suspendReading,
    state() {
      if (recipes.active()) return 'recepty';
      if (glossary) return 'názvosloví';
      if (finished?.kind === 'article') return 'závěrečná nabídka';
      if (article) return 'článek';
      if (finished?.kind === 'overview') return 'přehled';
      if (load && reader()?.open) return 'načítání článku';
      return menu ? ['kroky', 'témata', 'seznam článků'][menu.kind] : 'hlavní nabídka';
    },
    reset() {
      if (recipes.active()) recipes.reset();
      if (load) closeArticle();
      menu = undefined;
      finished = undefined;
      glossary = false;
    }
  };
}
