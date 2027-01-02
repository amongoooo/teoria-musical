// Prueba la A5.4 «Mediantes cromáticas» (propuesta aprobada: https://claude.ai/artifact/QJiLZTVDX6J4Vg1jxkbcf2) y el nivel 12 de «Funciones», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, qué notas se quedan contra Tonal, cada ronda de «Una se queda» con una sola respuesta, TODAS las rutas de «El viaje», los hilos, las canciones, lo guardado y el nivel 12;
//  - los 15 pasos y el reto sin errores ni scroll de lado; Una se queda (arrastrar, flechas, botones, oro, rojo, bien), El viaje (tocar, deshacer, teclado, y el tuyo) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/mediantes.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/mediantes.js')
const { voz } = await import('../../src/theory/cadenas.js')
const V = await import('../../src/theory/voces.js')
const { Chord, Note } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('9.4')
const PASOS = pasos.length
const [DESLIZA, QUIETA, HILOS, LEJOS, MENOR, VIAJE, CANCIONES, TUYO] = [1, 3, 5, 7, 8, 12, 13, 14]
const sinAdornos = (a) => a.replaceAll('♭', 'b').replaceAll('♯', '#')
const acordeTonal = (a) => Chord.get(/m$|7$/.test(a) ? sinAdornos(a) : sinAdornos(a) + 'M')
const cromas = (l) => [...new Set(l.map(Note.chroma))].sort((a, b) => a - b).join()
const comparten = (a, b) => acordeTonal(a).notes.filter((n) => acordeTonal(b).notes.some((x) => Note.chroma(x) === Note.chroma(n)))

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A5.4', codigoLeccion('9.4') === 'A5.4', codigoLeccion('9.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['9.4']?.requiere.join() === '8.3,9.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['9.4']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 P17 L2 P17 P8 R16 L2 O2 P17 L2 L2 O2 R32 L2 R32 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,5,7,8,11,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('9.4') === 135 && VERSIONES.includes(136) && VERSIONES.at(-1) === ORDEN.length)

  // Una se queda, contra Tonal: las doce raíces, mayores y menores
  for (const tipo of ['', 'm'])
    for (let pc = 0; pc < 12; pc++) {
      const de = M.cifra(pc, tipo)
      const raiz = tipo ? de.slice(0, -1) : de
      const mal = []
      for (let d = -M.TOPE; d <= M.TOPE; d++) {
        const a = M.raizA(raiz, d, tipo)
        if (Note.chroma(sinAdornos(a)) !== (pc + d + 12) % 12 || /##|bb|E#|B#|Cb|Fb/.test(sinAdornos(a))) mal.push(`raíz ${d} ${a}`)
        if (cromas(M.deslizado(pc, d, tipo)) !== cromas(acordeTonal(a + tipo).notes)) mal.push(`suena ${d}`)
        const c = M.comunes(d, tipo)
        if (M.SALTOS.includes(d) && (c.length !== 1 || comparten(de, a + tipo).length !== 1 || Note.chroma(acordeTonal(de).notes[c[0][0]]) !== Note.chroma(comparten(de, a + tipo)[0]))) mal.push(`salto ${d}`)
        if (!M.SALTOS.includes(d) && ![0, 7, -7].includes(d) && c.length) mal.push(`sobra ${d}`)
      }
      comprobar(r, `${de}: cuatro dejan una quieta`, !mal.length, mal.join())
    }
  for (const i of [QUIETA, MENOR])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const tipo = y.menor ? 'm' : ''
      const buenas = Array.from({ length: 2 * M.TOPE_RONDA + 1 }, (_, x) => x - M.TOPE_RONDA).filter((d) => d && !M.fallaQuieta(d, { ...y, tipo }))
      const mismoLado = Array.from({ length: M.TOPE_RONDA }, (_, x) => (x + 1) * Math.sign(y.va)).filter((d) => M.comunes(d, tipo).some(([a]) => a === y.fija))
      comprobar(r, `quieta ${i + 1}.${k + 1}: una sola respuesta, y se nombra`, buenas.join() === String(y.va) && mismoLado.join() === String(y.va) && y.bien.includes(M.raizA(y.raiz, y.va, tipo) + tipo) && y.idea.includes(`**${M.notasDe(y.raiz, tipo)[y.fija]}**`) && y.idea.includes(y.va > 0 ? 'Sube' : 'Baja'), `${buenas} ${mismoLado}`)
    }

  // El viaje: todas las rutas
  for (const [k, y] of pasos[VIAJE].objetivo.rondas.entries()) {
    const buenas = []
    let sinSalida = 0
    const sigue = (ruta) => {
      if (ruta.length > y.saltos) return M.fallaViaje(ruta, y) || buenas.push(ruta.slice(1).join())
      const van = Array.from({ length: 12 }, (_, i) => i).filter((i) => M.puede(ruta, i, y))
      if (!van.length) sinSalida++
      van.forEach((i) => sigue([...ruta, i]))
    }
    sigue([0])
    comprobar(r, `viaje ${k + 1}: cuántas rutas llegan, sin callejones`, buenas.length === [2, 2, 8][k] && !sinSalida && buenas.includes(y.sol.join()), `${buenas.length} ${sinSalida}`)
  }
  const pares = [...Array(144).keys()].map((n) => [Math.floor(n / 12), n % 12]).filter(([a, b]) => M.alcanza(a, b))
  for (const tipo of ['', 'm']) comprobar(r, `la nota entre dos acordes es la que comparten (${tipo || 'mayor'})`, pares.length === 48 && pares.every(([a, b]) => { const c = comparten(M.cifra(a, tipo), M.cifra(b, tipo)); return c.length === 1 && M.notasDe(tipo ? M.cifra(a, tipo).slice(0, -1) : M.cifra(a), tipo)[acordeTonal(M.cifra(a, tipo)).notes.indexOf(c[0])] === M.seQueda(a, b, tipo) }))
  const suenan = ['', 'm'].flatMap((t) => [...Array(12).keys()].map((p) => M.cifra(p, t)))
  comprobar(r, 'los 24 acordes suenan lo que dicen', suenan.every((a) => { const v = voz(a); return cromas([v.bajo, ...v.notas]) === cromas(acordeTonal(a).notes) }))

  // Los hilos
  const h = pasos[HILOS].objetivo.rondas[0]
  const pos = (x) => V.todas(V.acordes(h.acordes), x.split(' ').map(Note.midi))
  comprobar(r, 'hilos: empieza mal y su respuesta vale', V.fallaHilos(h, pos(h.desde)) && [h.desde, h.asi].every((x) => x.split(' ').every((n, c) => V.lugares(V.acordes(h.acordes)[c]).includes(Note.midi(n)))) && !V.fallaHilos(h, pos(h.asi)), pos(h.asi).map((x) => x.join(' ')).join(' | '))
  for (const [k, y] of pasos[LEJOS].rondas.entries()) comprobar(r, `¿qué tan lejos?, ${k + 1}`, 2 - comparten('C', y.sonidos[0].etiqueta && /\*\*(.+?)\*\*/.exec(y.explicacion)[1]).length === y.correcta)
  for (const f of pasos[CANCIONES].fichas.filas) comprobar(r, `${f.nombre}: enlace y sonido`, /^https:\/\/www\.hooktheory\.com\/theorytab\/view\//.test(f.enlace.href) && f.sonido.groove.every((e) => e.nota.length > 3) && (f.sonido.tiempos * 60) / f.sonido.bpm < 12)

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerViaje() === null)
  G.guardarPaso({ loop: 'pop', pasos: ['abajo', null, null, null] })
  G.guardarViaje({ tipo: 'menor', ruta: [7, 3, 7, 10] })
  comprobar(r, 'se guarda sin pisar', JSON.stringify(G.leerViaje()) === '{"tipo":"menor","ruta":[7,3,7,10]}' && G.leerPaso().loop === 'pop')
  comprobar(r, 'lo dañado no pasa', [null, {}, { tipo: 'x', ruta: [0, 4, 8, 0] }, { tipo: 'mayor', ruta: [0, 4, 8] }, { tipo: 'mayor', ruta: [0, 5, 8, 0] }, { tipo: 'mayor', ruta: [0, 4, 8, 12] }].every((y) => !M.limpiarViaje(y)))
  delete globalThis.localStorage

  // El nivel 12 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const { notasPiano } = await import('../../src/theory/pianoRespuesta.js')
  const m = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 12, lo abre la A5.4', m.niveles >= 12 && m.requiereNivel[12] === '9.4' && m.opciones(12).map((o) => o.label).join() === 'Cerca,Lejos,A otro mundo' && m.opciones(11).length === 3 && m.preguntaNivel(12) === '¿Qué tan lejos saltó?' && m.puntosNivel(12).etiquetas.length === 3 && m.nombreItem('otro') === 'A otro mundo')
  for (let dif = 1; dif <= 5; dif++) {
    const mal = []
    const salen = new Set()
    const acordes = new Set()
    let antes = null
    for (let k = 0; k < 300; k++) {
      const p = m.generar(12, { dificultad: dif }, antes, { items: {}, nuevos: [] })
      antes = p
      salen.add(p.item)
      for (const [id, n] of [['cerca', 2], ['lejos', 1], ['otro', 0]]) {
        const [a, b, c] = p.sonidoDe(id).notas.map((x) => new Set(x.map(Note.chroma)))
        if (a.size !== 3 || b.size !== 3 || [...a].filter((x) => b.has(x)).length !== n || [...a].join() !== [...c].join()) mal.push(`${id} ${p.sonidoDe(id).notas.join(' / ')}`)
      }
      const [casa, otro] = p.explicacion.split(':')[0].replaceAll('*', '').split(' – ')
      acordes.add(otro.at(-1))
      if (cromas(p.sonido.notas[0]) !== cromas(acordeTonal(casa).notes) || cromas(p.sonido.notas[1]) !== cromas(acordeTonal(otro).notes)) mal.push(p.explicacion + p.sonido.notas.join(' / '))
      const quedan = p.explicacion.split(': ')[1].match(/\*\*(Do|Re|Mi|Fa|Sol|La|Si)[♯♭]?\*\*/g)?.length ?? 0
      if (quedan !== { cerca: 2, lejos: 1, otro: 0 }[p.item]) mal.push(p.explicacion)
      const t = notasPiano(p.piano)
      if (t.oro.length !== 3 - quedan || t.antes.length !== 3 - quedan || cromas(t.notas) !== cromas(acordeTonal(otro).notes)) mal.push(`piano ${JSON.stringify(p.piano)}`)
      if (/undefined|##|♭♭|♯♯|𝄪/.test(p.explicacion)) mal.push(p.explicacion)
      const alturas = p.sonido.notas.flat().map(Note.midi)
      if (Math.min(...alturas) < 35 || Math.max(...alturas) > 90) mal.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
    }
    comprobar(r, `Funciones 12, tonalidad ${dif}`, !mal.length && salen.size === 3, mal.slice(0, 3).join(' | '))
  }
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const errores = []
  let donde = ''
  page.on('pageerror', (e) => errores.push(donde + String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(donde + m.text()))
  const preparar = async (progreso, { opciones = {}, oido = null, armonia = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, armonia]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (armonia) localStorage.setItem('teoria-musical:armonia:v1', JSON.stringify(armonia))
      },
      [tema, progreso, opciones, oido, armonia],
    )
  }
  const irAlPaso = async (n, mas) => {
    donde = `[paso ${n + 1}] `
    await preparar({ lecciones: { '9.4': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/9.4/guiada')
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
    await espera(450)
  }
  const estado = (que) => page.locator(`[data-${que}]`).first().getAttribute(`data-${que}`)
  /** Lo que tapa la barra de abajo, en px (negativo = nada). */
  const tapa = () => page.evaluate(() => document.querySelector('[data-aire]').getBoundingClientRect().bottom - (document.querySelector('[data-tarjeta-info]') ?? document.querySelector('[data-boton-accion]')).getBoundingClientRect().top)
  const suena = async () => (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true'
  const acorde = () => estado('una-se-queda')
  /** Arrastra la columna `n` semitonos. */
  const arrastra = async (n) => {
    const b = await page.locator('[data-columna]').boundingBox()
    const paso = (13 * (await page.locator('[data-una-se-queda]').boundingBox()).width) / 343
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - n * paso, { steps: 8 })
    await page.mouse.up()
    await espera(200)
  }
  const medio = async (x, veces = 1) => {
    for (let k = 0; k < veces; k++) await page.locator(`[data-medio="${x}"]`).click()
    await espera(150)
  }
  const viaje = () => estado('el-viaje')
  const salta = async (...l) => {
    for (const i of l) {
      await page.locator(`[data-acorde-reloj="${i}"]`).click()
      await espera(150)
    }
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      comprobar(r, `paso ${n + 1}: abre y cabe`, ancho <= 375 && titulo?.includes(pasos[n].titulo.slice(0, 12)), `${ancho} ${titulo}`)
      await foto(`paso-${String(n + 1).padStart(2, '0')}`)
    }
  }
  if (parte === 2) {
    await irAlPaso(DESLIZA)
    comprobar(r, 'explorar: no deja seguir al empezar', await boton().isDisabled())
    await arrastra(4)
    comprobar(r, 'explorar: arrastrar la columna sube el acorde, y Mi se queda', (await acorde()) === 'E' && (await estado('queda')) === 'Mi' && (await page.locator('[data-ficha="E"]').isEnabled()), await acorde())
    await foto('queda-explorar')
    await arrastra(3)
    comprobar(r, 'explorar: G también deja una, pero es de casa', (await acorde()) === 'G' && (await estado('queda')) === 'Sol' && (await page.locator('[data-dice]').textContent()).includes('de casa'), await page.locator('[data-dice]').textContent())
    await medio(-1, 4)
    comprobar(r, 'explorar: con ▼, medio tono', (await acorde()) === 'E♭', await acorde())
    await page.locator('[data-una-se-queda]').focus()
    for (let k = 0; k < 7; k++) await page.keyboard.press('ArrowDown')
    comprobar(r, 'explorar: con las cuatro, listo', (await acorde()) === 'A♭' && (await estado('queda-paso')) === 'listo' && (await info()).includes('Las cuatro'), `${await acorde()} ${await info()}`)
    comprobar(r, 'explorar: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('queda-listo')
    await irAlPaso(QUIETA)
    comprobar(r, 'quieta: solo se ve la fundamental', (await page.locator('[data-una-se-queda] text', { hasText: '?' }).count()) === 4 && (await boton().isDisabled()))
    await arrastra(3)
    comprobar(r, 'quieta: mover no dice cuál se queda', (await page.locator('[data-queda]').count()) === 0)
    await foto('quieta-jugando')
    await apretar()
    comprobar(r, 'quieta: oro, dice cuál se quedó', (await estado('queda-paso')) === 'aviso' && (await info()).includes('En B♭ se quedó Re') && (await estado('queda')) === 'Re', await info())
    comprobar(r, 'quieta: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('quieta-oro')
    await medio(1)
    await apretar()
    comprobar(r, 'quieta: bien', (await estado('queda-paso')) === 'bien' && (await acorde()) === 'B' && (await info()).includes('¡B!'), await info())
    await foto('quieta-bien')
    await apretar()
    await medio(1, 4)
    await apretar()
    comprobar(r, 'quieta: del otro lado es otro aviso', (await estado('ronda')) === '1' && (await info()).includes('C♯ queda del otro lado'), await info())
    await medio(-1, 5)
    await apretar()
    comprobar(r, 'quieta: rojo, con la buena', (await estado('queda-paso')) === 'rojo' && (await acorde()) === 'F♯' && (await info()).includes('Era F♯'), `${await acorde()} ${await info()}`)
    await foto('quieta-rojo')
    await irAlPaso(MENOR)
    await arrastra(3)
    await apretar()
    comprobar(r, 'menor: E♭m', (await estado('queda-paso')) === 'bien' && (await acorde()) === 'E♭m', await acorde())
    await foto('quieta-menor')
  }
  if (parte === 3) {
    await irAlPaso(VIAJE)
    comprobar(r, 'viaje: cuatro al alcance y su meta', (await page.$$eval('[data-libre]', (l) => l.map((e) => e.dataset.acordeReloj).join())) === '3,4,8,9' && (await page.locator('[data-meta]').count()) === 1)
    await salta(5)
    comprobar(r, 'viaje: los demás no se tocan', (await viaje()) === 'C', await viaje())
    await salta(4, 1)
    await foto('viaje-lleno')
    comprobar(r, 'viaje: la nota que se queda, entre acordes', (await page.$$eval('[data-nota-queda]', (l) => l.map((e) => e.textContent).join())) === 'Mi,Sol♯' && (await page.locator('[data-libre]').count()) === 0)
    await apretar()
    comprobar(r, 'viaje: oro, dónde cayó', (await estado('viaje-paso')) === 'aviso' && (await info()).includes('Caíste en D♭'), await info())
    comprobar(r, 'viaje: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    const fila = await page.locator('[data-deshacer]').boundingBox()
    comprobar(r, 'viaje: tampoco tapa «Deshacer»', fila.y + fila.height <= (await page.locator('[data-tarjeta-info]').boundingBox()).y + 2, `${fila.y + fila.height} ${(await page.locator('[data-tarjeta-info]').boundingBox()).y}`)
    await foto('viaje-oro')
    await page.locator('[data-deshacer]').click()
    await page.locator('[data-deshacer]').click()
    await page.locator('[data-acorde-reloj="9"]').focus()
    await page.keyboard.press('Enter')
    await salta(6)
    await apretar()
    comprobar(r, 'viaje: bien por el otro lado, con el teclado', (await estado('viaje-paso')) === 'bien' && (await viaje()) === 'C A F♯', `${await viaje()} ${await info()}`)
    await foto('viaje-bien')
    await apretar()
    await salta(8, 5, 2)
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'viaje: suena en bucle', await suena())
    await apretar()
    await apretar()
    comprobar(r, 'viaje: rojo, con una ruta', (await estado('viaje-paso')) === 'rojo' && (await viaje()) === 'C E A♭ C', await viaje())
    await apretar()
    await salta(3, 7, 4, 0)
    await apretar()
    comprobar(r, 'viaje: cuatro distintos valen', (await estado('viaje-paso')) === 'bien', await info())
    await foto('viaje-cuatro')
    // Tu viaje
    await irAlPaso(TUYO)
    comprobar(r, 'tuyo: empieza con las doce casas', (await page.locator('[data-libre]').count()) === 12 && (await boton().isDisabled()))
    await salta(7)
    await page.locator('[data-ab="menor"]').click()
    await salta(3, 7, 10)
    comprobar(r, 'tuyo: desde Gm, y se puede repetir', (await viaje()) === 'Gm E♭m Gm B♭m' && (await listo()), await viaje())
    await page.locator('[data-panel-play]').click()
    await espera(400)
    comprobar(r, 'tuyo: suena en bucle', await suena())
    comprobar(r, 'tuyo: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('tuyo')
    await page.reload()
    await espera(700)
    comprobar(r, 'tuyo: al volver, ahí sigue', (await viaje()) === 'Gm E♭m Gm B♭m', await viaje())
    // El nivel 12
    await preparar({ lecciones: Object.fromEntries(['5.1', '7.5', '8.3', '8.4', '9.1', '9.2', '9.3', '9.4'].map((x) => [x, { completada: true }])), retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 12, nivelMax: 12, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('funciones-12')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 12: tres respuestas y su pregunta', (await page.locator('[data-opcion]').count()) === 3 && (await page.locator('h1').first().textContent()).includes('lejos saltó'), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(600)
    comprobar(r, 'Funciones 12: acertar, con el mini piano', /Correcto/.test(await info()) && (await page.locator('[data-mini-piano-respuesta]').count()) === 1, `${buena} ${await info()}`)
    await foto('funciones-12-respuesta')
  }
  comprobar(r, 'sin errores', !errores.length, errores.slice(0, 3).join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
for (const [k, r] of Object.entries(resultados)) {
  const mal = Object.entries(r).filter(([, v]) => v !== 'ok')
  console.log(`${k}: ${Object.keys(r).length - mal.length} de ${Object.keys(r).length} bien`)
  mal.forEach(([n, v]) => console.log(`  ${n}: ${v}`))
}
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
