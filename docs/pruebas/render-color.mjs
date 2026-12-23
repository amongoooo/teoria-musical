// Suena una fuente de theory/color.js (FUENTES_COLOR) con Tone.Offline en una página del servidor de desarrollo, por
// `efectos` (lista = salida general; objeto = por canal). Devuelve la segunda vuelta { sr, datos }.
// Lo usan docs/pruebas/saturacion.mjs y scripts/calibrar-color.mjs.
export async function renderColor(page, base, { fuente, efectos = null, tono = null }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ fuente, efectos, tono }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { canal } = await import('/teoria-musical/src/audio/canales.js')
      const { ponerEfectos } = await import('/teoria-musical/src/audio/efectos.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const { cargarDinamicaFina } = await import('/teoria-musical/src/audio/dinamicaFina.js')
      const { loopColor } = await import('/teoria-musical/src/theory/color.js')
      const { COMPAS_S } = await import('/teoria-musical/src/theory/dinamica.js')
      const buf = await Tone.Offline(async () => {
        await cargarDinamicaFina()
        if (efectos) ponerEfectos(efectos)
        if (tono) {
          // Un tono puro { hz, amplitud } en vez de la fuente.
          const g = new Tone.Gain(tono.amplitud).connect(canal('808'))
          new Tone.Oscillator(tono.hz, 'sine').connect(g).start(0)
          return
        }
        // El sinte de la melodía, igual al de audio/engine.js (getLead).
        const filtro = new Tone.Filter(5000, 'lowpass').connect(canal('melodia'))
        const lead = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'fatsawtooth', count: 3, spread: 16 },
          envelope: { attack: 0.012, decay: 0.2, sustain: 0.65, release: 0.18 },
        }).connect(filtro)
        lead.volume.value = -17
        for (const e of eventosSonido(loopColor(fuente, { vueltas: 2 }))) {
          const t = 0.05 + e.t
          if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
          else if (e.inst === 'melodia') lead.triggerAttackRelease(e.nota, e.duracion, t, e.velocidad)
          else golpe(e.nota, t, e.velocidad)
        }
      }, 0.05 + 2 * COMPAS_S)
      const d = buf.getChannelData(0)
      return { sr: buf.sampleRate, datos: Array.from(d.subarray(Math.floor((0.05 + COMPAS_S) * buf.sampleRate))) }
    },
    { fuente, efectos, tono },
  )
}
