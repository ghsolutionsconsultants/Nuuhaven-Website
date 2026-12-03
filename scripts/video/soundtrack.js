// An original festive soundtrack, synthesised offline (no samples, nothing
// licensed). 120 BPM; bar = 2 s. Cues line up with cinematic.mjs:
//   0-6   wind, chimes, riser, countdown ticks (4.0 / 4.667 / 5.333)
//   6     impact: firework boom + bell chord; pad, bells, bass begin
//   10    full groove (kick, clap, sleigh bells, celesta melody)
//   24-26 breakdown + riser into the montage
//   26-34 montage groove with hits on every cut
//   34-36 drop-out: sub hit and big chord; 36 drums back
//   38-42 final chorus; 42 last bell chord rings out; fade by 44
(function () {
  const BPM = 120, BEAT = 60 / BPM, BAR = BEAT * 4;
  const N = (name) => {
    const m = name.match(/^([A-G])(#?)(\d)$/);
    const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4));
  };
  const CHORDS = [
    { root: "C2", pad: ["C4", "E4", "G4", "C5"], arp: ["E5", "G5", "C6", "G5"] },
    { root: "A1", pad: ["A3", "C4", "E4", "A4"], arp: ["A5", "E5", "C5", "E5"] },
    { root: "F1", pad: ["F3", "A3", "C4", "F4"], arp: ["F5", "A5", "C6", "A5"] },
    { root: "G1", pad: ["G3", "B3", "D4", "G4"], arp: ["G5", "B5", "D6", "B5"] },
  ];
  const MELODY = [["C6", null, "B5", "G5"], ["A5", null, "G5", "E5"], ["F5", "G5", "A5", "C6"], ["D6", null, "B5", "G5"]];

  window.renderSoundtrack = async function (duration, sampleRate) {
    const ctx = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
    const master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.2;
    master.connect(comp).connect(ctx.destination);
    master.gain.setValueAtTime(0.0001, 0);
    master.gain.exponentialRampToValueAtTime(0.9, 0.8);
    master.gain.setValueAtTime(0.9, duration - 2.2);
    master.gain.linearRampToValueAtTime(0.0001, duration - 0.05);

    const irLen = Math.floor(sampleRate * 2.8);
    const ir = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.2); }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const verbIn = ctx.createGain(); verbIn.gain.value = 0.5;
    verbIn.connect(verb).connect(master);
    const dry = ctx.createGain(); dry.connect(master);
    const send = (node, wet = 0.3) => { node.connect(dry); const g = ctx.createGain(); g.gain.value = wet; node.connect(g).connect(verbIn); };

    const noiseBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const noise = (t, dur, { type = "highpass", f = 6000, q = 0.8, gain = 0.3, attack = 0.002, wet = 0.2, f2 = null, pan = 0 } = {}) => {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.setValueAtTime(f, t); flt.Q.value = q;
      if (f2) flt.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      s.connect(flt).connect(g).connect(p); send(p, wet);
      s.start(t, Math.random()); s.stop(t + dur + 0.05);
    };
    const tone = (t, freq, dur, { type = "sine", gain = 0.2, attack = 0.005, wet = 0.3, pan = 0, detune = 0, glide = null, lp = null } = {}) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
      if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      let node = o.connect(g);
      if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; node = node.connect(f); }
      node.connect(p); send(p, wet);
      o.start(t); o.stop(t + dur + 0.05);
    };
    const bell = (t, freq, dur = 1.6, gain = 0.12, pan = 0, wet = 0.45) =>
      [[1, 1], [2.0, 0.5], [3.01, 0.22], [4.2, 0.12], [5.4, 0.06]].forEach(([m, a]) => tone(t, freq * m, dur / Math.sqrt(m), { gain: gain * a, attack: 0.002, wet, pan }));
    const sleigh = (t, accent = 1, pan = 0) => { for (let k = 0; k < 3; k++) noise(t + k * 0.012, 0.09, { type: "bandpass", f: 7200 + k * 900, q: 6, gain: 0.05 * accent, wet: 0.15, pan }); };
    const kick = (t, gain = 0.9) => { tone(t, 140, 0.35, { gain, attack: 0.001, wet: 0.02, glide: 42 }); noise(t, 0.03, { type: "lowpass", f: 2500, gain: 0.15, wet: 0 }); };
    const clap = (t, gain = 0.28) => { for (let k = 0; k < 3; k++) noise(t + k * 0.011, 0.14, { type: "bandpass", f: 1500, q: 0.9, gain, wet: 0.35 }); };
    const hat = (t, gain = 0.06, open = false) => noise(t, open ? 0.22 : 0.05, { type: "highpass", f: 9000, gain, wet: 0.05 });
    const whoosh = (t, dur = 0.9, gain = 0.22) => noise(t - dur * 0.7, dur, { type: "bandpass", f: 400, f2: 7000, q: 1.2, gain, attack: dur * 0.65, wet: 0.35 });
    const riser = (t0, t1, gain = 0.25) => {
      noise(t0, t1 - t0, { type: "bandpass", f: 300, f2: 9000, q: 2, gain, attack: (t1 - t0) * 0.95, wet: 0.4 });
      tone(t0, 110, t1 - t0, { type: "sawtooth", gain: gain * 0.25, attack: (t1 - t0) * 0.9, glide: 880, lp: 2400, wet: 0.4 });
    };
    const boom = (t, gain = 1) => { tone(t, 70, 2.2, { gain: 0.9 * gain, attack: 0.002, glide: 28, wet: 0.2 }); noise(t, 1.6, { type: "lowpass", f: 900, f2: 120, gain: 0.5 * gain, wet: 0.5 }); noise(t, 2.6, { type: "highpass", f: 5000, gain: 0.12 * gain, wet: 0.6 }); };
    const pad = (t, notes, dur, gain = 0.045) => notes.forEach((n, i) => [-9, 9].forEach((dt) => tone(t, N(n), dur, { type: "sawtooth", gain, attack: 0.5, detune: dt, lp: 1800, wet: 0.55, pan: i % 2 ? 0.35 : -0.35 })));
    const bass = (t, n, dur, gain = 0.32) => { tone(t, N(n), dur, { type: "triangle", gain, attack: 0.01, wet: 0.05 }); tone(t, N(n) / 2, dur, { gain: gain * 0.8, attack: 0.01, wet: 0 }); };

    noise(0, 6.2, { type: "bandpass", f: 500, f2: 1400, q: 0.7, gain: 0.07, attack: 1.8, wet: 0.6 });
    [0.4, 1.3, 1.9, 2.7, 3.2].forEach((t, i) => bell(t, N(["C6", "G6", "E6", "C7", "G6"][i]), 2.4, 0.05, i % 2 ? 0.5 : -0.5, 0.7));
    riser(3.0, 6.0, 0.22);
    [4.0, 4.667, 5.333].forEach((t, i) => { tone(t, 1600 - i * 200, 0.12, { type: "square", gain: 0.06, wet: 0.3 }); tone(t, 55, 0.5, { gain: 0.5, glide: 35, wet: 0.1 }); });
    boom(6.0, 1.1);
    CHORDS[0].pad.forEach((n, i) => bell(6.0 + i * 0.02, N(n) * 2, 3.5, 0.08, i % 2 ? 0.4 : -0.4, 0.6));

    const END = duration - 2;
    for (let bar = 0; 6 + bar * BAR < END; bar++) {
      const t = 6 + bar * BAR;
      const ch = CHORDS[bar % 4];
      const inBreak = t >= 24 && t < 26;
      const dropOut = t >= 34 && t < 36;
      const groove = t >= 10 && !inBreak && !dropOut;
      pad(t, ch.pad, BAR + 0.4, inBreak ? 0.03 : 0.045);
      if (!inBreak) for (let b = 0; b < 4; b++) bass(t + b * BEAT, ch.root, BEAT * (b % 2 ? 0.45 : 0.9), dropOut ? 0.18 : 0.3);
      const div = groove ? 16 : 8;
      for (let k = 0; k < div; k++) if (!inBreak) sleigh(t + (k * BAR) / div, k % (div / 4) === 0 ? 1.4 : 0.8, k % 2 ? 0.3 : -0.3);
      if (!dropOut) ch.arp.concat(ch.arp).forEach((n, k) => bell(t + (k * BEAT) / 2, N(n), 0.9, inBreak ? 0.04 : 0.06, k % 2 ? 0.35 : -0.35, 0.4));
      if (groove && t >= 14) MELODY[bar % 4].forEach((n, k) => n && bell(t + k * BEAT, N(n), 1.4, 0.085, 0, 0.5));
      if (groove) for (let b = 0; b < 4; b++) { kick(t + b * BEAT, b === 0 ? 0.95 : 0.8); if (b % 2) clap(t + b * BEAT); hat(t + b * BEAT + BEAT / 2, 0.07, b === 3); }
    }
    riser(24.0, 26.0, 0.2);
    boom(26.0, 0.7);
    [26, 27, 28, 29, 30, 30.5, 31, 31.5, 32, 32.5].forEach((t) => { tone(t, 2200, 0.08, { type: "triangle", gain: 0.05, wet: 0.2 }); whoosh(t, 0.35, 0.08); });
    boom(34.0, 0.9);
    CHORDS[2].pad.forEach((n, i) => bell(34.0 + i * 0.03, N(n) * 2, 3.8, 0.09, i % 2 ? 0.4 : -0.4, 0.6));
    for (let k = 0; k < 8; k++) tone(35.0 + k * 0.125, 180 - k * 12, 0.12, { gain: 0.35, glide: 60, wet: 0.1 });
    [10, 14, 20, 24, 38].forEach((t) => whoosh(t, 0.9, 0.2));
    for (let k = 0; k < 14; k++) bell(14.6 + k * 0.035, N("C6") * Math.pow(2, k / 7), 0.8, 0.045, k / 7 - 1, 0.6);
    for (let i = 0; i < 5; i++) tone(20.9 + i * 0.5, 1800, 0.06, { type: "triangle", gain: 0.06, wet: 0.2 });
    ["C5", "E5", "G5", "C6", "E6"].forEach((n, i) => bell(42.0 + i * 0.04, N(n), 3.2, 0.1, i % 2 ? 0.4 : -0.4, 0.7));
    boom(42.0, 0.5);
    return await ctx.startRendering();
  };
})();
