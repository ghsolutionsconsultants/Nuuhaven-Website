// Original score for the 90 s premium cut (premium.mjs): a prestige,
// product-launch sound. Felt piano, string ensemble, a wordless choir and
// glassy bells over a tight, confident pulse. Synthesised offline: no samples,
// nothing licensed, no borrowed melodies. Every part here is original.
// 120 BPM: one beat is exactly 15 frames at 30 fps. Cue sheet in beats:
//   0-16 piano and strings, filtered build      16 THE DROP: pulse in (site showcase to 96)
//   96 offer lift, choir in    120-124 breakdown, piano alone    124 full (prices, proof)
//   152-156 drums out, three stabs, big hit on 155    156 finale    176 final chord, ring out
(function () {
  const BEAT = 0.5, STEP = BEAT / 4, BAR = BEAT * 4;
  const b = (beat) => beat * BEAT;
  const hz = (name) => {
    const m = name.match(/^([A-G])(b|#)?(\d)$/);
    const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4));
  };
  // Dmaj9 | Bm11 | Gmaj9 | A11: warm, open, aspirational
  const PROG = [
    { r: "D2", v: ["A3", "C#4", "E4", "F#4"], arp: ["D4", "F#4", "A4", "C#5", "E5"] },
    { r: "B1", v: ["A3", "D4", "E4", "F#4"], arp: ["B3", "D4", "F#4", "A4", "E5"] },
    { r: "G1", v: ["F#3", "B3", "D4", "A4"], arp: ["G3", "B3", "D4", "F#4", "A4"] },
    { r: "A1", v: ["G3", "B3", "D4", "E4"], arp: ["A3", "D4", "E4", "G4", "B4"] },
  ];
  const ARP = [0, 2, 1, 3, 2, 4, 3, 2]; // eighth-note pattern through each chord
  // Bell theme (original): two bars, [beat offset, note, length in beats]
  const THEME = [[0, "F#5", 1.5], [1.5, "E5", 1], [2.5, "D5", 1.5], [4, "A5", 1], [5, "F#5", 1], [6, "E5", 2]];
  const THEME2 = [[0, "D5", 1.5], [1.5, "E5", 1], [2.5, "F#5", 1.5], [4, "B5", 1], [5, "A5", 1], [6, "F#5", 2]];
  const DRUMS = [[16, 96], [96, 120], [124, 152], [156, 176]];

  window.renderSoundtrack = async function (duration, sampleRate) {
    const ctx = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20; limiter.attack.value = 0.001; limiter.release.value = 0.1;
    const master = ctx.createGain();
    master.connect(comp).connect(limiter).connect(ctx.destination);
    master.gain.setValueAtTime(1, 0);
    master.gain.setValueAtTime(1, duration - 2.2);
    master.gain.linearRampToValueAtTime(0.0001, duration - 0.02);

    // Long, expensive-sounding hall
    const irLen = Math.floor(sampleRate * 3.6);
    const ir = ctx.createBuffer(2, irLen, sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.6) * (i < sampleRate * 0.012 ? i / (sampleRate * 0.012) : 1); }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const verbIn = ctx.createGain(); verbIn.gain.value = 0.5;
    const verbHp = ctx.createBiquadFilter(); verbHp.type = "highpass"; verbHp.frequency.value = 220;
    verbIn.connect(verbHp).connect(verb).connect(master);

    // Drum bus with a filter for the breakdown
    const drumF = ctx.createBiquadFilter(); drumF.type = "lowpass"; drumF.frequency.value = 18000; drumF.Q.value = 0.7;
    const drum = ctx.createGain(); drum.connect(drumF).connect(master);
    // Music bus ducks gently on each kick (the "pulse")
    const music = ctx.createGain(); music.connect(master);
    const out = (node, wet, bus = music) => { node.connect(bus); if (wet) { const g = ctx.createGain(); g.gain.value = wet; node.connect(g).connect(verbIn); } };

    const noiseBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const env = (g, t, peak, attack, dur, hold = 0) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      if (hold) g.gain.setValueAtTime(peak, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + hold + 0.02));
    };
    const noise = (t, dur, { type = "highpass", f = 6000, q = 0.8, gain = 0.3, attack = 0.002, wet = 0.1, f2 = null, pan = 0, bus = music } = {}) => {
      if (gain <= 0) return;
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.setValueAtTime(f, t); flt.Q.value = q;
      if (f2) flt.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = ctx.createGain(); env(g, t, gain, attack, dur);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      s.connect(flt).connect(g).connect(p); out(p, wet, bus);
      s.start(t, Math.random()); s.stop(t + dur + 0.05);
    };
    const tone = (t, freq, dur, { type = "sine", gain = 0.2, attack = 0.004, wet = 0.15, pan = 0, detune = 0, glide = null, lp = null, bus = music, hold = 0 } = {}) => {
      if (gain <= 0) return;
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
      if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
      const g = ctx.createGain(); env(g, t, gain, attack, dur, hold);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      let node = o.connect(g);
      if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; node = node.connect(f); }
      node.connect(p); out(p, wet, bus);
      o.start(t); o.stop(t + dur + 0.05);
    };

    // ── Instruments ──
    const piano = (t, n, gain = 0.07, pan = 0, dur = 2.4) => {
      const f = hz(n);
      [[1, 1, "triangle"], [2, 0.42, "sine"], [3, 0.16, "sine"], [4.01, 0.07, "sine"]].forEach(([m, a, type]) =>
        tone(t, f * m, dur / Math.sqrt(m), { type, gain: gain * a, attack: 0.003, wet: 0.45, pan, lp: 3200 }));
      noise(t, 0.02, { type: "bandpass", f: 1200, q: 1.5, gain: gain * 0.15, wet: 0.2, pan }); // felt
    };
    const strings = (t, notes, dur, gain = 0.016, bright = 2000) => notes.forEach((n, i) => [-7, 7].forEach((dt) =>
      tone(t, hz(n), dur, { type: "sawtooth", gain, attack: Math.min(0.9, dur * 0.4), detune: dt, lp: bright, wet: 0.6, pan: (i % 2 ? 0.4 : -0.4) * (dt > 0 ? 1 : 0.6), hold: dur * 0.45 })));
    const cello = (t, n, dur, gain = 0.05) => [0, 5].forEach((dt) => tone(t, hz(n), dur, { type: "sawtooth", gain, attack: 0.25, detune: dt, lp: 700, wet: 0.35, hold: dur * 0.5 }));
    const choir = (t, notes, dur, gain = 0.05) => notes.forEach((n, i) => {
      const f = hz(n);
      [0, 9].forEach((dt, v) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = v ? dt : -dt;
        const vib = ctx.createOscillator(); vib.frequency.value = 4.8 + v * 0.4; const vg = ctx.createGain(); vg.gain.value = f * 0.006; vib.connect(vg).connect(o.frequency);
        const g = ctx.createGain(); env(g, t, gain * 0.5, Math.min(1.2, dur * 0.4), dur, dur * 0.4);
        const p = ctx.createStereoPanner(); p.pan.value = (i % 2 ? 0.35 : -0.35) * (v ? 1 : -1);
        [[700, 7, 1], [1220, 9, 0.5], [2600, 12, 0.18]].forEach(([fq, q, a]) => { const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = fq; bp.Q.value = q; const bg = ctx.createGain(); bg.gain.value = a; o.connect(bp).connect(bg).connect(g); });
        g.connect(p); out(p, 0.7);
        [o, vib].forEach((x) => { x.start(t); x.stop(t + dur + 0.1); });
      });
    });
    const bell = (t, n, gain = 0.05, pan = 0) => {
      const f = hz(n);
      [[1, 1, 1.6], [2.76, 0.32, 0.6], [5.4, 0.12, 0.25], [8.93, 0.05, 0.12]].forEach(([m, a, d]) => tone(t, f * m, d * 1.4, { gain: gain * a, attack: 0.002, wet: 0.5, pan }));
    };
    const bass = (t, n, dur, gain = 0.2) => { tone(t, hz(n), dur, { gain, attack: 0.006, wet: 0, hold: dur * 0.5 }); tone(t, hz(n) * 2, dur, { type: "triangle", gain: gain * 0.22, attack: 0.006, wet: 0, lp: 900, hold: dur * 0.4 }); };
    const kick = (t, gain = 0.7) => { tone(t, 140, 0.32, { gain, attack: 0.001, wet: 0, glide: 44, bus: drum }); noise(t, 0.008, { type: "lowpass", f: 3000, gain: gain * 0.12, wet: 0, bus: drum });
      music.gain.setValueAtTime(1, t); music.gain.linearRampToValueAtTime(0.78, t + 0.01); music.gain.linearRampToValueAtTime(1, t + 0.22); };
    const clap = (t, gain = 0.16) => { for (let k = 0; k < 3; k++) noise(t + k * 0.008, 0.14, { type: "bandpass", f: 1500, q: 1.2, gain: gain * (k === 2 ? 1 : 0.5), wet: 0.4, bus: drum }); };
    const snap = (t, gain = 0.1) => { noise(t, 0.05, { type: "highpass", f: 2800, gain, wet: 0.35, pan: 0.15, bus: drum }); tone(t, 1900, 0.03, { gain: gain * 0.3, attack: 0.001, wet: 0.2, bus: drum }); };
    const shaker = (t, gain, pan) => noise(t, 0.05, { type: "bandpass", f: 7500, q: 1.4, gain, attack: 0.012, wet: 0.05, pan, bus: drum });
    const tom = (t, gain = 0.35) => tone(t, 120, 0.5, { gain, attack: 0.002, glide: 70, wet: 0.4, bus: drum });
    const boom = (t, gain = 1) => { tone(t, 55, 3, { gain: 0.8 * gain, attack: 0.003, glide: 28, wet: 0.3 }); noise(t, 2, { type: "lowpass", f: 900, f2: 80, gain: 0.4 * gain, wet: 0.6 }); };
    const cymbal = (t, gain = 0.08) => noise(t, 3.2, { type: "highpass", f: 6500, gain, attack: 0.003, wet: 0.6 });
    const riser = (t0, t1, gain = 0.12) => { noise(t0, t1 - t0, { type: "bandpass", f: 400, f2: 9000, q: 2, gain, attack: (t1 - t0) * 0.95, wet: 0.5 });
      [0, 7].forEach((st) => tone(t0, 220 * Math.pow(2, st / 12), t1 - t0, { type: "sawtooth", gain: gain * 0.12, attack: (t1 - t0) * 0.9, glide: 880 * Math.pow(2, st / 12), lp: 2600, wet: 0.5 })); };
    const swell = (t1, len = 1, gain = 0.1) => noise(t1 - len, len, { type: "highpass", f: 4000, gain, attack: len * 0.97, wet: 0.7 });
    const hit = (t, chord, gain = 0.8) => { boom(t, gain); cymbal(t, 0.07 * gain); strings(t, chord.v, 2.6, 0.03 * gain, 3200); cello(t, chord.r.replace(/\d/, (d) => String(+d + 1)), 2.4, 0.06 * gain); piano(t, chord.arp[0], 0.09 * gain); };

    // ── Arrangement ──
    const BARS = Math.ceil(duration / BAR);
    const inDrums = (beat) => DRUMS.some(([a, z]) => beat >= a && beat < z);
    const lift = (beat) => beat >= 96 && beat < 120 || beat >= 156;
    const breakdown = (beat) => beat >= 120 && beat < 124;
    for (let bar = 0; bar < BARS; bar++) {
      const beat0 = bar * 4, t = b(beat0), ch = PROG[bar % 4];
      if (beat0 >= 176) break;
      const intro = beat0 < 16, full = inDrums(beat0);
      // Piano arpeggio throughout (the signature), quieter under the full band
      ARP.forEach((k, i) => { const g = intro ? 0.075 : breakdown(beat0) ? 0.085 : 0.05; piano(t + i * STEP * 2, ch.arp[k], g * (i === 0 ? 1.15 : 1), (k - 2) * 0.18, intro ? 3 : 2); });
      // Strings: in from bar 2, fuller on the lifts
      if (beat0 >= 8) strings(t, ch.v, BAR + 0.3, lift(beat0) ? 0.022 : intro ? 0.012 : 0.016, lift(beat0) ? 2800 : 2000);
      if (!intro && !breakdown(beat0)) cello(t, ch.r.replace(/\d/, (d) => String(+d + 1)), BAR + 0.2, 0.035);
      if (lift(beat0)) choir(t, ch.v.slice(1), BAR + 0.4, 0.045);
      if (full) {
        for (let k = 0; k < 4; k++) kick(t + b(k), k ? 0.62 : 0.7);
        clap(t + b(1)); clap(t + b(3));
        if (lift(beat0)) { snap(t + b(1) + 0.012); snap(t + b(3) + 0.012); }
        for (let s = 0; s < 16; s++) shaker(t + s * STEP + (s % 2 ? 0.018 : 0), s % 4 === 2 ? 0.035 : 0.016, s % 2 ? 0.4 : -0.4);
        // Pulse bass: eighth notes on the root, the confident engine
        for (let e = 0; e < 8; e++) bass(t + e * STEP * 2, ch.r, STEP * 1.7, e % 2 ? 0.13 : 0.18);
      } else if (!intro) bass(t, ch.r, BAR, 0.14);
      // Bell theme on alternate four-bar phrases once the band is in
      if (full && beat0 >= 32 && (bar % 8 === 0 || bar % 8 === 2) && (bar % 16 < 8 || lift(beat0))) {
        const th = bar % 8 === 0 ? THEME : THEME2;
        th.forEach(([o, n, len]) => bell(t + b(o), n, lift(beat0) ? 0.06 : 0.045, 0.15));
      }
    }
    // Intro build: heartbeat kick and a riser into the drop
    for (let k = 8; k < 16; k++) kick(b(k), 0.28 + (k - 8) * 0.04);
    riser(b(10), b(16), 0.1); swell(b(16), 1.1, 0.14);
    // Drop and section accents
    hit(b(16), PROG[0], 0.85);
    for (let k = 24; k < 96; k += 8) { swell(b(k), 0.7, 0.05); tom(b(k) - b(0.5), 0.12); }
    swell(b(96), 1, 0.12); hit(b(96), PROG[0], 0.6);
    cymbal(b(108), 0.05);
    // Breakdown: drums filtered away, piano alone, riser back in
    drumF.frequency.setValueAtTime(18000, b(119.5)); drumF.frequency.exponentialRampToValueAtTime(300, b(120.2));
    drumF.frequency.setValueAtTime(300, b(123.9)); drumF.frequency.setValueAtTime(18000, b(124));
    riser(b(121), b(124), 0.12); swell(b(124), 0.8, 0.14); hit(b(124), PROG[0], 0.7);
    swell(b(140), 0.8, 0.08); cymbal(b(140), 0.05);
    // Drums out: three stabs, a breath, the big hit, then the finale
    [152, 153, 154].forEach((k, i) => { strings(b(k), PROG[i % 2 ? 1 : 2].v, 0.45, 0.04, 3400); cello(b(k), "D3", 0.4, 0.08); tom(b(k), 0.3 + i * 0.05); });
    riser(b(154), b(155), 0.12);
    hit(b(155), PROG[0], 1.0); choir(b(155), PROG[0].v, 2, 0.05);
    hit(b(160), PROG[0], 0.5);
    // Final chord, left to ring
    hit(b(176), PROG[0], 1.0);
    strings(b(176), [...PROG[0].v, "D5"], 4, 0.03, 3000); choir(b(176), PROG[0].v, 4, 0.06);
    ["D4", "F#4", "A4", "D5"].forEach((n, i) => piano(b(176) + i * 0.09, n, 0.08, (i - 1.5) * 0.2, 4));
    bell(b(176) + 0.4, "A5", 0.06); bell(b(177), "F#5", 0.05);
    return await ctx.startRendering();
  };
})();
