// Makes the two sounds of the binoculars on Play (public/brand/lens-in.mp3 and lens-out.mp3) out of noise and
// tones: nothing is recorded or taken from a game. Needs ffmpeg. Run: node scripts/make-lens-sounds.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rate = 44100;
// Always the same noise, so the files come out the same each time.
let seed = 7;
const noise = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 31 - 1;
};
// When the zoom is this far along, in seconds: lensTime and easeBoth() in homepage.js, the other way round.
// Change them there and the dial has to be made again.
const zoomTime = 1;
const whenAt = share => zoomTime * (share < .5 ? Math.cbrt(share / 4) : 1 - Math.cbrt(2 * (1 - share)) / 2);
const bell = (t, middle, wide) => Math.exp(-(((t - middle) / wide) ** 2));

// Keeps the part of a sound around `tone(t)` Hz.
function band(source, tone, narrow) {
  let low = 0, mid = 0;
  return source.map((value, index) => {
    const f = 2 * Math.sin(Math.PI * Math.min(tone(index / rate), rate / 7) / rate);
    low += f * mid;
    mid += f * (value - low - narrow * mid);
    return mid;
  });
}

function make(name, seconds, { rubs, thud, clicks, breath, dial, volume }) {
  const count = Math.round(seconds * rate);
  // One tick for each notch the dial passes, so they crowd together where the picture grows fastest.
  const ticks = Array.from({ length: dial.notches }, (_, index) => {
    const share = (index + .5) / dial.notches;
    const speed = 1 - Math.abs(2 * share - 1);
    return [whenAt(share), dial.loud * (.65 + .35 * speed) * (1 + .15 * noise()) * (index % 2 ? .8 : 1),
      (dial.from + (dial.to - dial.from) * share) * (1 + .03 * noise())];
  });
  const sides = [0, 1].map(side => {
    const out = new Float64Array(count);
    const hiss = () => Float64Array.from({ length: count }, noise);
    // Leather and cloth: noise that catches and slips, so it is grainy rather than an even hiss.
    let grip = 0, aim = 0;
    const grain = Float64Array.from({ length: count }, (_, index) => {
      if (index % 260 === 0) aim = Math.abs(noise()) ** 1.8;
      return grip += (aim - grip) * .012;
    });
    // Low and with its top taken off: it was too harsh (user).
    let dull = 0;
    const leather = band(hiss(), t => 560 + 260 * Math.sin(t * 9 + side), .9).map(value => dull += (value - dull) * .25);
    // The world going quiet as the eyes meet the glass.
    const air = band(hiss(), t => breath.from + (breath.to - breath.from) * Math.min(t / seconds, 1), 1.2);
    for (let index = 0; index < count; index += 1) {
      const t = index / rate;
      let rub = 0;
      for (const [middle, wide, loud, pan] of rubs) rub += bell(t, middle, wide) * loud * (side ? 1 + pan : 1 - pan);
      out[index] = leather[index] * (.25 + 1.6 * grain[index]) * rub + air[index] * breath.loud * bell(t, breath.at, breath.wide);
      const after = t - thud.at;
      if (after > 0) out[index] += thud.loud * Math.sin(2 * Math.PI * (72 * after + 2.2 * (1 - Math.exp(-after * 30)) / 3)) * Math.exp(-after * 26) * Math.min(1, after * 400);
      for (const [at, loud, pitch] of clicks) {
        const since = t - at;
        if (since <= 0) continue;
        // Small metal parts: a few tones that do not fit together and die away at once.
        for (const [step, share, fade] of [[1, 1, 210], [1.53, .6, 280], [2.41, .35, 380]]) {
          out[index] += loud * share * Math.sin(2 * Math.PI * pitch * step * since + side * .4) * Math.exp(-since * fade) * Math.min(1, since * 3000);
        }
      }
      for (const [at, loud, pitch] of ticks) {
        const since = t - at;
        if (since <= 0 || since > .03) continue;
        const start = Math.min(1, since * 5000);
        out[index] += loud * start * (Math.sin(2 * Math.PI * pitch * since + side * .3) * Math.exp(-since * 520)
          + .5 * Math.sin(2 * Math.PI * pitch * 1.71 * since) * Math.exp(-since * 800)
          + .55 * Math.sin(2 * Math.PI * 430 * since) * Math.exp(-since * 260)
          + .35 * noise() * Math.exp(-since * 1100));
      }
      // No clicks of its own at either end.
      out[index] *= Math.min(1, t / .01, (seconds - t) / .06);
    }
    return out;
  });
  const pcm = Buffer.alloc(count * 4);
  sides.forEach((side, at) => side.forEach((value, index) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value * volume)) * 32767), index * 4 + at * 2)));
  const file = fileURLToPath(new URL(`../public/brand/${name}.mp3`, import.meta.url));
  const made = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', rate, '-ac', 2, '-i', '-', '-b:a', '96k', '-map_metadata', -1, file], { input: pcm });
  if (made.status) throw new Error(String(made.stderr));
}

// Raised to the eyes: leather brushes past while the dial turns, then the lenses click into place.
make('lens-in', 1.3, {
  rubs: [[.12, .08, .2, -.25], [.6, .2, .15, .2]],
  thud: { at: .96, loud: .15 },
  clicks: [[.99, .15, 2100], [1.065, .09, 2650]],
  breath: { from: 1500, to: 260, at: .55, wide: .34, loud: .125 },
  dial: { notches: 20, loud: .225, from: 2500, to: 3300 },
  volume: .9,
});
// Lowered again: the dial runs back, lower, with fewer notches. Quieter.
make('lens-out', 1.2, {
  rubs: [[.5, .2, .2, -.2]],
  thud: { at: .95, loud: .1 },
  clicks: [[.03, .1, 1900]],
  breath: { from: 300, to: 1300, at: .5, wide: .3, loud: .11 },
  dial: { notches: 14, loud: .225, from: 2900, to: 2200 },
  volume: .53,
});
