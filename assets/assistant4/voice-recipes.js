const copy = {
  cs: {
    title: 'Recepty',
    pick: 'Řekněte číslo nebo název receptu.',
    listen: 'Povely stop, pauza a zpět vyslovte v krátké pauze mezi částmi čtení.',
    choices: ['Bod jedna – zopakovat recept.', 'Bod dva – další recept.', 'Bod tři – zpět na seznam receptů.'],
    paused: 'Čtení je pozastavené. Řekněte pokračovat, zopakovat nebo zpět.',
    stopped: 'Čtení je zastavené. Řekněte pokračovat, zopakovat nebo zpět.',
    unavailable: 'Recept nebo jeho postup se nepodařilo otevřít.',
    last: 'Toto je poslední recept v seznamu.',
    invalid: 'Tuto volbu jsem nerozpoznal.',
    commands: [/^(stop|zastav|zastavit)$/, /^(pauza|pozastav|pozastavit)$/, /^(pokracuj|pokracovat)$/, /^(zopakuj|zopakovat|znovu|zopakovat recept)$/, /^(dalsi|dalsi recept)$/, /^(zpet|navrat|zpet na seznam receptu)$/],
    prefix: /^(?:recept(?: cislo)?|cislo) /,
    teens: 'trinact ctrnact patnact sestnact sedmnact osmnact devatenact',
    tens: ['dvacet', 'tricet', 'ctyricet']
  },
  sk: {
    title: 'Recepty',
    pick: 'Povedzte číslo alebo názov receptu.',
    listen: 'Povely stop, pauza a späť povedzte v krátkej prestávke medzi časťami čítania.',
    choices: ['Bod jeden – zopakovať recept.', 'Bod dva – ďalší recept.', 'Bod tri – späť na zoznam receptov.'],
    paused: 'Čítanie je pozastavené. Povedzte pokračovať, zopakovať alebo späť.',
    stopped: 'Čítanie je zastavené. Povedzte pokračovať, zopakovať alebo späť.',
    unavailable: 'Recept alebo jeho postup sa nepodarilo otvoriť.',
    last: 'Toto je posledný recept v zozname.',
    invalid: 'Túto voľbu som nerozpoznal.',
    commands: [/^(stop|zastav|zastavit)$/, /^(pauza|pozastav|pozastavit)$/, /^(pokracuj|pokracovat)$/, /^(zopakuj|zopakovat|znova|zopakovat recept)$/, /^(dalsi|dalsi recept)$/, /^(spat|navrat|spat na zoznam receptov)$/],
    prefix: /^(?:recept(?: cislo)?|cislo) /,
    teens: 'trinast strnast patnast sestnast sedemnast osemnast devatnast',
    tens: ['dvadsat', 'tridsat', 'styridsat']
  },
  en: {
    title: 'Recipes',
    pick: 'Say the recipe number or title.',
    listen: 'Say stop, pause, or go back during the short gaps in reading.',
    choices: ['Step one – repeat the recipe.', 'Step two – next recipe.', 'Step three – go back to the recipe list.'],
    paused: 'Reading is paused. Say continue, repeat, or go back.',
    stopped: 'Reading has stopped. Say continue, repeat, or go back.',
    unavailable: 'The recipe or its instructions could not be opened.',
    last: 'This is the last recipe in the list.',
    invalid: 'I did not recognize that choice.',
    commands: [/^stop$/, /^pause$/, /^(continue|resume)$/, /^(repeat|repeat the recipe|read again)$/, /^(next|next recipe)$/, /^(back|go back|back to the recipe list)$/],
    prefix: /^(?:recipe(?: number)?|number) /,
    teens: 'thirteen fourteen fifteen sixteen seventeen eighteen nineteen',
    tens: ['twenty', 'thirty', 'forty']
  },
  hu: {
    title: 'Receptek',
    pick: 'Mondja a recept számát vagy címét.',
    listen: 'A felolvasás rövid szüneteiben mondja: állj, szünet vagy vissza.',
    choices: ['Egyik pont – recept ismétlése.', 'Kettes pont – következő recept.', 'Három – vissza a receptlistához.'],
    paused: 'A felolvasás szünetel. Mondja: folytatás, ismétlés vagy vissza.',
    stopped: 'A felolvasás leállt. Mondja: folytatás, ismétlés vagy vissza.',
    unavailable: 'A recept vagy az elkészítési útmutató nem nyitható meg.',
    last: 'Ez a lista utolsó receptje.',
    invalid: 'Nem ismertem fel a választást.',
    commands: [/^(stop|allj|allitsd le)$/, /^(szunet|szuneteltesd)$/, /^(folytatas|folytasd)$/, /^(ismetles|ismeteld|olvasd ujra)$/, /^(kovetkezo|kovetkezo recept)$/, /^(vissza|vissza a receptlistahoz)$/],
    prefix: /^(?:recept|szam) /,
    teens: 'tizenharom tizennegy tizenot tizenhat tizenhet tizennyolc tizenkilenc',
    tens: ['husz', 'harminc', 'negyven']
  }
};

