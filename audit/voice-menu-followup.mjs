import assert from 'node:assert/strict';
import { pickMenuItem } from '../assets/assistant4/voice-articles.js';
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
