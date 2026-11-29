import { classifyCommand, commandFeatures } from './command-features.mjs?v=handoff-20261129';
import { normalizeVoice } from './voice-articles.js?v=local-v5-handoff-20261129';

const phrases = {
  cs: ['stop', 'pauza', 'pokračovat', 'opakovat', 'zpět'],
  sk: ['stop', 'pauza', 'pokračovať', 'opakovať', 'späť'],
  en: ['stop', 'pause', 'continue', 'repeat', 'go back'],
  hu: ['állj', 'szünet', 'folytatás', 'ismétlés', 'vissza']
};
const resultsKey = 'dk-local-command-templates-v1';
const engineAvailable = () => Boolean(window.AudioContext && window.AudioWorkletNode && navigator.mediaDevices?.getUserMedia);

function loadTemplates(locale) {
  try {
    const templates = JSON.parse(localStorage.getItem(resultsKey + '-' + locale));
    return Array.isArray(templates) && templates.length === 5 && templates.every(samples =>
      Array.isArray(samples) && (samples.length === 1 || samples.length === 2) && samples.every(frames =>
        Array.isArray(frames) && frames.length >= 10 && frames.length <= 180 && frames.every(frame =>
          Array.isArray(frame) && frame.length === 12 && frame.every(Number.isFinite)
        )
      )
    ) ? templates : null;
  } catch {
    return null;
  }
}

export function createLocalArticleMicrophone({ onChange, onCommand, onTraining, onFailure }) {
  let session;
  let context;
  let worklet;
  const temporary = new Map();
  const profile = locale => temporary.get(locale) || loadTemplates(locale);

  function stop() {
    if (!session) return;
    const current = session;
    session = undefined;
    clearTimeout(current.timeout);
    current.stream?.getTracks().forEach(track => track.stop());
    current.source?.disconnect();
    current.silence?.disconnect();
    if (current.node) {
      current.node.port.onmessage = null;
      current.node.disconnect();
    }
    onChange();
  }

  function dispose() {
    stop();
    context?.close().catch(() => {});
    context = worklet = undefined;
  }

  async function open(locale, train) {
    stop();
    const templates = train ? null : profile(locale);
    if (!engineAvailable() || (!train && !templates)) return false;
    const current = { active: false, train, text: '', previous: '', previousUntil: 0, example: 0 };
    session = current;
    onChange();
    if (train) onTraining('waiting');
    const failure = (reason = 'unavailable') => {
      if (current !== session) return;
      stop();
      if (train) onTraining(reason);
      else onFailure(reason);
    };
    current.timeout = setTimeout(() => failure(), train ? 45000 : 4500);
    try {
      // Reuse the context unlocked by tapping the setup button. Each session
      // still acquires and releases its own microphone stream.
      if (!context || context.state === 'closed') {
        context = new AudioContext();
        worklet = undefined;
      }
      const audio = context;
      const resumed = audio.resume();
      // Attach a handler immediately while a browser permission prompt is pending.
      resumed.catch(() => {});
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (current !== session) {
        stream.getTracks().forEach(track => track.stop());
        return false;
      }
      current.stream = stream;
      const track = stream.getAudioTracks()[0];
      const echo = track?.getSettings().echoCancellation;
      if (!track || (!train && echo !== true && echo !== 'all')) {
        failure(track ? 'noEcho' : 'unavailable');
        return false;
      }
      track.addEventListener('ended', () => failure(), { once: true });
      worklet ??= audio.audioWorklet.addModule(new URL('./command-capture.js', import.meta.url))
        .catch(error => {
          if (context === audio) worklet = undefined;
          throw error;
        });
      await worklet;
      await resumed;
      if (current !== session) return false;
      const node = new AudioWorkletNode(audio, 'dk-local-command-capture');
      current.node = node;
      const silence = current.silence = audio.createGain();
      const source = current.source = audio.createMediaStreamSource(stream);
      silence.gain.value = 0;
      source.connect(node).connect(silence).connect(audio.destination);
      clearTimeout(current.timeout);
      const trained = Array.from({ length: 5 }, () => []);
      if (train) {
        current.timeout = setTimeout(() => failure('incomplete'), 30000);
        onTraining('say', phrases[locale][0], 1);
      }
      node.port.onmessage = ({ data }) => {
        if (current !== session || !current.active) return;
        const frames = commandFeatures(data);
        if (frames.length < 12) return;
        if (train) {
          const index = current.example;
          clearTimeout(current.timeout);
          trained[index].push(frames.map(frame => Array.from(frame)));
          if (++current.example === phrases[locale].length) {
            let persistent = true;
            temporary.set(locale, trained);
            try { localStorage.setItem(resultsKey + '-' + locale, JSON.stringify(trained)); }
            catch { persistent = false; }
            stop();
            onTraining(persistent ? 'ready' : 'sessionReady');
          } else {
            current.timeout = setTimeout(() => failure('incomplete'), 30000);
            onTraining('say', phrases[locale][current.example], current.example + 1);
          }
          return;
        }
        const index = classifyCommand(frames, templates);
        if (index < 0) return;
        const phrase = normalizeVoice(phrases[locale][index]);
        const spoken = current.text + (performance.now() < current.previousUntil ? ' ' + current.previous : '');
        if (!(' ' + spoken + ' ').includes(' ' + phrase + ' ')) onCommand(phrase);
      };
      current.active = true;
      onChange();
      return true;
    } catch (error) {
      failure(error?.name === 'NotAllowedError' || error?.name === 'SecurityError' ? 'denied' : 'unavailable');
      return false;
    }
  }

  return {
    start: locale => open(locale, false), train: locale => open(locale, true), stop, dispose,
    available: engineAvailable, configured: locale => Boolean(profile(locale)),
    get running() { return Boolean(session); },
    get active() { return Boolean(session?.active && !session.train); },
    get training() { return Boolean(session?.train); },
    readingLine(text) {
      if (!session || session.train) return;
      session.previous = session.text;
      session.previousUntil = performance.now() + 900;
      session.text = normalizeVoice(text);
    }
  };
}
