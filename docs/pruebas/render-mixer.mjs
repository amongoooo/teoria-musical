// Suena un sonido con `mixer` (theory/buses.js → loopMapa) con Tone.Offline en una página del servidor de desarrollo, en estéreo.
// `m`, `despues` = mapas; `cual` = solo estos sonidos; `efectos` = los de `ponerEfectos` ({ bateria: [...] }). Mide entre `desde` y `hasta` (s):
// { rms (dB, los dos lados), brillo (dB de lo que pasa de ~2 kHz), pico }.
export async function renderMixer(page, base, { m, despues = null, cual = null, efectos = null, desde = 0, hasta = 5.2, golpes = null }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ m, despues, cual, efectos, desde, hasta, golpes }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
      const { ponerMixer } = await import('/teoria-musical/src/audio/mixer.js')
      const { ponerEfectos } = await import('/teoria-musical/src/audio/efectos.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const { loopMapa } = await import('/teoria-musical/src/theory/buses.js')
      const sonido = loopMapa(m, { cual: cual ?? undefined })
      const otro = despues && loopMapa(despues, { cual: cual ?? undefined })
      const buf = await Tone.Offline(() => {
        ponerEfectos(efectos)
        const puesto = ponerMixer(sonido.mixer)
        if (otro) puesto.mover(otro.mixer, 2)
        for (const e of eventosSonido(sonido)) {
          if (golpes && e.t > golpes) continue
          const t = 0.03 + e.t
          if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
          else if (e.inst === 'onda') notaOndaEn(e.nota, t, e.duracion, e.velocidad, e.onda)
          else golpe(e.nota, t, e.velocidad)
        }
      }, 5.3, 2)
      const sr = buf.sampleRate
      const k = 1 - Math.exp((-2 * Math.PI * 2000) / sr)
      let [pico, todo, agudo, n] = [0, 0, 0, 0]
      for (const c of [0, 1]) {
        let l = 0
        for (const v of buf.getChannelData(c).slice(desde * sr, hasta * sr)) {
          l += k * (v - l)
          pico = Math.max(pico, Math.abs(v))
          todo += v * v
          agudo += (v - l) ** 2
          n++
        }
      }
      const db = (v) => 10 * Math.log10(v / n + 1e-12)
      return { rms: db(todo), brillo: db(agudo), pico }
    },
    { m, despues, cual, efectos, desde, hasta, golpes },
  )
}
