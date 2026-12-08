import assert from 'node:assert/strict';
import { createArticleNavigation, pickMenuItem, startStepHint, numberFor, normalizeVoice } from '../assets/assistant4/voice-articles.js';
import { pickWelcomeOption } from '../assets/assistant4/accessibility.js';
import { createVoiceController, readerAction } from '../assets/assistant4/voice-controller.mjs';

const items = [{ title: 'První článek' }, { title: 'Druhý článek' }];
for (const [locale, first, second] of [
  ['cs', 'clanek cislo jedna', 'cislo dve'],
  ['sk', 'clanok cislo jeden', 'cislo dva'],
  ['en', 'article number one', 'number two'],
  ['hu', '1 szam', 'cikk szam ketto']
]) {
  assert.equal(pickMenuItem([first], items, 2, locale), items[0]);
  assert.equal(pickMenuItem([second], items, 2, locale), items[1]);
  assert.equal(pickMenuItem(['nesrozumitelne', first], items, 2, locale), items[0]);
  assert.equal(pickMenuItem(['nesrozumitelne', first, second], items, 2, locale), undefined);
}
const food = { title: 'Výživa a recepty' };
const topics = [{ title: 'Diabetes 1. a 2. typu' }, food, { title: 'Pohyb a prevence' }];
for (const alias of ['vyziva', 'strava', 'strava a vyziva']) {
  assert.equal(pickMenuItem([alias], topics, 1, 'cs'), food);
}
assert.equal(pickMenuItem(['vyziva'], [food, { ...food }], 1, 'cs'), undefined);
assert.equal(pickWelcomeOption([{ transcript: 'd' }, { transcript: 'dva' }], 'cs', true).destination, 1);
assert.equal(pickWelcomeOption([{ transcript: 'd' }, { transcript: 'dva' }, { transcript: 'jedna' }], 'cs', true).destination, -1);
assert.equal(readerAction('zpet do predchozi nabidky', 'cs'), 'back');

let now = 0, id = 0, input;
const timers = new Map(), heard = [];
const controller = createVoiceController({
  player: {}, speech: { read() {}, stop() {} }, trackSupported: false,
  locale: () => ({ key: 'cs', tag: 'cs-CZ' }), normalize: text => text.toLowerCase(),
  onState() {}, onResult: result => heard.push(result[0].transcript),
  now: () => now, newRecognition: () => input = { start() {}, abort() { this.onend(); } },
  schedule(fn, wait) { const key = ++id; timers.set(key, { fn, at: now + wait }); return key; },
  unschedule(key) { timers.delete(key); }
});
function tick(ms) {
  const end = now + ms;
  for (;;) {
    const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (!next || next[1].at > end) break;
    timers.delete(next[0]); now = next[1].at; next[1].fn();
  }
  now = end;
}
function say(value) { input.onresult({ results: [[{ transcript: value }]] }); }
controller.setEnabled(true);
controller.speak([
  { text: '1 první článek', pauseAfter: 3000 },
  { text: '2 druhý článek', pauseAfter: 3000 },
  '3 třetí článek'
]);
input.onaudiostart();
say('1');
assert.deepEqual(heard, []);
controller.speechEnded();
tick(2970);
input.onspeechstart();
input.onspeechend();
tick(1100); // Chrome's late result arrives after the pause has already advanced.
controller.speechEnded(); // The second spoken card now appears in the echo tail.
say('2');
assert.deepEqual(heard, ['2']);
console.log('PASS contextual numbering, safe alternatives, nutrition aliases and delayed final from a pause');

for (const [lang, transcripts] of [
  ['cs', ['Dva.', 'Dvě', 'dv a', 'Otevři témata', 'Možnost dvě']],
  ['sk', ['Dva.', 'Dve', 'dv a', 'Otvor témy']],
  ['en', ['Two.', 'Option two', 'Open topics']],
  ['hu', ['Kettő.', 'Második', 'Témák megnyitása']]
]) {
  for (const transcript of transcripts) {
    assert.equal(pickWelcomeOption([{ transcript }], lang, true).destination, 1, transcript);
    assert.equal(pickWelcomeOption([{ transcript }], lang, false).destination, -1, transcript);
  }
}
assert.equal(pickWelcomeOption([{ transcript: 'Jak otevřu témata?' }], 'cs', true).destination, -1);

