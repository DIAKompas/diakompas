import { normalizeVoice } from './voice-articles.js?v=voice-v4-20261129';

function supportsAudioTrackRecognition() {
  const agent = navigator.userAgent;
  // Android's native recognizer does not implement start(audioTrack).
  const chromium = agent.match(/\b(?:Chrome|Chromium)\/(\d+)/i);
  return !/Android|iPhone|iPad|iPod/i.test(agent) && Number(chromium?.[1]) >= 135 &&
    Boolean(navigator.mediaDevices?.getUserMedia && (window.SpeechRecognition || window.webkitSpeechRecognition));
}

export function createArticleMicrophone({ onChange, onCommand }) {
  let session;

  function stop() {
    if (!session) return;
    const previous = session;
    session = undefined;
    clearTimeout(previous.timer);
    clearTimeout(previous.restart);
    try { previous.recognition?.abort(); } catch {}
    previous.track?.stop();
    onChange();
  }

  async function start(locale) {
    if (!supportsAudioTrackRecognition()) return;
    const current = { active: false, restarts: 0, recent: [] };
    session = current;
    onChange();

    function ended(attempt) {
      if (session !== current || current.recognition !== attempt) return;
      clearTimeout(current.timer);
      current.active = false;
      current.recognition = undefined;
      if (current.restarts++ >= 2 || current.track.readyState !== 'live') {
        stop();
        return;
      }
      current.restart = setTimeout(listen, 300);
      onChange();
    }

    function listen() {
      if (session !== current) return;
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const attempt = new Recognition();
      current.recognition = attempt;
      attempt.lang = locale;
      attempt.continuous = true;
      attempt.interimResults = false;
      attempt.onstart = () => {
        if (session !== current || current.recognition !== attempt) return;
        clearTimeout(current.timer);
        current.active = true;
        onChange();
      };
      attempt.onresult = event => {
        if (session !== current || current.recognition !== attempt || !current.active) return;
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (!result.isFinal || !result[0]?.transcript) continue;
          const phrase = normalizeVoice(result[0].transcript);
          const recent = current.recent.filter(line => line.until > performance.now())
            .map(line => line.text).join(' ');
          if (phrase && !(' ' + recent + ' ').includes(' ' + phrase + ' ') && onCommand(phrase)) return;
        }
      };
      attempt.onerror = event => {
        if (session !== current || current.recognition !== attempt) return;
        // Only onend can safely start another recognizer on this track.
        if (!['no-speech', 'aborted'].includes(event.error)) stop();
      };
      attempt.onend = () => ended(attempt);
      current.timer = setTimeout(stop, 4000);
      try { attempt.start(current.track); } catch { stop(); }
    }

    current.timer = setTimeout(stop, 5000);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: { exact: true }, noiseSuppression: true }
      });
      const [track, ...extraTracks] = stream.getAudioTracks();
      extraTracks.forEach(extra => extra.stop());
      if (session !== current) {
        track?.stop();
        return;
      }
      clearTimeout(current.timer);
      current.track = track;
      const echoCancellation = track?.getSettings().echoCancellation;
      if (!track || (echoCancellation !== true && echoCancellation !== 'all')) {
        stop();
        return;
      }
      track.addEventListener('ended', () => {
        if (session === current) stop();
      }, { once: true });
      listen();
    } catch {
      if (session === current) stop();
    }
  }

  return {
    start, stop,
    get running() { return Boolean(session); },
    get active() { return Boolean(session?.active); },
    readingLine(text) {
      if (!session) return;
      const until = performance.now() + 1400;
      session.recent = session.recent.slice(-1).map(line => ({ ...line, until }));
      session.recent.push({ text: normalizeVoice(text), until: Infinity });
    }
  };
}
