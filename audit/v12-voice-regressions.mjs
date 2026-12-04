import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickWelcomeOption, pickReaderCommand } from '../assets/assistant4/accessibility.js';
import { dialogue } from '../assets/assistant4/voice-dialogue.mjs';
import { createVoiceController, readerAction } from '../assets/assistant4/voice-controller.mjs';

const transcript = (...texts) => texts.map(text => ({ transcript: text }));
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9 ]/g, '');
for (const [locale, one, two, fragment, repeat, back] of [
  ['cs', 'Jedna', 'Dva', 'do va', 'Opakovat', 'Návrat'],
  ['sk', 'Jeden', 'Dva', 'do va', 'Opakovať', 'Návrat'],
  ['en', 'One', 'Two', 'tu', 'Repeat', 'Go back'],
  ['hu', 'Egy', 'Kettő', 'keto', 'Ismétlés', 'Vissza']
]) {
  assert.equal(pickWelcomeOption(transcript(one), locale, true).destination, 0);
  assert.equal(pickWelcomeOption(transcript(two + '.'), locale, true).destination, 1);
  assert.equal(pickWelcomeOption(transcript(fragment, two), locale, true).destination, 1);
  assert.equal(pickWelcomeOption(transcript(two), locale, false).destination, -1);
  assert.equal(readerAction(pickReaderCommand(transcript(repeat), locale), locale), 'repeat');
  assert.equal(readerAction(pickReaderCommand(transcript('hmm', back), locale), locale), 'back');
  assert.equal(pickReaderCommand(transcript('hmm', repeat, back), locale), null);
  const bytes = readFileSync(new URL('../assets/assistant4/welcome/' + locale + '-article-end.mp3', import.meta.url));
  assert.ok(bytes.length > 20000, locale);
}
assert.equal(pickWelcomeOption(transcript('Prosím, volba 2.'), 'cs', true).destination, 1);
assert.equal(pickWelcomeOption(transcript('mám otázku na glukometr', 'Dva'), 'cs', true).destination, -1);
console.log('PASS 3, 4, 8, 10, 11: command routing and alternatives in all four languages');

function fixture(play = () => Promise.resolve()) {
  let now = 0, id = 0, input, active;
  const timers = new Map(), spoken = [], media = [], stops = [];
  const player = { play() { media.push(this.src); return play(); }, pause() { stops.push('clip'); } };
  const notices = dialogue.cs.endingReminders;
  const controller = createVoiceController({
    player, speech: { read: text => spoken.push(text), stop: () => stops.push('synthesis') },
    trackSupported: false, locale: () => ({ key: 'cs', tag: 'cs-CZ' }), normalize,
    now: () => now, onState: state => { active = state.active; },
    onResult(result) {
      const command = readerAction(pickReaderCommand(result, 'cs'), 'cs');
      if (command === 'repeat') controller.speak(['Titulek', 'Další odstavec'], { phase: 'article' });
      else if (command === 'back') controller.speak('Předchozí seznam', { phase: 'menu' });
      return Boolean(command);
    },
    schedule(fn, delay) { const key = ++id; timers.set(key, { fn, at: now + delay }); return key; },
    unschedule(key) { timers.delete(key); },
    newRecognition() { return input = { start() {}, abort() { this.onend(); } }; }
  });
  const tick = duration => {
    const target = now + duration;
    for (;;) {
      const event = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (!event || event[1].at > target) break;
      timers.delete(event[0]);
      now = event[1].at;
      event[1].fn();
    }
    now = target;
  };
  controller.setEnabled(true);
  return {
    player, spoken, media, stops, tick, controller, active: () => active, input: () => input,
    ending() {
      controller.speak([{ text: dialogue.cs.ending, audio: '/article-end.mp3' }],
        { phase: 'article-end', reminders: notices });
      input.onaudiostart();
    },
    say(...texts) { input.onresult({ results: [transcript(...texts)] }); }
  };
}

const clip = fixture();
clip.ending();
assert.deepEqual(clip.media, ['/article-end.mp3']);
assert.equal(clip.active(), true);
clip.say('Opakovat');
assert.equal(clip.spoken.length, 0, 'Own closing audio cannot restart the article');
clip.player.onended();
clip.input().onspeechstart();
clip.say('Opakovat');
assert.deepEqual(clip.spoken, ['Titulek'], 'Fresh speech in the first silence immediately restarts the article');
clip.tick(701);
clip.say('Návrat');
assert.deepEqual(clip.spoken, ['Titulek', 'Předchozí seznam']);
clip.controller.speechEnded();
clip.tick(30000);
assert.deepEqual(clip.spoken, ['Titulek', 'Předchozí seznam']);

