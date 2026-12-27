// Prueba la P4.6 «Referencias y escucha» (propuesta aprobada: https://claude.ai/artifact/ASAMLDxVLeXGmf2LTL7TkC) y el nivel 10 de Mezcla, a
// 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, las respuestas de cada ronda, lo que se dibuja contra lo que suena y la práctica;
//  - audio (en el navegador): los filtros de cada lugar son los mismos que los del navegador;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S54 y S55 en todos sus usos y la práctica jugada;
//  - la Caja de ritmos (`caja` y la parte 6): los lugares, la referencia tan fuerte como tu ritmo, y que todo se guarde y se apague.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/referencias.mjs [carpeta-de-capturas]   (SOLO=datos,audio,caja  SOLO=claro1…oscuro6)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const resultados = {}
let fallos = 0
const comprobar = (r, nombre, ok, detalle = '') => {
  r[nombre] = ok ? 'ok' : `FALLA ${detalle}`
  if (!ok) fallos++
}
const R = await import('../../src/theory/referencias.js')
const { muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.6')
const PASOS = pasos.length
const zona = (id) => R.ZONAS.findIndex((z) => z.id === id)
const REF = R.barrasDe(R.REF)
const n1 = (v) => v.toFixed(1)
const pico = (d) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.6', codigoLeccion('15.6') === 'P4.6', codigoLeccion('15.6'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.6']?.requiere.join() === '15.1,14.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.6']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 O8 S54 O2 S54 O2 S54 S55 S55 O2 O2 S55 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,1,2,3,4,5,8,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.6 en su lugar', ORDEN.indexOf('15.6') === 109 && VERSIONES.includes(110) && VERSIONES.at(-1) === ORDEN.length)

  // Balance: cada ronda empieza mal, sin mover nada ya queda cerca, y con un solo fader no basta si eran dos.
  const falla = (off) => R.fallaBalance(R.barrasDe({ off }), REF)
  comprobar(r, 'tu mezcla sin problemas está cerca de la referencia', !falla({}), JSON.stringify(falla({})))
  const ESPERADAS = ['barro', 'graves', 'medios']
  pasos[4].objetivo.rondas.forEach((x, i) => {
    const f = falla(x.desde)
    comprobar(r, `balance ${i}: empieza mal en ${ESPERADAS[i]}`, f?.z === zona(ESPERADAS[i]), JSON.stringify(f))
  })
  const [turbia] = pasos[4].objetivo.rondas
  comprobar(r, 'balance 0: hay que arreglar los dos', falla({ ...turbia.desde, acordes: 0 }) && falla({ ...turbia.desde, hats: 0 }))
  comprobar(r, 'balance: vale quedar a 2 dB, no hay que clavarle', !falla({ grave: 2 }) && !falla({ acordes: 2 }) && !falla({ melodia: -2 }))
  comprobar(r, 'volumen: ±1,5 dB', !R.fallaVolumen(1) && R.fallaVolumen(7) === 'sobra' && R.fallaVolumen(-3) === 'falta')
  const rango = Object.values(R.REFERENCIAS).map((x) => R.enZonas(R.barrasDe(x)))
  const ancho = R.ZONAS.map((_, z) => Math.max(...rango.map((l) => l[z])) - Math.min(...rango.map((l) => l[z])))
  comprobar(r, `las tres coinciden en medio y no en las orillas (${ancho.map(n1).join(' ')})`, Math.max(ancho[1], ancho[2]) < 3 && Math.min(ancho[0], ancho[4]) > 5)

  // Lugares: cuando es el lugar, a la referencia le pasa lo mismo; cuando es la mezcla, no.
  for (const [i, x] of pasos[8].objetivo.rondas.entries()) {
    const de = (y) => R.enZonas(R.barrasDe({ ...y, lugar: x.donde }))[zona(x.quien)]
    const dif = Math.abs(de(x.x ?? {}) - de({ ...R.REF, ...x.ref }))
    comprobar(r, `lugar ${i}: ${x.es} (${n1(dif)} dB de diferencia)`, x.es === 'lugar' ? dif < 1 : dif > 3.5)
  }
  // Lo que se dibuja sale de una suma; lo que suena, de las muestras.
  const casos = [{}, R.REF, { off: { acordes: 11, hats: -5 } }, { limpio: true }, ...['celular', 'coche', 'bajito'].map((lugar) => ({ lugar, off: { grave: 3 } }))]
  const lejos = casos.map((x) => {
    const [a, b] = [R.enZonas(R.medir(muestrasDe(R.suena(x).bufer))), R.enZonas(R.barrasDe(x))].map((l) => l.map((v) => v))
    const sube = a.map((v, i) => v - b[i])
    return Math.max(...sube) - Math.min(...sube)
  })
  comprobar(r, `lo que se dibuja es lo que suena (${n1(Math.max(...lejos))} dB)`, Math.max(...lejos) < 1.5, lejos.map(n1).join())
  const [a, b] = pasos[12].lados.map((l) => R.fuerte(R.medir(muestrasDe(l.sonido.bufer))))
  comprobar(r, 'igual de fuertes', Math.abs(a - b) < 0.6, `${n1(a)} ${n1(b)}`)
  // audio/bufer.js los toca a 0,6.
  const sonidos = [...pasos.flatMap((p) => (p.rondas ?? []).flatMap((x) => x.sonidos ?? [])), R.suena({ ...R.REF, vol: 7 }), R.suena({ ...R.REF, vol: 21 })]
  const picos = sonidos.map((s) => 0.6 * pico(muestrasDe(s.bufer)))
  comprobar(r, `bajo el techo (${Math.max(...picos).toFixed(2)})`, Math.max(...picos) < 0.9 && picos.every((p) => p > 0.02))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: el nivel 10, con la 15.6', m.niveles >= 10 && m.requiereNivel[10] === '15.6')
  const malos = []
  const salieron = new Set()
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(10, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(10).some((o) => o.id === p.item) || !p.mezcla.balance) malos.push(`${dif} ${p.item}`)
    }
  comprobar(r, 'Mezcla: salen las cinco', !malos.length && salieron.size === 5, `${malos.slice(0, 4)} ${salieron.size}`)
  const DONDE = { grave: 'graves', turbia: 'barro', brillo: 'aire', melodia: 'medios' }
  const mal = Object.entries(DONDE).flatMap(([que, z]) => [1, 2, 3, 4, 5].filter((d) => falla(R.conProblema(que, d).off)?.z !== zona(z)).map((d) => que + d))
  comprobar(r, 'Mezcla: cada problema se mide donde es, en las cinco dificultades', !mal.length, mal.join())
}

