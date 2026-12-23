// Suena una fuente de theory/sidechain.js (o un groove suelto) con Tone.Offline en una página del servidor de desarrollo:
// `efectos` por canal, `bus` y `solo` (como en un sonido de la app). `cual` = los canales que se oyen al medir (silencia los
// demás después de la llave, igual que el bombo fantasma). Devuelve la última vuelta { sr, datos }.
export async function renderLlave(page, base, { fuente = 'house', groove = null, efectos = null, bus = null, solo = null, vueltas = 2 }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ fuente, groove, efectos, bus, solo, vueltas }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { acordePad } = await import('/teoria-musical/src/audio/pad.js')
      const { silabaVoz } = await import('/teoria-musical/src/audio/voz.js')
      const { canal, soloCanales } = await import('/teoria-musical/src/audio/canales.js')
      const { ponerEfectos } = await import('/teoria-musical/src/audio/efectos.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const { cargarDinamicaFina } = await import('/teoria-musical/src/audio/dinamicaFina.js')
      const { loopLlave } = await import('/teoria-musical/src/theory/sidechain.js')
      const sonido = loopLlave(fuente, { vueltas, ...(groove ? { groove } : {}) })
      const C = (sonido.tiempos * 60) / sonido.bpm
      const buf = await Tone.Offline(async () => {
        await cargarDinamicaFina()
        if (solo) soloCanales(solo)
        if (efectos || bus) ponerEfectos(efectos, bus)
        // El sinte de la melodía, igual al de audio/engine.js (getLead).
        const filtro = new Tone.Filter(5000, 'lowpass').connect(canal('melodia'))
        const lead = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'fatsawtooth', count: 3, spread: 16 },
          envelope: { attack: 0.012, decay: 0.2, sustain: 0.65, release: 0.18 },
        }).connect(filtro)
        lead.volume.value = -17
        for (const e of eventosSonido(sonido)) {
          const t = 0.05 + e.t
          if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
          else if (e.inst === 'melodia') lead.triggerAttackRelease(e.nota, e.duracion, t, e.velocidad)
          else if (e.inst === 'pad') acordePad(e.nota, t, e.duracion, e.velocidad)
          else if (e.inst === 'voz') silabaVoz(e.silaba, e.nota, t, e.duracion, e.velocidad)
          else golpe(e.nota, t, e.velocidad)
        }
      }, 0.05 + vueltas * C)
      const d = buf.getChannelData(0)
      return { sr: buf.sampleRate, datos: Array.from(d.subarray(Math.floor((0.05 + (vueltas - 1) * C) * buf.sampleRate))) }
    },
    { fuente, groove, efectos, bus, solo, vueltas },
  )
}
