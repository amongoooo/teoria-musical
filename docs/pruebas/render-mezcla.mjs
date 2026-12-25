// Suena el beat de la P4.1 (theory/mezcla.js → loopMezcla) con Tone.Offline en una página del servidor de desarrollo, en estéreo.
// `cual` = los canales que se oyen; `mezcla` = lo que se pasa a `ponerMezcla` (null = sin mezcla). Devuelve por canal de salida
// { fuerte (dB, con el peso del oído: el cuarto de los ratitos más fuertes), rms (dB) } y el pico.
export async function renderMezcla(page, base, { mezcla = null, cual = null, despues = null, desde = 0, hasta = 5.2 }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ mezcla, cual, despues, desde, hasta }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
      const { canal, soloCanales, ponerMezcla } = await import('/teoria-musical/src/audio/canales.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const { loopMezcla } = await import('/teoria-musical/src/theory/mezcla.js')
      const buf = await Tone.Offline(() => {
        if (cual) soloCanales(cual)
        const puesta = ponerMezcla(mezcla)
        if (despues) puesta.mover(despues, 2)
        for (const e of eventosSonido(loopMezcla())) {
          const t = 0.03 + e.t
          if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
          else if (e.inst === 'onda') notaOndaEn(e.nota, t, e.duracion, e.velocidad, e.onda)
          else golpe(e.nota, t, e.velocidad)
        }
      }, 5.3, 2)
      const sr = buf.sampleRate
      let pico = 0
      const lados = [0, 1].map((c) => {
        const d = buf.getChannelData(c).slice(desde * sr, hasta * sr)
        const [a, k] = [Math.exp((-2 * Math.PI * 60) / sr), 1 - Math.exp((-2 * Math.PI * 1500) / sr)]
        const es = []
        let [h, x, l, e, todo] = [0, 0, 0, 0, 0]
        d.forEach((v, i) => {
          pico = Math.max(pico, Math.abs(v))
          todo += v * v
          h = a * (h + v - x)
          x = v
          l += k * (h - l)
          e += (l + 1.58 * (h - l)) ** 2
          if (i % 1024 === 1023) {
            es.push(e / 1024)
            e = 0
          }
        })
        es.sort((p, q) => q - p)
        const n = Math.ceil(es.length / 4)
        const db = (v) => 10 * Math.log10(v + 1e-12)
        return { fuerte: db(es.slice(0, n).reduce((s, v) => s + v, 0) / n), rms: db(todo / d.length) }
      })
      return { lados, pico }
    },
    { mezcla, cual, despues, desde, hasta },
  )
}
