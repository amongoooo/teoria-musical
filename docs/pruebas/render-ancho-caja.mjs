// Un compás de batería por el Mixer de la Caja de ritmos con Tone.Offline: `mezcla` (theory/mezcla.js, con su ancho) y `una` = en una bocina.
// { izq, der, junto (dB de cada lado y de los dos juntos en mono), parecido (−1 … 1), igual (los dos lados son el mismo), pico }.
export async function renderAnchoCaja(page, base, { mezcla = null, una = false, filas = ['kick', 'snare', 'hat'] }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ mezcla, una, filas }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe } = await import('/teoria-musical/src/audio/bateria.js')
      const { ponerCaja } = await import('/teoria-musical/src/audio/mixer.js')
      const { unaBocina } = await import('/teoria-musical/src/audio/canales.js')
      const PATRON = { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }
      const buf = await Tone.Offline(() => {
        if (mezcla) ponerCaja(mezcla, null)
        if (una) unaBocina(true)
        for (const f of filas) for (const s of PATRON[f]) golpe(f, 0.1 + s / 6, 0.8)
      }, 3, 2)
      const [l, d] = [0, 1].map((c) => buf.getChannelData(c))
      let [ll, dd, ld, dif, pico] = [0, 0, 0, 0, 0]
      for (let i = 0; i < l.length; i++) {
        ll += l[i] ** 2
        dd += d[i] ** 2
        ld += l[i] * d[i]
        dif = Math.max(dif, Math.abs(l[i] - d[i]))
        pico = Math.max(pico, Math.abs(l[i]), Math.abs(d[i]))
      }
      const db = (v) => 10 * Math.log10(v / l.length + 1e-12)
      return { izq: db(ll), der: db(dd), junto: db((ll + dd + 2 * ld) / 4), parecido: ld / Math.sqrt(ll * dd), igual: dif < 1e-6, pico }
    },
    { mezcla, una, filas },
  )
}
