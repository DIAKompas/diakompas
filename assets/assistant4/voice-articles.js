import { createRecipeNavigation } from './voice-recipes.js?v=p0-20261204';
import { dialogue } from './voice-dialogue.mjs?v=p0-20261204';
import { nutritionTopicPhrase, readerAction, voiceTiming } from './voice-controller.mjs?v=voice-topic-choice-20261208';
export { readerAction };

const copy = {
  cs: {
    prefixes: ['krok', 'tema', 'clanek|cislo'],
    numbers: ['jedna|jeden', 'dva|dve', 'tri', 'ctyri', 'pet', 'sest', 'sedm', 'osm', 'devet', 'deset', 'jedenact', 'dvanact', 'trinact', 'ctrnact', 'patnact'],
    menu: ['Řekněte slovo krok a jeho číslo.', 'Řekněte číslo nebo název tématu.', 'Řekněte číslo nebo název článku.'],
    invalid: 'Tuto volbu jsem nerozpoznal.',
    unavailable: 'Text se nepodařilo otevřít nebo přečíst.'
  },
  sk: {
    prefixes: ['krok', 'tema', 'clanok|cislo'],
    numbers: ['jeden|jedna', 'dva|dve', 'tri', 'styri', 'pat', 'sest', 'sedem', 'osem', 'devat', 'desat', 'jedenast', 'dvanast', 'trinast', 'strnast', 'patnast'],
    menu: ['Povedzte slovo krok a jeho číslo.', 'Povedzte číslo alebo názov témy.', 'Povedzte číslo alebo názov článku.'],
    invalid: 'Túto voľbu som nerozpoznal.',
    unavailable: 'Text sa nepodarilo otvoriť alebo prečítať.'
  },
  en: {
    prefixes: ['step', 'topic', 'article|number'],
    numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'],
    menu: ['Say step followed by its number.', 'Say the topic number or title.', 'Say the article number or title.'],
    invalid: 'I did not recognize that choice.',
    unavailable: 'The text could not be opened or read.'
  },
  hu: {
    prefixes: ['lepes', 'tema', 'cikk|szam'],
    numbers: ['egy|elso|egyes', 'ket|ketto|masodik|kettes', 'harom|harmadik|harmas', 'negy|negyedik|negyes', 'ot|otodik|otos', 'hat|hatodik|hatos', 'het|hetedik|hetes', 'nyolc|nyolcadik|nyolcas', 'kilenc', 'tiz', 'tizenegy', 'tizenketto', 'tizenharom', 'tizennegy', 'tizenot'],
    menu: ['Mondja a lépés sorszámát.', 'Mondja a téma számát vagy címét.', 'Mondja a cikk számát vagy címét.'],
    invalid: 'Nem ismertem fel a választást.',
    unavailable: 'A szöveget nem sikerült megnyitni vagy felolvasni.'
  }
};

const readerCopy = {
  cs: ['Opakovat', 'Návrat'], sk: ['Opakovať', 'Návrat'],
  en: ['Repeat', 'Go back'], hu: ['Ismétlés', 'Vissza']
};

const closingCommands = {
  cs: [/^(precist|precist jeste jednou|znovu)$/, /^(vyhledat pojmy|vysvetlit pojmy)$/, /^navrat$/],
  sk: [/^(precitat|precitat este raz|znova)$/, /^(vyhladat pojmy|vysvetlit pojmy)$/, /^navrat$/],
  en: [/^(read again|read|reread)$/, /^(look up terms|explain terms)$/, /^go back$/],
  hu: [/^(olvasd ujra|ujraolvasas)$/, /^(keress kifejezeseket|magyarazd el a kifejezeseket)$/, /^vissza$/]
};

const closingNumbers = {
  cs: [/^bod (jedna|jeden|1)$/, /^bod (dva|dve|2)$/, /^bod (tri|3)$/],
  sk: [/^bod (jeden|jedna|1)$/, /^bod (dva|dve|2)$/, /^bod (tri|3)$/],
  en: [/^(option|point|step) (one|1)$/, /^(option|point|step) (two|2)$/, /^(option|point|step) (three|3)$/],
  hu: [/^(elso|egy|egyik|1) (pont|lehetoseg)$/, /^(masodik|ket|kettes|2) (pont|lehetoseg)$/, /^(harmadik|harom|3) (pont|lehetoseg)$/]
};

export function closingChoice(command, lang) {
  const numbered = closingNumbers[lang].findIndex(pattern => pattern.test(command));
  return numbered >= 0 ? numbered : closingCommands[lang].findIndex(pattern => pattern.test(command));
}

const select = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const text = node => (node?.innerText || node?.textContent)?.replace(/\s+/g, ' ').trim() || '';
export const normalizeVoice = value => value.toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const choiceWords = {
  cs: 'cislo|bod|volba|moznost', sk: 'cislo|bod|volba|moznost',
  en: 'number|choice|option', hu: 'szam|pont|valasztas'
};
const ordinals = {
  cs: ['prvni', 'druhy|druha|druhe', 'treti'],
  sk: ['prvy|prva|prve', 'druhy|druha|druhe', 'treti|tretia|tretie'],
  en: ['first', 'second', 'third'], hu: ['elso', 'masodik', 'harmadik']
};

