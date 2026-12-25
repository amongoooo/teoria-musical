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

/** Un compás de batería por el Mixer de la Caja de ritmos (`mezcla` y `bus`; los dos sin dar = sin Mixer). { rms, brillo, pico, cresta (pico − rms, dB), rango (lo que un bombo le gana a un hat, dB) }. */
export async function renderCaja(page, base, { mezcla = null, bus, desde = 0 }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ mezcla, bus, desde }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe } = await import('/teoria-musical/src/audio/bateria.js')
      const { ponerCaja } = await import('/teoria-musical/src/audio/mixer.js')
      const PATRON = { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }
      const buf = await Tone.Offline(() => {
        if (mezcla || bus) ponerCaja(mezcla, bus ?? null)
        for (const [f, pasos] of Object.entries(PATRON)) for (const s of pasos) golpe(f, 0.03 + s / 6, 0.8)
      }, 4, 2)
      const sr = buf.sampleRate
      const k = 1 - Math.exp((-2 * Math.PI * 2000) / sr)
      let [pico, todo, agudo, n] = [0, 0, 0, 0]
      for (const c of [0, 1]) {
        let l = 0
        for (const v of buf.getChannelData(c).slice(desde * sr)) {
          l += k * (v - l)
          pico = Math.max(pico, Math.abs(v))
          todo += v * v
          agudo += (v - l) ** 2
          n++
        }
      }
      const db = (v) => 10 * Math.log10(v / n + 1e-12)
      const tramo = (t) => 10 * Math.log10(buf.getChannelData(0).slice(t * sr, (t + 0.12) * sr).reduce((a, v) => a + v * v, 1e-12))
      return { rms: db(todo), brillo: db(agudo), pico, cresta: 20 * Math.log10(pico) - db(todo), rango: tramo(0.03 + 10 / 6) - tramo(0.03 + 14 / 6) }
    },
    { mezcla, bus, desde },
  )
}