/** Los filtros calculados contra los del navegador. */
async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const suyo = await page.evaluate(
    ([lugares, centros]) => {
      const c = new OfflineAudioContext(1, 1, 44100)
      return Object.fromEntries(
        Object.entries(lugares).map(([id, { vol, filtros }]) => {
          const e = centros.map(() => vol ** 2)
          for (const [tipo, f, g, q] of filtros) {
            const b = c.createBiquadFilter()
            b.type = tipo
            b.frequency.value = f
            b.gain.value = g
            if (q) b.Q.value = tipo === 'highpass' ? 20 * Math.log10(q) : q
            const m = new Float32Array(centros.length)
            b.getFrequencyResponse(Float32Array.from(centros), m, new Float32Array(centros.length))
            m.forEach((x, i) => (e[i] *= x * x))
          }
          return [id, e]
        }),
      )
    },
    [R.LUGARES, R.CENTROS],
  )
  for (const id of Object.keys(R.LUGARES)) {
    const dif = Math.max(...R.pasa(id).map((x, i) => Math.abs(10 * Math.log10(x / suyo[id][i]))))
    comprobar(r, `${id}: el filtro calculado es el del navegador (${dif.toFixed(3)} dB)`, dif < 0.05)
  }
  await browser.close()
}

/** Un WAV mono de 16 bits. */
function wav(d, sr = 44100) {
  const b = Buffer.alloc(44 + d.length * 2)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + d.length * 2, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(sr, 24)
  b.writeUInt32LE(sr * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(d.length * 2, 40)
  d.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2))
  return b
}

