// Suena UN golpe de la Caja de ritmos con Tone.Offline (página del servidor de desarrollo): el de siempre (`forma` sin dar) o el moldeado (P4.3).
// { rms (dB, los primeros 0,5 s), cae (s: cuándo queda 25 dB abajo de su punto más alto, en tramos de 10 ms), pico }.
export async function renderGolpes(page, base, casos) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(async (casos) => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { golpe } = await import('/teoria-musical/src/audio/bateria.js')
    const { cerrarAbierto, golpeCaja } = await import('/teoria-musical/src/audio/golpes.js')
    // Los sintes de siempre se crean una vez por contexto: todos los casos van en un mismo render, uno por segundo y medio.
    const CADA = 1.5
    const buf = await Tone.Offline(() => {
      casos.forEach(({ fila, forma, luego }, i) => {
        const t = 0.05 + CADA * i
        if (forma) golpeCaja(fila, t, 0.8, forma)
        else golpe(fila, t, 0.8)
        if (luego) {
          cerrarAbierto(t + luego)
          golpe('hat', t + luego, 0.001)
        }
      })
    }, 0.1 + CADA * casos.length, 1)
    const d = buf.getChannelData(0)
    const sr = buf.sampleRate
    return casos.map((_, i) => {
      const x = d.slice((0.05 + CADA * i) * sr, (0.05 + CADA * (i + 1) - 0.02) * sr)
      const tramos = Array.from({ length: 140 }, (_, k) => {
        const l = x.slice(k * 0.01 * sr, (k + 1) * 0.01 * sr)
        return 10 * Math.log10(l.reduce((s, v) => s + v * v, 0) / l.length + 1e-12)
      })
      const alto = Math.max(...tramos)
      return { rms: 10 * Math.log10(x.slice(0, sr / 2).reduce((s, v) => s + v * v, 0) / (sr / 2)), cae: (tramos.findLastIndex((v) => v > alto - 25) + 1) / 100, pico: x.reduce((m, v) => Math.max(m, Math.abs(v)), 0) }
    })
  }, casos)
}
