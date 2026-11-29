(() => {
  const categories = [
    {
      id: 'moderni-lecba',
      image: './assets/topics/moderni-lecba.webp',
      alt: {
        cs: 'Dva moderní injekční aplikátory a krabičky léčiv na čisté zdravotnické ploše.',
        sk: 'Dva moderné injekčné aplikátory a škatuľky liekov na čistej zdravotníckej ploche.',
        en: 'Two modern injection pens and medicine cartons on a clean clinical worktop.',
        hu: 'Két korszerű injekciós toll és gyógyszerdobozok egy tiszta egészségügyi munkafelületen.'
      },
      titles: { cs: 'Moderní léčba diabetu a obezity', sk: 'Moderná liečba diabetu a obezity',
        en: 'Modern treatment of diabetes and obesity', hu: 'A cukorbetegség és az elhízás korszerű kezelése' }
    },
    {
      id: 'inzulinova-lecba',
      image: './assets/topics/inzulinova-lecba.webp',
      alt: {
        cs: 'Inzulínové pero, lahvička a glukometr na čisté zdravotnické ploše.',
        sk: 'Inzulínové pero, liekovka a glukomer na čistej zdravotníckej ploche.',
        en: 'An insulin pen, a vial and a glucose meter on a clean clinical worktop.',
        hu: 'Inzulintoll, injekciós üveg és vércukormérő egy tiszta egészségügyi munkafelületen.'
      },
      titles: { cs: 'Inzulín a inzulínová léčba', sk: 'Inzulín a inzulínová liečba',
        en: 'Insulin and insulin treatment', hu: 'Inzulin és inzulinkezelés' }
    }
  ];
  const photoLabel = {
    cs: 'Ilustrační snímek vytvořený AI', sk: 'Ilustračný obrázok vytvorený AI',
    en: 'AI-generated illustration', hu: 'MI által készített illusztráció'
  };
  const diagrams = {
    'inzulin-funkce': {
      image: 'insulin-signal.svg',
      cs: ['Co inzulín nahrazuje?', 'Slinivka vysílá prostřednictvím inzulínu signál do svalů a tukové tkáně k využití glukózy a do jater k jejímu ukládání. Když je signál nedostatečný, léčebný inzulín ho pomáhá doplnit.'],
      sk: ['Čo inzulín nahrádza?', 'Pankreas vysiela inzulínom signál do svalov a tukového tkaniva na využitie glukózy a do pečene na jej ukladanie. Keď je signál nedostatočný, liečebný inzulín ho pomáha doplniť.'],
      en: ['What does insulin treatment replace?', 'The pancreas sends an insulin signal to muscle and fat tissue to use glucose and to the liver to store it. If this signal is insufficient, insulin treatment helps supply it.'],
      hu: ['Mit pótol az inzulinkezelés?', 'A hasnyálmirigy inzulinjele segít az izmoknak és a zsírszövetnek felhasználni a glükózt, a májnak pedig raktározni azt. Ha a jel kevés, az inzulinkezelés segít pótolni.']
    },
    'bazalni-a-bolusovy-inzulin': {
      image: 'basal-bolus.svg',
      cs: ['Bazální a bolusová složka', 'Vodorovná čára představuje průběžnou bazální potřebu. Vrcholy představují zvýšenou potřebu při jídle. Schéma ukazuje princip během dne bez hodnot nebo časových doporučení.'],
      sk: ['Bazálna a bolusová zložka', 'Vodorovná čiara znázorňuje priebežnú bazálnu potrebu. Vrcholy predstavujú zvýšenú potrebu pri jedle. Schéma znázorňuje princíp počas dňa bez hodnôt a časových odporúčaní.'],
      en: ['Basal and bolus needs', 'The horizontal line represents background needs. Peaks represent increased needs around meals. This illustration shows the concept across a day without numerical values or timing advice.'],
      hu: ['Bázis- és bólusigény', 'A vízszintes vonal a folyamatos alapigényt jelöli. A csúcsok az étkezések körüli megnövekedett igényt mutatják. A napi elvet bemutató ábra nem közöl értékeket vagy időzítési tanácsot.']
    },
    'umela-slinivka': {
      image: 'automated-delivery.svg',
      cs: ['Senzor, algoritmus a pumpa', 'Senzor odešle odhad glykémie algoritmu. Algoritmus upravuje dodávku z pumpy. Senzor průběžně posílá nové údaje a cyklus se opakuje.'],
      sk: ['Senzor, algoritmus a pumpa', 'Senzor odošle odhad glykémie algoritmu. Algoritmus upravuje podávanie z pumpy. Senzor priebežne posiela ďalšie údaje a cyklus sa opakuje.'],
      en: ['Sensor, algorithm and pump', 'A sensor sends estimated glucose values to an algorithm. The algorithm adjusts pump delivery. The sensor continues sending readings and the cycle repeats.'],
      hu: ['Szenzor, algoritmus és pumpa', 'A szenzor becsült vércukorértékeket küld az algoritmusnak. Az algoritmus módosítja a pumpa adagolását. A szenzor új adatokat küld, és a folyamat ismétlődik.']
    }
  };

  const terms = [
    {
      "id": "insulin",
      "locales": {
        "cs": {
          "term": "Inzulín",
          "definition": "Hormon regulující hladinu glukózy v krvi."
        },
        "sk": {
          "term": "Inzulín",
          "definition": "Hormón regulujúci hladinu glukózy v krvi."
        },
        "en": {
          "term": "Insulin",
          "definition": "A hormone that regulates blood glucose."
        },
        "hu": {
          "term": "Inzulin",
          "definition": "A vércukorszintet szabályozó hormon."
        }
      }
    },
    {
      "id": "pump",
      "locales": {
        "cs": {
          "term": "Inzulínová pumpa",
          "definition": "Zařízení průběžně dodávající inzulín do podkoží."
        },
        "sk": {
          "term": "Inzulínová pumpa",
          "definition": "Zariadenie priebežne dodávajúce inzulín do podkožia."
        },
        "en": {
          "term": "Insulin pump",
          "definition": "A device that continuously delivers insulin under the skin."
        },
        "hu": {
          "term": "Inzulinpumpa",
          "definition": "A bőr alá folyamatosan inzulint adagoló eszköz."
        }
      }
    },
    {
      "id": "aid",
      "locales": {
        "cs": {
          "term": "Automatizované podávání inzulínu (AID)",
          "definition": "Technologie automaticky upravující dodávání inzulínu podle údajů senzoru a algoritmu."
        },
        "sk": {
          "term": "Automatizované podávanie inzulínu (AID)",
          "definition": "Technológia automaticky upravujúca dodávanie inzulínu podľa údajov senzora a algoritmu."
        },
        "en": {
          "term": "Automated insulin delivery (AID)",
          "definition": "Technology automatically adjusting insulin delivery using sensor data and an algorithm."
        },
        "hu": {
          "term": "Automatizált inzulinadagolás (AID)",
          "definition": "A szenzoradatok és egy algoritmus alapján automatikusan módosított inzulinadagolás."
        }
      }
    },
    {
      "id": "sglt2",
      "locales": {
        "cs": {
          "term": "Inhibitory SGLT2",
          "definition": "Léčiva zvyšující vylučování glukózy močí."
        },
        "sk": {
          "term": "Inhibítory SGLT2",
          "definition": "Liečivá zvyšujúce vylučovanie glukózy močom."
        },
        "en": {
          "term": "SGLT2 inhibitors",
          "definition": "Medicines that increase glucose excretion in urine."
        },
        "hu": {
          "term": "SGLT2-gátlók",
          "definition": "A glükóz vizelettel történő kiválasztását fokozó gyógyszerek."
        }
      }
    },
    {
      "id": "basal",
      "locales": {
        "cs": {
          "term": "Bazální inzulín",
          "definition": "Pokrývá základní potřebu inzulínu mezi jídly a během spánku."
        },
        "sk": {
          "term": "Bazálny inzulín",
          "definition": "Pokrýva základnú potrebu inzulínu medzi jedlami a počas spánku."
        },
        "en": {
          "term": "Basal insulin",
          "definition": "Covers background insulin needs between meals and during sleep."
        },
        "hu": {
          "term": "Bázisinzulin",
          "definition": "Fedezi az étkezések közötti és alvás alatti alapvető inzulinigényt."
        }
      }
    },
    {
      "id": "bolus",
      "locales": {
        "cs": {
          "term": "Bolusový inzulín",
          "definition": "Inzulín k pokrytí jídla nebo korekci glykémie podle léčebného plánu."
        },
        "sk": {
          "term": "Bolusový inzulín",
          "definition": "Inzulín na pokrytie jedla alebo korekciu glykémie podľa liečebného plánu."
        },
        "en": {
          "term": "Bolus insulin",
          "definition": "Insulin to cover meals or correct glucose according to a treatment plan."
        },
        "hu": {
          "term": "Bólusinzulin",
          "definition": "Étkezés fedezésére vagy vércukor-korrekcióra adott inzulin a kezelési terv szerint."
        }
      }
    },
    {
      "id": "beta",
      "locales": {
        "cs": {
          "term": "Beta buňky",
          "definition": "Buňky slinivky produkující inzulín."
        },
        "sk": {
          "term": "Beta bunky",
          "definition": "Bunky pankreasu produkujúce inzulín."
        },
        "en": {
          "term": "Beta cells",
          "definition": "Pancreatic cells that produce insulin."
        },
        "hu": {
          "term": "Béta-sejtek",
          "definition": "A hasnyálmirigy inzulintermelő sejtjei."
        }
      }
    },
    {
      "id": "resistance",
      "locales": {
        "cs": {
          "term": "Inzulínová rezistence",
          "definition": "Snížená citlivost některých tkání na inzulín."
        },
        "sk": {
          "term": "Inzulínová rezistencia",
          "definition": "Znížená citlivosť niektorých tkanív na inzulín."
        },
        "en": {
          "term": "Insulin resistance",
          "definition": "Reduced responsiveness of certain tissues to insulin."
        },
        "hu": {
          "term": "Inzulinrezisztencia",
          "definition": "Egyes szövetek csökkent inzulinérzékenysége."
        }
      }
    },
    {
      "id": "glp1",
      "locales": {
        "cs": {
          "term": "GLP-1",
          "definition": "Střevní hormon podílející se na regulaci glykémie a sytosti."
        },
        "sk": {
          "term": "GLP-1",
          "definition": "Črevný hormón podieľajúci sa na regulácii glykémie a sýtosti."
        },
        "en": {
          "term": "GLP-1",
          "definition": "A gut hormone involved in glucose regulation and satiety."
        },
        "hu": {
          "term": "GLP-1",
          "definition": "A vércukorszint és a jóllakottság szabályozásában részt vevő bélhormon."
        }
      }
    },
    {
      "id": "gip",
      "locales": {
        "cs": {
          "term": "GIP",
          "definition": "Střevní hormon podporující uvolňování inzulínu v závislosti na glukóze."
        },
        "sk": {
          "term": "GIP",
          "definition": "Črevný hormón podporujúci uvoľňovanie inzulínu v závislosti od glukózy."
        },
        "en": {
          "term": "GIP",
          "definition": "A gut hormone promoting glucose-dependent insulin secretion."
        },
        "hu": {
          "term": "GIP",
          "definition": "A glükózfüggő inzulinkiválasztást serkentő bélhormon."
        }
      }
    },
    {
      "id": "sema",
      "locales": {
        "cs": {
          "term": "Semaglutid",
          "definition": "Léčivá látka aktivující receptor GLP-1. Není inzulínem."
        },
        "sk": {
          "term": "Semaglutid",
          "definition": "Liečivo aktivujúce receptor GLP-1. Nie je inzulínom."
        },
        "en": {
          "term": "Semaglutide",
          "definition": "A drug activating the GLP-1 receptor. It is not insulin."
        },
        "hu": {
          "term": "Szemaglutid",
          "definition": "A GLP-1-receptort aktiváló hatóanyag. Nem inzulin."
        }
      }
    },
    {
      "id": "tirze",
      "locales": {
        "cs": {
          "term": "Tirzepatid",
          "definition": "Léčivá látka aktivující receptory GIP a GLP-1."
        },
        "sk": {
          "term": "Tirzepatid",
          "definition": "Liečivo aktivujúce receptory GIP a GLP-1."
        },
        "en": {
          "term": "Tirzepatide",
          "definition": "A drug activating GIP and GLP-1 receptors."
        },
        "hu": {
          "term": "Tirzepatid",
          "definition": "A GIP- és GLP-1-receptorokat aktiváló hatóanyag."
        }
      }
    }
  ];

  const locale = () => document.documentElement.lang;
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const topicGrid = document.querySelector('#topics .topics');
  const topicList = document.querySelector('#topics-view .content-grid');
  const filters = document.querySelector('#articles-view .content-filter');
  const topicNames = [];

  for (const category of categories) {
    DK_CATS.push([category.id, category.titles.cs, '']);
    const topic = element('article', 'topic dk-treatment-topic');
    topic.tabIndex = 0;
    topic.setAttribute('role', 'button');
    const picture = element('img', 'topic-img');
    picture.src = category.image;
    picture.width = 840;
    picture.height = 560;
    picture.loading = 'lazy';
    picture.decoding = 'async';
    const credit = element('small', 'dk-treatment-photo-credit');
    const heading = element('h3');
    const panel = element('div', 'dk-2026-update');
    topic.append(picture, credit, heading, panel);
    const show = () => window.dkArticles(category.id);
    topic.addEventListener('click', show);
    topic.addEventListener('keydown', event => {
      if (event.target !== topic || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      show();
    });
    topicGrid.append(topic);

    const listButton = element('button', 'content-card');
    listButton.type = 'button';
    listButton.dataset.openTopic = category.id;
    const img = element('img');
    img.src = category.image;
    img.width = 840;
    img.height = 560;
    img.loading = 'lazy';
    img.decoding = 'async';
    const listCredit = element('small', 'dk-treatment-photo-credit');
    const label = element('h2');
    const pad = element('div', 'pad');
    pad.append(label, listCredit);
    listButton.append(img, pad);
    listButton.addEventListener('click', show);
    topicList.append(listButton);

    const filter = element('button');
    filter.type = 'button';
    filter.dataset.filter = category.id;
    filter.addEventListener('click', show);
    filters.append(filter);
    topicNames.push({ category, topic, picture, credit, img, listCredit, heading, label, filter, panel });
  }

  const glossary = document.querySelector('#glossary-view .master43-glossary');
  const glossaryButtons = glossary.querySelector('.dk-term-grid');
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
  const newTerms = [];
  for (const term of terms) {
    const id = 'pojem-' + term.id;
    const sameTitle = [...glossary.querySelectorAll('article[id^="pojem-"] h2')]
      .some(h => normalize(h.textContent) === normalize(term.locales[locale()].term));
    if (document.getElementById(id) || sameTitle) continue;
    const article = element('article');
    article.id = id;
    const title = element('h2');
    const definition = element('p');
    article.append(title, definition);
    glossary.append(article);
    const button = element('button');
    button.type = 'button';
    button.dataset.term = term.id;
    const label = element('strong');
    button.append(label);
    glossaryButtons.append(button);
    newTerms.push({ term, title, definition, label });
  }

  function updateLabels() {
    const lang = locale();
    for (const { term, title, definition, label } of newTerms) {
      const translation = term.locales[lang] || term.locales.cs;
      title.textContent = label.textContent = translation.term;
      definition.textContent = translation.definition;
    }
    for (const { category, topic, picture, credit, img, listCredit, heading, label, filter, panel } of topicNames) {
      const name = category.titles[lang] || category.titles.cs;
      const alt = category.alt[lang] || category.alt.cs;
      picture.alt = img.alt = alt;
      credit.textContent = listCredit.textContent = photoLabel[lang] || photoLabel.cs;
      topic.setAttribute('aria-label', name);
      topic.setAttribute('aria-description', alt);
      heading.textContent = label.textContent = filter.textContent = name;
      if (!panel.firstChild) {
        const article = DK_ARTICLES.find(item => item.cat === category.id);
        if (article) {
          const link = element('a', null, article.title);
          link.href = '#clanek-' + article.id;
          link.addEventListener('click', event => event.stopPropagation());
          panel.append(link);
        }
      }
    }
  }

  const setLang = window.setLang;
  window.setLang = function (...args) {
    const result = setLang.apply(this, args);
    updateLabels();
    return result;
  };
  updateLabels();

  const open = window.dkArticle;
  window.dkArticle = function (id) {
    const result = open.apply(this, arguments);
    const diagram = diagrams[id];
    if (!diagram) return result;
    const body = document.getElementById('article-body');
    const [title, description] = diagram[locale()] || diagram.cs;
    const figure = element('figure', 'dk-treatment-diagram');
    const image = element('img');
    image.src = './assets/education/' + diagram.image;
    image.alt = title;
    image.width = 640;
    image.height = 240;
    const caption = element('figcaption');
    caption.append(element('strong', null, title), element('p', null, description));
    figure.append(image, caption);
    body.querySelector('.lead')?.after(figure);
    return result;
  };
})();
