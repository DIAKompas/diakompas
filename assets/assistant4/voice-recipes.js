import { dialogue } from './voice-dialogue.mjs?v=natural-20261202';

const copy = {
  cs: {
    ending: 'Čtení je dokončeno. Řekněte Opakovat nebo Návrat.',
    title: 'Recepty',
    pick: 'Řekněte číslo nebo název receptu.',
    unavailable: 'Recept nebo jeho postup se nepodařilo otevřít.',
    last: 'Toto je poslední recept v seznamu.',
    invalid: 'Tuto volbu jsem nerozpoznal.',
    prefix: /^(?:recept(?: cislo)?|cislo) /,
    teens: 'trinact ctrnact patnact sestnact sedmnact osmnact devatenact',
    tens: ['dvacet', 'tricet', 'ctyricet']
  },
  sk: {
    ending: 'Čítanie je dokončené. Povedzte Opakovať alebo Návrat.',
    title: 'Recepty',
    pick: 'Povedzte číslo alebo názov receptu.',
    unavailable: 'Recept alebo jeho postup sa nepodarilo otvoriť.',
    last: 'Toto je posledný recept v zozname.',
    invalid: 'Túto voľbu som nerozpoznal.',
    prefix: /^(?:recept(?: cislo)?|cislo) /,
    teens: 'trinast strnast patnast sestnast sedemnast osemnast devatnast',
    tens: ['dvadsat', 'tridsat', 'styridsat']
  },
  en: {
    ending: 'Reading is complete. Say Repeat or Go back.',
    title: 'Recipes',
    pick: 'Say the recipe number or title.',
    unavailable: 'The recipe or its instructions could not be opened.',
    last: 'This is the last recipe in the list.',
    invalid: 'I did not recognize that choice.',
    prefix: /^(?:recipe(?: number)?|number) /,
    teens: 'thirteen fourteen fifteen sixteen seventeen eighteen nineteen',
    tens: ['twenty', 'thirty', 'forty']
  },
  hu: {
    ending: 'A felolvasás befejeződött. Mondja: Ismétlés vagy Vissza.',
    title: 'Receptek',
    pick: 'Mondja a recept számát vagy címét.',
    unavailable: 'A recept vagy az elkészítési útmutató nem nyitható meg.',
    last: 'Ez a lista utolsó receptje.',
    invalid: 'Nem ismertem fel a választást.',
    prefix: /^(?:recept|szam) /,
    teens: 'tizenharom tizennegy tizenot tizenhat tizenhet tizennyolc tizenkilenc',
    tens: ['husz', 'harminc', 'negyven']
  }
};

const text = node => (node?.textContent || '').replace(/\s+/g, ' ').trim();