for (const lang of ['cs', 'sk']) {
  for (const command of ['vyzivova recepty', 'vyzivove recepty', 'vyziva recepty', 'strava a recepty', 'tema vyzivova recepty']) {
    assert.equal(pickMenuItem([command], topics, 1, lang), food);
    assert.equal(pickMenuItem([command], [food, { ...food }], 1, lang), undefined);
  }
  assert.equal(pickMenuItem(['co jsou vyzivove recepty'], topics, 1, lang), undefined);
  assert.equal(pickMenuItem(['vyzivova recepty'], topics, 2, lang), undefined);
  assert.equal(pickWelcomeOption([{ transcript: 'Dává' }, { transcript: 'Dva' }], lang, true).destination, 1);
  assert.equal(pickWelcomeOption([{ transcript: 'Druhá možnost' }], lang, true).destination, 1);
}
controller.speak([{ text: '2 vyziva a recepty', pauseAfter: 3000 }, '3 pohyb']);
say('vyzivova recepty');
assert.deepEqual(heard, ['2'], 'recognizer variants of the spoken topic must not self-select');
controller.speechEnded();
input.onspeechstart();
say('vyzivova recepty');
assert.deepEqual(heard, ['2', 'vyzivova recepty'], 'a new utterance in the pause can select the same topic');
console.log('PASS nutrition variants, safe topic echo and first selection in a pause');

for (const [lang, starting, topicsName] of [
  ['cs', 'Začínáme s diabetem', 'Témata'],
  ['sk', 'Začíname s diabetom', 'Témy'],
  ['en', 'Getting started with diabetes', 'Topics'],
  ['hu', 'Első lépések a cukorbetegséggel', 'Témák']
]) {
  assert.equal(pickWelcomeOption([{ transcript: starting + '.' }], lang, true).destination, 0);
  assert.equal(pickWelcomeOption([{ transcript: topicsName + '.' }], lang, true).destination, 1);
  assert.equal(pickWelcomeOption([{ transcript: topicsName }], lang, false).destination, -1);
}
assert.equal(pickWelcomeOption([{ transcript: 'Začínám s diabetem' }], 'cs', true).destination, 0);
assert.equal(pickWelcomeOption([{ transcript: '2' }], 'cs', true).destination, 1);
console.log('PASS spoken section names across four languages, with numeric fallback');

const readingChoices = [{ title: 'Co dělat po diagnóze' }, { title: 'Měření glykémie doma' }];
for (const kind of [0, 2]) {
  for (const command of ['mereni glykemie doma', 'precti mereni glykemie doma',
    'otevri clanek cislo dve', 'druhy clanek']) {
    assert.equal(pickMenuItem([command], readingChoices, kind, 'cs'), readingChoices[1], command);
  }
  assert.equal(pickMenuItem(['mereni glykemie doma'], [readingChoices[1], { ...readingChoices[1] }], kind, 'cs'), undefined);
}
console.log('PASS article title, numeric order and spoken action phrases in both menus');

const topicArticles = [
  { title: 'Jak si ověřit informace o diabetu na internetu' },
  { title: 'Praktické tipy pro měření glykémie' },
  { title: 'Diabetes a tělesná aktivita' }
];
for (const command of [
  'clanek s nazvem jak si overit informace o diabetu na internetu',
  'chci si precist clanek s nazvem jak overit informace o diabetu na internetu',
  'jak overit infrormace o diabetu na internetu',
  'jak overit informace internetu'
]) {
  assert.equal(pickMenuItem([command], topicArticles, 2, 'cs', true), topicArticles[0], command);
}
assert.equal(pickMenuItem(['jak overit infrormace o diabetu na internetu'], topicArticles, 2, 'cs'), undefined);
assert.equal(pickMenuItem(['prakticke tipy mereni'], [
  { title: 'Praktické tipy pro měření glykémie' },
  { title: 'Praktické tipy k měření tlaku' }
], 2, 'cs', true), undefined);
assert.equal(pickMenuItem(['clanek cislo dva'], topicArticles, 2, 'cs', true), topicArticles[1]);
console.log('PASS contextual spoken titles, filler removal, a small transcription error and ambiguous choices');

assert.equal(readerAction('opakovani', 'cs'), 'repeat');
assert.equal(readerAction('opakovanie', 'sk'), 'repeat');
assert.equal(pickWelcomeOption([{ transcript: 'Začínáme' }], 'cs', true).destination, 0);
assert.equal(pickWelcomeOption([{ transcript: 'Začneme s diabetem' }], 'cs', true).destination, 0);
assert.equal(pickWelcomeOption([{ transcript: 'Začínáme s diabe' }, { transcript: 'Začínáme s diabetem' }], 'cs', true).destination, 0);
assert.equal(pickWelcomeOption([{ transcript: 'Začínáme s diabetem jak?' }, { transcript: 'Začínáme s diabetem' }], 'cs', true).destination, -1);
console.log('PASS repeat noun and safe alternatives for the spoken start section');

for (const [number, word] of [[1, 'jedna'], [2, 'dva'], [3, 'tři'], [8, 'osm']]) {
  assert.equal(startStepHint(number), 'Řekněte ' + word + '.');
  assert.equal(numberFor(normalizeVoice(word), 0, 'cs'), number);
}
for (const number of [4, 5, 6, 7]) assert.equal(startStepHint(number), '');
for (const transcript of ['Témata', 'téma ta', 'Přejdi na témata']) {
  assert.equal(pickWelcomeOption([{ transcript }], 'cs', true).destination, 1);
  assert.equal(pickWelcomeOption([{ transcript }], 'cs', false).destination, -1);
}
assert.equal(pickWelcomeOption([{ transcript: 'temat' }, { transcript: 'Témata' }], 'cs', true).destination, 1);
assert.equal(pickWelcomeOption([{ transcript: 'Jaká témata máte?' }, { transcript: 'Témata' }], 'cs', true).destination, -1);
console.log('PASS exact step hints and contextual topics routing');

