import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVoiceController, voiceTiming } from '../assets/assistant4/voice-controller.mjs';
import { dialogue } from '../assets/assistant4/voice-dialogue.mjs';

const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9 ]/g, '');
function fixture(onCommand = () => {}) {
  let now = 0, id = 0, input, active = 0, max = 0, state;
  const timers = new Map(), spoken = [];
  const player = { play: () => { spoken.push([now, 'mp3']); return Promise.resolve(); }, pause() {} };
  const controller = createVoiceController({
    player, speech: { read: text => spoken.push([now, text]), stop() {} }, trackSupported: false,
    locale: () => ({ key: 'cs', tag: 'cs-CZ' }), normalize,
    onState: value => { state = value; }, onResult: (result, phase) => onCommand(controller, result[0].transcript, phase),
    now: () => now, wallTime: () => now,
    schedule(fn, duration) { const key = ++id; timers.set(key, { fn, at: now + duration }); return key; },
    unschedule(key) { timers.delete(key); },
    newRecognition() {
      input = {
        start() { max = Math.max(max, ++active); },
        abort() { active--; this.onend(); }
      };
      return input;
    }
  });
  function tick(amount) {
    const target = now + amount;
    for (;;) {
      const first = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (!first || first[1].at > target) break;
      timers.delete(first[0]);
      now = first[1].at;
      first[1].fn();
    }
    now = target;
  }
  return {
    controller, player, spoken, tick, input: () => input, state: () => state, max: () => max,
    final(transcript) { input.onresult({ results: [[{ transcript }]] }); }
  };
}

assert.deepEqual(voiceTiming.reminders, [5000, 10000]);
assert.equal(voiceTiming.item, 3000);
assert.equal(voiceTiming.paragraph, 2000);
assert.equal(dialogue.cs.welcome, 'Vítejte v DIA Kompasu. Jsem váš hlasový průvodce. Hlasové příkazy zadávejte v pauzách mezi předčítáním.');
assert.equal(dialogue.cs.main, 'Začínáme s diabetem. Řekněte: Začínáme s diabetem. Témata. Řekněte: Témata.');
assert.equal(dialogue.cs.ending, 'Pokud si chcete článek poslechnout znovu, řekněte Opakovat. Pokud se chcete vrátit do předchozí nabídky, řekněte Návrat.');
assert.deepEqual(dialogue.cs.mainReminders, ['Řekněte „Začínáme s diabetem“ nebo „Témata“.', 'Až budete připraveni, řekněte „Začínáme s diabetem“ nebo „Témata“.']);
assert.deepEqual(dialogue.cs.endingReminders, ['Prosím, řekněte Opakovat nebo Návrat.', 'Až budete připraveni, řekněte Opakovat nebo Návrat.']);
for (const [locale, copy] of Object.entries(dialogue)) {
  assert.equal(copy.mainReminders.length, 2);
  assert.equal(copy.endingReminders.length, 2);
  assert.ok(copy.actions && copy.alreadyMain);
  const bytes = readFileSync(new URL('../assets/assistant4/welcome/' + locale + '-named-menu.mp3', import.meta.url));
  assert.ok(bytes.length > 20000);
}

const q = fixture((c, text) => { if (text === dialogue.cs.sections[0]) c.speak('Kroky'); });
q.controller.setEnabled(true);
q.controller.welcome('/one-contiguous-welcome.mp3', {
  done: () => q.controller.speak([], { reminders: dialogue.cs.mainReminders })
});
assert.equal(q.state().phase, 'welcome');
assert.equal(q.input(), undefined);
q.player.onended();
q.tick(1000);
assert.equal(q.spoken.length, 1, 'wait for actual capture');
q.input().onaudiostart();
q.tick(4999);
assert.equal(q.spoken.length, 1);
q.tick(1);
assert.deepEqual(q.spoken.at(-1), [6000, dialogue.cs.mainReminders[0]]);
q.tick(400);
q.controller.speechEnded();
q.tick(9999);
assert.equal(q.spoken.length, 2);
q.tick(1);
assert.deepEqual(q.spoken.at(-1), [16400, dialogue.cs.mainReminders[1]]);
q.controller.speechEnded();
q.tick(60000);
assert.equal(q.spoken.length, 3);
assert.equal(q.state().active, true);
q.final(dialogue.cs.sections[0]);
assert.equal(q.spoken.at(-1)[1], 'Kroky');
assert.equal(q.max(), 1);
console.log('PASS welcome, 5/10 seconds, two reminders, command after a minute');