/** La salida de la Caja con Tone.Offline: cada lugar deja pasar lo que se dibuja, y la referencia toma el turno. */
async function caja() {
  const r = (resultados.caja = {})
  const browser = await chromium.launch()
  // Cada uno en su página: la salida se queda en el contexto donde se puso.
  const render = async (cual) => {
    const page = await browser.newPage()
    await page.goto(BASE)
    const o = await page.evaluate(async (cual) => {
      const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
      const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
      const S = await import('/teoria-musical/src/audio/salida.js')
      const R = await import('/teoria-musical/src/theory/referencias.js')
      const { azar } = await import('/teoria-musical/src/theory/cortes.js')
      const r = azar(5)
      const ruido = Float32Array.from({ length: 44100 * 2 }, () => 0.2 * r())
      const tono = Float32Array.from({ length: 44100 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 441 * i) / 44100))
      const b = await Tone.Offline(() => {
        const x = Tone.getContext().createBuffer(1, ruido.length, 44100)
        x.copyToChannel(ruido, 0)
        new Tone.ToneBufferSource({ url: new Tone.ToneAudioBuffer(x) }).toDestination().start(0)
        if (cual === 'nada') return
        if (cual === 'ref' || cual === 'vuelve') {
          S.rodarReferencia(tono, 44100)
          S.turno(cual === 'ref' ? 0.5 : null)
        } else S.probarEn(cual)
      }, 2, 2)
      const d = b.getChannelData(0).slice(12000)
      return { barras: R.medir(d, 40), rms: Math.sqrt(d.reduce((e, v) => e + v * v, 0) / d.length) }
    }, cual)
    await page.close()
    return [cual, o]
  }
  const sale = Object.fromEntries(await Promise.all(['nada', ...Object.keys(R.LUGARES), 'ref', 'vuelve'].map(render)))
  for (const id of Object.keys(R.LUGARES)) {
    const dif = Math.max(...sale[id].barras.map((e, i) => Math.abs(10 * Math.log10(e / sale.nada.barras[i] / R.pasa(id)[i]))).slice(id === 'celular' ? 10 : 0))
    comprobar(r, `${id}: sale lo que se dibuja (${n1(dif)} dB)`, dif < 1.2)
  }
  comprobar(r, 'la referencia suena sola y a su volumen', Math.abs(sale.ref.rms - 0.25 / Math.SQRT2) < 0.004, String(sale.ref.rms))
  comprobar(r, 'y al volver, solo lo tuyo', Math.abs(sale.vuelve.rms / sale.nada.rms - 1) < 0.01, `${sale.vuelve.rms} ${sale.nada.rms}`)
  await browser.close()
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const preparar = async (progreso, { opciones = {}, oido = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
      },
      [tema, progreso, opciones, oido],
    )
  }
  const irAlPaso = async (n) => {
    await preparar({ lecciones: { '15.6': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.6/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 9000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(400)
  }
  const ab = (id) => page.locator(`[data-ab="${id}"]`)
  const estado = (que) => page.locator(`[data-${que}]`).getAttribute(`data-${que}`)
  /** Oye las dos. */
  const lasDos = async () => {
    await ab('ref').click()
    await espera(1300)
    await ab('tuya').click()
    await espera(1200)
  }
  /** Un fader hasta `v`, como lo deja el dedo. */
  const poner = async (id, v) => {
    await page.locator(`[data-fader="${id}"]`).fill(String(v))
    await espera(120)
  }
  const marca = () => page.locator('[data-siluetas]').evaluate((n) => `${n.dataset.marca ?? ''} ${n.dataset.zona ?? ''}`.trim())
  const conLinea = () => page.locator('[data-siluetas]').evaluate((n) => 'otra' in n.dataset)
  const lugar = (id) => page.locator(`[data-lugar="${id}"]`)
  const opcion = (t) => page.locator('button[aria-pressed]:not([data-boton-bandera]):not([data-panel-play])', { hasText: t })

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.6-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(2)
    comprobar(r, 'volumen: primero se oye y se mueve', await boton().isDisabled())
    await lasDos()
    await poner('ref', -3)
    await apretar()
    comprobar(r, 'volumen: en oro si todavía gana', (await estado('al-lado')) === 'aviso' && /sigue ganando/.test(await info()), await info())
    await poner('ref', -7)
    await apretar()
    comprobar(r, 'volumen: igual de fuertes', (await estado('al-lado')) === 'bien', await info())
    await foto('15.6-volumen-bien')
    await irAlPaso(6)
    comprobar(r, 'rango: espera a las tres', await boton().isDisabled())
    for (const id of ['una', 'dos', 'tres']) {
      await ab(id).click()
      await espera(1300)
    }
    await ab('tuya').click()
    await espera(400)
    comprobar(r, 'rango: la franja y el mensaje', (await listo()) && (await page.locator('[data-franja-ref]').count()) === 30 && /coinciden/.test(await info()), await info())
    await foto('15.6-rango')
  } else if (parte === 3) {
    await irAlPaso(4)
    await lasDos()
    comprobar(r, 'balance: la silueta de la referencia no sale antes de fallar', !(await conLinea()))
    comprobar(r, 'balance: los faders empiezan en medio', (await page.locator('[data-fader]').evaluateAll((l) => l.map((n) => n.value).join())) === '0,0,0,0')
    await poner('hats', 5)
    await apretar()
    comprobar(r, 'balance: en oro el barro, con la referencia dibujada', (await marca()) === 'oro barro' && (await conLinea()) && /Barro/.test(await info()), `${await marca()} ${await info()}`)
    await foto('15.6-balance-oro')
    await poner('acordes', -10)
    await apretar()
    comprobar(r, 'balance: vale cerca, sin clavarle', (await estado('al-lado')) === 'bien', `${await marca()} ${await info()}`)
    await foto('15.6-balance-bien')
    await apretar()
    await lasDos()
    await poner('melodia', 3)
    await apretar()
    await apretar()
    comprobar(r, 'balance: al segundo error, en rojo y con el fader en su lugar', (await estado('al-lado')) === 'rojo' && (await marca()) === 'mal graves' && (await page.locator('[data-fader="grave"]').inputValue()) === '-9', await marca())
    await foto('15.6-balance-rojo')
    await apretar()
    await lasDos()
    await poner('melodia', 12)
    await poner('grave', -4)
    await apretar()
    comprobar(r, 'balance: la tercera', (await estado('al-lado')) === 'bien', `${await marca()} ${await info()}`)
  } else if (parte === 4) {
    await irAlPaso(7)
    for (const id of ['audifonos', 'celular', 'coche', 'bajito']) {
      await lugar(id).click()
      await espera(1300)
      await foto(`15.6-lugar-${id}`)
    }
    comprobar(r, 'cuatro lugares: los cuatro con ✓', (await page.locator('[data-oido]').count()) === 4 && (await listo()) && /nunca cambió/.test(await info()), await info())
    await irAlPaso(8)
    comprobar(r, 'juzgar: no se contesta sin oír las dos', await page.locator('[data-es="lugar"]').isDisabled())
    for (const [i, x] of pasos[8].objetivo.rondas.entries()) {
      await lasDos()
      if (!i) await foto('15.6-juzgar')
      await page.locator(`[data-es="${i === 1 ? 'lugar' : x.es}"]`).click()
      await apretar()
      comprobar(r, `juzgar ${i}: ${i === 1 ? 'un solo intento, en rojo' : 'bien'}`, (await estado('lugares')) === (i === 1 ? 'rojo' : 'bien') && (await marca()) === `${i === 1 ? 'mal' : 'bien'} ${x.quien}`, `${await estado('lugares')} ${await marca()}`)
      await foto(`15.6-juzgar-${i}`)
      if (i < 3) await apretar()
    }
    await irAlPaso(11)
    for (const [id, marcas] of [['audifonos', ['melodia']], ['celular', ['sinbajo']], ['coche', ['retumba', 'melodia']], ['bajito', ['melodia']]]) {
      await lugar(id).click()
      await espera(1300)
      for (const m of marcas) await page.locator(`[data-oye="${m}"]`).click()
    }
    comprobar(r, 'tu lista: primero lo que se repite', (await listo()) && (await page.locator('[data-lista]').getAttribute('data-lista')) === 'melodia,retumba,sinbajo' && /Primero: melodía lejos/.test(await info()), await page.locator('[data-lista]').getAttribute('data-lista'))
    await foto('15.6-lista')
  } else if (parte === 5) {
    await irAlPaso(0)
    await opcion('Brillo').click()
    await apretar()
    comprobar(r, 'elegir: la respuesta trae su dibujo', (await page.locator('[data-curva-respuesta] [data-balance-chico]').count()) === 1, await info())
    await foto('15.6-brillo')
    await irAlPaso(1)
    for (const f of pasos[1].rondas[0].fichas) {
      await page.locator(`[data-ficha="${f.nombre}"]`).click()
      await page.locator(`[data-caja="${f.caja}"]`).click()
    }
    await apretar()
    comprobar(r, 'clasificar', /otro mundo/.test(await info()), await info())
    await foto('15.6-clasificar')
    await preparar({ lecciones: { '15.1': { completada: true }, '15.6': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel: 10, nivelMax: 10, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/mezcla')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('mezcla-10')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Mezcla 10: acertar enseña qué se separó', ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-balance-chico]').count()) === 1, `${buena} ${ancho} ${await info()}`)
    await foto('mezcla-10-respuesta')
  } else if (parte === 6) {
    const PATRON = { patron: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, bpm: 92, swing: 0 }
    const mezclaVista = () => ab('mezcla').click().then(() => espera(300))
    const abrir = async (lecciones) => {
      await preparar({ lecciones: { '12.1': { completada: true }, '15.1': { completada: true }, '15.2': { completada: true }, '15.5': { completada: true }, ...lecciones }, retos: {} })
      await page.evaluate((x) => localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(x)), PATRON)
      await page.goto(BASE + '#/caja')
      await page.reload()
      await espera(700)
      await mezclaVista()
    }
    const guardada = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).referencia)
    const turno = () => page.locator('[data-referencia]').getAttribute('data-referencia')
    const suenaRitmo = async () => (await page.locator('[data-rack="sonando"]').count()) === 1
    /** Qué tan fuerte sale de las bocinas (dB). */
    const oye = () =>
      page.evaluate(async () => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const R = await import('/teoria-musical/src/theory/referencias.js')
        const a = Tone.getContext().createAnalyser()
        a.fftSize = 4096
        Tone.connect(Tone.getDestination().output, a)
        const barras = new Array(30).fill(0)
        let pico = 0
        for (let k = 0; k < 64; k++) {
          const d = new Float32Array(4096)
          a.getFloatTimeDomainData(d)
          pico = Math.max(pico, ...d)
          const c = R.nuevaCuenta()
          R.sumarVentana(c, d, Tone.getContext().sampleRate)
          c.barras.forEach((e, i) => (barras[i] += e / 64))
          await new Promise((x) => setTimeout(x, 41))
        }
        return { fuerte: R.fuerte(barras), pico, graves: R.enZonas(barras)[0] }
      })
    await abrir({})
    comprobar(r, 'sin la P4.6 no salen', (await page.locator('[data-lugar]').count()) + (await page.locator('[data-abrir-referencia]').count()) === 0)
    await abrir({ '15.6': { completada: true } })
    await foto('caja-sin-referencia')
    await lugar('celular').click()
    await espera(700)
    comprobar(r, 'tocar un lugar enciende el ritmo', (await suenaRitmo()) && (await lugar('celular').getAttribute('aria-pressed')) === 'true')
    const cel = await oye()
    await lugar('audifonos').click()
    await espera(300)
    const aud = await oye()
    comprobar(r, `en el celular no hay grave (${n1(cel.graves)} contra ${n1(aud.graves)} dB)`, aud.graves - cel.graves > 15)
    await page.locator('[data-abrir-referencia]').click()
    await espera(400)
    comprobar(r, 'abrir: solo desde un archivo', (await page.locator('[data-abrir]').count()) === 1 && (await page.locator('[data-grabar]').count()) === 0)
    await foto('caja-abrir-referencia')
    await page.locator('[data-archivo]').setInputFiles({ name: 'Mi cancion favorita de siempre.wav', mimeType: 'audio/wav', buffer: wav(muestrasDe(R.suena(R.REF).bufer).map((x) => x * 0.75)) })
    await page.locator('[data-usar]').click()
    await espera(4200)
    comprobar(r, 'al usarla sigue tu ritmo, con las dos siluetas', (await turno()) === 'tuya' && (await suenaRitmo()) && (await conLinea()) && (await guardada()) === 'Mi cancion favorita', `${await turno()} ${await guardada()}`)
    await foto('caja-referencia-tuya')
    const mia = await oye()
    await ab('ref').click()
    await espera(400)
    const ella = await oye()
    comprobar(r, `igual de fuertes (${n1(mia.fuerte)} y ${n1(ella.fuerte)} dB)`, Math.abs(mia.fuerte - ella.fuerte) < 1.5 && ella.pico < 1, JSON.stringify([mia, ella]))
    comprobar(r, 'el ritmo sigue corriendo debajo', (await suenaRitmo()) && (await turno()) === 'ref')
    await foto('caja-referencia-ella')
    await ab('pasos').click()
    await espera(300)
    const sola = await oye()
    comprobar(r, 'al salir de la mezcla vuelve tu ritmo', Math.abs(sola.fuerte - mia.fuerte) < 1.5, n1(sola.fuerte))
    await page.reload()
    await espera(700)
    await mezclaVista()
    await espera(500)
    comprobar(r, 'al volver, ahí está, sin sonar', (await turno()) === 'tuya' && !(await suenaRitmo()))
    await ab('ref').click()
    await espera(500)
    comprobar(r, 'se puede empezar por ella', (await turno()) === 'ref' && (await oye()).fuerte > -10)
    await page.goto(BASE + '#/cortadora')
    await espera(900)
    await page.goto(BASE + '#/caja')
    await espera(700)
    await mezclaVista()
    await espera(400)
    comprobar(r, 'la Cortadora no la borra', (await turno()) === 'tuya', await turno())
    await page.locator('[data-quitar-referencia]').click()
    comprobar(r, 'quitarla', (await turno()) === 'vacia' && (await guardada()) === null)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Caja: sin scroll de lado', ancho <= 376, String(ancho))
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, caja, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5, 6].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