export function createRecipeNavigation({ language, speak, silence, attachReader, readerAction, smallNumber, matchTitle }) {
  let entries = [];
  let returnToTopic;
  let dialog;
  let closeListener;
  let detachReader;
  let lines = [];
  let phase;
  let generation = 0;
  const words = () => copy[language()];
  const section = () => document.getElementById('recipes');

  function closeRecipe() {
    if (!dialog) return;
    detachReader?.();
    detachReader = undefined;
    dialog.removeEventListener('close', closeListener);
    dialog = undefined;
    window.DKModalReader.close();
  }

  function reset() {
    generation++;
    silence();
    closeRecipe();
    phase = undefined;
    entries = [];
    returnToTopic = undefined;
  }

  function announceList(message) {
    generation++;
    silence();
    closeRecipe();
    phase = 'list';
    speak([message, words().title, ...entries.map((entry, index) => (index + 1) + '. ' + entry.title),
      words().pick, dialogue[language()].actions].filter(Boolean));
  }

  function leaveList() {
    const back = returnToTopic;
    const link = section()?.querySelector('.dk-recipes-back[data-open-nutrition]');
    reset();
    link?.click();
    back?.();
  }

  function open(link, back) {
    link.click();
    const recipes = section();
    recipes?.querySelector('.dk-recipe-filters button')?.click();
    entries = [...(recipes?.querySelectorAll('.recipe-grid .recipe:not([hidden])') || [])]
      .map(node => ({ node, title: text(node.querySelector('h3')) })).filter(entry => entry.title);
    if (!entries.length) {
      recipes?.querySelector('.dk-recipes-back')?.click();
      back(words().unavailable);
      return;
    }
    returnToTopic = back;
    announceList();
  }

  function numberFor(command, lang) {
    const { prefix, teens, tens } = copy[lang];
    const number = command.replace(prefix, '').replaceAll('-', ' ').replace(/(?: szamu)? recept$/, '');
    for (let index = 0; index < tens.length; index++) {
      const ten = tens[index];
      if (number === ten) return (index + 2) * 10;
      const stem = lang === 'hu' && index === 0 ? 'huszon' : ten;
      if (number.startsWith(stem)) {
        const unit = smallNumber(number.slice(stem.length).trim(), lang);
        if (unit >= 1 && unit <= 9) return (index + 2) * 10 + unit;
      }
    }
    const teen = teens.split(' ').indexOf(number);
    return teen === -1 ? smallNumber(number, lang) : teen + 13;
  }

  function read() {
    phase = 'reading';
    const token = ++generation;
    const finish = (failed = false) => {
      if (token !== generation) return;
      phase = 'choices';
      const copy = dialogue[language()];
      speak(failed ? [words().unavailable, words().ending] : words().ending,
        { phase: 'article-end', reminders: copy.endingReminders });
    };
    speak(lines, { article: true, done: () => finish(), failed: () => finish(true) });
  }

  function select(index) {
    if (!entries[index]) {
      announceList(words().last);
      return;
    }
    closeRecipe();
    const entry = entries[index];
    window.DKModalReader.openNode(entry.node, entry.node);
    dialog = document.getElementById('dk-modal-reader');
    const body = dialog?.querySelector('.dk-modal-content .recipe-body');
    const detail = body?.querySelector('details');
    const ingredients = [...(detail?.querySelectorAll(':scope > ul > li') || [])].map(text);
    const steps = [...(detail?.querySelectorAll(':scope > ol > li') || [])].map(text);
    if (!dialog?.open || !ingredients.length || !steps.length) {
      announceList(words().unavailable);
      return;
    }
    detail.open = true;
    const labels = [...detail.querySelectorAll(':scope > strong')].map(text);
    const nutrition = [...body.querySelectorAll('.nutri > div')]
      .map(node => [...node.children].map(text).join(' '));
    lines = [text(body.querySelector('h3')), text(body.querySelector('.meta')), ...nutrition,
      labels[0], ...ingredients, labels[1], ...steps.map((step, i) => (i + 1) + '. ' + step),
      text(detail.querySelector('.dk-recipe-note'))].filter(Boolean);
    closeListener = () => {
      if (dialog?.open) return;
      closeRecipe();
      announceList();
    };
    dialog.addEventListener('close', closeListener);
    detachReader = attachReader(dialog, read, () => announceList());
    read();
  }

  function pause() {
    if (phase !== 'reading') return;
    generation++;
    silence();
    phase = 'paused';
  }

  function handle(command, destination, speaking) {
    const action = readerAction(command, language());
    if (phase === 'list') {
      if (action === 'back' || destination === 2) leaveList();
      else if (action === 'repeat') announceList();
      else {
        const lang = language();
        const index = numberFor(command, lang) - 1;
        const entry = entries[index] || matchTitle(command.replace(words().prefix, ''), entries, lang);
        if (entry) select(entries.indexOf(entry));
        else if (!speaking) speak([words().invalid, words().pick]);
      }
      return true;
    }
    if (action === 'repeat') read();
    else if (action === 'back') announceList();
    else return false;
    return true;
  }

  return { open, handle, reset, pause, active: () => Boolean(phase) };
}
