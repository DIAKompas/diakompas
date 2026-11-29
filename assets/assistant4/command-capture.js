class CommandCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samplesPerOutput = sampleRate / 16000;
    this.phase = 0;
    this.sum = 0;
    this.count = 0;
    this.frame = new Float32Array(160);
    this.offset = 0;
    this.previous = [];
    this.segment = null;
    this.quiet = 0;
    this.loud = 0;
    this.noise = 0.002;
  }

  measure(frame) {
    const rms = Math.sqrt(frame.reduce((sum, sample) => sum + sample * sample, 0) / frame.length);
    const voiced = rms > Math.max(0.003, this.noise * 3.2);
    if (!this.segment) {
      this.previous.push(frame);
      if (this.previous.length > 12) this.previous.shift();
      this.loud = voiced ? this.loud + 1 : 0;
      if (!voiced) this.noise = Math.max(0.001, 0.97 * this.noise + 0.03 * rms);
      if (this.loud >= 3) {
        this.segment = this.previous.slice();
        this.quiet = 0;
      }
      return;
    }
    this.segment.push(frame);
    this.quiet = voiced ? 0 : this.quiet + 1;
    if (this.quiet < 18 && this.segment.length < 200) return;
    // A sustained utterance is not a short command. Wait for silence to re-arm.
    if (this.quiet < 18) {
      this.segment.splice(12);
      this.overflow = true;
      return;
    }
    if (!this.overflow && this.segment.length >= 28) {
      const result = new Float32Array(this.segment.length * frame.length);
      this.segment.forEach((part, i) => result.set(part, i * frame.length));
      this.port.postMessage(result, [result.buffer]);
    }
    this.segment = null;
    this.overflow = false;
    this.loud = 0;
    this.previous = [];
  }

  process(inputs) {
    for (const sample of inputs[0]?.[0] || []) {
      this.sum += sample;
      this.count++;
      this.phase++;
      if (this.phase < this.samplesPerOutput) continue;
      this.phase -= this.samplesPerOutput;
      this.frame[this.offset++] = this.sum / this.count;
      this.sum = this.count = 0;
      if (this.offset === this.frame.length) {
        this.measure(this.frame);
        this.frame = new Float32Array(160);
        this.offset = 0;
      }
    }
    return true;
  }
}

registerProcessor('dk-local-command-capture', CommandCapture);
