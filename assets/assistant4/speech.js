const locales = { cs: 'cs-CZ', sk: 'sk-SK', en: 'en-GB', hu: 'hu-HU' };

export function createSpeech({ onState, onVoices, onEnd }) {
  const synth = window.speechSynthesis;
  const available = Boolean(synth && window.SpeechSynthesisUtterance);
  let current = null;
  let probe;

  function voices(language) {
    return available ? synth.getVoices().filter(voice =>
      voice.lang.split(/[-_]/)[0].toLowerCase() === language
    ) : [];
  }

  function stop() {
    clearTimeout(probe);
    if (current) {
      current = null;
      synth.cancel();
    }
    onState('idle');
  }

  function read(text, language, voiceId, onBoundary) {
    const matching = voices(language);
    const voice = matching.find(candidate => candidate.voiceURI === voiceId)
      || matching.find(candidate => candidate.default) || matching[0];
    if (!available) {
      onState('error');
      return;
    }
    stop();
    const utterance = new SpeechSynthesisUtterance(text);
    current = utterance;
    utterance.lang = locales[language] || locales.cs;
    if (voice) utterance.voice = voice;
    utterance.rate = 0.95;
    if (onBoundary) utterance.onboundary = event => {
      if (current === utterance && event.name === 'word') onBoundary(event.charIndex);
    };
    // If no matching voice is installed, let the browser attempt its language fallback.
    let started = false;
    let lastBoundary = 0;
    const boundary = utterance.onboundary;
    utterance.onboundary = event => {
      if (current !== utterance) return;
      lastBoundary = event.charIndex;
      boundary?.(event);
    };
    utterance.onstart = () => {
      if (current !== utterance) return;
      started = true;
      onState('speaking');
    };
    const finish = state => {
      if (current !== utterance) return;
      current = null;
      clearTimeout(probe);
      onState(state);
      if (state === 'idle') onEnd?.();
    };
    utterance.onend = () => finish('idle');
    utterance.onerror = () => finish('error');
    // Some mobile engines stop speaking without dispatching a terminal event.
    // Wait for two idle observations, and never advance while synthesis is busy.
    let idleChecks = 0;
    const observe = () => {
      if (current !== utterance) return;
      idleChecks = synth.speaking === false && synth.pending === false ? idleChecks + 1 : 0;
      if (idleChecks === 2) {
        const interruptedEarly = lastBoundary > 0 && lastBoundary < text.length / 2;
        finish(started && !interruptedEarly ? 'idle' : 'error');
      } else probe = setTimeout(observe, 750);
    };
    probe = setTimeout(observe, 1500);
    onState('pending');
    try {
      synth.speak(utterance);
    } catch {
      finish('error');
    }
  }

  synth?.addEventListener('voiceschanged', onVoices);
  return { available, voices, read, stop };
}