const chosen = [];
const menuNode = (title, click) => ({
  querySelector: selector => selector === 'h2,h3' || selector === 'h3' ? { textContent: title } : null,
  closest: () => null,
  matches: () => false,
  click
});
const sampleTopics = [menuNode('Diabetická noha', () => chosen.push('topic 1')),
  menuNode('Pohyb a prevence', () => chosen.push('topic 2'))];
const articleNames = ['Péče o chodidla', 'Bezpečná každodenní chůze', ...Array.from({ length: 19 }, (_, i) => 'Průvodce cvičením číslo ' + (i + 3))];
const sampleArticles = articleNames.map((title, i) => menuNode(title, () => chosen.push('article ' + (i + 1))));
globalThis.document = {
  querySelectorAll: selector => selector === '#topics .topic' ? sampleTopics : sampleArticles,
  getElementById: () => null
};
let announced;
const navigation = createArticleNavigation({
  language: () => 'cs', speak: (lines, options) => { announced = { lines, options }; },
  resume() {}, returnToMain() {}, interruptReading() {}
});
navigation.start(1);
assert.deepEqual(announced.lines.slice(1, 5), [
  { text: '1. Diabetická noha', pauseAfter: 0, audio: undefined },
  { text: 'Řekněte číslo jedna nebo název.', pauseAfter: 3000 },
  { text: '2. Pohyb a prevence', pauseAfter: 0, audio: undefined },
  { text: 'Řekněte číslo dva nebo název.', pauseAfter: 3000 }
]);
navigation.handle('cislo dva', -1, true);
assert.equal(chosen.at(-1), 'topic 2');
assert.equal(announced.options.isolateMenuCapture, true);
assert.equal(announced.options.waitForMenuInput, true);
for (let i = 0; i < articleNames.length; i++) {
  assert.equal(announced.lines[1 + i * 2].text, (i + 1) + '. ' + articleNames[i]);
  assert.equal(announced.lines[1 + i * 2].pauseAfter, 0);
  const hint = announced.lines[2 + i * 2];
  assert.equal(hint.pauseAfter, 3000);
  const spoken = /^Řekněte (číslo .+) nebo název\.$/.exec(hint.text)[1];
  assert.equal(numberFor(normalizeVoice(spoken), 2, 'cs'), i + 1);
}
navigation.handle('bezpecna kazdodenni chuze', -1, true);
assert.equal(chosen.at(-1), 'article 2');
navigation.handle('cislo dvacet jedna', -1, true);
assert.equal(chosen.at(-1), 'article 21');
navigation.start(1);
navigation.handle('diabeticka noha', -1, true);
assert.equal(chosen.at(-1), 'topic 1');
for (const [lang, heading, hint, numberWord, title, bigNumber] of [
  ['en', 'Topics', 'Say number one or the title.', 'number two', 'Daily walking', 'number twenty-one'],
  ['sk', 'Témy', 'Povedzte číslo jeden alebo názov.', 'číslo dva', 'Každodenná chôdza', 'číslo dvadsaťjeden'],
  ['hu', 'Témák', 'Mondja a sorszámot: egy, vagy mondja a címet.', 'sorszám kettő', 'Mindennapi séta', 'sorszám huszonegy']
]) {
  const localized = createArticleNavigation({ language: () => lang,
    speak: (lines, options) => { announced = { lines, options }; },
    resume() {}, returnToMain() {}, interruptReading() {} });
  const localizedItems = [sampleArticles[0], menuNode(title, () => chosen.push(lang + ' article 2')), ...sampleArticles.slice(2)];
  document.querySelectorAll = selector => selector === '#topics .topic' ? sampleTopics : localizedItems;
  localized.start(1);
  assert.equal(announced.lines[0].text, heading);
  assert.deepEqual(announced.lines[2], { text: hint, pauseAfter: 3000 });
  localized.handle(normalizeVoice(numberWord), -1, true);
  assert.equal(chosen.at(-1), 'topic 2');
  for (let i = 0; i < localizedItems.length; i++) {
    assert.equal(announced.lines[1 + i * 2].pauseAfter, 0);
    assert.equal(announced.lines[2 + i * 2].pauseAfter, 3000);
  }
  assert.equal(announced.lines[2].text, hint);
  localized.handle(normalizeVoice(title), -1, true);
  assert.equal(chosen.at(-1), lang + ' article 2');
  localized.handle(normalizeVoice(bigNumber), -1, true);
  assert.equal(chosen.at(-1), 'article 21');
}
console.log('PASS localized EN, SK and HU hints, pauses, numbers and exact titles');
delete globalThis.document;
console.log('PASS every Topics entry offers its own number and title, followed by a quiet selection window');
