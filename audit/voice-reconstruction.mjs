import assert from 'node:assert/strict';
import { containsSpokenCommand, createVoiceController, readerAction } from '../assets/assistant4/voice-controller.mjs';

let time = 0, nextTimer = 0, active = 0, maxActive = 0;
const timers = new Map(), sessions = [], heard = [], playback = [];
let status;
const player = { play: () => Promise.resolve(), pause() {} };
const synth = { read: text => playback.push(text), stop() {} };

function tick(delay) {
  const end = time + delay;
  for (;;) {
    const current = [...timers].filter(([, timer]) => timer.time <= end)
      .sort((a, b) => a[1].time - b[1].time)[0];
    if (!current) break;
    timers.delete(current[0]);
    time = current[1].time;
    current[1].fn();
  }
  time = end;
}

const controller = createVoiceController({
  player, speech: synth, trackSupported: false,
  locale: () => ({ key: 'cs', tag: 'cs-CZ' }),
  normalize: text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9 ]/g, ''),
  onState: state => { status = state; },
  onResult: (result, state) => heard.push([result.map(x => x.transcript), state.phase, state.speaking]),
  now: () => time,
  schedule(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, time: time + delay }); return id; },
  unschedule(id) { timers.delete(id); },
  newRecognition() {
    const r = {
      start(track) {
        assert.equal(track, undefined);
        maxActive = Math.max(maxActive, ++active);
      },
      abort() { if (active) active--; this.onend(); }
    };
    sessions.push(r);
    return r;
  }
});
function result(client, ...transcripts) {
  client.onresult({ results: [transcripts.map(transcript => ({ transcript }))], resultIndex: 0 });
}
const client = () => sessions.at(-1);

controller.setEnabled(true);
controller.welcome('/welcome.mp3', {});
assert.equal(sessions.length, 0);
player.onended();
assert.equal(status.state, 'waiting');
client().onaudiostart();
assert.equal(status.state, 'active');
controller.speak(['První část tématu.', 'Další část.'], { phase: 'menu' });
assert.equal(sessions.length, 1);
assert.equal(status.state, 'active');
result(client(), 'První část tématu.');
result(client(), 'Krok jedna');
assert.deepEqual(heard, [[['Krok jedna'], 'menu', true]]);

controller.speak(['Článek začíná.', 'Zopakovat lze celý článek.'], { phase: 'article' });
result(client(), 'Opakovat');
controller.speechEnded();
result(client(), 'Opakovat');
controller.speechEnded();
result(client(), 'Opakovat');
assert.equal(heard.length, 2);
tick(701);
result(client(), 'Opakovat');
assert.equal(heard.length, 3);

const ended = client();
active--;
ended.onaudioend();
ended.onend();
assert.equal(status.active, false);
result(ended, 'Návrat');
assert.equal(heard.length, 4, 'Chrome can deliver a final transcript after its end event');
tick(800);
assert.equal(sessions.length, 2);
result(ended, 'Návrat');
assert.equal(heard.length, 4);
client().onaudiostart();
assert.equal(status.active, true);
client().onerror({ error: 'not-allowed' });
assert.equal(status.state, 'denied');
tick(350);
assert.equal(sessions.length, 2, 'permission denial waits for manual retry');
controller.setEnabled(true);
assert.equal(sessions.length, 3);
controller.setEnabled(false);
assert.equal(active, 0);
assert.equal(status.state, 'off');
assert.equal(maxActive, 1);

for (const [locale, repeat, back] of [
  ['cs','opakovat','navrat'], ['sk','zopakovat','spat'], ['en','repeat','go back'], ['hu','ismetles','vissza']
]) {
  assert.equal(readerAction(repeat, locale), 'repeat');
  assert.equal(readerAction(back, locale), 'back');
  assert.equal(readerAction('2', locale), null);
  assert.equal(containsSpokenCommand('x '+repeat+' y', repeat, locale), true);
  assert.equal(containsSpokenCommand('x '+back+' y', back, locale), true);
  assert.equal(containsSpokenCommand('x '+back+' y', repeat, locale), false);
}
assert.equal(containsSpokenCommand('krok 1 je uvod', 'krok jedna', 'cs'), true);
console.log('PASS capture ownership, welcome, prompt and article capture, echo aliases, late final, permission denial and manual recovery');