const back = fixture();
back.ending();
const staleEnded = back.player.onended;
back.say('Zpět do menu', 'Navrat');
assert.equal(back.spoken.length, 0, 'An exact alternative from the active closing clip stays echo-filtered');
back.say('prosím, návrat');
assert.equal(back.spoken.length, 0, 'An aliased version of the spoken command remains echo-filtered');
back.player.onended();
back.input().onspeechstart();
back.say('Návrat');
assert.deepEqual(back.spoken, ['Předchozí seznam']);
staleEnded();
back.controller.speechEnded();
back.tick(30000);
assert.deepEqual(back.spoken, ['Předchozí seznam']);
assert.ok(clip.stops.includes('synthesis'));

const mediaBACK = fixture();
mediaBACK.ending();
const oldMediaEnd = mediaBACK.player.onended;
mediaBACK.say('Zpět');
assert.equal(mediaBACK.spoken.length, 0); // synonymous with the ending command
mediaBACK.controller.interrupt(); // same cancellation path as the visual Back action
mediaBACK.controller.speak('Předchozí seznam');
oldMediaEnd();
assert.deepEqual(mediaBACK.spoken, ['Předchozí seznam']);
assert.ok(mediaBACK.stops.includes('clip'));

const failed = fixture(() => Promise.reject(new Error('autoplay')));
failed.ending();
await Promise.resolve();
assert.deepEqual(failed.spoken, [dialogue.cs.ending]);
failed.controller.speechEnded();
failed.tick(5000);
assert.deepEqual(failed.spoken, [dialogue.cs.ending, dialogue.cs.endingReminders[0]]);
failed.controller.speechEnded();
failed.tick(10000);
assert.equal(failed.spoken.at(-1), dialogue.cs.endingReminders[1]);
failed.controller.speechEnded();
failed.tick(90000);
assert.equal(failed.spoken.length, 3);

const grouped = fixture();
grouped.ending();
grouped.player.onended();
grouped.tick(800);
grouped.input().onresult({ results: [transcript('nerozpoznáno'), transcript('Návrat'), transcript('Opakovat')] });
assert.deepEqual(grouped.spoken, ['Předchozí seznam']);
console.log('PASS 7, 9–12: closing audio, fallback, echo, first command, cancellation and stale events');

const realSetTimeout = globalThis.setTimeout;
const realClearTimeout = globalThis.clearTimeout;
const speechTimers = new Map();
let spoken, timerId = 0, ended = 0, speechState;
const synth = {
  speaking: false, pending: false, getVoices: () => [], addEventListener() {},
  speak(u) { spoken = u; this.speaking = true; u.onstart(); },
  cancel() { this.speaking = false; spoken.onend(); }
};
globalThis.window = { speechSynthesis: synth, SpeechSynthesisUtterance: class {} };
globalThis.SpeechSynthesisUtterance = class {};
globalThis.setTimeout = fn => { const key = ++timerId; speechTimers.set(key, fn); return key; };
globalThis.clearTimeout = key => speechTimers.delete(key);
function probe() {
  const [key, fn] = speechTimers.entries().next().value;
  speechTimers.delete(key);
  fn();
}
try {
  const { createSpeech } = await import('../assets/assistant4/speech.js');
  const speech = createSpeech({ onState: state => { speechState = state; }, onEnd: () => ended++ });
  speech.read('Poslední odstavec článku.', 'cs');
  probe(); probe();
  assert.equal(ended, 0, 'A speaking engine never triggers the fallback');
  synth.speaking = false;
  probe(); probe();
  assert.equal(ended, 1, 'An idle engine missing its final event still completes the article');
  const staleSpeechEnd = spoken.onend;
  speech.read('Další čtení.', 'cs');
  staleSpeechEnd();
  assert.equal(ended, 1);
  speech.stop();
  assert.equal(speechState, 'idle');
  assert.equal(speechTimers.size, 0);
  assert.equal(ended, 1, 'Cancellation and delayed old events cannot finish a replacement');
} finally {
  globalThis.setTimeout = realSetTimeout;
  globalThis.clearTimeout = realClearTimeout;
  delete globalThis.window;
  delete globalThis.SpeechSynthesisUtterance;
}
console.log('PASS 9, 12: missing terminal synthesis callback and stale utterance guard');
