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

  window.muxMp4 = function (samples, avcC, w, h, fps) {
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
    let mv = moov(0);
    mv = moov(ftyp.length + mv.length + 8);
    return cat([ftyp, mv, u32(8 + total), str("mdat"), ...samples.map((s) => s.data)]);
  };
})();
