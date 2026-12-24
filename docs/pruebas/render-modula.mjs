// Suena un loop de theory/modulacion.js con Tone.Offline en una página del servidor de desarrollo, con (o sin) su efecto.
// Con `ruido: true` suena ruido blanco en vez del loop (para medir la respuesta). Devuelve { sr, izq, der } sin los
// primeros 0,5 s.
export async function renderModula(page, base, { fuente = 'pad', efecto = null, ruido = false, segundos = 4 }) {
  await page.goto(`${base}?${Math.random()}`)
  return page.evaluate(
    async ({ fuente, efecto, ruido, segundos }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { acordePad } = await import('/teoria-musical/src/audio/pad.js')
      const { canal, soloCanales } = await import('/teoria-musical/src/audio/canales.js')
      const { ponerEfectos } = await import('/teoria-musical/src/audio/efectos.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const { cargarDinamicaFina } = await import('/teoria-musical/src/audio/dinamicaFina.js')
      const { loopModula } = await import('/teoria-musical/src/theory/modulacion.js')
      const sonido = loopModula(fuente, { efecto, vueltas: 1 })
      const buf = await Tone.Offline(async () => {
        await cargarDinamicaFina()
        soloCanales([fuente === 'pad' ? 'acordes' : '808'])
        if (sonido.efectos) ponerEfectos(sonido.efectos)
        if (ruido) {
          const b = Tone.getContext().createBuffer(1, 44100 * 2, 44100)
          const d = b.getChannelData(0)
          let x = 7
          for (let i = 0; i < d.length; i++) d[i] = 0.2 * ((x = (x * 16807) % 2147483647) / 1073741823.5 - 1)
          const s = new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(b), loop: true }).connect(canal('acordes'))
          s.start(0)
        } else
          for (const e of eventosSonido(sonido)) {
            if (e.inst === '808') nota808(e.nota, 0.05 + e.t, e.duracion, e.velocidad, e)
            else if (e.inst === 'pad') acordePad(e.nota, 0.05 + e.t, e.duracion, e.velocidad)
            else golpe(e.nota, 0.05 + e.t, e.velocidad)
          }
      }, segundos, 2)
      const desde = Math.floor(0.5 * buf.sampleRate)
      return { sr: buf.sampleRate, izq: Array.from(buf.getChannelData(0).subarray(desde)), der: Array.from(buf.getChannelData(buf.numberOfChannels - 1).subarray(desde)) }
    },
    { fuente, efecto, ruido, segundos },
  )
}
