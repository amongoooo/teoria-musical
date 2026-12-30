// Prueba la A4.4 «♭VI–♭VII–I y tercera de Picardía» (propuesta aprobada: https://claude.ai/artifact/3B7af2quD6gRCUyyBNXVjc) y el nivel 8 de «Funciones», a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco, los acordes contra Tonal, cada ronda de R24, R25 y P8, las preguntas de oído, lo guardado y el nivel 8;
//  - los 15 pasos y el reto sin errores ni scroll de lado; R24, R25 y P8 en sus usos (oro, rojo, bien) y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/picardia.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro3)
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
const M = await import('../../src/theory/llegada.js')
const { acordeDeGrado } = await import('../../src/theory/acordes.js')
const { Chord, Note, Scale } = await import('tonal')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('8.4')
const PASOS = pasos.length
const [EXPLORA, IGUALA, TOCA, FINAL, CASA, PRENDE, VOZ, CUAL, TUYO] = [1, 3, 4, 5, 7, 9, 10, 12, 14]
const deTonal = (c) => Chord.get(c.replaceAll('♭', 'b').replaceAll('♯', '#').replace('°', 'dim')).notes.map(Note.chroma)
const igual = (a, b) => [...new Set(a)].sort().join() === [...new Set(b)].sort().join()

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código A4.4', codigoLeccion('8.4') === 'A4.4', codigoLeccion('8.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['8.4']?.requiere.join() === '8.3,5.3')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['8.4']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 R24 L2 R24 P8 O2 L2 O2 L2 R25 R25 L2 O2 L5 R24 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,5,7,9,10,12', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino', ORDEN.indexOf('8.4') === 130 && VERSIONES.includes(131) && VERSIONES.at(-1) === ORDEN.length)

  // Cada llegada posible: lo que suena es lo que se lee, y el bajo hace lo que se dibuja
  const malas = []
  for (const tonica of ['C4', 'G3', 'A3'])
    for (const deMenor of [false, true])
      for (const luz of [false, true])
        for (const loop of tonica === 'C4' ? [undefined, 'do', 'pop', 'noche'] : [undefined])
          for (const a of M.PELDANOS)
            for (const b of M.PELDANOS) {
              const x = { tonica, va: [a, b], deMenor, luz, loop }
              const l = M.acordesDe(x)
              const notas = M.suenaLlegada(x).groove
              for (const z of l) {
                const dentro = notas.filter((n) => n.inicio >= z.de && n.inicio < z.de + z.dura && !['kick', 'hat'].includes(n.nota))
                if (!igual(dentro.flatMap((n) => [n.nota].flat().map(Note.chroma)), deTonal(z.cifra))) malas.push(`${z.cifra} en ${tonica}`)
              }
              const bajo = l.slice(-3).map((z) => Note.midi(notas.find((n) => n.inicio === z.de && typeof n.nota === 'string' && !['kick', 'hat'].includes(n.nota)).nota))
              if (bajo[1] - bajo[0] !== b - a || bajo[2] - bajo[1] !== 12 - b) malas.push(`bajo ${tonica} ${a} ${b}`)
              if (l.at(-1).menor === luz) malas.push('la casa')
            }
  comprobar(r, 'cada llegada suena como se lee', !malas.length, [...new Set(malas)].slice(0, 5).join(' | '))
  comprobar(r, 'los números', M.acordesDe({ va: [8, 10] }).map((z) => z.num).join() === 'I,♭VI,♭VII,I' && M.acordesDe({ va: [5, 7], deMenor: true, luz: false }).map((z) => z.num).join() === 'i,iv,V,i')
  comprobar(r, 'los saltos', [M.salto(8, 10), M.salto(8, 7), M.salto(7, 12), M.salto(5, 5), M.salto(0, 3)].join() === '↑1 tono,↓½ tono,↑2½ tonos,igual,↑1½ tonos', [M.salto(8, 10), M.salto(8, 7), M.salto(7, 12), M.salto(5, 5), M.salto(0, 3)].join())
  comprobar(r, 'qué columna suena', [0, 0.9, 1.2, 1.6, 2.5].map((x) => M.columnaEn(x, 3)).join() === '0,0,1,2,3' && M.columnaEn(1, 6) === null && M.columnaEn(3.5, 6) === 0)
  const bucle = (f, n) => Array.from({ length: n }, (_, k) => f.eventos(f, k).map((e) => `${e.nota} ${(4 * (k + e.t)).toFixed(2)}`)).flat().sort().join()
  const suelto = (s) => s.groove.map((e) => `${e.nota} ${e.inicio.toFixed(2)}`).sort().join()
  const tuyo = { va: [8, 10], loop: 'pop', deMenor: true, luz: true }
  comprobar(r, 'bucle = sonido', bucle(M.fraseLlegada(tuyo), 24) === suelto(M.suenaLlegada(tuyo)) && bucle(M.fraseCasas({ luz: [false, true, false], voz: 4 }), 24) === suelto(M.suenaCasas({ luz: [false, true, false], voz: 4 })))

  // Cada ronda empieza mal y su respuesta vale
  comprobar(r, 'arma la subida', M.fallaLlegada([5, 7], pasos[EXPLORA].objetivo.es).length === 2)
  for (const [k, y] of pasos[IGUALA].objetivo.rondas.entries()) {
    const l = M.acordesDe({ tonica: y.tonica, va: y.es }).slice(1).map((z) => z.cifra).join(' – ')
    comprobar(r, `¿cómo llegó?, ronda ${k}`, y.bien === `${l}.` && M.fallaLlegada([5, 7], y.es).length > 0 && !M.fallaLlegada(y.es, y.es).length, l)
  }
  for (const [k, y] of pasos[TOCA].objetivo.rondas.entries()) {
    const a = acordeDeGrado(y.tonalidad, y.romano)
    const raiz = Scale.get(`${Note.pitchClass(y.tonalidad)} minor`).notes[a.grado - 1]
    comprobar(r, `tócala, ronda ${k}`, a.notas.length === 3 && igual(a.notas.map(Note.chroma), deTonal(raiz)), a.notas.join())
  }
  const suena = (s) => [...new Set(s.groove.filter((e) => Array.isArray(e.nota)).map((e) => Math.floor(e.inicio / 8)))].map((m) => s.groove.find((e) => Array.isArray(e.nota) && Math.floor(e.inicio / 8) === m).nota.map(Note.chroma))
  for (const [k, y] of pasos[FINAL].rondas.entries()) {
    const l = suena(y.sonidos[0])
    const casa = l.at(-1)
    const dif = (d) => deTonal(Note.pitchClass(Note.transpose(`${k === 3 ? 'G' : 'C'}4`, d)))
    comprobar(r, `¿qué final es?, ronda ${k}`, igual(l.at(-2), dif(['5P', '4P', '7m'][y.correcta])) && igual(casa, dif('1P')))
  }
  const enMayor = (l) => l.includes(4)
  for (const [k, y] of pasos[CASA].rondas.entries()) comprobar(r, `¿mayor o menor?, ronda ${k}`, enMayor(suena(y.sonidos[0]).at(-1)) === (y.correcta === 0))
  for (const [k, y] of pasos[CUAL].rondas.entries()) {
    const l = suena(y.sonidos[0])
    const vieneMenor = !l.slice(0, 8).some(enMayor)
    const luz = enMayor(l.at(-1))
    comprobar(r, `¿subida o Picardía?, ronda ${k}`, y.correcta === (vieneMenor ? (luz ? 1 : 2) : 0) && luz === (y.correcta !== 2), `${vieneMenor} ${luz}`)
  }
  for (const [k, y] of pasos[PRENDE].objetivo.rondas.entries()) comprobar(r, `¿cuál se prendió?, ronda ${k}`, M.fallaCasas(y.de, y.es) !== null && M.fallaCasas(y.es, y.es) === null && y.es.filter(Boolean).length === 1)
  for (const [k, y] of pasos[VOZ].objetivo.rondas.entries()) comprobar(r, `que quepa, ronda ${k}`, !M.cabe(y.voz, Boolean(y.de[2])) && M.VOCES.filter((v) => M.cabe(v, Boolean(y.de[2]))).length === 3)
  for (const luz of [[0, 0, 0], [1, 1, 1], [0, 0, 1]]) {
    const casas = M.suenaCasas({ luz: luz.map(Boolean), voz: 0 }).groove.filter((e) => e.nota.length === 4 && Array.isArray(e.nota))
    comprobar(r, `la última casa, ${luz.join('')}`, casas.length === 3 && casas.every((e, f) => igual(e.nota.map(Note.chroma), deTonal(luz[f] ? 'C' : 'Cm'))))
  }

  // Lo guardado
  const caja = {}
  globalThis.localStorage = { getItem: (k) => caja[k] ?? null, setItem: (k, v) => (caja[k] = v) }
  const G = await import('../../src/progress/armonia.js')
  comprobar(r, 'sin nada guardado: null', G.leerFinal() === null)
  G.guardarPrestamo({ loop: 'pop', baja: 1 })
  G.guardarFinal(tuyo)
  comprobar(r, 'se guarda sin pisar', JSON.stringify(G.leerFinal()) === JSON.stringify({ loop: 'pop', va: [8, 10], deMenor: true, luz: true }) && G.leerPrestamo().baja === 1)
  comprobar(r, 'lo dañado no pasa', [null, {}, { loop: 'sol', va: [5, 7] }, { loop: 'do', va: [5] }, { loop: 'do', va: [5, 6] }].every((y) => !M.limpiarFinal(y)) && M.finalNuevo('sol').loop === 'do')
  comprobar(r, 'se dice cómo se llama', M.comoSeLlama(tuyo).includes('Picardía') && M.comoSeLlama({ va: [5, 7], deMenor: false, luz: true }).includes('V') && M.comoSeLlama({ va: [3, 8], deMenor: false, luz: false }).includes('apaga'))
  delete globalThis.localStorage

  // El nivel 8 de Funciones
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('funciones')
  comprobar(r, 'Funciones: nivel 8, lo abre la A4.4', m.niveles === 8 && m.requiereNivel[8] === '8.4' && m.opciones(8).length === 4 && m.opciones(7).length === 4 && m.opciones(6).length === 3 && m.puntosNivel(8).etiquetas.length === 4 && m.preguntaNivel(8) === '¿Cómo terminó?' && m.preguntaNivel(7).includes('prestado') && m.preguntaNivel(6) === undefined)
  for (let dif = 1; dif <= 5; dif++) {
    const malos = []
    const salen = new Set()
    let antes = null
    for (let k = 0; k < 300; k++) {
      const p = m.generar(8, { dificultad: dif }, antes, { items: {}, nuevos: [] })
      antes = p
      salen.add(p.item)
      for (const id of Object.keys(M.FINALES)) {
        const v = p.sonidoDe(id).notas
        const tonica = Note.chroma(v[3][0])
        const pcs = v.map((n) => n.map((x) => (Note.chroma(x) - tonica + 12) % 12))
        const de = { autentica: [7, 11, 2], plagal: [5, 9, 0], subida: [10, 2, 5] }[id]
        if (!igual(pcs[3], [0, 4, 7]) || (de && !igual(pcs[2], de)) || !igual(pcs[0], id === 'picardia' ? [0, 3, 7] : [0, 4, 7])) malos.push(`${id} ${JSON.stringify(pcs)}`)
        const [, b1, b2, b3] = v.map((n) => Note.midi(n[0]))
        if (id === 'subida' && (b2 - b1 !== 2 || b3 - b2 !== 2)) malos.push('el bajo no sube')
        if (v.some((n) => Note.midi(n[0]) >= Note.midi(n[1]))) malos.push(`bajo cruzado ${id}`)
        const alturas = v.flat().map(Note.midi)
        if (Math.min(...alturas) < 35 || Math.max(...alturas) > 88) malos.push(`registro ${Math.min(...alturas)} ${Math.max(...alturas)}`)
      }
      if (!p.mezcla.loop.acordes.every((c, i) => igual(p.sonido.notas[i].map(Note.chroma), deTonal(c)))) malos.push(`${p.mezcla.loop.acordes} ≠ ${p.sonido.notas.join(' / ')}`)
      if (p.notas.length !== 3) malos.push('teclas')
    }
    comprobar(r, `Funciones 8, tonalidad ${dif}`, !malos.length && salen.size === 4, malos.slice(0, 3).join(' | '))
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
    await preparar({ lecciones: { '8.4': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/8.4/guiada')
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
  /** Toca un peldaño (en semitonos) del acorde i de La subida. */
  const lleva = async (i, s) => {
    const b = await page.locator(`[data-mueve="${i}"]`).boundingBox()
    await page.mouse.click(b.x + b.width / 2, b.y + ((24 + (12 - s) * 14) * b.height) / 236)
    await espera(200)
  }
  const casa = async (f) => {
    await page.locator(`[data-casa-frase="${f}"]`).click()
    await espera(200)
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      comprobar(r, `paso ${n + 1}: abre y cabe`, ancho <= 375 && titulo?.includes(pasos[n].titulo.slice(0, 12)), `${ancho} ${titulo}`)
      await foto(`paso-${String(n + 1).padStart(2, '0')}`)
    }
    // Tócala: ♭VI de Do
    await irAlPaso(TOCA)
    const tecla = (n) => page.locator(`[data-note="${n}"], [data-nota="${n}"]`).first()
    await tecla('A4').click()
    await espera(300)
    comprobar(r, 'tócala: el aviso dice su raíz', /La♭|medio tono debajo/.test(await info()) || (await info()).includes('Esa es La'), await info())
    await page.locator('[data-tarjeta-info]').click()
    await espera(400)
    await foto('toca-oro')
    for (const n of ['G#4', 'C5', 'D#5']) await tecla(n).click()
    await espera(500)
    comprobar(r, 'tócala: ♭VI = A♭', (await info()).includes('♭VI = A♭'), await info())
    await foto('toca-bien')
  }
  if (parte === 2) {
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: no deja seguir', await boton().isDisabled())
    comprobar(r, 'explorar: nada tapa el dibujo', (await tapa()) <= 0, String(await tapa()))
    await foto('subida')
    await lleva(1, 10)
    comprobar(r, 'explorar: mueve y suena', (await estado('la-subida')) === 'C F B♭ C' && (await suena()), await estado('la-subida'))
    // Arrastrar y con el teclado
    const b = await page.locator('[data-mueve="0"]').boundingBox()
    await page.mouse.move(b.x + 40, b.y + (122 * b.height) / 236)
    await page.mouse.down()
    await page.mouse.move(b.x + 40, b.y + (94 * b.height) / 236, { steps: 4 })
    await page.mouse.up()
    comprobar(r, 'explorar: también arrastrando', (await estado('la-subida')) === 'C G B♭ C', await estado('la-subida'))
    await page.locator('[data-mueve="0"]').focus()
    await page.keyboard.press('ArrowUp')
    await espera(200)
    comprobar(r, 'explorar: con el teclado, y listo', (await estado('la-subida')) === 'C A♭ B♭ C' && (await listo()) && (await estado('llegada-paso')) === 'listo')
    await espera(400)
    comprobar(r, 'explorar: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('subida-listo')
    // De oído: tapado, oro, bien; luego rojo; luego en La
    await irAlPaso(IGUALA)
    comprobar(r, 'oído: el original va tapado', (await estado('la-subida')) === '?' && (await page.locator('[data-mueve]').count()) === 0)
    await foto('oido-original')
    await page.locator('[data-ab=tuyo]').click()
    await lleva(0, 8)
    await lleva(1, 10)
    await apretar()
    comprobar(r, 'oído: oro solo en el que falla', (await estado('llegada-paso')) === 'aviso' && (await page.locator('[data-oro]').count()) === 1 && (await estado('oro')) === '1', await info())
    comprobar(r, 'oído: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('oido-oro')
    await lleva(1, 7)
    await apretar()
    comprobar(r, 'oído: bien', (await estado('llegada-paso')) === 'bien' && (await info()).includes('A♭ – G – C'), await info())
    await foto('oido-bien')
    await apretar()
    comprobar(r, 'oído: la segunda, tapada', (await estado('la-subida')) === '?' && (await estado('ronda')) === '1')
    await page.locator('[data-ab=tuyo]').click()
    comprobar(r, 'oído: la segunda va en Sol', (await estado('la-subida')) === 'G C D G', await estado('la-subida'))
    await lleva(0, 8)
    await apretar()
    await lleva(0, 7)
    await apretar()
    comprobar(r, 'oído: rojo, con la buena', (await estado('llegada-paso')) === 'rojo' && (await estado('la-subida')) === 'G B♭ F G', await info())
    await foto('oido-rojo')
    await apretar()
    comprobar(r, 'armar en La: sin original', (await page.locator('[data-ab]').count()) === 0 && (await estado('la-subida')) === 'A D E A', await estado('la-subida'))
    await lleva(0, 8)
    await lleva(1, 10)
    await apretar()
    comprobar(r, 'armar en La: bien', (await info()).includes('F – G – A'), await info())
  }
  if (parte === 3) {
    await irAlPaso(PRENDE)
    comprobar(r, 'casas: la original va tapada', (await estado('ultima-casa')) === '?' && (await page.locator('[data-casa-frase="0"]').isDisabled()))
    await page.locator('[data-ab=tuyo]').click()
    comprobar(r, 'casas: nada tapa', (await tapa()) <= 0, String(await tapa()))
    await casa(2)
    comprobar(r, 'casas: tocar la prende y suena', (await estado('ultima-casa')) === '001' && (await suena()))
    await apretar()
    comprobar(r, 'casas: oro', (await estado('ultima-paso')) === 'aviso', await info())
    comprobar(r, 'casas: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('casas-oro')
    await casa(2)
    await casa(1)
    await apretar()
    comprobar(r, 'casas: bien', (await estado('ultima-paso')) === 'bien', await info())
    await foto('casas-bien')
    await apretar()
    comprobar(r, 'casas: la segunda, todas prendidas', (await estado('ultima-casa')) === '111')
    await casa(2)
    await apretar()
    comprobar(r, 'casas: el aviso dice por qué', (await info()).includes('la borra'), await info())
    await apretar()
    comprobar(r, 'casas: rojo, con la buena', (await estado('ultima-paso')) === 'rojo' && (await estado('ultima-casa')) === '001')
    await foto('casas-rojo')
    // La voz
    await irAlPaso(VOZ)
    comprobar(r, 'voz: no se tocan las casas', await page.locator('[data-casa-frase="2"]').isDisabled())
    comprobar(r, 'voz: nada tapa', (await tapa()) <= 0, String(await tapa()))
    await page.locator('[data-voz="5"]').click()
    await apretar()
    comprobar(r, 'voz: Fa todavía roza', (await info()).includes('roza'), await info())
    comprobar(r, 'voz: el aviso no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('voz-oro')
    await page.locator('[data-voz="7"]').click()
    await apretar()
    comprobar(r, 'voz: vale cualquiera del acorde', (await estado('ultima-paso')) === 'bien', await info())
    await foto('voz-bien')
    await apretar()
    await page.locator('[data-voz="5"]').click()
    await apretar()
    await apretar()
    comprobar(r, 'voz: rojo, con Mi♭', (await estado('ultima-paso')) === 'rojo' && (await page.locator('[data-voz="3"]').getAttribute('aria-pressed')) === 'true')
    // Tu final
    await irAlPaso(TUYO, { armonia: { septimas: { loop: 'pop', altos: [12, 11, 10, 12] } } })
    comprobar(r, 'tuyo: empieza en tu loop de la A3.1', (await estado('loop')) === 'pop' && (await boton().isDisabled()), await estado('loop'))
    await foto('tuyo-antes')
    await lleva(0, 8)
    await lleva(1, 10)
    await page.locator('[data-ab=menor]').click()
    await espera(200)
    comprobar(r, 'tuyo: de menor a mayor, se dice', (await info()).includes('Picardía') && (await estado('la-subida')) === 'G A♭ B♭ C', await estado('la-subida'))
    await listo()
    await espera(300)
    comprobar(r, 'tuyo: la tarjeta no tapa', (await tapa()) <= 0, String(await tapa()))
    await foto('tuyo')
    await page.locator('[data-casa]').click()
    await espera(200)
    comprobar(r, 'tuyo: tocar la casa la apaga', (await estado('la-subida')) === 'G A♭ B♭ Cm', await estado('la-subida'))
    const guardado = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('teoria-musical:armonia:v1')).final))
    comprobar(r, 'tuyo: se guarda', guardado === '{"loop":"pop","va":[8,10],"deMenor":true,"luz":false}', guardado)
    // El nivel 8
    await preparar({ lecciones: { '5.1': { completada: true }, '7.5': { completada: true }, '8.3': { completada: true }, '8.4': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { funciones: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/funciones')
    await page.reload()
    await espera(900)
    await foto('funciones-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    await foto('funciones-8')
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    comprobar(r, 'Funciones 8: cuatro respuestas y su pregunta', (await page.locator('[data-opcion]').count()) === 4 && (await page.locator('h1').first().textContent()).includes('terminó'), buena)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Funciones 8: acertar, con sus acordes', /Correcto/.test(await info()) && (await estado('loop-chico')) !== null, `${buena} ${await info()}`)
    await foto('funciones-8-respuesta')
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
