// Prueba la P3.5 «La envolvente que mueve otras cosas» (propuesta aprobada: https://claude.ai/artifact/HJX7nup1YbHfMRvMG9FHdm) y el
// nivel 7 de Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L25, S23, S24), código de tu camino y las cuentas de theory/mueve.js;
//  - audio (Tone.Offline): el filtro y la altura que suenan = los que se dibujan (también soltando a medio ataque), el techo, y que
//    los cuatro de Timbre 7 no se distingan por el volumen;
//  - los 16 pasos sin errores ni scroll de lado; L25; S23 y S24 (zonas, igualar, arreglar: oro, verde y rojo).
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/mueve.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1: 6 partes, claro1…oscuro3; en paralelo, de 3 en 3)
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
const PASOS = 16
const E = await import('../../src/theory/envolvente.js')
const M = await import('../../src/theory/mueve.js')
const F = await import('../../src/theory/filtro.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.5', codigoLeccion('13.5') === 'P3.5', codigoLeccion('13.5'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.3 y 13.4', CATALOGO['13.5']?.requiere.join() === '13.3,13.4')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.5']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.5')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L25 S23 S23 O2 O2 S7 S23 S23 S24 S24 S23 O6 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan igualar y arreglar; la mano y explorar no', [1, 2, 3, 9].every((i) => !puedeFallar(pasos[i])) && [6, 7, 8, 10, 11].every((i) => puedeFallar(pasos[i])))
  comprobar(r, 'la P3.4 sigue con sus códigos', getLeccion('13.4').pasos.map((p, i) => codigoPaso(p, i)).join(' ') === 'L2 L24 S22 S22 S22 O2 O2 S7 S22 S22 S22 O6 S22 L5 L1 X1')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.5 al final', ORDEN.at(-1) === '13.5' && VERSIONES.at(-1) === ORDEN.length)
  comprobar(r, 'el corte: arriba, a la mitad, al revés y con topes', M.llegaA(250, 4) === 4000 && M.llegaA(250, 4, 0.5) === 1000 && M.llegaA(1600, -3) === 200 && M.llegaA(12000, 5) === 18000 && M.llegaA(80, -5) === 60)
  comprobar(r, 'la cantidad: textos e imán en cero', [M.textoCant(0), M.textoCant(3.5), M.textoCant(-2)].join() === '0,+3.5 oct,−2 oct' && M.redondaCant(0.1) === 0 && M.redondaCant(9) === 5 && M.redondaCant(-1.26) === -1.3)
  comprobar(r, 'la caída: arranca arriba y llega a su nota', M.alturaEn({ semis: 30, t: 0.1 }, 0) === 30 && M.alturaEn({ semis: 30, t: 0.1 }, 0.1) < 0.25)
  const { rondas } = pasos[6].objetivo
  comprobar(r, 'igualar: empiezan mal y dicen hacia dónde', rondas.every((x) => E.fallaIgualar({ ...x.env, ...x.inicial }, x.env, x.partes)) && E.fallaIgualar({ cant: 1 }, { cant: 3 }, ['cant']) === 'cMas' && E.fallaIgualar({ cant: 5 }, { cant: 3 }, ['cant']) === 'cMenos' && E.fallaIgualar({ cant: 3.5 }, { cant: 3 }, ['cant']) === null)
  const arreglos = [7, 8, 10, 11].map((i) => pasos[i].objetivo)
  const falla = (o, x) => M.FALLAS_MUEVE[o.falla](x, o.filtro)
  comprobar(r, 'arreglos: empiezan mal, la solución pasa y todo aviso tiene su texto', arreglos.every((o) => o.avisos[falla(o, o.env ?? o.caida)] && falla(o, { ...(o.env ?? o.caida), ...o.solucion }) === null) && ['laser', 'clic', 'tono'].every((k) => arreglos[2].avisos[k]) && ['pronto', 'tarde'].every((k) => arreglos[3].avisos[k]))
  const pad = E.loopEnv('amanecer', {}, { beat: true })
  comprobar(r, 'el pad amanece justo cuando entra el beat', Math.abs((pad.groove.find((e) => e.nota === 'kick').inicio * 60) / pad.bpm / 4 - 4 / 3) < 0.01 && pad.groove.every((e) => e.inicio < pad.tiempos * 4))
  const quedan = [2, 3].map((i) => pasos[i].objetivo).every((o) => o.zonas.every((z) => (!z.cant || Math.abs(z.cant[0]) <= M.RANGO_CANT) && (!z.d || z.d[1] >= E.RANGO_ENV.d[0])))
  comprobar(r, 'las zonas caen dentro de lo que se puede arrastrar', quedan && pasos[9].objetivo.zonas.every((z) => z.semis[0] < M.RANGO_CAIDA.semis[1] && (!z.t || z.t[0] < M.RANGO_CAIDA.t[1])))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 7 niveles, el 7 con la 13.5', m.niveles === 7 && m.requiereNivel[7] === '13.5')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(7, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const suena = p.sonido.onda
      if (!m.opciones(7).some((o) => o.id === p.item) || !(suena.filtro.mueve || suena.caida) || /undefined|NaN/.test(p.explicacion)) raros.push(d)
    }
  comprobar(r, 'Timbre 7: todas las respuestas salen, en los cinco contextos', raros.length === 0 && salieron.size === 4, raros.join())
  comprobar(r, 'Timbre: lo nuevo del nivel 7', m.elementosNuevos(7).join() === 'quieto,abre,cierra,cae')
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  /** Suena con Tone.Offline: { sr, d }. */
  const render = async (sonido, segundos = 3) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ sonido, segundos }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { golpe } = await import('/teoria-musical/src/audio/bateria.js')
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
        const buf = await Tone.Offline(() => {
          for (const e of eventosSonido(sonido)) {
            if (e.inst === 'onda') notaOndaEn(e.nota, 0.05 + e.t, e.duracion, e.velocidad, e.onda)
            else golpe(e.nota, 0.05 + e.t, e.velocidad)
          }
        }, segundos, 2)
        return { sr: buf.sampleRate, d: Array.from(buf.getChannelData(0)) }
      },
      { sonido, segundos },
    )
  }
  const rms = ({ sr, d }, de, a) => {
    const s = d.slice(Math.round((0.05 + de) * sr), Math.round((0.05 + a) * sr))
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  // El filtro: un seno de 440 Hz que pasa por él. Su volumen dice dónde va el corte.
  const VOL = { a: 0.001, d: 0.1, s: 1, r: 3 }
  const seno = (filtro, dura) => ({ notas: ['A4'], modo: 'acorde', duracion: dura, onda: { forma: 'seno', env: VOL, ...(filtro ? { filtro } : {}) } })
  const sin = rms(await render(seno(null, 1)), 0.5, 0.52)
  const lejos = {}
  for (const [k, filtro, dura] of [
    ['wow', { corte: 200, pend: 24, reso: 0, mueve: { a: 0.3, d: 0.6, s: 0.2, r: 0.4, cant: 3 } }, 1.4],
    ['al revés', { corte: 1500, pend: 12, reso: 0, mueve: { a: 0.05, d: 0.8, s: 0, r: 0.4, cant: -3 } }, 1.4],
    ['soltada a medio ataque', { corte: 150, pend: 24, reso: 0, mueve: { a: 1, d: 0.6, s: 0.5, r: 0.8, cant: 4 } }, 0.5],
  ]) {
    const s = await render(seno(filtro, dura))
    // El release del volumen también baja: se descuenta.
    lejos[k] = +Math.max(
      ...Array.from({ length: 15 }, (_, i) => 0.1 + i * 0.11).map((t) => {
        const espera = F.respuesta({ ...filtro, corte: M.llegaA(filtro.corte, filtro.mueve.cant, E.nivelNota(filtro.mueve, t, dura)) }, 440, 440).ganancia
        return Math.abs(rms(s, t - 0.006, t + 0.006) / sin / E.nivelNota(VOL, t, dura) - espera)
      }),
    ).toFixed(3)
  }
  comprobar(r, `el filtro suena como se dibuja (diferencia máxima, 0–1) ${JSON.stringify(lejos)}`, Object.values(lejos).every((x) => x < 0.06))
  // La altura: los cruces por cero de un seno que cae.
  const caida = { semis: 24, t: 0.4 }
  const cae = await render({ notas: ['A4'], modo: 'acorde', duracion: 1.4, onda: { forma: 'seno', env: VOL, caida } })
  const hz = (t) => {
    const n = []
    for (let i = Math.round((0.05 + t - 0.012) * cae.sr); i < (0.05 + t + 0.012) * cae.sr; i++) if (cae.d[i - 1] < 0 && cae.d[i] >= 0) n.push(i - cae.d[i] / (cae.d[i] - cae.d[i - 1]))
    return ((n.length - 1) * cae.sr) / (n.at(-1) - n[0])
  }
  const cents = Math.max(...[0.03, 0.08, 0.15, 0.3, 0.8].map((t) => Math.abs(12 * Math.log2(hz(t) / 440) - M.alturaEn(caida, t))))
  comprobar(r, `la altura cae como se dibuja (${cents.toFixed(2)} semitonos de diferencia)`, cents < 0.6)
  // Techo.
  const { getLeccion } = await import('../../src/content/index.js')
  const { pasos } = getLeccion('13.5')
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  const lados = pasos[13].lados.map((x) => x.sonido)
  const lista = {
    destinos: pasos[0].sonidos, preguntas: [...pasos[4].rondas, ...pasos[5].rondas].flatMap((x) => x.sonidos), emparejar: pasos[12].rondas[0].parejas.map((x) => x.sonido), siente: lados,
    corte: [E.loopEnv('grave', M.conCamino({ a: 0.04, d: 0.6, s: 1, r: 0.12, cant: 5 }, { corte: 600 }))],
    pad: [E.loopEnv('amanecer', M.conCamino({ ...pasos[11].objetivo.env }, { corte: 260, reso: 0.15, vol: pasos[11].objetivo.filtro.vol }), { beat: true })],
    bombo: [[36, 0.42], [48, 0.5], [32, 0.07], [0, 0.01]].map(([semis, t]) => M.loopBombo(M.bombo({ semis, t }), { beat: true })),
    timbre: [1, 4, 5].flatMap((d) => { const p = m.generar(7, { dificultad: d }, null, { items: {}, nuevos: [] }); return ['quieto', 'abre', 'cierra', 'cae'].map((id) => p.sonidoDe(id)) }),
  }
  const picos = {}
  for (const [k, l] of Object.entries(lista)) for (const s of l) picos[k] = Math.max(picos[k] ?? 0, +(await render(s, 4)).d.reduce((a, x) => Math.max(a, Math.abs(x)), 0).toFixed(2))
  comprobar(r, `sin pasarse del techo ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98 && p > 0.1))
  // Timbre 7: mismo volumen en toda la nota, y el brillo (lo que pasa de 1,5 kHz) sí cambia.
  const brillo = ({ sr, d }, de, a) => {
    const s = d.slice(Math.round((0.05 + de) * sr), Math.round((0.05 + a) * sr))
    const alto = s.slice(1).map((x, i) => x - s[i])
    return Math.sqrt(alto.reduce((x, y) => x + y * y, 0) / s.reduce((x, y) => x + y * y, 0))
  }
  const perfil = {}
  const vol = {}
  for (const id of ['quieto', 'abre', 'cierra', 'cae']) {
    const s = await render(m.generar(7, { dificultad: 1 }, null, { items: {}, nuevos: [] }).sonidoDe(id), 1.5)
    vol[id] = [[0.05, 0.2], [0.3, 0.45], [0.65, 0.8]].map(([a, b]) => +(20 * Math.log10(rms(s, a, b) / 0.07)).toFixed(1))
    perfil[id] = [[0.02, 0.08], [0.6, 0.8]].map(([a, b]) => +brillo(s, a, b).toFixed(3))
  }
  const todos = Object.values(vol).flat()
  comprobar(r, `Timbre 7: mismo volumen (dB, al principio, en medio y al final) ${JSON.stringify(vol)}`, Math.max(...todos) - Math.min(...todos) < 3)
  comprobar(r, `Timbre 7: el brillo, al principio y al final ${JSON.stringify(perfil)}`, perfil.abre[1] > 2 * perfil.abre[0] && perfil.cierra[0] > 2 * perfil.cierra[1] && Math.abs(perfil.quieto[0] / perfil.quieto[1] - 1) < 0.15)
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const preparar = async (progreso, opciones = {}, oido = null) => {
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
    await preparar({ lecciones: { '13.5': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.5/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const comprobarBoton = async () => {
    await listo()
    await boton().click()
    await espera(300)
  }
  const oir = async (id) => {
    await page.locator(`[data-ab="${id}"]`).click()
    await espera(1300)
  }
  const env = async () => {
    const [a, d, s, rel, cant] = (await page.locator('[data-dibujo-onda="envolvente"]').first().getAttribute('data-env')).split(',').map(Number)
    return { a, d, s, r: rel, cant }
  }
  /** Arrastra un punto hasta un valor: { a }, { d, s } o { r }. Se acerca en dos jalones (el dibujo se acomoda al arrastrar). */
  const arrastrar = async (id, meta) => {
    const t = page.locator(`[data-punto-env="${id}"]`)
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const caja = await page.locator('svg[data-env]').first().boundingBox()
    const px = caja.width / 300
    const ANCHO = { a: 0.25, d: 0.22, r: 0.26 }
    for (let vez = 0; vez < 2; vez++) {
      const c = await t.locator('circle').boundingBox()
      const ahora = await env()
      const x0 = c.x + c.width / 2
      const y0 = c.y + c.height / 2
      const dx = meta[id] === undefined ? 0 : (E.enPerilla(id, meta[id]) - E.enPerilla(id, ahora[id])) * 268 * ANCHO[id] * px
      // Con el filtro, la altura son octavas (8,2 de abajo a arriba).
      const dy = meta.cant === undefined ? 0 : ((ahora.cant - meta.cant) * 116 * px) / Math.log2(300)
      if (Math.abs(dx) + Math.abs(dy) < 0.5) break
      await page.mouse.move(x0, y0)
      await page.mouse.down()
      await page.mouse.move(x0 + dx, y0 + dy, { steps: 5 })
      await page.mouse.up()
    }
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).getAttribute(`data-${attr}`)

  /** Lleva el punto de la caída a { semis, t } de un jalón. */
  const caer = async ({ semis, t }) => {
    const svg = page.locator('svg[data-caida]').first()
    await svg.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const c = await page.locator('[data-punto-caida]').boundingBox()
    const b = await svg.boundingBox()
    const px = b.width / 300
    await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + (16 + (t / 0.5) * 268) * px, b.y + (132 - (semis / 48) * 112) * px, { steps: 5 })
    await page.mouse.up()
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.5-paso-${String(n).padStart(2, '0')}`)
    }
    await irAlPaso(0)
    comprobar(r, 'tres destinos: su dibujo cada uno', (await page.locator('[data-dibujo-onda="envolvente"]').count()) === 2 && (await page.locator('[data-camino]').count()) === 1 && (await page.locator('[data-dibujo-onda="caida"]').count()) === 1)
    // L25.
    await irAlPaso(1)
    const tecla = page.locator('[data-tecla-grande]')
    const c = await tecla.boundingBox()
    const b = await page.locator('[data-boton-accion]').boundingBox()
    comprobar(r, 'L25: la tecla cabe encima del botón', c.y + c.height <= b.y + 8, `${c.y + c.height} ${b.y}`)
    const curva = () => page.locator('[data-dibujo-onda="filtro"] [data-trazo]').getAttribute('d')
    const quieta = await curva()
    await page.mouse.move(c.x + 60, c.y + 40)
    await page.mouse.down()
    await espera(150)
    await page.mouse.up()
    comprobar(r, 'L25: el toque corto cuenta y no basta', (await oida('Corto')) && (await boton().isDisabled()))
    await espera(600)
    await page.mouse.down()
    await espera(450)
    const [abierta, parte1] = [await curva(), await page.locator('[data-dedo]').getAttribute('data-parte')]
    await foto('13.5-mano')
    await espera(600)
    const parte2 = await page.locator('[data-dedo]').getAttribute('data-parte')
    await espera(600)
    await page.mouse.up()
    comprobar(r, 'L25: la curva se mueve sola y las partes se encienden', abierta !== quieta && parte1 === 'a' && parte2 === 'd', `${parte1} ${parte2}`)
    comprobar(r, 'L25: el largo lo termina', (await oida('Largo')) && (await listo()) && /Nadie tocó/.test(await info()))
    await espera(1200)
    comprobar(r, 'L25: al terminar, la curva vuelve a su lugar', (await curva()) === quieta)
  } else if (parte === 2) {
    // S23 explorar: la cantidad.
    await irAlPaso(2)
    await arrastrar('a', { cant: 0.8 })
    comprobar(r, 'cantidad: Apenas', await oida('Apenas'), JSON.stringify(await env()))
    await arrastrar('a', { cant: 3.5 })
    comprobar(r, 'cantidad: Wow', await oida('Wow'), JSON.stringify(await env()))
    await foto('13.5-wow')
    await arrastrar('a', { cant: -2.5 })
    comprobar(r, 'cantidad: Al revés, y listo', (await oida('Al revés')) && (await listo()), JSON.stringify(await env()))
    await foto('13.5-al-reves')
    const antes = await env()
    await page.locator('[data-punto-env="a"]').focus()
    await page.keyboard.press('ArrowUp')
    comprobar(r, 'cantidad: también con el teclado, y solo se mueve ella', (await env()).cant > antes.cant && (await env()).a === antes.a)
    // El decay del filtro.
    await irAlPaso(3)
    await arrastrar('d', { d: 0.04 })
    comprobar(r, 'decay: Clic', await oida('Clic'), JSON.stringify(await env()))
    await arrastrar('d', { d: 0.25 })
    comprobar(r, 'decay: Pluck', await oida('Pluck'), JSON.stringify(await env()))
    await arrastrar('d', { d: 1.6 })
    comprobar(r, 'decay: Wow largo, y listo', (await oida('Wow largo')) && (await listo()), JSON.stringify(await env()))
    // S24 explorar.
    await irAlPaso(9)
    await caer({ semis: 0, t: 0.2 })
    comprobar(r, 'caída: Solo un tono', await oida('Solo un tono'))
    await caer({ semis: 34, t: 0.07 })
    comprobar(r, 'caída: Bombo', await oida('Bombo'), await page.locator('svg[data-caida]').getAttribute('data-caida'))
    await foto('13.5-bombo')
    await caer({ semis: 40, t: 0.4 })
    comprobar(r, 'caída: Láser, y listo', (await oida('Láser')) && (await listo()))
    await foto('13.5-laser')
  } else {
    // Las respuestas traen su dibujo.
    await irAlPaso(4)
    await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'El filtro' }).click()
    await boton().click()
    await espera(400)
    comprobar(r, '¿qué mueve?: la respuesta enseña el camino del filtro', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-camino]').count()) === 1, await info())
    await boton().click()
    await espera(400)
    await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'La altura' }).click()
    await boton().click()
    await espera(400)
    comprobar(r, '¿qué mueve?: la altura enseña su caída', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda="caida"]').count()) === 1, await info())
    await foto('13.5-altura-bien')
    await irAlPaso(5)
    await page.locator('[data-opcion-dibujo="Solo se cierra"]').click()
    await boton().click()
    await espera(400)
    const oroDibujo = await info()
    await page.locator('[data-opcion-dibujo="Solo se abre"]').click()
    await boton().click()
    await espera(400)
    comprobar(r, 'dibujos: oro y luego bien', /brillante o tapada/.test(oroDibujo) && /Correcto|tapada/.test(await info()), `${oroDibujo} ${await info()}`)
    await foto('13.5-camino-bien')
    // S7.
    await irAlPaso(6)
    await oir('original')
    comprobar(r, 'igualar: del original no se ve nada', (await page.locator('[data-valor="cant"]').textContent()) === '?' && !(await page.locator('[data-punto-env]').count()))
    await oir('tuyo')
    await comprobarBoton()
    comprobar(r, 'igualar: «se abre más» en oro', (await estado('igualar')) === 'aviso-cMas' && /se abre más/.test(await info()), await info())
    await arrastrar('a', { cant: 3 })
    await comprobarBoton()
    comprobar(r, 'igualar: ¡Igual!', (await estado('igualar')) === 'bien' && /\+3 oct/.test(await info()), await info())
    // El corte ya abierto.
    await irAlPaso(7)
    await page.locator('[data-panel-play]').click()
    await comprobarBoton()
    comprobar(r, 'no hace nada: en oro', (await estado('arreglar')) === 'aviso-abierto', await info())
    await page.locator('[data-perilla="corte"] [role="slider"]').focus()
    for (let i = 0; i < 70; i++) await page.keyboard.press('ArrowLeft')
    await comprobarBoton()
    comprobar(r, 'no hace nada: bajar el corte lo arregla', (await estado('arreglar')) === 'bien', await info())
    await foto('13.5-corte-bien')
    // El volumen se va antes.
    await irAlPaso(8)
    await page.locator('[data-panel-play]').click()
    await espera(400)
    comprobar(r, 'se va antes: el filtro se ve pero no se arrastra', (await page.locator('[data-camino]').count()) === 1 && !(await page.locator('[data-punto-env]').count()))
    await page.locator('[data-ab="volumen"]').click()
    await comprobarBoton()
    const oroVol = await estado('arreglar')
    await boton().click()
    await espera(300)
    comprobar(r, 'se va antes: oro y luego rojo en su sitio', oroVol === 'aviso-antes' && (await estado('arreglar')) === 'rojo' && (await env()).s === 0.85, `${oroVol} ${await info()}`)
    await foto('13.5-volumen-rojo')
    // El láser.
    await irAlPaso(10)
    await page.locator('[data-panel-play]').click()
    await comprobarBoton()
    const laser = await estado('arreglar')
    await caer({ semis: 32, t: 0.07 })
    await comprobarBoton()
    comprobar(r, 'láser: oro y luego bombo', laser === 'aviso-laser' && (await estado('arreglar')) === 'bien', `${laser} ${await info()}`)
    // El pad que amanece.
    await irAlPaso(11)
    await page.locator('[data-panel-play]').click()
    await comprobarBoton()
    const pronto = await estado('arreglar')
    await arrastrar('a', { a: 1.33 })
    await comprobarBoton()
    comprobar(r, 'pad: pronto en oro y luego llegan juntos', pronto === 'aviso-pronto' && (await estado('arreglar')) === 'bien', `${pronto} ${JSON.stringify(await env())}`)
    await foto('13.5-pad-bien')

    // Entrenar › Timbre, nivel 7.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-7')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 7: acertar enseña el camino', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] :is([data-camino], [data-dibujo-onda="caida"])').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-7-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