export function numberFor(command, menu, lang) {
  const prefix = copy[lang].prefixes[menu] + '|' + choiceWords[lang];
  let number = command.replace(/^(?:prosim|please|kerem) | (?:prosim|please|kerem)$/g, '')
    .replace(new RegExp('^(?:(?:' + prefix + ') )+'), '');
  if (lang === 'hu') number = number.replace(new RegExp(' (?:' + prefix + ')$'), '');
  if (/^\d+$/.test(number)) return Number(number);
  const position = copy[lang].numbers.findIndex(forms => forms.split('|').includes(number));
  if (position >= 0) return position + 1;
  return ordinals[lang].findIndex(forms => forms.split('|').includes(number)) + 1;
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
  if (exact.length || !spoken.length) return undefined;
  if (kind === 1 && (lang === 'cs' || lang === 'sk')
      && (nutritionTopicPhrase.test(requested) || /^(?:strava|stravovani|stravovanie|vyziva)(?: (?:a )?(?:strava|vyziva))?$/.test(requested))) {
    const food = named.filter(({ title }) => title.join(' ') === 'vyziva recepty');
    if (food.length === 1) return food[0].item;
  }
  if (spoken.length < 2) return undefined;
  const matches = named.filter(({ title }) => title.some((_, index) =>
    spoken.every((word, offset) => word === title[index + offset])));
  return matches.length === 1 ? matches[0].item : undefined;
}

export function pickMenuItem(commands, items, kind, lang) {
  const resolve = command => items[numberFor(command, kind, lang) - 1] ||
    (kind === 0 ? undefined : titleMatch(command, items, kind, lang));
  const first = resolve(commands[0]);
  if (first) return first;
  const matches = new Set(commands.slice(1).map(resolve).filter(Boolean));
  return matches.size === 1 ? matches.values().next().value : undefined;
}

function readingLines(body) {
  const clone = body.cloneNode(true);
  clone.querySelectorAll('nav,footer,button,[hidden],[aria-hidden="true"],script,style').forEach(node => node.remove());
  const blocks = 'article,section,div,h1,h2,h3,h4,h5,h6,p,li,dt,dd,caption,tr,th,td,blockquote,br';
  const extract = node => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent.replace(/\s+/g, ' ');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    if (node.matches('img[alt],svg[role="img"][aria-label]') && !node.closest('figure')?.querySelector('figcaption')) {
      const label = node.getAttribute('alt') ?? node.getAttribute('aria-label');
      return label?.trim() ? '\n' + label.trim() + '\n' : '';
    }
    const contents = Array.from(node.childNodes, extract).join('');
    return node.matches(blocks) ? '\n' + contents + '\n' : contents;
  };
  return extract(clone).split(/\n+/).map(line => line.trim()).filter(Boolean).flatMap(line => {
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
    return chunks.map((text, index) => ({
      text, pauseAfter: index === chunks.length - 1 ? voiceTiming.paragraph : 0
    }));
  });
}

