// Suena una batería moldeada (theory/kit.js) o una voz (theory/voz.js) con Tone.Offline en una página del servidor de desarrollo, en estéreo. `suena` = una lista de
// [sonido (con groove y mixer), { desde, hasta, ventanas: [[de, a]…] (s) }]. Por cada una: { rms (dB), pico, bandas (dB, seis de grave a agudo) }.
export const BANDAS = [[20, 60], [60, 200], [200, 600], [600, 2000], [2000, 6000], [6000, 16000]]
export async function renderKit(page, base, suena) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ suena, BANDAS }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { golpeMoldeado } = await import('/teoria-musical/src/audio/golpes.js')
      const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
      const { tocarToma } = await import('/teoria-musical/src/audio/toma.js')
      const { ponerMixer } = await import('/teoria-musical/src/audio/mixer.js')
      const { ponerEfectos } = await import('/teoria-musical/src/audio/efectos.js')
      const { cargarDinamicaFina } = await import('/teoria-musical/src/audio/dinamicaFina.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const [sonido, { ventanas = [[0, 5.2]], bandas = false }] = suena
      const buf = await Tone.Offline(async () => {
        if (sonido.efectos) await cargarDinamicaFina()
        ponerEfectos(sonido.efectos)
        if (sonido.mixer) ponerMixer(sonido.mixer)
        for (const e of eventosSonido(sonido)) {
          const t = 0.03 + e.t
          if (e.inst === 'golpe') golpeMoldeado(e.nota, t, e.velocidad, e.forma)
          else if (e.inst === 'toma') tocarToma(e.toma, t, e.velocidad)
          else if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
          else if (e.inst === 'onda') notaOndaEn(e.nota, t, e.duracion, e.velocidad, e.onda)
          else golpe(e.nota, t, e.velocidad)
        }
      }, 5.3, 2)
      const sr = buf.sampleRate
      const canales = [0, 1].map((c) => buf.getChannelData(c))
      const nivel = (l) => {
        let [s, n] = [0, 0]
        for (const c of l) for (const [de, a] of ventanas) for (let i = Math.round((0.03 + de) * sr); i < Math.min(c.length, (0.03 + a) * sr); i++) [s, n] = [s + c[i] ** 2, n + 1]
        return 10 * Math.log10(s / n + 1e-12)
      }
      const filtrar = async ([lo, hi]) => {
        const c = new OfflineAudioContext(2, buf.length, sr)
        const f = c.createBufferSource()
        f.buffer = buf.get()
        let x = f
        for (const [type, hz] of [['highpass', lo], ['highpass', lo], ['lowpass', hi], ['lowpass', hi]]) {
          const q = c.createBiquadFilter()
          q.type = type
          q.frequency.value = hz
          x = x.connect(q)
        }
        x.connect(c.destination)
        f.start()
        const y = await c.startRendering()
        return nivel([0, 1].map((k) => y.getChannelData(k)))
      }
      return { rms: nivel(canales), pico: Math.max(...canales.map((c) => c.reduce((m, v) => Math.max(m, Math.abs(v)), 0))), ...(bandas ? { bandas: await Promise.all(BANDAS.map(filtrar)) } : {}) }
    },
    { suena, BANDAS },
  )
}
