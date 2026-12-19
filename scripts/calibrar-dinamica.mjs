// Calibra el modo DINÁMICA de Oído (theory/oidoDinamica.js): mide con Tone.Offline, en el navegador, el pico de cada
// fuente (batería, beat, entero) y, para cada compresor (o transient shaper, nivel 6) que puede sonar, la SALIDA que lo
// deja con el mismo volumen (RMS) que lo seco. Escribe src/theory/dinamicaCalibrada.js. Correrlo solo si cambian los loops o los ajustes del modo.
// Uso: node scripts/calibrar-dinamica.mjs   (arranca solo un servidor de desarrollo de Vite en el puerto 5198)
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const PUERTO = 5198
const DEV = `http://localhost:${PUERTO}/teoria-musical/`
const vite = spawn('npx', ['vite', '--port', String(PUERTO), '--strictPort'], { stdio: 'ignore' })
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(DEV)).ok) break
  } catch {}
  await esperar(500)
}

const browser = await chromium.launch()
const page = await browser.newPage()

/**
 * Una pasada en una página nueva (los canales y la cadena son de un solo contexto de audio): la fuente dos veces y, si
 * hay `efecto`, por él (un compresor con su Mix en 1 y salida 0, o el transient shaper con salida 0, que necesita su
 * worklet en el contexto de Tone.Offline). Devuelve la segunda vuelta (muestras) y el sample rate.
 */
async function render(fuente, efecto) {
  await page.goto(DEV)
  return page.evaluate(
    async ({ fuente, efecto }) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
      const { ponerCadena } = await import('/teoria-musical/src/audio/efectos.js')
      const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
      const { cargarDinamicaFina } = await import('/teoria-musical/src/audio/dinamicaFina.js')
      const { loopDinamica, COMPAS_S } = await import('/teoria-musical/src/theory/dinamica.js')
      const sonido = loopDinamica(fuente, { vueltas: 2 })
      const buf = await Tone.Offline(async () => {
        if (efecto?.tipo === 'transitorio') await cargarDinamicaFina()
        if (efecto) ponerCadena([{ ...efecto, ...(efecto.tipo === 'compresor' ? { mezcla: 1 } : {}), salida: 0 }]).conEfecto(true)
        // El sinte de la melodía, igual al de audio/engine.js (getLead).
        const filtro = new Tone.Filter(5000, 'lowpass').toDestination()
        const lead = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'fatsawtooth', count: 3, spread: 16 },
          envelope: { attack: 0.012, decay: 0.2, sustain: 0.65, release: 0.18 },
        }).connect(filtro)
        lead.volume.value = -17
        for (const e of eventosSonido(sonido)) {
          const t = 0.05 + e.t
          if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
          else if (e.inst === 'melodia') lead.triggerAttackRelease(e.nota, e.duracion, t, e.velocidad)
          else golpe(e.nota, t, e.velocidad)
        }
      }, 0.05 + 2 * COMPAS_S + 0.3)
      const d = buf.getChannelData(0)
      const desde = Math.floor((0.05 + COMPAS_S) * buf.sampleRate)
      return { sr: buf.sampleRate, datos: Array.from(d.subarray(desde)) }
    },
    { fuente, efecto },
  )
}

const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length)
const db = (x) => 20 * Math.log10(x)
// Primero oido.js (oidoDinamica.js se importa a través de él: se importan entre sí).
await import('../src/theory/oido.js')
const { ajustesPosibles, claveCalibracion, efectoDinamica } = await import('../src/theory/oidoDinamica.js')
// Lo mismo que audio/efectos.js (RETRASO_COMPRESOR): ese archivo usa Tone y no se importa en node.
const RETRASO_COMPRESOR = 0.006

const seco = {}
const pico = {}
for (const fuente of ['bateria', 'beat', 'entero']) {
  const r = await render(fuente, null)
  seco[fuente] = r
  pico[fuente] = Math.round(db(r.datos.reduce((m, x) => Math.max(m, Math.abs(x)), 0)) * 10) / 10
  console.log(fuente, 'pico', pico[fuente], 'dB · rms', db(rms(r.datos)).toFixed(1), 'dB')
}

const salida = {}
for (const { tipo, dif, fuente } of ajustesPosibles()) {
  const efecto = efectoDinamica(tipo, dif, fuente, { pico, salida: {} })
  const mezcla = efecto.mezcla ?? 1
  const W = (await render(fuente, efecto)).datos
  const { sr, datos: D } = seco[fuente]
  const objetivo = rms(D)
  // Lo seco del Mix va retrasado lo que mira adelante el compresor.
  const k = Math.round(RETRASO_COMPRESOR * sr)
  const mezclar = (g) => W.map((w, i) => (1 - mezcla) * (D[i - k] ?? 0) + mezcla * g * w)
  let lo = 0.1
  let hi = 30
  for (let i = 0; i < 40; i++) {
    const g = Math.sqrt(lo * hi)
    if (rms(mezclar(g)) < objetivo) lo = g
    else hi = g
  }
  const s = Math.round(db(Math.sqrt(lo * hi)) * 10) / 10
  salida[claveCalibracion(tipo, dif, fuente)] = s
  console.log(claveCalibracion(tipo, dif, fuente), efecto.tipo === 'compresor' ? `umbral ${efecto.umbral}` : `${efecto.ataque} / ${efecto.sustain} %`, 'salida', s)
}

await browser.close()
vite.kill()

const lineas = Object.entries(salida).map(([k, v]) => `    '${k}': ${v},`)
writeFileSync(
  new URL('../src/theory/dinamicaCalibrada.js', import.meta.url),
  `// GENERADO por scripts/calibrar-dinamica.mjs: no editar a mano. Pico de cada fuente (dB) y la SALIDA (dB) de cada
// compresor (y transient shaper) del modo Dinámica para que suene igual de fuerte (RMS) que lo seco.
export const CALIBRACION = {
  pico: ${JSON.stringify(pico).replace(/"/g, "'").replace(/,/g, ', ').replace(/:/g, ': ')},
  salida: {
${lineas.join('\n')}
  },
}
`,
)
console.log('Escrito src/theory/dinamicaCalibrada.js con', lineas.length, 'ajustes')
