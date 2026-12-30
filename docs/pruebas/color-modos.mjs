// Prueba la A4.2 «El color de cada modo» (propuesta aprobada: https://claude.ai/artifact/5Lof34vFV2nFxzGr2b7u8e) y el nivel 12 de «Melodía», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los modos contra Tonal, los acordes que llevan la nota del color, cada ronda de R20, R21 y R4 (empieza mal y su respuesta vale), lo guardado y el nivel 12;
//  - los 15 pasos y el reto sin errores ni scroll de lado; R20, R21 y R4 en sus usos (oro, rojo, bien) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/color-modos.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/colorModos.js')
const S = await import('../../src/theory/sobreAcorde.js')
const { Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('8.2')
const PASOS = pasos.length
const [EXPLORA, IGUALA, VAIVEN, INSISTE, TUYA] = [1, 3, 6, 9, 14]

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A4.2', codigoLeccion('8.2') === 'A4.2', codigoLeccion('8.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['8.2']?.requiere.join() === '8.1,6.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['8.2']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 R20 L2 R20 L2 O1 R21 L2 O2 R4 L2 O2 L2 L5 R4 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,5,6,8,9,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('8.2') === 128 && VERSIONES.includes(129) && VERSIONES.at(-1) === ORDEN.length)

  // Los modos, contra Tonal
  const { MODOS } = await import('../../src/theory/modos.js')
  for (const id of M.IDS) {
    const { tonal, i, nombre, base, g } = M.COLORES[id]
    const quiere = Scale.get(`C ${tonal}`).notes
    comprobar(r, `${id}: notas, nombre y una sola distinta`, M.escalaDe(id).map((_, k) => Note.pitchClass(M.notaDo(M.escalaDe(id), k))).join() === quiere.join() && MODOS[i].tonal === tonal && MODOS[i].nombre === nombre.toLowerCase() && M.BASES[base].filter((s, k) => s !== M.escalaDe(id)[k]).length === 1 && M.idDe(M.escalaDe(id)) === id, quiere.join())
    comprobar(r, `${id}: su vaivén está en el modo y lleva la nota`, M.VAIVEN[id].every((a) => M.ACORDES[a].every((n) => quiere.includes(Note.pitchClass(n)))) && M.lleva(M.VAIVEN[id][1], id) && !M.lleva(M.VAIVEN[id][0], id))
    for (const c of M.CASAS) comprobar(r, `${c} ${id}: bien escrito`, [0, 1, 2, 3, 4, 5, 6].map((k) => Note.pitchClass(M.enModo(`${c}4`, id, k))).join() === Scale.get(`${c} ${tonal}`).notes.join() && Scale.get(`${c} ${tonal}`).notes.every((n) => n.length < 3))
    comprobar(r, `${id}: octavas`, Note.midi(M.enModo('A3', id, 7)) === 69 && Note.midi(M.enModo('A3', id, -7)) === 45)
  }
  comprobar(r, 'de claro a oscuro: baja una nota cada vez', M.FILA.every(({ esc }, i) => !i || (esc.filter((s, k) => s !== M.FILA[i - 1].esc[k]).length === 1 && esc.reduce((a, b) => a + b) === M.FILA[i - 1].esc.reduce((a, b) => a + b) - 1)))
  const dicen = pasos[4].fichas.filas.map((f) => f.dato)
  comprobar(r, 'de claro a oscuro: la que dice que bajó', M.FILA.every(({ esc }, i) => !i || dicen[i] === M.nomDo(esc, esc.findIndex((s, k) => s !== M.FILA[i - 1].esc[k]))), dicen.join())

  // Cada ronda: empieza mal y su respuesta vale
  const alcanza = Object.keys(M.BASES).flatMap((b) => [1, 2, 3, 4, 5, 6].flatMap((g) => [-1, 1].filter((d) => M.cabe(M.BASES[b], g, d)).map((d) => M.idDe(M.con(M.BASES[b], g, d))))).filter(Boolean)
  comprobar(r, 'los cuatro se alcanzan moviendo una', [...new Set(alcanza)].length === 4 && alcanza.length === 4, alcanza.join())
  for (const [k, y] of pasos[VAIVEN].objetivo.rondas.entries()) {
    const buenas = y.opciones.filter((a) => M.lleva(a, y.es))
    comprobar(r, `vaivén, ronda ${k}`, y.opciones.length === 4 && buenas.includes(M.VAIVEN[y.es][1]) && buenas.length === (y.es === 'mixolidio' ? 2 : 1), buenas.join())
  }
  for (const [k, y] of pasos[INSISTE].objetivo.rondas.entries()) {
    const notas = S.notasDe(y.notas)
    const bien = S.conRespuesta(notas, y.sol)
    const seguidas = notas.every((z, i) => !i || z.p >= notas[i - 1].p + notas[i - 1].d)
    comprobar(r, `insiste, ronda ${k}: empieza mal y su respuesta vale`, M.fallaColor(y.modo, notas) === 'color' && M.fallaColor(y.modo, bien) === null && notas.filter((z) => z.mia).length === y.sol.length && seguidas && y.acordes.join() === M.acordesModo(y.modo).join())
    comprobar(r, `insiste, ronda ${k}: solo el color no basta`, M.fallaColor(y.modo, S.conRespuesta(notas, [...y.sol.slice(0, -1), 2])) === 'casa')
  }
  // Oír un modo: las frases llevan su nota y las opciones no se confunden
  const cromas = (s) => new Set(s.groove.flatMap((e) => e.nota).map(Note.chroma).filter(Number.isFinite))
  for (const [k, y] of pasos[11].rondas.entries()) {
    const id = M.IDS[y.correcta]
    comprobar(r, `¿qué modo es?, ronda ${k}`, y.explicacion.includes(M.COLORES[id].nombre) && [...cromas(y.sonidos[0])].every((c) => M.escalaDe(id).includes(c)) && y.sonidos[0].groove.some((e) => e.inst && Note.chroma(e.nota) === M.escalaDe(id)[M.COLORES[id].g] && e.duracion >= 8))
  }
  const f = (x) => M.fraseColor(x)
  const vivo = (x) => Array.from({ length: 4 * f(x).compases.length }, (_, k) => f(x).eventos(f(x), k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(2)}`)).flat().sort().join()
  for (const x of [{ esc: M.MENOR, mel: M.MEL_COLOR }, { acordes: ['Cm', 'F'] }]) comprobar(r, 'bucle = sonido', vivo(x) === M.suenaColor(x).groove.map((e) => `${e.nota} ${e.inicio.toFixed(2)}`).sort().join())
  comprobar(r, 'R4: Do mayor sigue igual', S.nom(3) === 'Fa' && S.frase(['F'], [[0, 8, 3]]).groove.map((e) => e.nota).join() === 'F2,C3,F3,A3,F4')
  const con = S.eventosCompas(['Cm', 'D♭'], [{ p: 8, d: 8, g: 1 }], 1, { modo: 'frigio' })
  comprobar(r, 'R4: en un modo, el bajo quieto y su nota', con[0].nota.join() === 'C2,Db3,F3,Ab3' && con[1].nota === 'Db4', JSON.stringify(con))

  // Lo guardado
  const idea = M.deMotivo([[0, 2, 0], [3, 1, 2], [12, 4, 8]])
  comprobar(r, 'desde tu motivo: tres veces y la casa', idea.length === 10 && idea.at(-1).g === 0 && M.limpiarIdea({ modo: 'lidio', notas: idea })?.notas.length === 10)
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerIdea() === null)
  G.guardarCasa({ casa: 3, tuya: false })
  G.guardarIdea({ modo: 'frigio', notas: idea })
  comprobar(r, 'se guarda sin pisar', G.leerIdea().modo === 'frigio' && G.leerCasa().casa === 3)
  comprobar(r, 'lo dañado no pasa', [null, {}, { modo: 'locrio', notas: idea }, { modo: 'lidio', notas: [] }, { modo: 'lidio', notas: [{ p: 30, d: 8, g: 0 }] }].every((y) => !M.limpiarIdea(y)))
  delete globalThis.localStorage

  // El nivel 12 de Melodía
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: nivel 12, lo abre la A4.2', m.niveles >= 12 && m.requiereNivel[12] === '8.2' && m.opciones(12).map((o) => o.label).join() === 'Lidio,Mixolidio,Dórico,Frigio')
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const casas = new Set()
    for (let k = 0; k < 300; k++) {
      const p = m.generar(12, { dificultad: dif }, null, { items: {}, nuevos: [] })
      const id = p.item.slice(5)
      const canta = p.sonido.groove.filter((e) => e.inst === 'melodia')
      const casa = Note.chroma(canta[0].nota)
      casas.add(casa)
      const suyas = M.escalaDe(id).map((s) => (s + casa) % 12)
      if (![...cromas(p.sonido)].every((c) => suyas.includes(c))) malos.push('nota de otro modo')
      if (canta.length !== 8 * (dif > 4 ? 2 : 1) || Note.chroma(canta.at(-1).nota) !== casa) malos.push('no termina en casa')
      const color = suyas[M.COLORES[id].g]
      if (Note.chroma(canta[6].nota) !== color || !p.sonido.groove.some((e) => Array.isArray(e.nota) && e.nota.map(Note.chroma).includes(color))) malos.push('sin color')
      if (!p.explicacion.toLowerCase().includes(M.COLORES[id].nombre.toLowerCase())) malos.push(p.explicacion)
      const alturas = p.sonido.groove.flatMap((e) => e.nota).map(Note.midi).filter(Boolean)
      if (Math.min(...alturas) < 36 || Math.max(...alturas) > 84) malos.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
      const otra = p.sonidoDe('modo-lidio').groove
      if (otra.length !== p.sonido.groove.length || Note.chroma(otra.find((e) => e.inst === 'melodia').nota) !== casa) malos.push('comparar')
    }
    comprobar(r, `Melodía 12, compañía ${dif}`, !malos.length && (dif < 3 ? casas.size === 1 : casas.size === 8), `${malos.slice(0, 3)} ${casas.size}`)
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
  const preparar = async (progreso, { opciones = {}, oido = null, melodia = null, armonia = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, melodia, armonia]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (melodia) localStorage.setItem('teoria-musical:melodia:v1', JSON.stringify(melodia))
        if (armonia) localStorage.setItem('teoria-musical:armonia:v1', JSON.stringify(armonia))
      },
      [tema, progreso, opciones, oido, melodia, armonia],
    )
  }
  const irAlPaso = async (n, mas) => {
    donde = `[paso ${n + 1}] `
    await preparar({ lecciones: { '8.2': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/8.2/guiada')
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
  /** Arrastra la nota `k` del color `d` medios tonos. */
  const mueve = async (k, d) => {
    const b = await page.locator('[data-el-color] svg').boundingBox()
    const n = await page.locator(`[data-escalon="${k}"] rect`).boundingBox()
    const [x, y] = [n.x + n.width / 2, n.y + n.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - (d * 17 * b.width) / 343, { steps: 5 })
    await page.mouse.up()
    await espera(250)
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
    // Explorar
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: no deja seguir', await boton().isDisabled())
    comprobar(r, 'explorar: nada tapa la escalera', (await tapa()) <= 0, String(await tapa()))
    await mueve(0, 1)
    comprobar(r, 'explorar: Do no se mueve', (await estado('el-color')) === '1:0', await estado('el-color'))
    await mueve(5, 1)
    comprobar(r, 'explorar: dórico', (await estado('hallados')) === '1' && (await page.locator('[data-nombre-color]').textContent()).includes('Dórico · menor con La'), await page.locator('[data-nombre-color]').textContent())
    comprobar(r, 'explorar: al moverla, suena', (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true')
    await foto('explorar')
    await mueve(1, -1)
    comprobar(r, 'explorar: solo una a la vez', (await estado('el-color')) === '1:-1' && (await estado('hallados')) === '2' && (await page.locator('[data-antes]').count()) === 1, await estado('el-color'))
    await mueve(3, 1)
    comprobar(r, 'explorar: otra cosa no cuenta', (await estado('hallados')) === '2' && (await page.locator('[data-nombre-color]').textContent()).includes('Otra cosa'))
    await page.locator('[data-ab=mayor]').click()
    await page.locator('[data-escalon="3"]').focus()
    await page.keyboard.press('ArrowUp')
    await espera(200)
    comprobar(r, 'explorar: con el teclado, lidio', (await estado('hallados')) === '3', await estado('hallados'))
    const b = await page.locator('[data-el-color] svg').boundingBox()
    const n = await page.locator('[data-escalon="6"] rect').boundingBox()
    await page.mouse.click(n.x + n.width / 2, n.y + n.height + 30)
    await espera(250)
    comprobar(r, 'explorar: tocar debajo la baja; los cuatro', (await estado('hallados')) === '4' && b.width > 300 && (await listo()), await estado('hallados'))
    await foto('explorar-listo')
    // Igualar: oro y bien; luego rojo
    await irAlPaso(IGUALA)
    comprobar(r, 'igualar: el original va tapado', (await estado('el-color')) === '?')
    await mueve(2, 1)
    comprobar(r, 'igualar: moverla pasa a la tuya', (await estado('el-color')) === '2:1' && (await page.locator('[data-ab=tuyo]').getAttribute('aria-pressed')) === 'true', await estado('el-color'))
    await apretar()
    comprobar(r, 'igualar: el 1.er error, en oro', (await estado('color-paso')) === 'aviso' && (await page.locator('[data-escalon="5"]').getAttribute('data-clase')) === 'oro', await info())
    comprobar(r, 'igualar: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('igualar-oro')
    await mueve(5, 1)
    await apretar()
    comprobar(r, 'igualar: bien', (await estado('color-paso')) === 'bien' && (await info()).includes('Dórico'), await info())
    await foto('igualar-bien')
    await apretar()
    comprobar(r, 'igualar: la segunda empieza tapada', (await estado('el-color')) === '?' && (await estado('ronda')) === '1')
    await mueve(6, -1)
    await apretar()
    await mueve(2, -1)
    await apretar()
    comprobar(r, 'igualar: rojo, con la buena', (await estado('color-paso')) === 'rojo' && (await estado('el-color')) === '3:1' && (await info()).includes('lidio'), `${await estado('el-color')} ${await info()}`)
    await foto('igualar-rojo')
  }
  if (parte === 3) {
    // El vaivén
    await irAlPaso(VAIVEN)
    const elige = async (a) => {
      await page.locator(`[data-acorde-vaiven="${a}"]`).click()
      await espera(200)
    }
    await elige('Fm')
    comprobar(r, 'vaivén: al elegir, suena', (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true' && (await estado('otro')) === 'Fm')
    await foto('vaiven')
    await apretar()
    comprobar(r, 'vaivén: oro, con el aro y las notas', (await info()).includes('Fm no lleva La') && (await page.locator('[data-aro]').count()) === 1 && (await page.locator('[data-acorde-vaiven="F"]').textContent()).includes('La'), await info())
    comprobar(r, 'vaivén: el aviso no tapa los acordes', (await tapa()) <= 0, String(await tapa()))
    await foto('vaiven-oro')
    await elige('F')
    await apretar()
    comprobar(r, 'vaivén: bien', (await estado('vaiven')) === 'bien', await info())
    await foto('vaiven-bien')
    await apretar()
    await elige('G')
    await apretar()
    await elige('F')
    await apretar()
    comprobar(r, 'vaivén: rojo, con el suyo', (await estado('vaiven')) === 'rojo' && (await estado('otro')) === 'D', await info())
    await foto('vaiven-rojo')
    // La melodía insiste
    await irAlPaso(INSISTE)
    const pinta = () => page.locator('[data-sobre]').getAttribute('data-sobre')
    const lleva = async (i, g) => {
      await page.locator(`[data-nota="${i}"]`).focus()
      const de = Number((await pinta()).split(',')[i])
      for (let k = 0; k < Math.abs(g - de); k++) await page.getByRole('button', { name: g > de ? 'Subir' : 'Bajar', exact: true }).click()
      await espera(150)
    }
    comprobar(r, 'insiste: la fila en oro es La', (await page.locator('[data-fila-color]').textContent()) === 'La')
    await lleva(10, 0)
    await apretar()
    comprobar(r, 'insiste: oro por el color', (await info()).includes('Nadie nota ese La'), await info())
    await foto('insiste-oro')
    await lleva(4, 5)
    await apretar()
    comprobar(r, 'insiste: bien', (await estado('sobre-paso')) === 'bien', await info())
    await foto('insiste-bien')
    await apretar()
    comprobar(r, 'insiste: ahora en lidio', (await page.locator('[data-fila-color]').textContent()) === 'Fa♯')
    await lleva(4, 3)
    await apretar()
    comprobar(r, 'insiste: falta la casa', (await info()).includes('vuelva a Do'), await info())
    // Tu idea en tres modos
    await irAlPaso(TUYA)
    comprobar(r, 'tuya: no deja seguir', await boton().isDisabled())
    for (const id of ['dorico', 'lidio', 'frigio']) {
      await page.locator(`[data-ab=${id}]`).click()
      await espera(250)
    }
    comprobar(r, 'tuya: oídos los tres, sigue', await listo())
    comprobar(r, 'tuya: avisa que no se nota', (await info()).includes('no se nota el Re♭'), await info())
    await foto('tuya')
    await lleva(4, 1)
    await espera(300)
    comprobar(r, 'tuya: ahora sí', (await info()).includes('Se oye el color'), await info())
    const guardada = await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:armonia:v1')).idea)
    comprobar(r, 'tuya: se guarda', guardada.modo === 'frigio' && guardada.notas[4].g === 1, JSON.stringify(guardada))
    await irAlPaso(TUYA, { melodia: { motivo: { idea: [[0, 4, 4], [4, 4, 5], [8, 4, 2]] } } })
    comprobar(r, 'tuya: desde tu motivo', (await pinta()) === '4,5,2,4,5,2,4,5,2,0', await pinta())
    // El nivel 12
    await preparar({ lecciones: { '6.1': { completada: true }, '8.2': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 12, nivelMax: 12, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('melodia-12')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Melodía 12: cuatro respuestas', (await page.locator('[data-opcion]').count()) === 4 && /^modo-/.test(buena), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía 12: acertar, con el oro', /Correcto/.test(await info()) && (await page.locator('[data-frase-chica] .bg-fijate').count()) > 0, `${buena} ${await info()}`)
    await foto('melodia-12-respuesta')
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
