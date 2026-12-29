// Prueba la M3.1 «Notas del acorde y notas de paso» (propuesta aprobada: https://claude.ai/artifact/RFrKBxh3PUnRZkVFXUJH9o) y la práctica «Melodía»,
// a 375 px en claro y oscuro:
//  - node (`datos`): código, catálogo, banco; cada ronda de R4 y P9 (se llega, no viene hecha), las fichas en su clase, los 4 niveles;
//  - `audio`: en vivo, el bucle suena, lo movido entra en la vuelta que sigue, y calla;
//  - los 14 pasos y el reto sin errores ni scroll de lado; R4 en sus tres usos, «¿A dónde va?» y el nivel jugado.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/melodia-acorde.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const S = await import('../../src/theory/sobreAcorde.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('6.1')
const PASOS = pasos.length

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código M3.1', codigoLeccion('6.1') === 'M3.1', codigoLeccion('6.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['6.1']?.requiere.join() === '4.3,2.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['6.1']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 L2 R4 O2 P9 L5 R4 L3 R4 L3 O8 R2 R4 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,6,8,10,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 6.1 en su lugar', ORDEN.indexOf('6.1') === 117 && VERSIONES.includes(118) && VERSIONES.at(-1) === ORDEN.length)

  const { midi } = await import('../../src/theory/notas.js')
  const { triada } = await import('../../src/theory/acordes.js')
  const clase = (l) => [...new Set(l.map((n) => midi(n) % 12))].sort().join()
  comprobar(r, 'las franjas son las notas de cada acorde', Object.entries({ C: ['C4', 'mayor'], F: ['F4', 'mayor'], G: ['G4', 'mayor'], Am: ['A4', 'menor'] }).every(([a, x]) => clase(triada(...x)) === clase(S.VOCES[a]) && clase(S.GRADOS_DE[a].map((g) => S.FILAS[g])) === clase(S.VOCES[a])))
  for (const i of [6, 8])
    for (const [k, y] of pasos[i].objetivo.rondas.entries()) {
      const notas = S.notasDe(y.notas)
      const quietas = notas.filter((z) => !z.mia && z.d > 2)
      comprobar(r, `paso ${i}, ronda ${k}: empieza mal, su respuesta vale y las fijas largas descansan`, S.fallaSobre(y.pide, y.acordes, notas) && !S.fallaSobre(y.pide, y.acordes, S.conRespuesta(notas, y.sol)) && quietas.every((z) => S.quieta(y.acordes, z)) && notas.reduce((s, z) => s + z.d, 0) === y.acordes.length * 8)
    }
  const van = pasos[4].objetivo.rondas.map((y) => S.descansosDe(y.acorde, y.nota).join('/')).join(' ')
  comprobar(r, '¿A dónde va?: Mi, Do, Do o Mi, ya descansa', van === '64 72 60/64 65', van)
  const fichas = pasos[10].rondas.flatMap((x) => x.fichas)
  const mal = fichas.filter((f) => {
    const canta = f.sonido.groove.filter((e) => e.inst).map((e) => ({ p: e.inicio, d: e.duracion, g: S.FILAS.indexOf(e.nota) }))
    const a = Object.keys(S.VOCES).find((x) => S.VOCES[x] === f.sonido.groove[0].nota)
    const de = canta.map((_, i) => S.claseDe([a], canta, i)).filter(Boolean)
    return de.join() !== f.caja
  })
  comprobar(r, 'cada ficha es de la clase de su caja', fichas.length === 10 && !mal.length, JSON.stringify(mal.map((f) => f.nombre)))
  const dic = pasos[11]
  const oyes = dic.objetivo.escuchar.groove.filter((e) => e.inst && e.duracion >= 6)
  comprobar(r, 'dictado: las largas que suenan son las que se piden, y son de su acorde', oyes.map((e) => e.nota).join() === dic.objetivo.notas.map((e) => e.nota).join() && dic.objetivo.notas.every((e, i) => S.descansa(['Am', 'F', 'C', 'G'][i], S.FILAS.indexOf(e.nota))))
  comprobar(r, 'lo guardado roto no truena', [null, 'x', {}, { acordes: ['Z'], notas: [] }, { acordes: ['C'], notas: [{ p: 6, d: 8, g: 1 }] }, { acordes: ['C'], notas: [{ p: 0, d: 8, g: 40 }] }].every((x) => S.limpiarMelodia(x) === null))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('melodia')
  comprobar(r, 'Melodía: 4 niveles, la abre la M3.1', m.niveles >= 4 && m.requiere === '6.1')
  for (let nivel = 1; nivel <= 4; nivel++)
    for (let dif = 1; dif <= 5; dif++) {
      const malos = []
      const salieron = new Set()
      for (let k = 0; k < 150; k++) {
        const p = m.generar(nivel, { dificultad: dif }, null, { items: {}, nuevos: [] })
        salieron.add(p.item)
        const ev = p.sonido.groove
        const canta = ev.filter((e) => e.inst)
        const acorde = ev.filter((e) => Array.isArray(e.nota)).at(-1)
        const suyas = acorde.nota.map((x) => midi(x) % 12)
        const [z] = canta
        const quieta = suyas.includes(midi(z.nota) % 12)
        const es = {
          1: () => (quieta ? 'mel-descansa' : 'mel-pide'),
          2: () => (quieta ? '' : [1, -1].filter((d) => suyas.includes((midi(z.nota) + d + 12) % 12)).map((d) => (d > 0 ? 'mel-sube' : 'mel-baja')).join()),
          3: () => (canta.length === 3 && quieta && !suyas.includes(midi(canta[1].nota) % 12) ? 'mel-paso' : canta.length === 2 && !quieta && suyas.includes(midi(canta[1].nota) % 12) ? 'mel-apoyada' : ''),
          4: () => {
            const raiz = suyas.find((x) => [3, 4].some((t) => suyas.includes((x + t) % 12)) && suyas.includes((x + 7) % 12))
            return { 0: 'mel-1', 3: 'mel-3', 4: 'mel-3', 7: 'mel-5' }[(midi(z.nota) - raiz + 120) % 12]
          },
        }[nivel]()
        const alturas = canta.map((e) => midi(e.nota))
        if (es !== p.item || /undefined|NaN/.test(p.explicacion + JSON.stringify(ev)) || Math.min(...alturas) < 57 || Math.max(...alturas) > 82 || canta.some((e) => e.inicio < acorde.inicio) || m.opciones(nivel).some((o) => !p.sonidoDe(o.id).groove.length)) malos.push(`${es}≠${p.item} ${p.explicacion}`)
      }
      comprobar(r, `Melodía ${nivel}, compañía ${dif}: lo que suena es lo que dice la respuesta`, !malos.length && salieron.size === m.opciones(nivel).length, `${malos.length} ${malos[0]}`)
    }
}

