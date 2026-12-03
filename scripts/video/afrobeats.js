// Original afrobeats score for the action cut (action.mjs --score afrobeats),
// synthesised offline: no samples, nothing licensed. Same 112.5 BPM grid and
// cue sheet as amapiano.js, so every cut still lands on a beat.
//   bars 0-2   cold open: filtered guitar, word hits on every beat, countdown
//   2.75-3     silence + reverse swell, then THE DROP at bar 3 (6.4 s)
//   bars 3-10  full groove: bounce kick, shekere, rims, congas, highlife guitar, sub
//   bar 11     breakdown: drums under a closing low-pass, riser back up
//   bars 12-15 montage: groove + whoosh on every cut; tape stop on the last beat
//   bar 16     drums out: talking drum and sub hits under "Nobody builds websites…"
//   bars 17-19 groove back with the marimba hook; bar 20 final hit and tail
(function () {
  const BEAT = 32 / 60, STEP = BEAT / 4, BAR = BEAT * 4;
  const at = (bar, step = 0) => bar * BAR + step * STEP;
  const hz = (name) => {
    const m = name.match(/^([A-G])(b|#)?(\d)$/);
    const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4));
  };
  // Dbmaj7 | Eb | Cm7 | Fm7 (IV V iii vi in Ab): warm and lifted.
  const PROG = [
    { bass: ["Db2", "Ab1", "C2"], keys: ["F3", "Ab3", "C4", "Eb4"], gtr: ["Ab4", "C5", "F5", "Eb5", "C5", "Ab4", "F4", "Ab4"] },
    { bass: ["Eb2", "Bb1", "Db2"], keys: ["G3", "Bb3", "Eb4", "F4"], gtr: ["Bb4", "Eb5", "G5", "F5", "Eb5", "Bb4", "G4", "Bb4"] },
    { bass: ["C2", "G1", "Bb1"], keys: ["Eb3", "G3", "Bb3", "D4"], gtr: ["G4", "Bb4", "Eb5", "D5", "Bb4", "G4", "Eb4", "G4"] },
    { bass: ["F1", "C2", "Eb2"], keys: ["Ab3", "C4", "Eb4", "G4"], gtr: ["Ab4", "C5", "Eb5", "G5", "Eb5", "C5", "Ab4", "C5"] },
  ];
  const KICK = [0, 6, 8, 11];
  const RIM = [3, 6, 10, 13];
  const BASS = [[0, 0, 3], [3, 0, 2], [6, 1, 2], [8, 0, 2], [11, 2, 2], [14, 0, 2]];
  const GTR = [0, 2, 3, 5, 7, 8, 10, 12];
  const CONGA = [[2, "lo"], [5, "hi"], [7, "hi"], [10, "lo"], [13, "hi"], [15, "mute"]];
  const HOOK = [["Eb5", 0, 2], ["F5", 2, 1], ["Ab5", 3, 3], ["F5", 6, 2], ["Eb5", 8, 2], ["C5", 10, 2], ["Eb5", 12, 4]];

  window.renderSoundtrack = async function (duration, sampleRate) {
    const ctx = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = 0.001; limiter.release.value = 0.08;
    const master = ctx.createGain();
    master.connect(comp).connect(limiter).connect(ctx.destination);
    master.gain.setValueAtTime(1, 0);
    master.gain.setValueAtTime(1, duration - 1.6);
    master.gain.linearRampToValueAtTime(0.0001, duration - 0.02);

    const irLen = Math.floor(sampleRate * 2.0);
    const ir = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.8); }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const verbIn = ctx.createGain(); verbIn.gain.value = 0.42; verbIn.connect(verb).connect(master);

    const busFilter = ctx.createBiquadFilter(); busFilter.type = "lowpass"; busFilter.frequency.value = 18000; busFilter.Q.value = 0.9;
    const busGain = ctx.createGain(); busFilter.connect(busGain).connect(master);
    const drum = busFilter;
    const out = (node, wet, bus = master) => { node.connect(bus); if (wet) { const g = ctx.createGain(); g.gain.value = wet; node.connect(g).connect(verbIn); } };

    const noiseBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const env = (g, t, peak, attack, dur, hold = 0) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      if (hold) g.gain.setValueAtTime(peak, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    };
    const noise = (t, dur, { type = "highpass", f = 6000, q = 0.8, gain = 0.3, attack = 0.002, wet = 0.1, f2 = null, pan = 0, bus = master } = {}) => {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.setValueAtTime(f, t); flt.Q.value = q;
      if (f2) flt.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = ctx.createGain(); env(g, t, gain, attack, dur);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      s.connect(flt).connect(g).connect(p); out(p, wet, bus);
      s.start(t, Math.random()); s.stop(t + dur + 0.05);
    };
    const tone = (t, freq, dur, { type = "sine", gain = 0.2, attack = 0.004, wet = 0.15, pan = 0, detune = 0, glide = null, glideAt = 0, lp = null, bus = master, hold = 0 } = {}) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
      if (glide) { o.frequency.setValueAtTime(freq, t + glideAt); o.frequency.exponentialRampToValueAtTime(glide, t + dur); }
      const g = ctx.createGain(); env(g, t, gain, attack, dur, hold);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      let node = o.connect(g);
      if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; node = node.connect(f); }
      node.connect(p); out(p, wet, bus);
      o.start(t); o.stop(t + dur + 0.05);
    };

    // Drums
    const kick = (t, gain = 0.85) => { tone(t, 128, 0.32, { gain, attack: 0.001, wet: 0, glide: 46, bus: drum }); noise(t, 0.014, { type: "lowpass", f: 3500, gain: 0.16, wet: 0, bus: drum }); };
    const clap = (t, gain = 0.24) => { for (let k = 0; k < 4; k++) noise(t + k * 0.008, 0.15, { type: "bandpass", f: 1500, q: 1.1, gain: gain * (k === 3 ? 1 : 0.55), wet: 0.3, bus: drum }); tone(t, 210, 0.08, { gain: gain * 0.5, glide: 160, wet: 0.1, bus: drum }); };
    const rim = (t, gain = 0.12, pan = 0.25) => { tone(t, 1720, 0.035, { type: "square", gain: gain * 0.5, attack: 0.0005, wet: 0.08, pan, lp: 5000, bus: drum }); noise(t, 0.025, { type: "bandpass", f: 3300, q: 4, gain, wet: 0.08, pan, bus: drum }); };
    const shekere = (t, gain, pan) => noise(t, 0.07, { type: "bandpass", f: 6800, q: 1.2, gain, attack: 0.018, wet: 0.04, pan, bus: drum });
    const hat = (t, gain = 0.045, open = false) => noise(t, open ? 0.2 : 0.04, { type: "highpass", f: 9000, gain, wet: 0.04, pan: -0.15, bus: drum });
    const conga = (t, kind, pan = 0.35) => {
      const f = kind === "hi" ? 330 : kind === "lo" ? 220 : 300;
      const d = kind === "mute" ? 0.06 : 0.22;
      tone(t, f * 1.35, d, { gain: 0.2, attack: 0.001, glide: f, glideAt: 0, wet: 0.12, pan, bus: drum });
      noise(t, 0.02, { type: "bandpass", f: kind === "mute" ? 2400 : 1600, q: 2, gain: 0.1, wet: 0.05, pan, bus: drum });
    };
    const talking = (t, f0, f1, dur = 0.32, gain = 0.28) => { tone(t, f0, dur, { gain, attack: 0.004, glide: f1, glideAt: dur * 0.2, wet: 0.25, pan: -0.2 }); noise(t, 0.015, { type: "bandpass", f: 1200, q: 2, gain: 0.08 }); };
    // Melodic
    const sub = (t, n, dur, gain = 0.42, slide = null) => { tone(t, hz(n), dur, { gain, attack: 0.006, wet: 0, glide: slide ? hz(slide) : null, glideAt: dur * 0.6, bus: drum }); tone(t, hz(n) * 2, dur * 0.7, { type: "triangle", gain: gain * 0.22, attack: 0.006, wet: 0, lp: 900, bus: drum }); };
    const pluck = (t, n, gain = 0.07, pan = 0.3, bus = drum) => {
      const f = hz(n);
      [["sawtooth", 1, 1], ["triangle", 2, 0.35]].forEach(([type, m, a]) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * m;
        const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.2); lp.Q.value = 3;
        const g = ctx.createGain(); env(g, t, gain * a, 0.002, 0.34);
        const p = ctx.createStereoPanner(); p.pan.value = pan;
        o.connect(lp).connect(g).connect(p); out(p, 0.22, bus);
        o.start(t); o.stop(t + 0.4);
      });
    };
    const key = (t, n, dur, gain, bus = master, lp = 2600) => { const f = hz(n); [[1, 1], [2, 0.22], [4, 0.05]].forEach(([m, a], i) => tone(t, f * m, dur / (i + 1), { type: i ? "sine" : "triangle", gain: gain * a, attack: 0.006, wet: 0.3, lp, bus })); };
    const chord = (t, notes, dur, gain = 0.05, bus = master, lp = 2600) => notes.forEach((n, i) => key(t + i * 0.007, n, dur, gain, bus, lp));
    const pad = (t, notes, dur, gain = 0.014) => notes.forEach((n, i) => [-9, 9].forEach((dt) => tone(t, hz(n), dur, { type: "sawtooth", gain, attack: 0.5, detune: dt, lp: 1600, wet: 0.5, pan: i % 2 ? 0.4 : -0.4 })));
    const marimba = (t, n, dur, gain = 0.12) => { const f = hz(n); tone(t, f, Math.min(dur, 0.7), { gain, attack: 0.002, wet: 0.3, pan: 0.15 }); tone(t, f * 4, 0.12, { gain: gain * 0.35, attack: 0.001, wet: 0.2, pan: 0.15 }); tone(t, f * 10, 0.03, { gain: gain * 0.15, attack: 0.001, wet: 0.1 }); };

    // Trailer FX
    const boom = (t, gain = 1) => { tone(t, 62, 2.4, { gain: 0.95 * gain, attack: 0.002, glide: 26, wet: 0.15 }); noise(t, 1.4, { type: "lowpass", f: 1200, f2: 90, gain: 0.55 * gain, wet: 0.5 }); noise(t, 0.08, { type: "highpass", f: 2000, gain: 0.35 * gain, wet: 0.3 }); };
    const hit = (t, gain = 0.7) => {
      boom(t, gain * 0.7);
      ["Ab1", "Eb2", "Ab2", "C3", "Eb3"].forEach((n, i) => [-12, 0, 12].forEach((dt) => tone(t, hz(n), 1.1, { type: "sawtooth", gain: gain * 0.05, attack: 0.01, detune: dt, lp: 900, wet: 0.35, pan: i % 2 ? 0.3 : -0.3 })));
      for (let k = 0; k < 3; k++) noise(t + k * 0.01, 0.25, { type: "bandpass", f: 1800, q: 0.8, gain: gain * 0.25, wet: 0.5 });
    };
    const riser = (t0, t1, gain = 0.22) => {
      noise(t0, t1 - t0, { type: "bandpass", f: 300, f2: 11000, q: 2.4, gain, attack: (t1 - t0) * 0.96, wet: 0.35 });
      [0, 7].forEach((st) => tone(t0, 110 * Math.pow(2, st / 12), t1 - t0, { type: "sawtooth", gain: gain * 0.18, attack: (t1 - t0) * 0.92, glide: 880 * Math.pow(2, st / 12), lp: 3000, wet: 0.35 }));
    };
    const reverse = (t1, len = 1.2, gain = 0.25) => noise(t1 - len, len, { type: "highpass", f: 3500, gain, attack: len * 0.98, wet: 0.6 });
    const whoosh = (t, gain = 0.15, pan = 0) => noise(t - 0.22, 0.34, { type: "bandpass", f: 500, f2: 6000, q: 1.3, gain, attack: 0.2, wet: 0.25, pan });
    const roll = (t0, t1, gain = 0.12) => { for (let t = t0; t < t1;) { const u = (t - t0) / (t1 - t0); noise(t, 0.08, { type: "bandpass", f: 1900, q: 0.9, gain: gain * (0.4 + u), wet: 0.2 }); t += u < 0.5 ? STEP : STEP / 2; } };
    const glitch = (t, gain = 0.1) => { for (let k = 0; k < 6; k++) tone(t + k * 0.028, 1200 + ((k * 733) % 2400), 0.025, { type: "square", gain, attack: 0.001, wet: 0.05, pan: k % 2 ? 0.6 : -0.6 }); };
    const tapeStop = (t, dur) => {
      PROG[3].keys.forEach((n) => tone(t, hz(n), dur, { type: "triangle", gain: 0.06, glide: hz(n) * 0.25, wet: 0.2 }));
      tone(t, hz("F2"), dur, { type: "triangle", gain: 0.45, glide: 22, wet: 0.05 });
      busGain.gain.setValueAtTime(1, t); busGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);
      busGain.gain.setValueAtTime(1, t + dur + 0.01);
    };

    // ── Cold open (bars 0-2) ──
    tone(0, hz("Ab1"), 6.2, { type: "sawtooth", gain: 0.05, attack: 1.8, lp: 260, wet: 0.3 });
    for (let s = 0; s < 16; s++) if (GTR.includes(s % 16)) { const g = ctx.createBiquadFilter(); g.type = "lowpass"; g.frequency.value = 900; g.connect(master); pluck(at(0, s), PROG[0].gtr[GTR.indexOf(s)], 0.06, 0.2, g); }
    reverse(at(1), 1.6, 0.28);
    for (let b = 0; b < 4; b++) { const t = at(1, b * 4); hit(t, b === 3 ? 0.85 : 0.6); glitch(t + 0.02, 0.05); talking(t + STEP * 2, 240, 320 + b * 40, 0.2, 0.18); }
    for (let s = 0; s < 16; s++) shekere(at(1, s) + (s % 2 ? 0.03 : 0), s % 4 === 2 ? 0.05 : 0.025, s % 2 ? 0.4 : -0.4);
    riser(at(1), at(2, 12), 0.2);
    [0, 4, 8].forEach((s, i) => { const t = at(2, s); hit(t, 0.75 + i * 0.1); talking(t, 200 + i * 30, 360 + i * 40, 0.3, 0.3); });
    roll(at(2, 8), at(2, 12), 0.13);
    reverse(at(3), 0.55, 0.32);

    // ── Grooves ──
    const grooveBars = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19];
    for (const bar of grooveBars) {
      const ch = PROG[bar % 4], t0 = at(bar), last = bar >= 17, montage = bar >= 12 && bar <= 15;
      const cut = (s) => bar === 15 && s >= 12;
      KICK.forEach((s) => !cut(s) && kick(at(bar, s), s === 0 ? 0.88 : 0.72));
      [4, 12].forEach((s) => !cut(s) && clap(at(bar, s)));
      RIM.forEach((s, i) => !cut(s) && rim(at(bar, s), i % 2 ? 0.1 : 0.13, i % 2 ? -0.3 : 0.3));
      for (let s = 0; s < 16; s++) if (!cut(s)) shekere(at(bar, s) + (s % 2 ? 0.03 : 0), s % 4 === 2 ? 0.06 : 0.03, s % 2 ? 0.45 : -0.45);
      for (let s = 0; s < 16; s += 2) if (!cut(s)) hat(at(bar, s), 0.035, s % 8 === 6);
      CONGA.forEach(([s, k], i) => !cut(s) && conga(at(bar, s), k, i % 2 ? 0.4 : -0.1));
      BASS.forEach(([s, n, len]) => !cut(s) && sub(at(bar, s), ch.bass[n], len * STEP * 1.1, 0.42, s === 14 && bar % 2 ? ch.bass[1] : null));
      GTR.forEach((s, i) => !cut(s) && pluck(at(bar, s) + (s % 2 ? 0.02 : 0), ch.gtr[i], 0.065, i % 2 ? 0.35 : 0.15));
      [0, 6, 10].forEach((s) => !cut(s) && chord(at(bar, s), ch.keys, s === 0 ? 0.8 : 0.3, s === 0 ? 0.045 : 0.032, drum));
      pad(t0, ch.keys, BAR + 0.2, last ? 0.016 : 0.012);
      if (bar % 2 === 1 && !cut(14)) talking(at(bar, 14), 230, 340, 0.24, 0.16);
      if (montage) for (let b = 0; b < 4; b++) whoosh(at(bar, b * 4), 0.15, b % 2 ? 0.5 : -0.5);
      if (last || (bar >= 5 && bar <= 6)) HOOK.forEach(([n, s, len]) => marimba(at(bar, s), n, len * STEP, last ? 0.12 : 0.08));
      if (bar >= 5) for (let s = 1; s < 16; s += 4) noise(at(bar, s), 0.08, { type: "bandpass", f: 7600, q: 7, gain: 0.025, wet: 0.12, pan: 0.4, bus: drum });
    }
    // Section accents
    boom(at(3), 1.15); hit(at(3), 0.8);
    [at(3, 8), at(4), at(4, 8)].forEach((t) => noise(t, 1.2, { type: "highpass", f: 4000, gain: 0.1, wet: 0.6 }));
    reverse(at(5), 0.9, 0.2); hit(at(5), 0.45);
    reverse(at(6), 0.9, 0.22); hit(at(6), 0.6);
    riser(at(7), at(7, 4), 0.16); boom(at(7, 4), 0.9); hit(at(7, 4), 0.6);
    [at(8), at(8, 4), at(8, 8)].forEach((t) => { hit(t, 0.4); glitch(t, 0.06); });
    hit(at(9), 0.5);
    for (let i = 0; i < 5; i++) { const t = at(9, 4 + i * 4); noise(t + STEP * 2, 0.12, { type: "bandpass", f: 3000, f2: 800, q: 2, gain: 0.12, wet: 0.2 }); }
    busFilter.frequency.setValueAtTime(18000, at(11)); busFilter.frequency.exponentialRampToValueAtTime(380, at(11, 1));
    busFilter.frequency.setValueAtTime(380, at(11, 4)); busFilter.frequency.exponentialRampToValueAtTime(18000, at(12) - 0.02);
    riser(at(11), at(12), 0.24); reverse(at(12), 1.0, 0.3);
    boom(at(12), 1.0); hit(at(12), 0.7);
    hit(at(14, 12), 0.5);
    tapeStop(at(15, 12), BEAT);
    [0, 4, 8].forEach((s, i) => { const t = at(16, s); boom(t, 0.55 + i * 0.1); chord(t, PROG[i].keys, 0.5, 0.055); talking(t + STEP * 2, 220 + i * 25, 330 + i * 35, 0.28, 0.26); });
    riser(at(16, 8), at(16, 12), 0.2);
    hit(at(16, 12), 1.0); boom(at(16, 12), 1.2);
    chord(at(16, 12), ["Ab2", "Eb3", "C4", "Eb4", "G4", "Bb4"], 2.0, 0.055);
    reverse(at(17), 0.5, 0.25);
    boom(at(17), 0.9);
    hit(at(18), 0.8); boom(at(18), 0.8);
    hit(at(20), 1.0); boom(at(20), 1.2);
    chord(at(20), ["Db3", "Ab3", "C4", "F4", "Ab4"], 2.2, 0.06);
    sub(at(20), "Db2", 1.4, 0.5, "Db1");
    ["Ab5", "C6", "Eb6", "F6", "Ab6"].forEach((n, i) => marimba(at(20) + i * 0.06, n, 0.8, 0.07));
    return await ctx.startRendering();
  };
})();