export function createArticleNavigation({ language, speak, resume, microphone, microphoneStatus, voice, returnToMain, interruptReading }) {
  let menu;
  let article;
  let finished;
  let load;
  let readGeneration = 0;

  function attachReader(dialog, repeat, back) {
    const lang = language();
    const actions = document.createElement('div');
    actions.className = 'dk4-reader-actions';
    const settings = document.createElement('div');
    settings.className = 'dk4-reader-settings';
    function add(parent, label, handler, key) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      if (key) button.dataset.readerAction = key;
      button.addEventListener('click', handler);
      parent.append(button);
      return button;
    }
    const start = add(actions, readerCopy[lang][0], repeat, 'repeat');
    add(actions, readerCopy[lang][1], back, 'back');
    const micControl = add(settings, microphone.textContent, () => microphone.click(), 'microphone');
    const voiceControl = add(settings, voice.textContent, () => voice.click(), 'voice');
    const status = document.createElement('p');
    status.id = 'dk4-reader-microphone-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    micControl.setAttribute('aria-describedby', status.id);
    settings.append(status);
    const sync = () => {
      for (const [target, origin] of [[micControl, microphone], [voiceControl, voice], [status, microphoneStatus]]) {
        if (target.textContent !== origin.textContent) target.textContent = origin.textContent;
      }
    };
    sync();
    const observer = new MutationObserver(sync);
    for (const node of [microphone, voice, microphoneStatus]) observer.observe(node, { childList: true });
    dialog.dataset.dk4VoiceReader = '';
    dialog.querySelector('.dk-modal-header').after(actions, settings);
    start.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      actions.remove();
      settings.remove();
      delete dialog.dataset.dk4VoiceReader;
    };
  }

  const recipes = createRecipeNavigation({
    language, speak, silence: interruptReading, attachReader, readerAction,
    smallNumber: (command, lang) => numberFor(command, 2, lang),
    matchTitle: (command, entries, lang) => titleMatch(command, entries, 2, lang)
  });

  const words = () => copy[language()];
  const reader = () => document.getElementById('dk-modal-reader');
  const closeArticle = () => {
    readGeneration++;
    article = undefined;
    finished = undefined;
    load?.abort();
    load = undefined;
    window.DKModalReader.close();
  };

  function readContent(context, prefix = []) {
    finished = undefined;
    speak([...prefix, ...context.lines], {
      locale: context.locale,
      done: () => {
        if (context.kind === 'overview') finished = context;
        resume();
      },
      failed: resume
    });
  }

  function announceMain({ alreadyThere = false, afterWelcome = false } = {}) {
    menu = undefined;
    finished = undefined;
    const copy = dialogue[language()];
    if (alreadyThere) speak(copy.alreadyMain);
    else speak(afterWelcome ? [] : copy.main, { reminders: copy.mainReminders, expireReminders: true });
  }

  function announceOverview(lines, back) {
    readContent({ kind: 'overview', lines: [...lines, dialogue[language()].actions], back });
  }

  function announceMenu(prefix = []) {
    const lines = [menu.kind === 1 ? { text: menu.title, pauseAfter: voiceTiming.item } : menu.title,
      ...menu.items.map((item, index) => ({
        text: (index + 1) + '. ' + item.title,
        pauseAfter: index < menu.items.length - 1 ? voiceTiming.item : 0
      })),
      words().menu[menu.kind], dialogue[language()].actions];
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
        ? select('#articles-view [data-article-cat][data-open-article]').filter(node => !node.closest('[hidden]'))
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
    restoreMenu();
  }

  function suspendReading() {
    readGeneration++;
    interruptReading();
    finished = article;
    recipes.pause();
  }

  function readArticle() {
    if (!article) return;
    finished = undefined;
    const context = article;
    const generation = ++readGeneration;
    const end = (failed = false) => {
      if (article !== context || generation !== readGeneration) return;
      finished = context;
      const copy = dialogue[language()];
      const ending = {
        text: copy.ending, pauseAfter: 0,
        audio: new URL('./welcome/' + language() + '-article-end.mp3?v=1', import.meta.url).href
      };
      speak(failed ? [words().unavailable, ending] : [ending], {
        phase: 'article-end', reminders: copy.endingReminders, failed: resume
      });
    };
    speak(context.lines, { locale: context.locale, article: true, done: () => end(), failed: () => end(true) });
  }

  function handleReading(command) {
    const action = readerAction(command, language());
    if (!action) return false;
    if (recipes.active()) return recipes.handle(command, -1);
    if (!article) {
      if (action === 'back' && load) {
        goBack();
        return true;
      }
      return false;
    }
    if (action === 'repeat') readArticle();
    else goBack();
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
      restoreMenu();
    }, { signal: controller.signal });

    const prepare = () => {
      const body = content.firstElementChild;
      if (!body) return false;
      if (body.matches('a')) return false;
      const lines = readingLines(body);
      if (!lines.length) return false;
      article = { lines, locale: body.lang.split('-')[0] || language() };
      const cleanup = attachReader(dialog, readArticle, goBack);
      const readerObserver = new MutationObserver(() => {
        if (content.firstElementChild === body || !dialog.open) return;
        interruptReading();
        controller.abort();
        load = undefined;
        article = undefined;
        finished = undefined;
        resume();
      });
      readerObserver.observe(content, { childList: true });
      controller.signal.addEventListener('abort', () => {
        readerObserver.disconnect();
        cleanup();
      });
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

  function handle(command, destination, speaking, alternatives = []) {
    if (recipes.active()) {
      const recipeChoice = closingChoice(command, language());
      return recipes.handle(command, recipeChoice >= 0 ? recipeChoice : destination, speaking)
        ? 'hlasová navigace receptů' : false;
    }
    if (handleReading(command)) return 'ovládání čtení článku';
    const action = readerAction(command, language());
    if (finished?.kind === 'overview') {
      if (destination === 2 || action === 'back') finished.back();
      else if (action === 'repeat') readContent(finished);
      else if (!speaking) speak(words().invalid);
      return 'povel přehledu';
    }
    if (article || (load && reader()?.open)) {
      if (destination === 2) goBack();
      else resume();
      return 'povel článku';
    }
    if (menu && (destination === 2 || action === 'back')) {
      backFromMenu();
      return 'návrat z nabídky';
    }
    if (action === 'repeat') {
      if (menu) announceMenu();
      else announceMain();
      return 'opakování nabídky';
    }
    if (!menu && action === 'back') {
      announceMain({ alreadyThere: true });
      return 'hlavní nabídka';
    }
    if (menu && destination === -1) {
      const lang = language();
      const item = pickMenuItem([command, ...alternatives], menu.items, menu.kind, lang);
      if (item) selectItem(item);
      else if (!speaking) speak(words().invalid);
      return 'výběr z nabídky';
    }
    return false;
  }

  return {
    start, handle, handleReading, announceMain, announceOverview, restoreMenu, suspendReading,
    state() {
      if (recipes.active()) return 'recepty';
      if (finished && article) return 'závěrečná nabídka';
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
    }
  };
}
