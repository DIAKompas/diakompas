const bins = 257;
const frameSize = 400;
const hopSize = 160;
const fftSize = 512;
const dimensions = 12;
const bands = 24;
const hann = Float32Array.from({ length: frameSize }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (frameSize - 1)));
const mel = hz => Math.log1p(hz / 700);
const edges = Array.from({ length: bands + 2 }, (_, i) =>
  700 * Math.expm1(mel(100) + i / (bands + 1) * (mel(7600) - mel(100))) * fftSize / 16000);
const weights = Array.from({ length: bands }, (_, i) =>
  Float32Array.from({ length: bins }, (_, j) => Math.max(0, Math.min(
    (j - edges[i]) / (edges[i + 1] - edges[i]),
    (edges[i + 2] - j) / (edges[i + 2] - edges[i + 1])
  ))));
const dct = Array.from({ length: dimensions }, (_, i) =>
  Float32Array.from({ length: bands }, (_, j) => Math.cos(Math.PI * (i + 1) * (j + 0.5) / bands) / Math.sqrt(bands)));
const reverse = Uint16Array.from({ length: fftSize }, (_, i) => {
  let reversed = 0;
  for (let j = 0; j < 9; j++) reversed = (reversed << 1) | ((i >> j) & 1);
  return reversed;
});

export function commandFeatures(samples) {
  const real = new Float32Array(fftSize), imag = new Float32Array(fftSize);
  const energy = new Float32Array(bins);
  let start = 0, end = samples.length;
  const threshold = Math.max(0.003, samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0) * 0.05);
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end - 1]) < threshold) end--;
  if (start === end || end - start < 2400 || end - start > 28800) return [];
  start = Math.max(0, start - 160);
  end = Math.min(samples.length, end + 160);
  const frames = [];
  for (let offset = start; offset + frameSize <= end; offset += hopSize) {
    real.fill(0);
    imag.fill(0);
    for (let i = 0; i < frameSize; i++) {
      const at = offset + i;
      real[reverse[i]] = hann[i] * (samples[at] - 0.96 * (samples[at - 1] || 0));
    }
    for (let size = 2; size <= fftSize; size *= 2) {
      const half = size / 2;
      for (let j = 0; j < half; j++) {
        const angle = -2 * Math.PI * j / size;
        const cosine = Math.cos(angle), sine = Math.sin(angle);
        for (let i = j; i < fftSize; i += size) {
          const other = i + half;
          const a = real[other] * cosine - imag[other] * sine;
          const b = real[other] * sine + imag[other] * cosine;
          real[other] = real[i] - a;
          imag[other] = imag[i] - b;
          real[i] += a;
          imag[i] += b;
        }
      }
    }
    for (let i = 0; i < bins; i++) energy[i] = real[i] ** 2 + imag[i] ** 2;
    const spectral = weights.map(band => Math.log(1e-8 + band.reduce((sum, weight, i) => sum + weight * energy[i], 0)));
    frames.push(dct.map(coeffs => coeffs.reduce((sum, coeff, i) => sum + coeff * spectral[i], 0)));
  }
  return frames;
}

export function commandDistance(first, second) {
  // Dynamic time warping allows moderate changes in speech rate.
  if (!first.length || !second.length || first.length / second.length < 0.56 || second.length / first.length < 0.56) return Infinity;
  let prior = new Float32Array(second.length + 1).fill(Infinity);
  let row = prior.slice();
  prior[0] = 0;
  const band = Math.ceil(Math.max(first.length, second.length) * 0.25);
  for (let i = 1; i <= first.length; i++) {
    row.fill(Infinity);
    const center = i * second.length / first.length;
    for (let j = Math.max(1, Math.floor(center - band)); j <= Math.min(second.length, Math.ceil(center + band)); j++) {
      let delta = 0;
      for (let k = 0; k < dimensions; k++) {
        delta += (first[i - 1][k] - second[j - 1][k]) ** 2 / (1 + k * 0.23);
      }
      row[j] = delta + Math.min(prior[j - 1], prior[j] + 2.5, row[j - 1] + 2.5);
    }
    [prior, row] = [row, prior];
  }
  return prior[second.length] * 2 / (first.length + second.length);
}

export function classifyCommand(frames, templates) {
  const scores = templates.map((examples, index) => ({
    index,
    distance: Math.min(...examples.map(example => commandDistance(frames, example))),
    limit: examples.length === 1 ? 11 : Math.min(27, Math.max(12, Math.max(...examples.flatMap((a, i) => examples.slice(i + 1).map(b => commandDistance(a, b)))) * 1.7 + 5))
  })).sort((a, b) => a.distance - b.distance);
  const [first, runnerUp] = scores;
  return first.distance < first.limit && first.distance < runnerUp.distance * 0.72 ? first.index : -1;
}