/** En vivo: lo que sale por las bocinas mientras el bucle gira. */
async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  await page.goto(BASE)
  await page.mouse.click(5, 5)
  const m = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    await Tone.start()
    const { bucleCompases, melodiaAhora } = await import('/teoria-musical/src/audio/engine.js')
    const S = await import('/teoria-musical/src/theory/sobreAcorde.js')
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const lee = Tone.getContext().createAnalyser()
    lee.fftSize = 32768
    lee.smoothingTimeConstant = 0
    Tone.connect(Tone.getDestination().output, lee)
    const hz = Tone.getContext().sampleRate / lee.fftSize
    const mide = () => {
      const t = new Float32Array(lee.fftSize)
      lee.getFloatTimeDomainData(t)
      const f = new Float32Array(lee.frequencyBinCount)
      lee.getFloatFrequencyData(f)
      const en = (x) => Math.max(...f.slice(Math.round(x / hz) - 2, Math.round(x / hz) + 3))
      return { pico: Math.max(...t.map(Math.abs)), rms: Math.sqrt(t.reduce((s, y) => s + y * y, 0) / t.length), fa: en(698.46), re: en(1174.66) }
    }
    // El 2.º armónico de Fa4 (698 Hz) no está en C; el de Re5 (1175 Hz), tampoco.
    let g = 3
    const o = {}
    const b = bucleCompases((k) => S.eventosCompas(['C'], [{ p: 0, d: 8, g }], k), { bpm: S.BPM_SOBRE })
    await espera(1900)
    o.fa = mide()
    g = 8
    await espera(b.compas * 1000 + 600)
    o.re = mide()
    b.parar()
    await espera(4500)
    o.callado = mide()
    melodiaAhora('A4', 0.4)
    await espera(250)
    o.dedo = mide()
    return o
  })
  comprobar(r, 'suena bajo el techo', m.fa.rms > 0.005 && m.fa.pico < 0.95, JSON.stringify(m.fa))
  comprobar(r, 'lo que se mueve se oye en la vuelta que sigue', m.fa.fa > m.re.fa + 10 && m.re.re > m.fa.re + 10, `${m.fa.fa} ${m.re.fa} · ${m.fa.re} ${m.re.re}`)
  comprobar(r, 'al parar, calla; y la nota del dedo suena', m.callado.rms < 1e-3 && m.dedo.rms > 1e-3, `${m.callado.rms} ${m.dedo.rms}`)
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
    await preparar({ lecciones: { '6.1': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/6.1/guiada')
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
  const estado = (que) => page.locator(`[data-${que}]`).getAttribute(`data-${que}`)

  const suena = async () => (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true'
  /** Arrastra la nota que empieza en la corchea `p` hasta la fila `g`. */
  const lleva = async (i, g) => {
    const c = await page.locator('[data-area-sobre]').boundingBox()
    const n = await page.locator(`[data-nota="${i}"]`).boundingBox()
    const x = n.x + n.width / 2
    await page.mouse.move(x, n.y + n.height / 2)
    await page.mouse.down()
    await page.mouse.move(x, c.y + ((8.5 - g) * c.height) / 9, { steps: 6 })
    await page.mouse.up()
    await espera(200)
  }
  const tecla = async (nota) => {
    const c = await page.locator(`[data-note="${nota}"]`).boundingBox()
    await page.mouse.move(c.x + c.width / 2, c.y + c.height - 8)
    await page.mouse.down()
    await espera(60)
    await page.mouse.up()
    await espera(250)
  }
  const [EXPLORA, VA, ARREGLA, UNE, TUYA] = [2, 4, 6, 8, 12]
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`6.1-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(EXPLORA)
    comprobar(r, 'explorar: primero, buscarlas', await boton().isDisabled())
    await lleva(0, 0) // Do: C, Am y F
    comprobar(r, 'explorar: moverla lo hace sonar', await suena())
    await page.waitForFunction(() => document.querySelectorAll('[data-hecho]').length === 3, null, { timeout: 14000 }).catch(() => null)
    comprobar(r, 'explorar: Do descansa en tres, no en G', (await page.locator('[data-hecho]').count()) === 3 && (await page.locator('[data-hecho="3"]').count()) === 0)
    await foto('6.1-explorar')
    await lleva(0, 1) // Re, en G
    const ok = await page.waitForSelector('[data-sobre-paso="listo"]', { timeout: 14000 }).then(() => true, () => false)
    comprobar(r, 'explorar: con Re llega el que faltaba', ok && /cuatro/.test(await info()), await info())

    await irAlPaso(VA)
    await tecla('G4')
    comprobar(r, '¿A dónde va?: en oro, saltó', (await estado('descansar')) === 'aviso' && /saltó/.test(await info()), await info())
    await foto('6.1-va-oro')
    await tecla('E4')
    comprobar(r, '¿A dónde va?: Fa a Mi', (await estado('descansar')) === 'bien', await info())
    await foto('6.1-va-bien')
    await apretar()
    await tecla('B4')
    await tecla('A4')
    comprobar(r, '¿A dónde va?: al segundo error, en rojo', (await estado('descansar')) === 'rojo' && /Do/.test(await info()), await info())
    await foto('6.1-va-rojo')
    await apretar()
    await tecla('C4')
    comprobar(r, '¿A dónde va?: Re baja a Do o sube a Mi', (await estado('descansar')) === 'bien', await info())
    await apretar()
    await page.locator('[data-ya-descansa]').click()
    comprobar(r, '¿A dónde va?: Fa sobre F ya descansa', (await estado('descansar')) === 'bien', await info())
  } else if (parte === 3) {
    await irAlPaso(ARREGLA)
    comprobar(r, 'arreglar: primero se mueve algo', await boton().isDisabled())
    await lleva(4, 1)
    await apretar()
    comprobar(r, 'arreglar: en oro', (await estado('sobre-paso')) === 'aviso' && /franja/.test(await info()), await info())
    await foto('6.1-arreglar-oro')
    await page.getByRole('button', { name: 'Subir' }).click()
    await apretar()
    comprobar(r, 'arreglar: con el botón Subir, bien', (await estado('sobre-paso')) === 'bien', await info())
    await foto('6.1-arreglar-bien')
    await apretar()
    await lleva(3, 4)
    await apretar()
    await apretar()
    comprobar(r, 'arreglar: en rojo, una salida', (await estado('sobre-paso')) === 'rojo' && (await page.locator('[data-sobre]').getAttribute('data-sobre')) === '2,3,4,3,3,5', await info())
    await foto('6.1-arreglar-rojo')
    await irAlPaso(UNE)
    for (const [i, g] of [[1, 1], [3, 3], [5, 3]]) await lleva(i, g)
    await apretar()
    comprobar(r, 'unir: La o Fa valen como vecina', (await estado('sobre-paso')) === 'bien', await info())
    await foto('6.1-unir-bien')
    await apretar()
    for (const [i, g] of [[1, 6], [3, 8], [5, 6]]) await lleva(i, g)
    await apretar()
    comprobar(r, 'unir: ida y vuelta', (await estado('sobre-paso')) === 'bien', await info())
    await apretar()
    await lleva(3, 4)
    await apretar()
    comprobar(r, 'apoyar: si todavía descansa, lo dice', (await estado('sobre-paso')) === 'aviso' && /descansa/.test(await info()), await info())
    await lleva(3, 3)
    await apretar()
    comprobar(r, 'apoyar: bien', (await estado('sobre-paso')) === 'bien', await info())
  } else if (parte === 4) {
    await irAlPaso(TUYA)
    comprobar(r, 'la tuya: pide mover algo', await boton().isDisabled())
    await lleva(2, 5)
    await lleva(5, 7)
    comprobar(r, 'la tuya: lista, y dice cuántas descansan', (await listo()) && /descansa|moverse/.test(await info()), await info())
    await page.getByRole('button', { name: 'Quitar' }).click()
    await page.locator('[data-panel-play]').click()
    await espera(900)
    await foto('6.1-la-tuya')
    const antes = await page.locator('[data-sobre]').getAttribute('data-sobre')
    await page.reload()
    await espera(900)
    comprobar(r, 'la tuya: se queda guardada', (await page.locator('[data-sobre]').getAttribute('data-sobre')) === antes && /-/.test(antes), antes)

    await preparar({ lecciones: { '6.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { melodia: { v: 2, nivel: 3, nivelMax: 4, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/practicar')
    await page.reload()
    await espera(900)
    const tarjeta = page.getByText('¿Esa nota descansa o pide moverse?')
    await tarjeta.scrollIntoViewIfNeeded()
    await espera(2500)
    await foto('entrenar-melodia')
    await page.goto(BASE + '#/oido/melodia')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 40000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Melodía: acertar enseña la nota sobre su acorde', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-sobre-chico]').count()) === 1, `${buena} ${await info()}`)
    await foto('melodia-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
