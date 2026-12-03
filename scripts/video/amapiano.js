// Original amapiano score for the action cut (action.mjs), synthesised offline:
// no samples, nothing licensed. 112.5 BPM so one beat is exactly 16 frames at
// 30 fps and every cut in the video lands on the grid. Bar = 2.1333 s.
//   bars 0-2   cold open: drone, filtered keys, word hits on every beat, countdown
//   2.75-3     silence + reverse swell, then THE DROP at bar 3 (6.4 s)
//   bars 3-10  full groove: log drum, kick, shakers, clap, keys, tresillo perc
//   bar 11     breakdown: drums under a closing low-pass, riser back up
//   bars 12-15 montage: groove + a whoosh on every cut; tape stop on the last beat
//   bar 16     drums out: keys and sub hits under "Nobody builds websites…"
//   bars 17-19 groove back with the lead hook; bar 20 final hit and tail
(function () {
  const BEAT = 32 / 60, STEP = BEAT / 4, BAR = BEAT * 4;
  const at = (bar, step = 0) => bar * BAR + step * STEP;
  const hz = (name) => {
    const m = name.match(/^([A-G])(b|#)?(\d)$/);
    const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4));
  };
  // Fm9 | Dbmaj9 | Bbm9 | Eb9sus: rootless voicings, log drum on the roots.
  const PROG = [
    { root: "F2", fifth: "C3", low: "Eb2", keys: ["Ab3", "C4", "Eb4", "G4"] },
    { root: "Db2", fifth: "Ab2", low: "C2", keys: ["F3", "Ab3", "C4", "Eb4"] },
    { root: "Bb1", fifth: "F2", low: "Ab1", keys: ["Db4", "F4", "Ab4", "C5"] },
    { root: "Eb2", fifth: "Bb2", low: "Db2", keys: ["G3", "Bb3", "Db4", "F4"] },
  ];
  // Log drum: [step, which note, length in steps, slide down?]
  const LOG = [[0, "root", 3], [3, "root", 3], [6, "fifth", 2], [8, "root", 2], [10, "low", 1], [11, "root", 3], [14, "fifth", 2, true]];
  const LOG_B = [[0, "root", 2], [2, "root", 1], [3, "fifth", 3], [6, "root", 4], [10, "low", 2], [12, "root", 2], [14, "root", 2, true]];
  const STABS = [0, 3, 6, 10, 12];
  const HOOK = [["C5", 0, 2], ["Eb5", 3, 2], ["F5", 6, 3], ["Ab5", 10, 2], ["G5", 12, 4]];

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

    const irLen = Math.floor(sampleRate * 2.2);
    const ir = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.6); }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const verbIn = ctx.createGain(); verbIn.gain.value = 0.45; verbIn.connect(verb).connect(master);

    // Groove instruments go through one bus so the breakdown and tape stop can
    // filter and duck them together.
    const busFilter = ctx.createBiquadFilter(); busFilter.type = "lowpass"; busFilter.frequency.value = 18000; busFilter.Q.value = 0.9;
    const busGain = ctx.createGain(); busFilter.connect(busGain).connect(master);
    const drum = busFilter;
    const out = (node, wet, bus = master) => { node.connect(bus); if (wet) { const g = ctx.createGain(); g.gain.value = wet; node.connect(g).connect(verbIn); } };

    const noiseBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const shaper = ctx.createWaveShaper();
    { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(x * 2.6); } shaper.curve = c; }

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

    // The log drum: a pitched, saturated knock with a fast downward pitch blip.
    const logdrum = (t, freq, dur, gain = 0.5, slide = false) => {
      const o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(freq * 1.9, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.03);
      if (slide) { o.frequency.setValueAtTime(freq, t + dur * 0.35); o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur); }
      const o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.setValueAtTime(freq * 2, t); o2.frequency.exponentialRampToValueAtTime(freq, t + 0.02);
      if (slide) { o2.frequency.setValueAtTime(freq, t + dur * 0.35); o2.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur); }
      const pre = ctx.createGain(); pre.gain.value = 1.2;
      const sh = ctx.createWaveShaper(); sh.curve = shaper.curve;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(420, t + dur); lp.Q.value = 2.2;
      const g = ctx.createGain(); env(g, t, gain, 0.003, dur, dur * 0.35);
      const mix2 = ctx.createGain(); mix2.gain.value = 0.35;
      o.connect(pre); o2.connect(mix2).connect(pre);
      pre.connect(sh).connect(lp).connect(g); out(g, 0.04, drum);
      o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
      noise(t, 0.018, { type: "bandpass", f: 2200, q: 1.5, gain: gain * 0.35, wet: 0, bus: drum });
    };
    const kick = (t, gain = 0.75, bus = drum) => { tone(t, 115, 0.42, { gain, attack: 0.001, wet: 0, glide: 44, bus }); noise(t, 0.012, { type: "lowpass", f: 3000, gain: 0.12, wet: 0, bus }); };
    const clap = (t, gain = 0.22) => { for (let k = 0; k < 4; k++) noise(t + k * 0.009, 0.16, { type: "bandpass", f: 1350, q: 1.1, gain: gain * (k === 3 ? 1 : 0.6), wet: 0.32, bus: drum }); };
    const shaker = (t, gain, pan) => noise(t, 0.055, { type: "bandpass", f: 8200, q: 1.6, gain, attack: 0.012, wet: 0.03, pan, bus: drum });
    const hat = (t, gain = 0.05) => noise(t, 0.24, { type: "highpass", f: 8500, gain, wet: 0.06, pan: 0.15, bus: drum });
    const wood = (t, gain = 0.11, pan = -0.3) => { tone(t, 980, 0.07, { gain, attack: 0.001, wet: 0.12, pan, bus: drum }); noise(t, 0.03, { type: "bandpass", f: 1900, q: 5, gain: gain * 0.6, wet: 0.1, pan, bus: drum }); };
    const sleigh = (t, gain = 0.03) => { for (let k = 0; k < 3; k++) noise(t + k * 0.011, 0.08, { type: "bandpass", f: 7600 + k * 800, q: 7, gain, wet: 0.12, pan: 0.4, bus: drum }); };
    const key = (t, n, dur, gain, bus = master, lp = 3200) => {
      const f = hz(n);
      [[1, 1], [2, 0.28], [3, 0.08]].forEach(([m, a], i) => tone(t, f * m, dur / (i + 1), { type: i ? "sine" : "triangle", gain: gain * a, attack: 0.004, wet: 0.28, lp, bus, pan: (hz(n) % 3) / 3 - 0.33 }));
    };
    const chord = (t, notes, dur, gain = 0.06, bus = master, lp = 3200) => notes.forEach((n, i) => key(t + i * 0.006, n, dur, gain, bus, lp));
    const pad = (t, notes, dur, gain = 0.018) => notes.forEach((n, i) => [-8, 8].forEach((dt) => tone(t, hz(n), dur, { type: "sawtooth", gain, attack: 0.6, detune: dt, lp: 1500, wet: 0.5, pan: i % 2 ? 0.4 : -0.4 })));
    const lead = (t, n, dur, gain = 0.07) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(hz(n), t);
      const vib = ctx.createOscillator(); vib.frequency.value = 5.5; const vg = ctx.createGain(); vg.gain.value = hz(n) * 0.012; vib.connect(vg).connect(o.frequency);
      const o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.value = hz(n) * 2; const g2 = ctx.createGain(); g2.gain.value = 0.18;
      const g = ctx.createGain(); env(g, t, gain, 0.03, dur, dur * 0.5);
      o.connect(g); o2.connect(g2).connect(g); out(g, 0.4);
      [o, o2, vib].forEach((x) => { x.start(t); x.stop(t + dur + 0.05); });
    };

    // Trailer FX
    const boom = (t, gain = 1) => { tone(t, 62, 2.4, { gain: 0.95 * gain, attack: 0.002, glide: 26, wet: 0.15 }); noise(t, 1.4, { type: "lowpass", f: 1200, f2: 90, gain: 0.55 * gain, wet: 0.5 }); noise(t, 0.08, { type: "highpass", f: 2000, gain: 0.35 * gain, wet: 0.3 }); };
    const hit = (t, gain = 0.7) => {
      boom(t, gain * 0.7);
      ["F1", "C2", "F2", "Ab2", "C3"].forEach((n, i) => [-12, 0, 12].forEach((dt) => tone(t, hz(n), 1.1, { type: "sawtooth", gain: gain * 0.05, attack: 0.01, detune: dt, lp: 900, wet: 0.35, pan: i % 2 ? 0.3 : -0.3 })));
      for (let k = 0; k < 3; k++) noise(t + k * 0.01, 0.25, { type: "bandpass", f: 1800, q: 0.8, gain: gain * 0.25, wet: 0.5 });
    };
    const riser = (t0, t1, gain = 0.22) => {
      noise(t0, t1 - t0, { type: "bandpass", f: 300, f2: 11000, q: 2.4, gain, attack: (t1 - t0) * 0.96, wet: 0.35 });
      [0, 7].forEach((st) => tone(t0, 110 * Math.pow(2, st / 12), t1 - t0, { type: "sawtooth", gain: gain * 0.18, attack: (t1 - t0) * 0.92, glide: 880 * Math.pow(2, st / 12), lp: 3000, wet: 0.35 }));
    };
    const reverse = (t1, len = 1.2, gain = 0.25) => noise(t1 - len, len, { type: "highpass", f: 3500, gain, attack: len * 0.98, wet: 0.6 });
    const whoosh = (t, gain = 0.16, pan = 0) => noise(t - 0.22, 0.34, { type: "bandpass", f: 500, f2: 6000, q: 1.3, gain, attack: 0.2, wet: 0.25, pan });
    const snareRoll = (t0, t1, gain = 0.12) => { let k = 0; for (let t = t0; t < t1; k++) { const u = (t - t0) / (t1 - t0); noise(t, 0.08, { type: "bandpass", f: 1900, q: 0.9, gain: gain * (0.4 + u), wet: 0.2, bus: master }); t += u < 0.5 ? STEP : STEP / 2; } };
    const glitch = (t, gain = 0.12) => { for (let k = 0; k < 6; k++) tone(t + k * 0.028, 1200 + ((k * 733) % 2400), 0.025, { type: "square", gain, attack: 0.001, wet: 0.05, pan: k % 2 ? 0.6 : -0.6 }); };
    const tapeStop = (t, dur) => {
      PROG[3].keys.forEach((n) => tone(t, hz(n), dur, { type: "triangle", gain: 0.06, glide: hz(n) * 0.25, wet: 0.2 }));
      tone(t, hz("Eb2"), dur, { type: "triangle", gain: 0.45, glide: 22, wet: 0.05 });
      busGain.gain.setValueAtTime(1, t); busGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);
      busGain.gain.setValueAtTime(1, t + dur + 0.01);
    };

    // ── Cold open (bars 0-2) ──
    tone(0, hz("F1"), 6.2, { type: "sawtooth", gain: 0.05, attack: 1.8, lp: 260, wet: 0.3 });
    noise(0, 2.2, { type: "bandpass", f: 400, f2: 1800, q: 0.8, gain: 0.06, attack: 1.6, wet: 0.6 });
    chord(0.05, PROG[0].keys, 2.0, 0.05, master, 700);
    reverse(at(1), 1.6, 0.28);
    for (let b = 0; b < 4; b++) { const t = at(1, b * 4); hit(t, b === 3 ? 0.85 : 0.6); glitch(t + 0.02, 0.05); }
    for (let s = 0; s < 16; s++) shaker(at(1, s) + (s % 2 ? 0.035 : 0), s % 4 === 2 ? 0.05 : 0.025, s % 2 ? 0.4 : -0.4);
    riser(at(1), at(2, 12), 0.2);
    [0, 4, 8].forEach((s, i) => { const t = at(2, s); hit(t, 0.75 + i * 0.1); logdrum(t, hz(PROG[i].root) * 2, 0.4, 0.4); });
    snareRoll(at(2, 8), at(2, 12), 0.13);
    reverse(at(3), 0.55, 0.32);

    // ── Grooves ──
    const grooveBars = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19];
    for (const bar of grooveBars) {
      const ch = PROG[bar % 4], t0 = at(bar), montage = bar >= 12 && bar <= 15, last = bar >= 17;
      const pattern = bar % 2 ? LOG_B : LOG;
      for (const [s, which, len, slide] of pattern) {
        if (bar === 15 && s >= 12) continue;
        logdrum(at(bar, s), hz(ch[which]) * 2, len * STEP * 1.05, 0.5, !!slide);
      }
      for (let b = 0; b < 4; b++) { if (bar === 15 && b === 3) break; kick(at(bar, b * 4), b ? 0.62 : 0.72); if (b % 2) clap(at(bar, b * 4)); }
      for (let s = 0; s < 16; s++) { if (bar === 15 && s >= 12) break; shaker(at(bar, s) + (s % 2 ? 0.035 : 0), s % 4 === 2 ? 0.06 : 0.03, s % 2 ? 0.45 : -0.45); }
      [2, 6, 10, 14].forEach((s) => !(bar === 15 && s >= 12) && hat(at(bar, s), 0.035));
      [0, 3, 6, 10, 12].forEach((s, i) => !(bar === 15 && s >= 12) && wood(at(bar, s), i % 2 ? 0.07 : 0.1, i % 2 ? 0.35 : -0.35));
      STABS.forEach((s) => !(bar === 15 && s >= 12) && chord(at(bar, s), ch.keys, s === 0 ? 0.9 : 0.32, s === 0 ? 0.055 : 0.04, drum));
      pad(t0, ch.keys, BAR + 0.2, last ? 0.016 : 0.012);
      if (bar >= 5 || last) for (let s = 0; s < 16; s += 2) sleigh(at(bar, s) + 0.035, s % 4 ? 0.02 : 0.03);
      if (montage) for (let b = 0; b < 4; b++) whoosh(at(bar, b * 4), 0.15, b % 2 ? 0.5 : -0.5);
      if (last) HOOK.forEach(([n, s, len]) => lead(at(bar, s), n, len * STEP * 1.2, 0.06));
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
    // Breakdown (bar 11): close the low-pass, then open it back up into the montage
    busFilter.frequency.setValueAtTime(18000, at(11)); busFilter.frequency.exponentialRampToValueAtTime(380, at(11, 1));
    busFilter.frequency.setValueAtTime(380, at(11, 4)); busFilter.frequency.exponentialRampToValueAtTime(18000, at(12) - 0.02);
    riser(at(11), at(12), 0.24); reverse(at(12), 1.0, 0.3);
    boom(at(12), 1.0); hit(at(12), 0.7);
    // Wall + tape stop
    hit(at(14, 12), 0.5);
    tapeStop(at(15, 12), BEAT);
    // Drums out (bar 16): keys and sub hits under the words
    [0, 4, 8].forEach((s, i) => { const t = at(16, s); boom(t, 0.55 + i * 0.1); chord(t, PROG[i].keys, 0.5, 0.06); });
    riser(at(16, 8), at(16, 12), 0.2);
    hit(at(16, 12), 1.0); boom(at(16, 12), 1.2);
    chord(at(16, 12), ["F3", "Ab3", "C4", "Eb4", "G4"], 2.0, 0.06);
    reverse(at(17), 0.5, 0.25);
    boom(at(17), 0.9);
    // CTA
    hit(at(18), 0.8); boom(at(18), 0.8);
    [at(18, 4), at(18, 8), at(18, 12), at(19)].forEach((t, i) => noise(t, 0.6, { type: "bandpass", f: 5200 + i * 600, q: 8, gain: 0.05, wet: 0.6 }));
    // Final hit (bar 20) and tail
    hit(at(20), 1.0); boom(at(20), 1.2);
    chord(at(20), ["F2", "C3", "Ab3", "C4", "Eb4", "G4"], 2.2, 0.065);
    logdrum(at(20), hz("F2") * 2, 1.4, 0.55, true);
    ["C6", "Eb6", "F6", "Ab6", "C7"].forEach((n, i) => tone(at(20) + i * 0.05, hz(n), 1.8, { gain: 0.03, wet: 0.7, pan: i % 2 ? 0.4 : -0.4 }));
    return await ctx.startRendering();
  };
})();
