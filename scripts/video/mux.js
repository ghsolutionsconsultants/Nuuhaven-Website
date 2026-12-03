// Minimal MP4 (ISO BMFF) writer for one H.264 track from WebCodecs output.
// moov before mdat ("fast start"), so it streams and previews everywhere.
(function () {
  const str = (s) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));
  const u8 = (...v) => new Uint8Array(v);
  const u16 = (...v) => { const a = new Uint8Array(2 * v.length); const d = new DataView(a.buffer); v.forEach((x, i) => d.setUint16(i * 2, x & 0xffff)); return a; };
  const u32 = (...v) => { const a = new Uint8Array(4 * v.length); const d = new DataView(a.buffer); v.forEach((x, i) => d.setUint32(i * 4, x >>> 0)); return a; };
  const cat = (parts) => { const n = parts.reduce((s, p) => s + p.length, 0); const o = new Uint8Array(n); let k = 0; for (const p of parts) { o.set(p, k); k += p.length; } return o; };
  const box = (type, ...p) => { const body = cat(p); return cat([u32(8 + body.length), str(type), body]); };
  const full = (type, v, f, ...p) => box(type, u8(v, (f >> 16) & 255, (f >> 8) & 255, f & 255), ...p);
  const MATRIX = u32(0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000);

  const desc = (tag, body) => { const n = body.length; return cat([u8(tag, 0x80 | ((n >> 21) & 0x7f), 0x80 | ((n >> 14) & 0x7f), 0x80 | ((n >> 7) & 0x7f), n & 0x7f), body]); };
  const esds = (asc, bitrate) => full("esds", 0, 0, desc(0x03, cat([u16(2), u8(0),
    desc(0x04, cat([u8(0x40, 0x15, 0, 0, 0), u32(bitrate, bitrate), desc(0x05, asc)])),
    desc(0x06, u8(0x02))])));

  window.muxMp4 = function (samples, avcC, w, h, fps, audio) {
    const n = samples.length;
    const timescale = fps * 1000, delta = 1000;
    const durMs = Math.round((n * 1000) / fps);
    const keys = samples.map((s, i) => (s.key ? i + 1 : 0)).filter(Boolean);
    const ftyp = box("ftyp", str("isom"), u32(0x200), str("isom"), str("iso2"), str("avc1"), str("mp41"));
    const name = new Uint8Array(32); const nm = str("Nuuhaven H.264"); name[0] = nm.length; name.set(nm, 1);
    const moov = (offset) => box("moov",
      full("mvhd", 0, 0, u32(0, 0, 1000, durMs), u32(0x00010000), u16(0x0100), u16(0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0), u32(2)),
      box("trak",
        full("tkhd", 0, 3, u32(0, 0, 1, 0, durMs), u32(0, 0), u16(0, 0, 0, 0), MATRIX, u32(w * 65536, h * 65536)),
        box("mdia",
          full("mdhd", 0, 0, u32(0, 0, timescale, n * delta), u16(0x55c4, 0)),
          full("hdlr", 0, 0, u32(0), str("vide"), u32(0, 0, 0), str("VideoHandler\0")),
          box("minf",
            full("vmhd", 0, 1, u16(0, 0, 0, 0)),
            box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
            box("stbl",
              full("stsd", 0, 0, u32(1), box("avc1",
                u8(0, 0, 0, 0, 0, 0), u16(1), u16(0, 0), u32(0, 0, 0), u16(w, h), u32(0x00480000, 0x00480000, 0), u16(1), name, u16(0x0018, 0xffff),
                box("avcC", avcC),
                box("pasp", u32(1, 1)))),
              full("stts", 0, 0, u32(1, n, delta)),
              full("stss", 0, 0, u32(keys.length, ...keys)),
              full("stsc", 0, 0, u32(1, 1, n, 1)),
              full("stsz", 0, 0, u32(0, n, ...samples.map((s) => s.data.length))),
              full("stco", 0, 0, u32(1, offset)))))));
    const total = samples.reduce((s, x) => s + x.data.length, 0);
    if (!audio) {
      let mv = moov(0);
      mv = moov(ftyp.length + mv.length + 8);
      return cat([ftyp, mv, u32(8 + total), str("mdat"), ...samples.map((s) => s.data)]);
    }
    // with an AAC soundtrack: a second track whose samples follow the video's
    const an = audio.samples.length, sr = audio.sampleRate;
    const aTotal = audio.samples.reduce((s, x) => s + x.data.length, 0);
    const aDurMs = Math.round((an * 1024 * 1000) / sr);
    const dur = Math.max(durMs, aDurMs);
    const soun = (offset) => box("trak",
      full("tkhd", 0, 3, u32(0, 0, 2, 0, aDurMs), u32(0, 0), u16(0, 1, 0x0100, 0), MATRIX, u32(0, 0)),
      box("mdia",
        full("mdhd", 0, 0, u32(0, 0, sr, an * 1024), u16(0x55c4, 0)),
        full("hdlr", 0, 0, u32(0), str("soun"), u32(0, 0, 0), str("SoundHandler\0")),
        box("minf",
          full("smhd", 0, 0, u16(0, 0)),
          box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
          box("stbl",
            full("stsd", 0, 0, u32(1), box("mp4a", u8(0, 0, 0, 0, 0, 0), u16(1), u32(0, 0), u16(audio.channels, 16), u16(0, 0), u32(sr * 65536), esds(audio.asc, audio.bitrate))),
            full("stts", 0, 0, u32(1, an, 1024)),
            full("stsc", 0, 0, u32(1, 1, an, 1)),
            full("stsz", 0, 0, u32(0, an, ...audio.samples.map((s) => s.data.length))),
            full("stco", 0, 0, u32(1, offset))))));
    const build = (vOff, aOff) => {
      const inner = moov(vOff).subarray(8);
      const mvhdLen = new DataView(inner.buffer, inner.byteOffset).getUint32(0);
      const mvhd = full("mvhd", 0, 0, u32(0, 0, 1000, dur), u32(0x00010000), u16(0x0100), u16(0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0), u32(3));
      return box("moov", mvhd, inner.subarray(mvhdLen), soun(aOff));
    };
    let mv = build(0, 0);
    const vOff = ftyp.length + mv.length + 8;
    mv = build(vOff, vOff + total);
    return cat([ftyp, mv, u32(8 + total + aTotal), str("mdat"), ...samples.map((s) => s.data), ...audio.samples.map((s) => s.data)]);
  };
})();
