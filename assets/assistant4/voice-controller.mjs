const automaticErrors = new Set(['no-speech', 'aborted', 'network', 'audio-capture']);
const attemptDelay = 350;
const quietMenuRetryDelay = 85;
const echoTail = 700;
const maxCleanFinalDelay = 3000;
const maxSpeechWithoutEnd = 4500;
const menuAudioRelease = 180;
const mainReminderGrace = 2000;
export const voiceTiming = Object.freeze({
  item: 3000,
  paragraph: 2000,
  reminders: Object.freeze([5000, 10000]),
  finalResult: 1000
});
const spokenNumbers = {
  cs: ['jedna jeden', 'dva dve', 'tri', 'ctyri', 'pet', 'sest', 'sedm', 'osm'],
  sk: ['jedna jeden', 'dva dve', 'tri', 'styri', 'pat', 'sest', 'sedem', 'osem'],
  en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'],
  hu: ['egy elso', 'ketto ket masodik', 'harom', 'negy', 'ot', 'hat', 'het', 'nyolc']
};

const readerPhrases = {
  cs: [['opakovani', 'opakovat', 'zopakovat', 'opakuj', 'zopakuj', 'o pakovat', 'opakovat prosim', 'prosim opakovat'], ['navrat', 'na vrat', 'zpet', 'vrat se', 'vratit se', 'navrat prosim', 'prosim navrat', 'navrat zpet', 'zpet do nabidky', 'zpet do predchozi nabidky']],
  sk: [['opakovanie', 'opakovat', 'zopakovat', 'opakuj', 'zopakuj', 'o pakovat', 'opakovat prosim', 'prosim opakovat'], ['navrat', 'na vrat', 'spat', 'vrat sa', 'vratit sa', 'navrat prosim', 'prosim navrat']],
  en: [['repeat', 'read again'], ['go back', 'back', 'return']],
  hu: [['ismetles', 'ismeteld', 'olvasd ujra'], ['vissza']]
};

export function readerAction(command, locale) {
  const groups = readerPhrases[locale];
  if (groups?.[0].includes(command)) return 'repeat';
  if (groups?.[1].includes(command)) return 'back';
  return null;
}

// Exact Czech/Slovak ASR variants, shared by topic routing and echo protection.
export const nutritionTopicPhrase = /^(?:(?:tema|otevri|otvor) )?(?:(?:vyziva|vyzivova|vyzivove|strava) (?:a |aj )?recepty|recepty a vyziva)$/;

export function containsSpokenCommand(text, command, locale) {
  const aliases = spokenNumbers[locale] || [];
  const key = value => ' ' + value.split(' ').map(word => {
    const index = aliases.findIndex(forms => forms.split(' ').includes(word));
    return index < 0 ? word : String(index + 1);
  }).join(' ') + ' ';
  if (!command) return false;
  if ((locale === 'cs' || locale === 'sk') && nutritionTopicPhrase.test(command) &&
      /(?:^| )(?:vyziva|vyzivova|vyzivove|strava) (?:a |aj )?recepty(?: |$)/.test(text)) return true;
  const synonyms = readerPhrases[locale]?.find(group => group.includes(command)) || [command];
  const spoken = key(text);
  return synonyms.some(phrase => spoken.includes(key(phrase)));
}