const text = node => (node?.textContent || '').replace(/\s+/g, ' ').trim();

export function createRecipeNavigation({ language, speak, silence, listen, smallNumber, matchTitle }) {
  let entries = [];
  let returnToTopic;
  let dialog;
  let closeListener;
  let current = -1;
  let lines = [];
  let cursor = 0;
  let phase;
  let generation = 0;
  const words = () => copy[language()];
  const section = () => document.getElementById('recipes');

  function closeRecipe() {
    if (!dialog) return;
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
      words().pick, words().listen].filter(Boolean));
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

  function read(restart = false) {
    silence();
    if (restart) cursor = 0;
    phase = 'reading';
    const token = ++generation;
    const next = () => {
      if (token !== generation) return;
      if (cursor >= lines.length) {
        phase = 'choices';
        speak(words().choices);
        return;
      }
      speak([lines[cursor]], {
        done: () => {
          if (token !== generation) return;
          cursor++;
          if (cursor < lines.length) listen(next);
          else next();
        },
        failed: () => {
          if (token !== generation) return;
          phase = 'paused';
          speak([words().unavailable, words().paused]);
        }
      });
    };
    next();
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
    current = index;
    closeListener = () => {
      if (dialog?.open) return;
      closeRecipe();
      announceList();
    };
    dialog.addEventListener('close', closeListener);
    read(true);
  }

  function pause() {
    if (phase !== 'reading') return;
    generation++;
    silence();
    phase = 'paused';
  }

  function handle(command, destination) {
    const action = words().commands.findIndex(pattern => pattern.test(command));
    if (phase === 'reading' && action === -1) return false;
    if (phase === 'list') {
      if (action === 5 || destination === 2) leaveList();
      else if (action === 3) announceList();
      else {
        const lang = language();
        const index = numberFor(command, lang) - 1;
        const entry = entries[index] || matchTitle(command.replace(words().prefix, ''), entries, lang);
        if (entry) select(entries.indexOf(entry));
        else speak([words().invalid, words().pick]);
      }
      return true;
    }
    if (action === 0 || action === 1) {
      generation++;
      silence();
      phase = 'paused';
      speak([action === 0 ? words().stopped : words().paused]);
    } else if (action === 2) {
      if (phase === 'paused') read();
      else if (phase === 'reading') read();
      else speak(words().choices);
    } else if (action === 3 || (phase === 'choices' && destination === 0)) read(true);
    else if (action === 4 || (phase === 'choices' && destination === 1)) select(current + 1);
    else if (action === 5 || destination === 2) announceList();
    else speak(phase === 'paused' ? [words().paused] : [words().invalid, ...words().choices]);
    return true;
  }

  return { open, handle, reset, pause, active: () => Boolean(phase) };
}
