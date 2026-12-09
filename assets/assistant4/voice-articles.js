import { createRecipeNavigation } from './voice-recipes.js?v=p0-20261204';
import { dialogue, recordedStartTitles } from './voice-dialogue.mjs?v=voice-topic-hints-i18n-20261208';
import { nutritionTopicPhrase, readerAction, voiceTiming } from './voice-controller.mjs?v=blind-menu-deep-20261209';
export { readerAction };

const copy = {
  cs: {
    prefixes: ['krok', 'tema', 'clanek|cislo'],
    numbers: ['jedna|jeden', 'dva|dve', 'tri', 'ctyri', 'pet', 'sest', 'sedm', 'osm', 'devet', 'deset', 'jedenact', 'dvanact', 'trinact', 'ctrnact', 'patnact'],
    menu: ['Řekněte název nebo číslo kroku.', 'Řekněte číslo nebo název tématu.', 'Řekněte číslo nebo název článku.'],
    invalid: 'Tuto volbu jsem nerozpoznal.',
    unavailable: 'Text se nepodařilo otevřít nebo přečíst.'
  },
  sk: {
    prefixes: ['krok', 'tema', 'clanok|cislo'],
    numbers: ['jeden|jedna', 'dva|dve', 'tri', 'styri', 'pat', 'sest', 'sedem', 'osem', 'devat', 'desat', 'jedenast', 'dvanast', 'trinast', 'strnast', 'patnast'],
    menu: ['Povedzte názov alebo číslo kroku.', 'Povedzte číslo alebo názov témy.', 'Povedzte číslo alebo názov článku.'],
    invalid: 'Túto voľbu som nerozpoznal.',
    unavailable: 'Text sa nepodarilo otvoriť alebo prečítať.'
  },
  en: {
    prefixes: ['step', 'topic', 'article|number'],
    numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'],
    menu: ['Say the step title or number.', 'Say the topic number or title.', 'Say the article number or title.'],
    invalid: 'I did not recognize that choice.',
    unavailable: 'The text could not be opened or read.'
  },
  hu: {
    prefixes: ['lepes', 'tema', 'cikk|szam'],
    numbers: ['egy|elso|egyes', 'ket|ketto|masodik|kettes', 'harom|harmadik|harmas', 'negy|negyedik|negyes', 'ot|otodik|otos', 'hat|hatodik|hatos', 'het|hetedik|hetes', 'nyolc|nyolcadik|nyolcas', 'kilenc', 'tiz', 'tizenegy', 'tizenketto', 'tizenharom', 'tizennegy', 'tizenot'],
    menu: ['Mondja a lépés címét vagy sorszámát.', 'Mondja a téma számát vagy címét.', 'Mondja a cikk számát vagy címét.'],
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
  en: 'number|choice|option', hu: 'szam|sorszam|pont|valasztas'
};
const menuVerbs = {
  cs: /^(?:chci (?:si )?precist|precti mi|otevri mi|otevri|otevrete|precist|precti|prectete|vyber|vyberte) /,
  sk: /^(?:chcem (?:si )?precitat|precitaj mi|otvor mi|otvor|otvorte|precitat|precitaj|precitajte|vyber|vyberte) /,
  en: /^(?:open|read|select|choose) /,
  hu: /^(?:nyissa meg|olvasd fel|valassza) /
};
const ordinals = {
  cs: ['prvni', 'druhy|druha|druhe', 'treti'],
  sk: ['prvy|prva|prve', 'druhy|druha|druhe', 'treti|tretia|tretie'],
  en: ['first', 'second', 'third'], hu: ['elso', 'masodik', 'harmadik']
};

const czechChoiceNumbers = [
  '', 'jedna', 'dva', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět',
  'deset', 'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct',
  'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct'
];
const czechChoiceTens = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát'];

const localizedChoiceNumbers = {
  en: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'],
  sk: ['', 'jeden', 'dva', 'tri', 'štyri', 'päť', 'šesť', 'sedem', 'osem', 'deväť', 'desať',
    'jedenásť', 'dvanásť', 'trinásť', 'štrnásť', 'pätnásť', 'šestnásť', 'sedemnásť', 'osemnásť', 'devätnásť'],
  hu: ['', 'egy', 'kettő', 'három', 'négy', 'öt', 'hat', 'hét', 'nyolc', 'kilenc', 'tíz',
    ...['egy', 'kettő', 'három', 'négy', 'öt', 'hat', 'hét', 'nyolc', 'kilenc'].map(word => 'tizen' + word)]
};
const localizedChoiceTens = {
  en: ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'],
  sk: ['', '', 'dvadsať', 'tridsať', 'štyridsať', 'päťdesiat', 'šesťdesiat', 'sedemdesiat', 'osemdesiat', 'deväťdesiat'],
  hu: ['', '', 'húsz', 'harminc', 'negyven', 'ötven', 'hatvan', 'hetven', 'nyolcvan', 'kilencven']
};

function localizedChoiceNumber(position, lang) {
  const ones = localizedChoiceNumbers[lang];
  if (position < 20) return ones[position];
  if (position >= 100) return String(position);
  const tens = Math.floor(position / 10);
  const unit = position % 10;
  const decade = localizedChoiceTens[lang][tens];
  if (!unit) return decade;
  if (lang === 'en') return decade + '-' + ones[unit];
  if (lang === 'hu' && tens === 2) return 'huszon' + ones[unit];
  return decade + ones[unit];
}

const localizedChoiceLookup = Object.fromEntries(Object.keys(localizedChoiceNumbers).map(lang => [
  lang, new Map(Array.from({ length: 84 }, (_, i) => {
    const position = i + 16;
    return [normalizeVoice(localizedChoiceNumber(position, lang)).replaceAll(' ', ''), position];
  }))
]));

function topicChoiceHint(position, lang) {
  if (lang === 'cs') {
    const spoken = czechChoiceNumbers[position] || (position < 100
      ? [czechChoiceTens[Math.floor(position / 10)], czechChoiceNumbers[position % 10]].filter(Boolean).join(' ')
      : String(position));
    return 'Řekněte číslo ' + spoken + ' nebo název.';
  }
  const spoken = localizedChoiceNumber(position, lang);
  if (lang === 'en') return 'Say number ' + spoken + ' or the title.';
  if (lang === 'sk') return 'Povedzte číslo ' + spoken + ' alebo názov.';
  return 'Mondja a sorszámot: ' + spoken + ', vagy mondja a címet.';
}

export function startStepHint(number) {
  const spoken = { 1: 'jedna', 2: 'dva', 3: 'tři', 8: 'osm' }[number];
  return spoken ? 'Řekněte ' + spoken + '.' : '';
}

export function numberFor(command, menu, lang) {
  const itemPrefix = menu === 0 && lang === 'cs' ? 'krok|clanek'
    : menu === 0 && lang === 'sk' ? 'krok|clanok' : copy[lang].prefixes[menu];
  const prefix = itemPrefix + '|' + choiceWords[lang];
  const number = command.replace(/^(?:prosim|please|kerem) | (?:prosim|please|kerem)$/g, '')
    .replace(menuVerbs[lang], '')
    .replace(new RegExp('^(?:(?:' + prefix + ') )+'), '')
    .replace(new RegExp(' (?:' + prefix + ')$'), '');
  if (/^\d+$/.test(number)) return Number(number);
  const position = copy[lang].numbers.findIndex(forms => forms.split('|').includes(number));
  if (position >= 0) return position + 1;
  if (lang === 'cs' && menu !== 0) {
    const teen = czechChoiceNumbers.findIndex((form, index) => index >= 16 && normalizeVoice(form) === number);
    if (teen >= 16) return teen;
    const [first, second, ...extra] = number.split(' ');
    const tens = czechChoiceTens.findIndex((form, index) => index >= 2 && normalizeVoice(form) === first);
    if (tens >= 2 && !extra.length) {
      if (!second) return tens * 10;
      const unit = copy.cs.numbers.slice(0, 9).findIndex(forms => forms.split('|').includes(second)) + 1;
      if (unit) return tens * 10 + unit;
    }
  }
  if (menu !== 0) {
    const localized = localizedChoiceLookup[lang]?.get(number.replaceAll(' ', ''));
    if (localized) return localized;
  }
  return ordinals[lang].findIndex(forms => forms.split('|').includes(number)) + 1;
}

const articleTitleLeadIn = {
  cs: /^(?:(?:clanek )?(?:s nazvem|nazev|nazvany) |clanek )/,
  sk: /^(?:(?:clanok )?(?:s nazvom|nazov|nazvany) |clanok )/,
  en: /^(?:the )?article (?:called |titled )?/,
  hu: /^(?:a |az )?cikk /
};

const titleFillers = {
  cs: /^(?:a|i|o|v|ve|na|u|z|ze|s|se|si|pro|pri|do)$/,
  sk: /^(?:a|i|aj|o|v|vo|na|u|z|zo|s|so|si|pre|pri|do)$/,
  en: /^(?:a|an|the|of|to|for|and|with|in|on)$/,
  hu: /^(?:a|az|es|vagy|egy)$/
};

function closeTitleWord(a, b) {
  if (a === b) return true;
  if (typeof a !== 'string' || typeof b !== 'string' ||
      Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  const [short, long] = a.length > b.length ? [b, a] : [a, b];
  const index = [...short].findIndex((letter, i) => letter !== long[i]);
  if (index < 0) return long.length === short.length + 1;
  if (short.length < long.length) return short.slice(index) === long.slice(index + 1);
  return short.slice(index + 1) === long.slice(index + 1) ||
    short[index] === long[index + 1] && short[index + 1] === long[index] &&
    short.slice(index + 2) === long.slice(index + 2);
}

function matchesArticleTitle(spoken, title, lang) {
  const relevant = words => words.filter(word => !titleFillers[lang].test(word));
  const said = relevant(spoken);
  const target = relevant(title);
  if (said.length < 2 || target.length < said.length || target.length - said.length > 2) return false;
  // Prefer exact words in their original order. Allow one close word only
  // when the rest identify the title and at least three words were spoken.
  let index = 0;
  for (const word of target) {
    if (word === said[index]) index++;
  }
  if (index === said.length) return true;
  if (said.length < 3) return false;
  return target.some((_, start) => {
    const words = target.slice(start, start + said.length);
    return words.length === said.length && said.every((word, i) => closeTitleWord(word, words[i])) &&
      said.filter((word, i) => word !== words[i]).length === 1;
  });
}

function titleMatch(command, items, kind, lang, topicArticles = false, fuzzyTitles = topicArticles) {
  const prefix = copy[lang].prefixes[kind];
  const phrase = command.replace(/^(?:prosim|please|kerem) | (?:prosim|please|kerem)$/g, '')
    .replace(menuVerbs[lang], '');
  const requested = (topicArticles || fuzzyTitles && kind !== 1 ? phrase.replace(articleTitleLeadIn[lang], '') : phrase)
    .replace(new RegExp('^(?:' + prefix + ') '), '');
  const connectors = /^(a|i|aj|vs|versus|and|es)$/;
  const titleNumbers = fuzzyTitles && (lang === 'cs' || lang === 'sk')
    ? { prvniho: 1, prveho: 1, prvnim: 1, prvem: 1, druheho: 2, druhem: 2 } : {};
  const words = value => normalizeVoice(value).replace(/\bc g m\b/g,'cgm').split(' ')
    .filter(word => !connectors.test(word) && word)
    .map(word => Object.hasOwn(titleNumbers, word) ? titleNumbers[word] : numberFor(word, kind, lang) || word);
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
  if (matches.length) return matches.length === 1 ? matches[0].item : undefined;
  if (!fuzzyTitles) return undefined;
  const similar = named.filter(({ title }) => matchesArticleTitle(spoken, title, lang));
  return similar.length === 1 ? similar[0].item : undefined;
}

export function pickMenuItem(commands, items, kind, lang, topicArticles = false, fuzzyTitles = topicArticles) {
  const resolve = command => items[numberFor(command, kind, lang) - 1] ||
    titleMatch(command, items, kind, lang, topicArticles, fuzzyTitles);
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
      waitForMenuInput: context.kind === 'menu',
      isolateMenuCapture: context.kind === 'menu',
      menuEcho: context.kind === 'menu' && menu?.parent?.kind === 1
        ? (line, command) => {
          const numberedTitle = /^\d+ (.+)$/.exec(line);
          if (!numberedTitle) return false;
          const item = { title: numberedTitle[1] };
          return titleMatch(command, [item], 2, language(), true) === item;
        } : undefined,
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
    else speak(afterWelcome ? [] : copy.main, { reminders: copy.mainReminders, expireReminders: true, isolateMenuCapture: true });
  }

  function announceOverview(lines, back) {
    readContent({ kind: 'overview', lines: [...lines, dialogue[language()].actions], back });
  }

  function announceMenu(prefix = []) {
    const lang = language();
    const startAudio = number => new URL('./welcome/start/' + lang + '-' + number + '.mp3?v=1', import.meta.url).href;
    const heading = menu.kind === 0 ? { text: menu.title, pauseAfter: 0, audio: startAudio(0) }
      : { text: menu.title, pauseAfter: voiceTiming.item };
    const lines = [heading,
      ...menu.items.flatMap((item, index) => {
        const inTopics = menu.kind === 1 || menu.parent?.kind === 1;
        const hint = inTopics ? topicChoiceHint(index + 1, lang)
          : lang === 'cs' && menu.kind === 0 ? startStepHint(index + 1) : '';
        const title = {
          text: (index + 1) + '. ' + item.title,
          pauseAfter: hint ? 0 : voiceTiming.item,
          audio: menu.kind === 0 && recordedStartTitles[lang]?.[index] === item.title ? startAudio(index + 1) : undefined
        };
        return hint ? [title, { text: hint, pauseAfter: voiceTiming.item }] : [title];
      }),
      words().menu[menu.kind], dialogue[lang].actions];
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
      title: dialogue[language()].sections[index],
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
      const item = pickMenuItem([command, ...alternatives], menu.items, menu.kind, lang, menu.parent?.kind === 1, menu.kind !== 1);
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