for (const [phase, ms] of [['menu', voiceTiming.item], ['article', voiceTiming.paragraph]]) {
  const x = fixture((c, text, state) => {
    if (text === 'Návrat' && state.phase === phase) c.speak('Nová nabídka');
  });
  x.controller.setEnabled(true);
  x.controller.speak([{ text: 'První část', pauseAfter: ms }, 'Druhá část'], { phase });
  x.input().onaudiostart();
  x.controller.speechEnded();
  x.tick(ms - 1);
  assert.equal(x.spoken.length, 1);
  assert.equal(x.state().active, true);
  x.input().onspeechstart();
  x.tick(2500);
  assert.equal(x.spoken.length, 1);
  x.input().onspeechend();
  x.tick(650);
  x.final('Návrat');
  assert.equal(x.spoken.at(-1)[1], 'Nová nabídka');
  x.controller.speechEnded();
  x.tick(12000);
  assert.equal(x.spoken.length, 2);
  assert.equal(x.max(), 1);
}
console.log('PASS 3-second item and 2-second paragraph pauses, speech onset, cancellation');

const e = fixture();
e.controller.setEnabled(true);
e.controller.speak(dialogue.cs.ending, { phase: 'article-end', reminders: dialogue.cs.endingReminders });
e.input().onaudiostart();
e.controller.speechEnded();
e.tick(2000);
e.input().onaudioend();
e.input().onend();
e.tick(800);
e.input().onaudiostart();
e.tick(2999);
assert.equal(e.spoken.length, 1);
e.tick(1);
assert.equal(e.spoken.at(-1)[1], dialogue.cs.endingReminders[0]);
e.controller.speechEnded();
e.tick(10000);
assert.equal(e.spoken.at(-1)[1], dialogue.cs.endingReminders[1]);
e.controller.speechEnded();
e.tick(60000);
assert.equal(e.spoken.length, 3);
assert.equal(e.state().active, true);
console.log('PASS ending, capture restart preserves remaining silence and two reminders');

const late = fixture((c, text) => { if (text === 'Dva') c.speak('Témata'); });
late.controller.setEnabled(true);
late.controller.welcome('/welcome.mp3', {
  done: () => late.controller.speak([], { reminders: dialogue.cs.mainReminders, expireReminders: true })
});
assert.equal(late.input(), undefined, 'opening audio has exclusive focus');
const staleEnd = late.player.onended;
late.player.onended();
late.input().onaudiostart();
late.input().onaudioend();
late.tick(20 * 60 * 1000);
late.input().onaudiostart();
late.tick(20 * 1000);
staleEnd();
assert.deepEqual(late.spoken.map(([, text]) => text), ['mp3'], 'old reminders and media callbacks cannot speak');
late.final('Dva');
assert.equal(late.spoken.at(-1)[1], 'Témata');

const interrupted = fixture();
let failed = 0;
interrupted.controller.setEnabled(true);
interrupted.controller.welcome('/interrupted.mp3', {
  done: () => assert.fail('an interrupted welcome must never restart the menu'),
  failed: () => { failed++; }
});
const staleCompletion = interrupted.player.onended;
interrupted.player.onpause();
staleCompletion();
interrupted.tick(20 * 60 * 1000);
assert.equal(failed, 1);
assert.deepEqual(interrupted.spoken.map(([, text]) => text), ['mp3']);
assert.equal(interrupted.state().phase, 'menu');
console.log('PASS exclusive welcome playback, interrupted audio and expired reminders');
