// Original South African house score for the 60 s action cut (action.mjs),
// synthesised offline: no samples, nothing licensed, no borrowed melodies.
// Early-90s New York house bones: a bright M1-style organ riff over a minimal
// two-chord vamp, organ bass, 909-style kick, clap and off-beat open hats,
// tambourine; with a light South African deep-house spin (congas, rims, swung
// shakers) and a chanted "oh" vocal hook. All parts are original.
// 120 BPM: one beat is exactly 15 frames at 30 fps; 30 bars = 60 s.
// Cue sheet in beats (4 a bar), matching action.mjs:
//   0-8 hook (filtered keys)   8-12 word hits   12-15 countdown, 15 gap
//   16 THE DROP; groove to 60 (gifts 32, lid 37, cards 40-42, prices 48)
//   60-64 breakdown + riser    64-84 montage (whoosh every 2 beats)
//   84-92 wall; tape stop on 91   92-96 drums out, big hit on 95
//   96 groove back; CTA 100     116 final hit and tail
(function () {
  const BEAT = 0.5, STEP = BEAT / 4, BAR = BEAT * 4;
  const b = (beat) => beat * BEAT;
  const at = (bar, step = 0) => bar * BAR + step * STEP;
  const hz = (name) => {
    const m = name.match(/^([A-G])(b|#)?(\d)$/);
    const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4));
  };
  // Am7 | Dm7, the hypnotic two-chord vamp
  const AM = { r: "A1", o: "A2", f: "E2", t: "C2", keys: ["G3", "C4", "E4"], top: ["A4", "G4", "E4"] };
  const DM = { r: "D2", o: "D3", f: "A1", t: "F2", keys: ["F3", "A3", "C4"], top: ["D4", "C4", "A3"] };
  const PROG = [AM, DM, AM, DM];
  const ORGAN_BASS = [[0, "r", 2], [6, "o", 1], [8, "r", 2], [11, "f", 1], [14, "r", 1]];
  // The organ riff: [step, which top note, length in steps]
  const RIFF = [[0, 0, 2], [3, 1, 1], [4, 0, 1], [7, 2, 2], [10, 1, 1], [11, 0, 2], [14, 2, 1]];
  const CONGA = [[1, "hi"], [3, "lo"], [6, "hi"], [7, "hi"], [10, "lo"], [13, "hi"], [14, "mute"]];
  const RIM = [3, 7, 10, 14];
  // The "ah" hook (original): long, held phrases over two bars
  const HOOK = [["E4", 0, 3], ["D4", 3, 1], ["C4", 4, 2], ["A3", 6, 4], ["C4", 10, 1], ["D4", 11, 1], ["E4", 12, 4]];
  const PREMIUM = typeof window !== "undefined" && !!window.SCORE_PREMIUM;
  const GROOVE = PREMIUM ? [[16, 120], [124, 152], [156, 180]] : [[16, 60], [64, 91], [96, 120]];

  window.renderSoundtrack = async function (duration, sampleRate) {
    const ctx = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.14;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = 0.001; limiter.release.value = 0.08;
    const master = ctx.createGain();
    master.connect(comp).connect(limiter).connect(ctx.destination);
    master.gain.setValueAtTime(1, 0);
    master.gain.setValueAtTime(1, duration - 1.8);
    master.gain.linearRampToValueAtTime(0.0001, duration - 0.02);

    const irLen = Math.floor(sampleRate * 2.4);
    const ir = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.4); }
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

    // Drums: punchy house kit
    const kick = (t, gain = 0.9) => { tone(t, 155, 0.3, { gain, attack: 0.001, wet: 0, glide: 47, bus: drum }); noise(t, 0.01, { type: "lowpass", f: 4000, gain: 0.18, wet: 0, bus: drum }); };
    const clap = (t, gain = 0.25) => { for (let k = 0; k < 4; k++) noise(t + k * 0.009, 0.17, { type: "bandpass", f: 1400, q: 1.1, gain: gain * (k === 3 ? 1 : 0.55), wet: 0.35, bus: drum }); noise(t, 0.12, { type: "bandpass", f: 3800, q: 0.8, gain: gain * 0.3, wet: 0.2, bus: drum }); };
    const hat = (t, gain, open = false, pan = 0.15) => noise(t, open ? 0.22 : 0.035, { type: "highpass", f: open ? 7600 : 9500, gain, wet: 0.04, pan, bus: drum });
    const tamb = (t, gain = 0.04) => { noise(t, 0.09, { type: "bandpass", f: 9800, q: 2, gain, attack: 0.004, wet: 0.08, pan: 0.45, bus: drum }); noise(t + 0.012, 0.06, { type: "bandpass", f: 7200, q: 3, gain: gain * 0.6, wet: 0.08, pan: 0.45, bus: drum }); };
    const shaker = (t, gain, pan) => noise(t, 0.06, { type: "bandpass", f: 7000, q: 1.3, gain, attack: 0.014, wet: 0.04, pan, bus: drum });
    const rim = (t, gain = 0.1, pan = -0.25) => { tone(t, 1650, 0.03, { type: "square", gain: gain * 0.45, attack: 0.0005, lp: 5200, wet: 0.12, pan, bus: drum }); noise(t, 0.022, { type: "bandpass", f: 3100, q: 4, gain, wet: 0.1, pan, bus: drum }); };
    const conga = (t, kind, pan = 0.35) => {
      const f = kind === "hi" ? 340 : kind === "lo" ? 225 : 300, d = kind === "mute" ? 0.06 : 0.22;
      tone(t, f * 1.35, d, { gain: 0.18, attack: 0.001, glide: f, wet: 0.12, pan, bus: drum });
      noise(t, 0.018, { type: "bandpass", f: kind === "mute" ? 2400 : 1600, q: 2, gain: 0.09, wet: 0.05, pan, bus: drum });
    };
    // Organ bass: additive drawbar organ in the bass register, short and percussive
    const organBass = (t, n, dur, gain = 0.3) => {
      const f = hz(n);
      [[1, 1], [2, 0.55], [3, 0.28], [4, 0.12]].forEach(([m, a]) => tone(t, f * m, dur, { gain: gain * a, attack: 0.003, hold: dur * 0.55, wet: 0.02, bus: drum }));
      noise(t, 0.012, { type: "bandpass", f: 1800, q: 2, gain: gain * 0.25, wet: 0, bus: drum });
    };
    // House piano: bright, hammery, fast decay
    const piano = (t, n, dur, gain, pan = 0, bus = drum) => {
      const f = hz(n);
      [[1, 1, "triangle"], [2, 0.5, "sine"], [3, 0.25, "sine"], [4.02, 0.12, "sine"], [6.01, 0.05, "sine"]].forEach(([m, a, type]) => tone(t, f * m, dur / Math.sqrt(m), { type, gain: gain * a, attack: 0.002, wet: 0.28, pan, bus, lp: 6000 }));
    };
    // Bright M1-style house organ: drawbar partials, key click, fast decay, two-voice chorus
    const m1 = (t, notes, dur, gain = 0.05, bus = drum) => notes.forEach((n, i) => {
      const f = hz(n);
      [[1, 1], [2, 0.8], [3, 0.5], [4, 0.35], [6, 0.18], [8, 0.1]].forEach(([m, a]) => [-6, 6].forEach((dt) => tone(t + i * 0.003, f * m, Math.max(0.14, dur), { gain: gain * a * 0.5, attack: 0.002, hold: dur * 0.3, detune: dt, wet: 0.3, pan: dt < 0 ? -0.25 : 0.25, bus })));
      noise(t, 0.012, { type: "bandpass", f: 2600, q: 2, gain: gain * 0.6, wet: 0.05, bus });
    });
    const stab = (t, notes, dur, gain = 0.05, bus = drum) => notes.forEach((n, i) => piano(t + i * 0.004, n, dur, gain, (i - 1.5) * 0.18, bus));
    const pad = (t, notes, dur, gain = 0.014) => notes.forEach((n, i) => [-10, 10].forEach((dt) => tone(t, hz(n), dur, { type: "sawtooth", gain, attack: 0.45, detune: dt, lp: 1700, wet: 0.55, pan: i % 2 ? 0.45 : -0.45 })));
    // Vowel "ah" vocal: a breathy buzz through formant filters, with vibrato and portamento
    const vox = (t, n, dur, prev, gain = 0.1) => {
      const f = hz(n);
      [0, 7].forEach((dt, v) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.detune.value = v ? 9 : -9;
        if (prev) { o.frequency.setValueAtTime(hz(prev), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); } else o.frequency.setValueAtTime(f, t);
        const vib = ctx.createOscillator(); vib.frequency.value = 5.2; const vg = ctx.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.014, t + Math.min(0.35, dur)); vib.connect(vg).connect(o.frequency);
        const g = ctx.createGain(); env(g, t, gain * 0.5, 0.06, dur + 0.15, dur * 0.75);
        const p = ctx.createStereoPanner(); p.pan.value = v ? 0.2 : -0.2;
        [[450, 9, 1], [800, 10, 0.6], [2830, 14, 0.2], [3300, 16, 0.1]].forEach(([fq, q, a]) => { const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = fq; bp.Q.value = q; const bg = ctx.createGain(); bg.gain.value = a; o.connect(bp).connect(bg).connect(g); });
        g.connect(p); out(p, 0.5);
        [o, vib].forEach((x) => { x.start(t); x.stop(t + dur + 0.25); });
      });
      noise(t, dur * 0.6, { type: "bandpass", f: 3000, q: 1, gain: gain * 0.06, attack: 0.05, wet: 0.4 });
    };
    const shout = (t, gain = 0.25) => {
      for (let v = 0; v < 5; v++) {
        const f0 = 150 + v * 23, dt = v * 0.012;
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0 * 1.15, t + dt); o.frequency.exponentialRampToValueAtTime(f0, t + dt + 0.18);
        const g = ctx.createGain(); env(g, t + dt, gain * 0.2, 0.02, 0.28, 0.08);
        const p = ctx.createStereoPanner(); p.pan.value = (v - 2) * 0.25;
        [[600, 8], [1050, 9], [2400, 12]].forEach(([fq, q], k) => { const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = fq; bp.Q.value = q; const bg = ctx.createGain(); bg.gain.value = [1, 0.7, 0.35][k]; o.connect(bp).connect(bg).connect(g); });
        g.connect(p); out(p, 0.4);
        o.start(t + dt); o.stop(t + dt + 0.35);
      }
      noise(t, 0.2, { type: "bandpass", f: 1800, q: 1, gain: gain * 0.25, attack: 0.01, wet: 0.4 });
    };

    // Trailer FX
    const boom = (t, gain = 1) => { tone(t, 60, 2.4, { gain: 0.95 * gain, attack: 0.002, glide: 26, wet: 0.15 }); noise(t, 1.4, { type: "lowpass", f: 1200, f2: 90, gain: 0.55 * gain, wet: 0.5 }); noise(t, 0.08, { type: "highpass", f: 2000, gain: 0.35 * gain, wet: 0.3 }); };
    const hit = (t, gain = 0.7) => {
      boom(t, gain * 0.7);
      ["A1", "E2", "A2", "C3", "E3"].forEach((n, i) => [-12, 0, 12].forEach((dt) => tone(t, hz(n), 1.1, { type: "sawtooth", gain: gain * 0.05, attack: 0.01, detune: dt, lp: 900, wet: 0.35, pan: i % 2 ? 0.3 : -0.3 })));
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
      tone(t, hz("E2"), dur, { type: "sine", gain: 0.4, glide: 22, wet: 0.05 });
      busGain.gain.setValueAtTime(1, t); busGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);
      busGain.gain.setValueAtTime(1, t + dur + 0.01);
    };

    // ── Premium cut (window.SCORE_PREMIUM): no creator FX, a long filtered build into the drop ──
    if (PREMIUM) {
      const lpf = ctx.createBiquadFilter(); lpf.type = "lowpass"; lpf.frequency.setValueAtTime(380, 0); lpf.frequency.exponentialRampToValueAtTime(4200, b(16) - 0.05); lpf.connect(master);
      for (let bar = 0; bar < 4; bar++) { RIFF.forEach(([s, k, len]) => m1(at(bar, s), [...PROG[bar].keys, PROG[bar].top[k]], len * STEP, 0.046, lpf)); pad(at(bar), PROG[bar].keys, BAR + 0.2, 0.013); }
      for (let s = 0; s < 64; s += 2) hat(at(0, s) + STEP * 2, 0.012 + s * 0.0005, false);
      for (let k = 8; k < 16; k++) kick(b(k), 0.35 + (k - 8) * 0.05);
      riser(b(10), b(16), 0.12); reverse(b(16), 0.8, 0.2);
    } else {
      // ── Hook (beats 0-8): filtered piano stabs and pad, hats creeping in ──
      { const lpf = ctx.createBiquadFilter(); lpf.type = "lowpass"; lpf.frequency.setValueAtTime(450, 0); lpf.frequency.exponentialRampToValueAtTime(3000, b(8)); lpf.connect(master);
        for (const bar of [0, 1]) RIFF.forEach(([s, k, len]) => m1(at(bar, s), [...PROG[bar].keys, PROG[bar].top[k]], len * STEP, 0.05, lpf));
        pad(0, PROG[0].keys, BAR + 0.2, 0.012); pad(BAR, PROG[1].keys, BAR + 0.2, 0.012); }
      for (let s = 0; s < 32; s += 2) hat(at(0, s) + STEP * 2, 0.02 + s * 0.0008, false);
      riser(b(4), b(8), 0.18); reverse(b(8), 1.2, 0.26);
      // ── Word hits (8-12) and countdown (12-15) ──
      for (let k = 0; k < 4; k++) { const t = b(8 + k); hit(t, k === 3 ? 0.85 : 0.6); glitch(t + 0.02, 0.05); kick(t, 0.85); }
      for (let s = 0; s < 16; s++) hat(b(8) + s * STEP, s % 4 === 2 ? 0.05 : 0.025, false);
      [0, 1, 2].forEach((k) => { const t = b(12 + k); hit(t, 0.75 + k * 0.1); organBass(t, ["A1", "F1", "G1"][k], BEAT * 0.8, 0.3); });
      roll(b(14), b(15), 0.14);
      reverse(b(16), 0.5, 0.32);
    }

    // ── Grooves ──
    for (const [g0, g1] of GROOVE) {
      for (let bar = g0 / 4; bar < Math.ceil(g1 / 4); bar++) {
        const ch = PROG[bar % 4], last = g0 === (PREMIUM ? 156 : 96);
        const on = (s) => { const beat = bar * 4 + s / 4; return beat >= g0 && beat < g1; };
        for (let k = 0; k < 4; k++) if (on(k * 4)) { kick(at(bar, k * 4), k ? 0.84 : 0.92); if (k % 2) clap(at(bar, k * 4)); }
        for (let s = 0; s < 16; s++) if (on(s)) {
          const sw = s % 2 ? 0.028 : 0;
          if (s % 4 !== 2) hat(at(bar, s) + sw, s % 2 ? 0.03 : 0.02, false, 0.2);
          shaker(at(bar, s) + sw, s % 4 === 2 ? 0.045 : 0.022, s % 2 ? 0.45 : -0.45);
        }
        [2, 6, 10, 14].forEach((s) => on(s) && hat(at(bar, s), 0.06, true, -0.1));
        [2, 6, 10, 14].forEach((s) => on(s) && tamb(at(bar, s) + 0.01));
        RIM.forEach((s, i) => on(s) && rim(at(bar, s), i % 2 ? 0.08 : 0.1, i % 2 ? 0.3 : -0.3));
        CONGA.forEach(([s, k], i) => on(s) && i % 2 === 0 && conga(at(bar, s), k, -0.05));
        ORGAN_BASS.forEach(([s, n, len]) => on(s) && organBass(at(bar, s), ch[n], len * STEP * 1.02, 0.3));
        RIFF.forEach(([s, k, len]) => on(s) && m1(at(bar, s), [...ch.keys, ch.top[k]], len * STEP, last ? 0.06 : 0.052));
        if (on(0) && bar % 2 === 0) stab(at(bar), [...ch.keys, ch.top[0]], 0.6, 0.025);
        if (on(0)) pad(at(bar), ch.keys, BAR + 0.2, last ? 0.016 : 0.012);
        if (!PREMIUM && g0 === 64 && on(0)) for (let k = 0; k < 4; k++) { const beat = bar * 4 + k; if ((beat - 64) % 2 === 0 && beat < 84) whoosh(b(beat), 0.16, k % 2 ? 0.5 : -0.5); }
      }
    }
    // The vocal hook: in the gifts/prices stretch, the montage and the finale
    for (const start of PREMIUM ? [24, 40, 72, 100, 112, 132, 160, 168] : [28, 48, 68, 76, 100, 108]) HOOK.forEach(([n, s, len], i) => { const t = b(start) + s * STEP * 2; if (t < b(start + 8) && t < duration - 0.5) vox(t, n, len * STEP * 2 * 0.95, i ? HOOK[i - 1][0] : null, start >= 100 ? 0.12 : 0.09); });
    if (PREMIUM) {
      // 90 s premium cut: showcase 16-96 (a site every 8 beats), offer 96, free 108,
      // breakdown 120-124, prices 124, proof 140, drums out 152-156, end card 156, final hit 176
      boom(b(16), 0.9); hit(b(16), 0.55);
      for (let k = 24; k < 96; k += 8) reverse(b(k), 0.6, 0.07);
      reverse(b(96), 0.9, 0.14); hit(b(96), 0.35);
      hit(b(108), 0.3);
      busFilter.frequency.setValueAtTime(18000, b(120)); busFilter.frequency.exponentialRampToValueAtTime(420, b(120.5));
      busFilter.frequency.setValueAtTime(420, b(121)); busFilter.frequency.exponentialRampToValueAtTime(18000, b(124) - 0.02);
      for (let k = 120; k < 124; k++) kick(b(k), 0.5);
      riser(b(121), b(124), 0.16); reverse(b(124), 0.8, 0.2); boom(b(124), 0.75); hit(b(124), 0.45);
      reverse(b(140), 0.8, 0.14); hit(b(140), 0.3);
      [152, 153, 154].forEach((k, i) => { boom(b(k), 0.4 + i * 0.08); stab(b(k), PROG[i % 2].keys, 0.5, 0.05, master); });
      riser(b(154), b(155), 0.14);
      hit(b(155), 0.85); boom(b(155), 1.0);
      m1(b(155), ["A3", "C4", "E4", "G4"], 0.5, 0.05, master);
      reverse(b(156), 0.45, 0.18);
      hit(b(160), 0.55);
      hit(b(176), 0.85); boom(b(176), 1.0);
      m1(b(176), ["A3", "C4", "E4", "G4", "A4"], 1.6, 0.055, master);
      organBass(b(176), "A1", 1.6, 0.32);
      vox(b(176) + 0.5, "E4", 1.6, null, 0.1);
    } else {
      // ── Section accents ──
      boom(b(16), 1.2); hit(b(16), 0.85); shout(b(16) + 0.04, 0.28);
      [b(20), b(24)].forEach((t) => noise(t, 1.2, { type: "highpass", f: 4000, gain: 0.1, wet: 0.6 }));
      reverse(b(28), 0.9, 0.2); hit(b(28), 0.45);
      reverse(b(32), 0.9, 0.22); hit(b(32), 0.6); shout(b(33), 0.2);
      riser(b(36), b(37), 0.16); boom(b(37), 0.95); hit(b(37), 0.65);
      [b(40), b(41), b(42)].forEach((t) => { hit(t, 0.4); glitch(t, 0.06); });
      hit(b(48), 0.5);
      for (let i = 0; i < 5; i++) noise(b(49 + i) + BEAT / 2, 0.12, { type: "bandpass", f: 3000, f2: 800, q: 2, gain: 0.12, wet: 0.2 });
      busFilter.frequency.setValueAtTime(18000, b(60)); busFilter.frequency.exponentialRampToValueAtTime(380, b(60.25));
      busFilter.frequency.setValueAtTime(380, b(61)); busFilter.frequency.exponentialRampToValueAtTime(18000, b(64) - 0.02);
      for (let k = 60; k < 64; k++) { kick(b(k), 0.6); organBass(b(k), "A1", BEAT * 0.5, 0.25); }
      riser(b(60), b(64), 0.24); reverse(b(64), 1.0, 0.3);
      boom(b(64), 1.0); hit(b(64), 0.7); shout(b(64), 0.24);
      hit(b(84), 0.45); hit(b(85), 0.55);
      tapeStop(b(91), BEAT);
      [92, 93, 94].forEach((k, i) => { boom(b(k), 0.55 + i * 0.1); stab(b(k), PROG[i % 2].keys, 0.45, 0.06, master); });
      riser(b(94), b(95), 0.2);
      hit(b(95), 1.0); boom(b(95), 1.2); shout(b(95) + 0.03, 0.3);
      m1(b(95), ["A3", "C4", "E4", "G4"], 0.5, 0.055, master);
      reverse(b(96), 0.45, 0.25); boom(b(96), 0.9);
      hit(b(100), 0.8); boom(b(100), 0.8);
      hit(b(116), 1.0); boom(b(116), 1.25); shout(b(116) + 0.03, 0.28);
      m1(b(116), ["A3", "C4", "E4", "G4", "A4"], 1.6, 0.06, master);
      organBass(b(116), "A1", 1.6, 0.34);
      vox(b(116) + 0.5, "E4", 1.6, null, 0.1);
    }
    return await ctx.startRendering();
  };
})();
