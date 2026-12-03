// Original kwaito score for the 60 s action cut (action.mjs), synthesised
// offline: no samples, nothing licensed. 100 BPM, so one beat is exactly 18
// frames at 30 fps; 25 bars = 60 s. Written in the feel-good classic kwaito
// style (late-90s/2000s township sound): a rubbery bubble bass with octave
// pops, offbeat organ skanks and open hats, a flute-like synth lead answered
// by marimba, pantsula whistles and crowd shouts. Cue sheet (bars):
//   0-1 hook: filtered organ + bass tease     2 word hits      3 countdown, gap
//   4 THE DROP; groove 4-11 (gifts, prices)    12 breakdown, riser
//   13-17 montage (whoosh every cut)           18-19 wall; tape stop on 19.3
//   20 drums out under "Nobody builds…"; shout + hit on 20.3
//   21-23 groove back with the whistle hook    24 final hit and tail
(function () {
  const BEAT = 0.6, STEP = BEAT / 4, BAR = BEAT * 4;
  const at = (bar, step = 0) => bar * BAR + step * STEP;
  const hz = (name) => {
    const m = name.match(/^([A-G])(b|#)?(\d)$/);
    const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4));
  };
  // Fmaj7 | G | Em7 | Am: an uplifting IV-V-iii-vi loop in C.
  const PROG = [
    { r: "F1", o: "F2", f: "C2", b7: "E2", keys: ["A3", "C4", "E4", "F4"] },
    { r: "G1", o: "G2", f: "D2", b7: "F2", keys: ["B3", "D4", "F4", "G4"] },
    { r: "E1", o: "E2", f: "B1", b7: "D2", keys: ["G3", "B3", "D4", "E4"] },
    { r: "A1", o: "A2", f: "E2", b7: "G2", keys: ["A3", "C4", "E4", "G4"] },
  ];
  // Bubble bass with octave pops: [step, note, length in steps]
  const BASS = [[0, "r", 2], [3, "r", 1], [4, "o", 1], [6, "r", 2], [8, "r", 1], [10, "f", 1], [11, "o", 1], [12, "r", 2], [14, "b7", 1], [15, "o", 1]];
  const ORGAN = [2, 6, 10, 14];
  const WHISTLE = [[0, 3], [3, 1], [4, 2], [8, 1], [9, 1], [10, 3], [14, 1]];
  // The hook: the flute-like lead calls on even bars, marimba answers on odd bars.
  const CALL = [["E5", 0, 2], ["G5", 2, 2], ["A5", 4, 3], ["G5", 7, 1], ["E5", 8, 2], ["D5", 10, 2], ["C5", 12, 4]];
  const ANSWER = [["C5", 0, 1], ["D5", 2, 1], ["E5", 3, 2], ["G5", 6, 1], ["E5", 8, 1], ["D5", 10, 1], ["C5", 11, 2], ["A4", 14, 2]];

  window.renderSoundtrack = async function (duration, sampleRate) {
    const ctx = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.16;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = 0.001; limiter.release.value = 0.08;
    const master = ctx.createGain();
    master.connect(comp).connect(limiter).connect(ctx.destination);
    master.gain.setValueAtTime(1, 0);
    master.gain.setValueAtTime(1, duration - 1.8);
    master.gain.linearRampToValueAtTime(0.0001, duration - 0.02);

    const irLen = Math.floor(sampleRate * 2.2);
    const ir = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.5); }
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

    // Drums: big, round, laid back
    const kick = (t, gain = 0.9) => { tone(t, 120, 0.5, { gain, attack: 0.001, wet: 0, glide: 40, bus: drum }); noise(t, 0.012, { type: "lowpass", f: 3200, gain: 0.14, wet: 0, bus: drum }); };
    const clap = (t, gain = 0.26) => { for (let k = 0; k < 4; k++) noise(t + k * 0.01, 0.2, { type: "bandpass", f: 1250, q: 1, gain: gain * (k === 3 ? 1 : 0.55), wet: 0.4, bus: drum }); };
    const hat = (t, gain = 0.06, open = false) => noise(t, open ? 0.28 : 0.05, { type: "highpass", f: 8200, gain, wet: 0.05, pan: 0.2, bus: drum });
    const shaker = (t, gain, pan) => noise(t, 0.06, { type: "bandpass", f: 7400, q: 1.4, gain, attack: 0.015, wet: 0.04, pan, bus: drum });
    const cowbell = (t, gain = 0.07) => { [560, 845].forEach((f) => tone(t, f, 0.18, { type: "square", gain: gain * 0.5, attack: 0.001, lp: 2600, wet: 0.12, pan: -0.35, bus: drum })); };
    // Bass: rubbery and bubbly, a pitch-blipped sine sub plus a resonant pluck
    const bass = (t, n, dur, gain = 0.34) => {
      const f = hz(n);
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.025);
      const g = ctx.createGain(); env(g, t, gain, 0.004, dur + 0.05, dur * 0.35);
      o.connect(g); out(g, 0, drum);
      const o2 = ctx.createOscillator(); o2.type = "square"; o2.frequency.value = f * 2;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 9; lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(220, t + 0.12);
      const g2 = ctx.createGain(); env(g2, t, gain * 0.22, 0.003, Math.min(dur, 0.2));
      o2.connect(lp).connect(g2); out(g2, 0.03, drum);
      [o, o2].forEach((x) => { x.start(t); x.stop(t + dur + 0.1); });
    };
    // Lead: a breathy, flute-like square with delayed vibrato and a little portamento
    const lead = (t, n, dur, prev, gain = 0.06) => {
      const f = hz(n);
      const o = ctx.createOscillator(); o.type = "square";
      if (prev) { o.frequency.setValueAtTime(hz(prev), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); } else o.frequency.setValueAtTime(f, t);
      const vib = ctx.createOscillator(); vib.frequency.value = 5.6; const vg = ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.25, dur)); vib.connect(vg).connect(o.frequency);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400; lp.Q.value = 1.5;
      const g = ctx.createGain(); env(g, t, gain, 0.025, dur + 0.08, dur * 0.7);
      const p = ctx.createStereoPanner(); p.pan.value = -0.12;
      o.connect(lp).connect(g).connect(p); out(p, 0.35);
      [o, vib].forEach((x) => { x.start(t); x.stop(t + dur + 0.15); });
      noise(t, dur * 0.8, { type: "bandpass", f: f * 2, q: 3, gain: gain * 0.12, attack: 0.02, wet: 0.25, pan: -0.12 });
    };
    const marimba = (t, n, dur, gain = 0.11) => { const f = hz(n); tone(t, f, Math.min(dur, 0.6), { gain, attack: 0.002, wet: 0.3, pan: 0.25 }); tone(t, f * 4, 0.1, { gain: gain * 0.3, attack: 0.001, wet: 0.2, pan: 0.25 }); };
    const organ = (t, notes, dur, gain = 0.035, bus = drum) => notes.forEach((n, i) => [1, 2, 3, 4].forEach((m, k) => tone(t + i * 0.004, hz(n) * m, dur, { type: "sine", gain: gain * [1, 0.6, 0.3, 0.2][k], attack: 0.006, wet: 0.25, bus, pan: i % 2 ? 0.25 : -0.25, hold: dur * 0.4 })));
    const pad = (t, notes, dur, gain = 0.013) => notes.forEach((n, i) => [-9, 9].forEach((dt) => tone(t, hz(n), dur, { type: "sawtooth", gain, attack: 0.5, detune: dt, lp: 1500, wet: 0.5, pan: i % 2 ? 0.4 : -0.4 })));
    // Pantsula whistle: a trilled high sine with breath
    const whistle = (t, dur, gain = 0.07, pitch = 2350) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(pitch * 0.92, t); o.frequency.exponentialRampToValueAtTime(pitch, t + 0.03);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 26; const lg = ctx.createGain(); lg.gain.value = pitch * 0.035; lfo.connect(lg).connect(o.frequency);
      const g = ctx.createGain(); env(g, t, gain, 0.01, dur, dur * 0.6);
      o.connect(g); out(g, 0.25);
      [o, lfo].forEach((x) => { x.start(t); x.stop(t + dur + 0.05); });
      noise(t, dur, { type: "bandpass", f: pitch, q: 6, gain: gain * 0.25, attack: 0.01, wet: 0.2 });
    };
    // Crowd shout ("hey!"): formant-filtered buzz plus breath, layered as a group
    const shout = (t, gain = 0.25) => {
      for (let v = 0; v < 5; v++) {
        const f0 = 150 + v * 23, dt = v * 0.012;
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0 * 1.15, t + dt); o.frequency.exponentialRampToValueAtTime(f0, t + dt + 0.18);
        const g = ctx.createGain(); env(g, t + dt, gain * 0.2, 0.02, 0.28, 0.08);
        const p = ctx.createStereoPanner(); p.pan.value = (v - 2) * 0.25;
        [[600, 8], [1050, 9], [2400, 12]].forEach(([f, q], k) => { const b = ctx.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; const bg = ctx.createGain(); bg.gain.value = [1, 0.7, 0.35][k]; o.connect(b).connect(bg).connect(g); });
        g.connect(p); out(p, 0.4);
        o.start(t + dt); o.stop(t + dt + 0.35);
      }
      noise(t, 0.2, { type: "bandpass", f: 1800, q: 1, gain: gain * 0.25, attack: 0.01, wet: 0.4 });
    };

    // Trailer FX
    const boom = (t, gain = 1) => { tone(t, 60, 2.4, { gain: 0.95 * gain, attack: 0.002, glide: 26, wet: 0.15 }); noise(t, 1.4, { type: "lowpass", f: 1200, f2: 90, gain: 0.55 * gain, wet: 0.5 }); noise(t, 0.08, { type: "highpass", f: 2000, gain: 0.35 * gain, wet: 0.3 }); };
    const hit = (t, gain = 0.7) => {
      boom(t, gain * 0.7);
      ["C2", "G2", "C3", "E3", "G3"].forEach((n, i) => [-12, 0, 12].forEach((dt) => tone(t, hz(n), 1.2, { type: "sawtooth", gain: gain * 0.05, attack: 0.01, detune: dt, lp: 900, wet: 0.35, pan: i % 2 ? 0.3 : -0.3 })));
      for (let k = 0; k < 3; k++) noise(t + k * 0.01, 0.25, { type: "bandpass", f: 1800, q: 0.8, gain: gain * 0.25, wet: 0.5 });
    };
    const riser = (t0, t1, gain = 0.22) => {
      noise(t0, t1 - t0, { type: "bandpass", f: 300, f2: 11000, q: 2.4, gain, attack: (t1 - t0) * 0.96, wet: 0.35 });
      [0, 7].forEach((st) => tone(t0, 110 * Math.pow(2, st / 12), t1 - t0, { type: "sawtooth", gain: gain * 0.18, attack: (t1 - t0) * 0.92, glide: 880 * Math.pow(2, st / 12), lp: 3000, wet: 0.35 }));
    };
    const reverse = (t1, len = 1.2, gain = 0.25) => noise(t1 - len, len, { type: "highpass", f: 3500, gain, attack: len * 0.98, wet: 0.6 });
    const whoosh = (t, gain = 0.15, pan = 0) => noise(t - 0.24, 0.36, { type: "bandpass", f: 500, f2: 6000, q: 1.3, gain, attack: 0.22, wet: 0.25, pan });
    const roll = (t0, t1, gain = 0.12) => { for (let t = t0; t < t1;) { const u = (t - t0) / (t1 - t0); noise(t, 0.08, { type: "bandpass", f: 1900, q: 0.9, gain: gain * (0.4 + u), wet: 0.2 }); t += u < 0.5 ? STEP : STEP / 2; } };
    const glitch = (t, gain = 0.1) => { for (let k = 0; k < 6; k++) tone(t + k * 0.028, 1200 + ((k * 733) % 2400), 0.025, { type: "square", gain, attack: 0.001, wet: 0.05, pan: k % 2 ? 0.6 : -0.6 }); };
    const tapeStop = (t, dur) => {
      PROG[3].keys.forEach((n) => tone(t, hz(n), dur, { type: "triangle", gain: 0.06, glide: hz(n) * 0.25, wet: 0.2 }));
      tone(t, hz("G2"), dur, { type: "sawtooth", gain: 0.2, glide: 24, lp: 700, wet: 0.05 });
      busGain.gain.setValueAtTime(1, t); busGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);
      busGain.gain.setValueAtTime(1, t + dur + 0.01);
    };

    // ── Hook (bars 0-1): filtered organ and a bass tease ──
    tone(0, hz("C2"), 4.8, { type: "sawtooth", gain: 0.045, attack: 1.6, lp: 240, wet: 0.3 });
    { const lpf = ctx.createBiquadFilter(); lpf.type = "lowpass"; lpf.frequency.setValueAtTime(500, 0); lpf.frequency.exponentialRampToValueAtTime(2600, at(2)); lpf.connect(master);
      for (const bar of [0, 1]) { ORGAN.forEach((s) => organ(at(bar, s), PROG[bar].keys, 0.22, 0.04, lpf)); BASS.forEach(([s, n, len]) => bar === 1 && bass(at(bar, s), PROG[bar][n], len * STEP, 0.22)); }
      for (let s = 0; s < 32; s += 2) hat(at(0, s) + STEP * 2, 0.025); }
    whistle(at(1, 12), 0.25, 0.05); whistle(at(1, 14), 0.4, 0.06, 2500);
    riser(at(1), at(2), 0.18); reverse(at(2), 1.2, 0.26);
    // ── Word hits (bar 2) and countdown (bar 3) ──
    for (let b = 0; b < 4; b++) { const t = at(2, b * 4); hit(t, b === 3 ? 0.85 : 0.6); glitch(t + 0.02, 0.05); kick(t, 0.8); }
    for (let s = 0; s < 16; s++) shaker(at(2, s), s % 4 === 2 ? 0.05 : 0.025, s % 2 ? 0.4 : -0.4);
    [0, 4, 8].forEach((s, i) => { const t = at(3, s); hit(t, 0.75 + i * 0.1); bass(t, ["F1", "G1", "A1"][i], BEAT * 0.8, 0.3); });
    roll(at(3, 8), at(3, 12), 0.14);
    reverse(at(4), 0.6, 0.32);

    // ── Grooves ──
    const grooveBars = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23];
    for (const bar of grooveBars) {
      const ch = PROG[bar % 4], last = bar >= 21, montage = bar >= 13 && bar <= 19;
      const cut = (s) => bar === 19 && s >= 12;
      for (let b = 0; b < 4; b++) if (!cut(b * 4)) { kick(at(bar, b * 4), b ? 0.82 : 0.9); if (b % 2) clap(at(bar, b * 4)); }
      [2, 6, 10, 14].forEach((s) => !cut(s) && hat(at(bar, s), 0.06, true));
      for (let s = 0; s < 16; s++) if (!cut(s)) shaker(at(bar, s) + (s % 2 ? 0.025 : 0), s % 4 === 2 ? 0.045 : 0.022, s % 2 ? 0.45 : -0.45);
      [3, 11].forEach((s) => !cut(s) && cowbell(at(bar, s)));
      BASS.forEach(([s, n, len]) => !cut(s) && bass(at(bar, s), ch[n], len * STEP * 1.05, 0.36));
      ORGAN.forEach((s) => !cut(s) && organ(at(bar, s), ch.keys, 0.16, 0.036));
      const hook = bar >= 6 && bar <= 11 || bar >= 13 && bar <= 18 || last;
      if (hook && bar % 2 === 0) CALL.forEach(([n, s, len], i) => !cut(s) && lead(at(bar, s), n, len * STEP, i ? CALL[i - 1][0] : null, last ? 0.065 : 0.05));
      if (hook && bar % 2 === 1) ANSWER.forEach(([n, s, len]) => !cut(s) && marimba(at(bar, s), n, len * STEP, last ? 0.12 : 0.095));
      pad(at(bar), ch.keys, BAR + 0.2, last ? 0.015 : 0.011);
      if (montage && bar <= 17) for (let b = 0; b < 4; b += 2) whoosh(at(bar, b * 4), 0.16, b ? 0.5 : -0.5);
      if (bar === 4 || bar === 5 || bar === 21) WHISTLE.forEach(([s, len]) => whistle(at(bar, s), len * STEP * 0.9, last ? 0.065 : 0.05, s % 4 === 0 ? 2350 : 2650));
    }
    // ── Section accents ──
    boom(at(4), 1.2); hit(at(4), 0.85); shout(at(4) + 0.05, 0.3);
    [at(4, 8), at(5), at(5, 8)].forEach((t) => noise(t, 1.2, { type: "highpass", f: 4000, gain: 0.1, wet: 0.6 }));
    reverse(at(6), 0.9, 0.2); hit(at(6), 0.45);
    reverse(at(7), 0.9, 0.22); hit(at(7), 0.6); shout(at(7, 4), 0.22);
    riser(at(8), at(8, 4), 0.16); boom(at(8, 4), 0.95); hit(at(8, 4), 0.65);
    [at(9), at(9, 4), at(9, 8)].forEach((t) => { hit(t, 0.4); glitch(t, 0.06); });
    hit(at(10), 0.5);
    for (let i = 0; i < 5; i++) noise(at(10, 4 + i * 4) + STEP * 2, 0.12, { type: "bandpass", f: 3000, f2: 800, q: 2, gain: 0.12, wet: 0.2 });
    busFilter.frequency.setValueAtTime(18000, at(12)); busFilter.frequency.exponentialRampToValueAtTime(380, at(12, 1));
    busFilter.frequency.setValueAtTime(380, at(12, 4)); busFilter.frequency.exponentialRampToValueAtTime(18000, at(13) - 0.02);
    riser(at(12), at(13), 0.24); reverse(at(13), 1.0, 0.3);
    boom(at(13), 1.0); hit(at(13), 0.7); shout(at(13), 0.25);
    hit(at(18, 4), 0.55);
    tapeStop(at(19, 12), BEAT);
    [0, 4, 8].forEach((s, i) => { const t = at(20, s); boom(t, 0.55 + i * 0.1); organ(t, PROG[[0, 2, 3][i]].keys, 0.45, 0.05, master); });
    riser(at(20, 8), at(20, 12), 0.2);
    hit(at(20, 12), 1.0); boom(at(20, 12), 1.2); shout(at(20, 12) + 0.03, 0.32);
    organ(at(20, 12), ["F3", "A3", "C4", "E4", "G4"], 1.6, 0.05, master);
    reverse(at(21), 0.5, 0.25); boom(at(21), 0.9);
    hit(at(22), 0.8); boom(at(22), 0.8);
    hit(at(24), 1.0); boom(at(24), 1.25); shout(at(24) + 0.03, 0.3);
    organ(at(24), ["C3", "G3", "C4", "E4", "G4", "D5"], 2.2, 0.05, master);
    bass(at(24), "C2", 1.6, 0.4);
    ["E5", "G5", "C6"].forEach((n, i) => marimba(at(24) + 0.3 + i * 0.15, n, 0.6, 0.1));
    whistle(at(24) + 0.6, 0.5, 0.06, 2500);
    return await ctx.startRendering();
  };
})();