// One capture track, one recognizer and one playback job. Data from a stopped
// recognizer or interrupted utterance cannot change the current job.
export function createVoiceController({
  player, speech, getStream, newRecognition, trackSupported, locale, normalize, onState, onResult, nativeMenuSingleShot = false,
  now = () => performance.now(), wallTime = Date.now, schedule = setTimeout, unschedule = clearTimeout
}) {
  let phase = 'off';
  let enabled = false;
  let input;
  let opening;
  let revision = 0;
  let run;
  let retry;
  let retries = 0;
  let failure = '';
  let playback;
  let line = '';
  let recent = [];
  let audio = false;
  let startTimer;
  let endGrace;
  let echoUnavailable = false;
  let delay;
  let speechPending = false;
  let cleanSpeechOnset = null;
  let finalResultTimer;

  function activeInput() {
    return audio && (!input || input.track.readyState === 'live' && !input.track.muted);
  }

  function cancelDelay() {
    unschedule(delay?.timer);
    delay = undefined;
  }

  function syncDelay() {
    const current = delay;
    if (!current) return;
    const awaitingMicrophone = current.needsInput === true ||
      (current.needsInput === 'when-enabled' && enabled && !failure);
    if (speechPending || (awaitingMicrophone && !activeInput())) {
      if (current.timer !== undefined) {
        unschedule(current.timer);
        current.remaining = Math.max(0, current.remaining - (now() - current.started));
        current.timer = undefined;
      }
      return;
    }
    if (current.timer !== undefined) return;
    current.started = now();
    current.timer = schedule(() => {
      if (delay !== current) return;
      delay = undefined;
      current.advance();
    }, current.remaining);
  }

  function waitBefore(advance, duration, needsInput = false) {
    cancelDelay();
    delay = { advance, remaining: duration, needsInput };
    syncDelay();
  }

  function endUserSpeech(keepOnset = false) {
    unschedule(finalResultTimer);
    speechPending = false;
    if (!keepOnset) cleanSpeechOnset = null;
    syncDelay();
  }

  function status() {
    const active = activeInput();
    syncDelay();
    const state = !enabled ? 'off' : failure || (active ? 'active' : run || opening || retry ? 'waiting' : 'idle');
    onState({ phase, state, active: enabled && active, playback: playback?.kind, echoCancellation: Boolean(input?.echo) });
  }

  function transport() {
    if (!enabled || phase === 'off' || phase === 'welcome' || phase === 'answer') return null;
    if (playback?.isolateMenuCapture && !playback.captureReady) return null;
    if (trackSupported && !echoUnavailable) return 'track';
    return 'native';
  }

  function canListen() { return Boolean(transport()); }
  const menuShot = mode => nativeMenuSingleShot && phase === 'menu' && mode === 'native';

  function closeInput() {
    input?.stream.getTracks().forEach(track => track.stop());
    input = undefined;
  }

  function clearRetry() {
    unschedule(retry);
    retry = undefined;
  }

  function paceRetry(afterMenuSilence = false) {
    clearRetry();
    if (!canListen() || failure) return;
    retry = schedule(() => {
      retry = undefined;
      ensureListening();
    }, !afterMenuSilence && menuShot(transport()) && retries === 0 ? quietMenuRetryDelay : attemptDelay);
  }

  function retire() {
    if (!run || run.retiring) return;
    const current = run;
    current.retiring = true;
    audio = false;
    unschedule(startTimer);
    if (current.ended) {
      complete(current);
      return;
    }
    // Keep ownership until onend. If Chrome never sends it, wait for the user
    // to retry after it arrives rather than racing a second capture session.
    startTimer = schedule(() => {
      if (run !== current) return;
      failure = 'failed';
      status();
    }, 3500);
    try { current.recognition.abort(); } catch { current.recognition.onend(); }
  }

  function complete(current) {
    if (run !== current) return;
    unschedule(startTimer);
    unschedule(endGrace);
    run = undefined;
    audio = false;
    endUserSpeech();
    paceRetry(Boolean(current.menuSilence));
    status();
  }

  function ensureListening() {
    const mode = transport();
    if (run && (run.mode !== mode || run.singleShot !== menuShot(mode))) retire();
    if (!canListen() || run || opening || retry || failure) {
      status();
      return;
    }
    if (mode === 'native' && input) closeInput();
    if (mode !== 'native' && !input) {
      const token = revision;
      opening = Promise.resolve().then(getStream).then(stream => {
        if (token !== revision) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        const track = stream.getAudioTracks()[0];
        if (!track || track.readyState !== 'live') {
          stream.getTracks().forEach(item => item.stop());
          failure = 'unavailable';
          return;
        }
        const echo = track.getSettings().echoCancellation;
        if (echo !== true && echo !== 'all') {
          echoUnavailable = true;
          stream.getTracks().forEach(item => item.stop());
          return;
        }
        input = { stream, track, echo: true };
        for (const event of ['mute', 'unmute']) track.addEventListener(event, status);
        track.addEventListener('ended', () => {
          if (input?.track !== track) return;
          closeInput();
          failure = 'unavailable';
          retire();
          status();
        });
      }).catch(error => {
        if (token !== revision) return;
        failure = ['NotAllowedError', 'SecurityError', 'PermissionDeniedError'].includes(error?.name) ? 'denied' : 'unavailable';
      }).finally(() => {
        opening = undefined;
        ensureListening();
      });
      status();
      return;
    }
    let recognition;
    try { recognition = newRecognition(); } catch {}
    if (!recognition) {
      failure = 'failed';
      closeInput();
      status();
      return;
    }
    const current = { recognition, mode, retiring: false, singleShot: menuShot(mode) };
    run = current;
    recognition.lang = locale().tag;
    // A native menu listens one utterance at a time; the reading modes retain continuous capture.
    recognition.continuous = !current.singleShot;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.onaudiostart = () => {
      if (run !== current || current.retiring) return;
      unschedule(startTimer);
      audio = true;
      current.confirmed = true;
      status();
    };
    recognition.onaudioend = () => {
      if (run !== current) return;
      audio = false;
      status();
    };
    recognition.onspeechstart = () => {
      if (run !== current || current.retiring || current.ended) return;
      unschedule(finalResultTimer);
      speechPending = true;
      cleanSpeechOnset = line ? null : { job: playback, phase, until: Infinity };
      // Android may omit both the end event and a final result. This must not
      // leave a menu pause stalled indefinitely.
      finalResultTimer = schedule(() => endUserSpeech(), maxSpeechWithoutEnd);
      syncDelay();
    };
    recognition.onspeechend = () => {
      if (run !== current || current.retiring || !speechPending) return;
      unschedule(finalResultTimer);
      if (cleanSpeechOnset) cleanSpeechOnset.until = now() + maxCleanFinalDelay;
      // The reading pause may end before Chrome delivers its final transcript.
      finalResultTimer = schedule(() => endUserSpeech(true), voiceTiming.finalResult);
    };
    recognition.onresult = event => {
      if (run !== current || current.retiring) return;
      let completed = false;
      for (let index = event.resultIndex ?? 0; index < event.results.length; index++) {
        const result = event.results[index];
        if (result.isFinal === false || !result[0]?.transcript?.trim()) continue;
        completed = true;
        const spoken = normalize(result[0].transcript);
        const time = now();
        recent = recent.filter(item => item.until > time);
        const fromPause = cleanSpeechOnset && cleanSpeechOnset.phase === phase &&
          cleanSpeechOnset.job === playback && cleanSpeechOnset.until >= time;
        const isolatedPause = playback?.isolateMenuCapture && playback.captureReady;
        const recentSpeech = fromPause || isolatedPause ? [line] : [line, ...recent.map(item => item.line)];
        const isEcho = text => {
          const command = normalize(text);
          return recentSpeech.some(line => containsSpokenCommand(line, command, locale().key) ||
            playback?.menuEcho?.(line, command));
        };
        if (isEcho(spoken)) {
          endUserSpeech();
          continue;
        }
        const alternatives = Array.from(result).filter(item => item.transcript?.trim() && !isEcho(item.transcript));
        retries = 0;
        const before = playback;
        const beforePhase = phase;
        const handled = onResult(alternatives, { phase, speaking: Boolean(line), queueActive: Boolean(playback) });
        if (handled || playback !== before || phase !== beforePhase) {
          endUserSpeech();
          return;
        }
      }
      if (completed) endUserSpeech();
    };
    recognition.onerror = event => {
      if (run !== current || current.retiring) return;
      audio = false;
      const code = event.error;
      // Silence in an already-open, single-utterance menu is normal while the
      // user listens to the list. Re-arm it without exhausting hard retries.
      if (code === 'no-speech' && current.singleShot && current.confirmed) {
        current.menuSilence = true;
        retire();
        status();
        return;
      }
      if (['not-allowed', 'service-not-allowed'].includes(code)) failure = 'denied';
      else if (!automaticErrors.has(code) || ++retries > 3) {
        failure = code === 'audio-capture' ? 'unavailable' : code === 'network' ? 'network' : 'failed';
      }
      if (failure) closeInput();
      retire();
      status();
    };
    recognition.onend = () => {
      if (run !== current) return;
      unschedule(startTimer);
      audio = false;
      current.ended = true;
      if (current.retiring) complete(current);
      else {
        if (!current.confirmed && ++retries > 3) failure = 'failed';
        endGrace = schedule(() => complete(current), 450);
        status();
      }
    };
    startTimer = schedule(() => {
      if (run !== current || audio) return;
      if (++retries > 3) failure = 'failed';
      retire();
      status();
    }, 8000);
    try {
      if (input) recognition.start(input.track);
      else recognition.start();
    } catch (error) {
      if (error?.name === 'InvalidStateError' && ++retries <= 3) complete(current);
      else {
        failure = error?.name === 'NotAllowedError' ? 'denied' : 'failed';
        closeInput();
        complete(current);
      }
    }
    status();
  }

  function rememberLine() {
    const time = now();
    recent = recent.filter(item => item.until > time);
    if (line) recent.push({ line, until: time + echoTail });
    line = '';
  }

  function stopSpeech() {
    cancelDelay();
    const previous = playback;
    if (!previous) return;
    playback = undefined;
    unschedule(previous.timer);
    rememberLine();
    if (previous.kind === 'welcome' || previous.clip) {
      player.onended = player.onerror = player.onpause = null;
      player.pause();
    }
    if (previous.kind !== 'welcome') speech.stop();
  }

  function finish(job, success) {
    if (job !== playback) return;
    stopSpeech();
    // Main-menu prompts use a fresh recognizer after playback; do not reject
    // a real command matching the just-finished reminder.
    if (job.isolateMenuCapture && (job.expireReminders || menuShot(transport()) && job.captureReady)) recent = [];
    if (phase === 'welcome' || phase === 'answer') phase = 'menu';
    const callback = success ? job.done : job.failed;
    callback?.();
    ensureListening();
  }

  function next(job) {
    if (job !== playback) return;
    unschedule(job.timer);
    rememberLine();
    const item = job.lines.shift();
    if (item === undefined) {
      const reminder = job.reminders.shift();
      if (reminder === undefined) finish(job, true);
      else {
        const interval = voiceTiming.reminders[job.reminderIndex++];
        const deadline = wallTime() + interval + mainReminderGrace;
        waitBefore(() => {
          if (job.expireReminders && wallTime() > deadline) {
            finish(job, true);
            return;
          }
          job.lines.push(reminder);
          next(job);
        }, interval, true);
        status();
      }
      return;
    }
    const text = typeof item === 'string' ? item : item.text;
    job.pauseAfter = typeof item === 'string' ? 0 : item.pauseAfter;
    line = normalize(text);
    if (job.isolateMenuCapture) {
      job.captureReady = false;
      retire();
    }
    if (item.audio) {
      playClip(job, item);
      return;
    }
    job.timer = schedule(() => finish(job, false), 60000);
    speech.read(text, job.locale, job.voiceId, job.onBoundary);
  }

  function playClip(job, item) {
    const clip = {};
    job.clip = clip;
    function settle(success) {
      if (playback !== job || job.clip !== clip) return;
      job.clip = undefined;
      unschedule(job.timer);
      player.onended = player.onerror = null;
      if (success) advanceAfterSpeech(job);
      else {
        player.pause();
        job.lines.unshift({ ...item, audio: undefined });
        next(job);
      }
    }
    player.onended = () => settle(true);
    player.onerror = () => settle(false);
    if (player.src !== item.audio) player.src = item.audio;
    else player.currentTime = 0;
    job.timer = schedule(() => settle(false), 20000);
    try { Promise.resolve(player.play()).catch(() => settle(false)); }
    catch { settle(false); }
  }

  function advanceAfterSpeech(job) {
    unschedule(job.timer);
    rememberLine();
    const pauseOrContinue = () => {
      if (job.pauseAfter && job.lines.length) {
        waitBefore(() => next(job), job.pauseAfter, job.waitForMenuInput ? 'when-enabled' : false);
        if (job.isolateMenuCapture) ensureListening();
        else status();
      } else {
        next(job);
        if (job === playback && job.isolateMenuCapture) ensureListening();
      }
    };
    if (job.isolateMenuCapture) {
      // Use a fresh session for the quiet interval. Late recognizer results
      // from the previous session cannot be mistaken for an intentional choice.
      job.timer = schedule(() => {
        if (job !== playback) return;
        job.captureReady = true;
        pauseOrContinue();
      }, menuAudioRelease);
    } else pauseOrContinue();
  }

  return {
    setEnabled(value) {
      enabled = value;
      if (enabled) {
        failure = '';
        retries = 0;
        echoUnavailable = false;
        ensureListening();
      } else {
        revision++;
        clearRetry();
        retire();
        closeInput();
        status();
      }
    },
    setPhase(value) {
      phase = value;
      if (value === 'off') {
        stopSpeech();
        clearRetry();
        retire();
        closeInput();
        revision++;
        recent = [];
      }
      if (!canListen()) retire();
      ensureListening();
    },
    interrupt() { stopSpeech(); status(); },
    welcome(url, { done, failed }) {
      stopSpeech();
      phase = 'welcome';
      retire();
      const job = { kind: 'welcome', done, failed };
      playback = job;
      player.onended = () => finish(job, true);
      player.onerror = () => finish(job, false);
      player.onpause = () => {
        if (!player.ended) finish(job, false);
      };
      if (player.src !== url) player.src = url;
      else player.currentTime = 0;
      job.timer = schedule(() => finish(job, false), 35000);
      try {
        Promise.resolve(player.play()).catch(error => {
          if (playback !== job) return;
          job.failed = () => failed?.(error);
          finish(job, false);
        });
      } catch (error) {
        job.failed = () => failed?.(error);
        finish(job, false);
      }
      status();
    },
    speak(lines, options = {}) {
      stopSpeech();
      phase = options.phase || 'menu';
      const job = { ...options, kind: phase, captureReady: Boolean(options.isolateMenuCapture), lines: typeof lines === 'string' ? [lines] : [...lines],
        reminders: (options.reminders || []).slice(0, voiceTiming.reminders.length), reminderIndex: 0 };
      playback = job;
      if (!canListen() || run?.mode !== transport()) retire();
      next(job);
      ensureListening();
    },
    speechEnded() {
      const job = playback;
      if (!job || job.kind === 'welcome' || job.clip || delay) return;
      advanceAfterSpeech(job);
    },
    speechFailed() { if (playback && playback.kind !== 'welcome') finish(playback, false); },
    isSpeaking(kind) { return playback?.kind === kind; },
    resume() { ensureListening(); }
  };
}
