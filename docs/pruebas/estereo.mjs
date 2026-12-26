// Prueba la P4.5 «Estéreo y mono» (propuesta aprobada: https://claude.ai/artifact/B93dTyNACjmyyrxoN1FMTE) y el nivel 9 de Mezcla, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, las respuestas de cada ronda, lo que se mide contra lo que suena y la práctica;
//  - audio (en vivo): por las dos bocinas sale lo que se calculó, y con una sola, lo mismo en las dos;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S52 y S53 en todos sus usos, sin audífonos y la práctica jugada.
//  - la Caja de ritmos (`caja` y la parte 6): lo que se estira no sube de volumen ni se pierde en una bocina, y se guarda.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/estereo.mjs [carpeta-de-capturas]   (SOLO=datos,audio,caja  SOLO=claro1…oscuro6)
import { createRequire } from 'node:module'
import { renderAnchoCaja } from './render-ancho-caja.mjs'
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
const A = await import('../../src/theory/ancho.js')
const { muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.5')
const PASOS = pasos.length

/** El volumen (dB) de cada lado de un sonido calculado, de `a` a `b` (0 … 1), y su pico. */
function oir(bufer, a = 0, b = 1) {
  const izq = muestrasDe(bufer)
  const lados = [izq, izq.derecha].map((d) => {
    const [i0, i1] = [Math.floor(a * d.length), Math.floor(b * d.length)]
    let [e, pico] = [0, 0]
    for (let i = i0; i < i1; i++) [e, pico] = [e + d[i] ** 2, Math.max(pico, Math.abs(d[i]))]
    return { e: e / (i1 - i0), pico, db: 10 * Math.log10(e / (i1 - i0)) }
  })
  return { db: 10 * Math.log10((lados[0].e + lados[1].e) / 2), ladeo: Math.abs(lados[0].db - lados[1].db), pico: Math.max(lados[0].pico, lados[1].pico) }
}

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.5', codigoLeccion('15.5') === 'P4.5', codigoLeccion('15.5'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.5']?.requiere.join() === '15.1,13.2')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.5']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O5 S52 S52 S52 O8 S53 S53 O2 O2 S53 O2 S53 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,3,4,5,6,7,8,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.5 al final', ORDEN.at(-1) === '15.5' && VERSIONES.at(-1) === ORDEN.length)

  const fallas = pasos[3].objetivo.rondas.map((y) => A.fallaAncho(y.x)).join()
  comprobar(r, 'paso 3: cada ronda empieza con su problema', fallas === 'pierde,hueco,cerrado', fallas)
  const quien = ['pad', 'melodia', 'acordes']
  comprobar(r, 'dos tomas a 80 % siempre están bien', quien.every((que) => !A.fallaAncho({ que, manera: 'tomas', w: 0.8 })))
  // Copia tarde y al revés también tienen su lugar, uno distinto en cada sonido y tan ancho como un dedo (0,05).
  const lugar = (que, manera) => Array.from({ length: 101 }, (_, i) => i / 100).filter((w) => !A.fallaAncho({ que, manera, w })).length
  const lugares = quien.flatMap((que) => ['tarde', 'reves'].map((manera) => lugar(que, manera)))
  comprobar(r, 'y se puede de las otras dos maneras', lugares.every((n) => n >= 6), lugares.join())
  for (const n of [5, 6, 9]) {
    const [x] = pasos[n].objetivo.rondas
    const f = A.fallaZonas(x.desde, x.pide)
    comprobar(r, `paso ${n}: empieza mal donde dice y la respuesta está bien`, `${f?.q}-${f?.z}` === x.quien && !A.fallaZonas(x.sol, x.pide), JSON.stringify(f))
  }
  // Lo que se dibuja sale de una suma; lo que suena, de las muestras. Deben decir lo mismo.
  const malas = []
  for (const que of quien)
    for (const manera of Object.keys(A.MANERAS))
      for (const w of [0.3, 0.7]) {
        const x = { id: 'abierto', que, manera, w }
        const baja = oir(x).db - oir({ ...x, una: true }).db
        const { pierde } = A.medir(x)
        if (Math.abs(baja - pierde) > 0.1 || oir(x).ladeo > 0.6) malas.push(`${que} ${manera} ${w}: ${baja.toFixed(2)} ${pierde.toFixed(2)} ladeo ${oir(x).ladeo.toFixed(2)}`)
      }
  comprobar(r, 'lo que dice que pierde es lo que pierde, y no se ladea', !malas.length, malas.join(' | '))
  const pares = [[0, pasos[0].rondas[0].sonidos], [12, pasos[12].lados.map((l) => l.sonido)]]
  for (const [n, s] of pares) {
    const [a, b] = s.map((x) => oir(x.bufer).db)
    comprobar(r, `paso ${n}: igual de fuertes (${a.toFixed(1)} y ${b.toFixed(1)} dB)`, Math.abs(a - b) < 0.3)
  }
  const [sin, con] = pasos[8].rondas[0].sonidos.map((x) => oir(x.bufer).db)
  comprobar(r, 'paso 8: el plugin sube 4 dB y nada más', Math.abs(con - sin - 4) < 0.05, `${con - sin}`)
  const todos = [...pasos.flatMap((p) => (p.rondas ?? []).flatMap((x) => x.sonidos ?? [])), ...[5, 6, 9].flatMap((n) => [pasos[n].objetivo.rondas[0].desde, pasos[n].objetivo.rondas[0].sol]).map((partes) => ({ bufer: { id: 'zonas', partes } }))].filter((x) => x.bufer)
  // audio/bufer.js los toca a 0,6.
  const picos = todos.map((x) => 0.6 * oir(x.bufer).pico)
  comprobar(r, `bajo el techo (${Math.max(...picos).toFixed(2)}) y sin ladearse`, Math.max(...picos) < 0.9 && todos.every((x) => oir(x.bufer).ladeo < 1), todos.map((x) => oir(x.bufer).ladeo.toFixed(1)).join())

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: el nivel 9, con la 15.5', m.niveles >= 9 && m.requiereNivel[9] === '15.5')
  const malos = []
  const salieron = new Set()
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(9, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(9).some((o) => o.id === p.item) || !p.mezcla.queda) malos.push(`${dif} ${p.item}`)
    }
  comprobar(r, 'Mezcla: salen las cuatro', !malos.length && salieron.size === 4, `${malos.slice(0, 4)} ${salieron.size}`)
  const peor = [1, 2, 3, 4, 5].map((dif) => ['melodia', 'grave', 'hueco'].map((f) => A.queQueda(f, dif)))
  const claro = peor.flat().every((l) => l.find((x) => x.mal).pierde > 4 + Math.max(...l.filter((x) => !x.mal).map((x) => x.pierde)))
  comprobar(r, 'Mezcla: el que falla siempre pierde bastante más que los otros, y menos al subir', claro && [0, 1, 2].every((i) => peor.every((l, d) => !d || l[i].find((x) => x.mal).pierde < peor[d - 1][i].find((x) => x.mal).pierde)))
}

/** En vivo: lo que llega a cada bocina con dos y con una. */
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
    await import('/teoria-musical/src/theory/ancho.js')
    const { bucleBufer } = await import('/teoria-musical/src/audio/bufer.js')
    const parte = Tone.getContext().createChannelSplitter(2)
    Tone.getDestination().output.connect(parte)
    const lee = [0, 1].map((i) => {
      const a = Tone.getContext().createAnalyser()
      a.fftSize = 8192
      parte.connect(a, i)
      return a
    })
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const medir = async (bufer) => {
      const b = bucleBufer(bufer)
      await espera(900)
      let [ll, rr, lr, dif] = [0, 0, 0, 0]
      for (let k = 0; k < 6; k++) {
        const [l, d] = lee.map((a) => {
          const x = new Float32Array(8192)
          a.getFloatTimeDomainData(x)
          return x
        })
        for (let i = 0; i < 8192; i++) [ll, rr, lr, dif] = [ll + l[i] ** 2, rr + d[i] ** 2, lr + l[i] * d[i], dif + (l[i] - d[i]) ** 2]
        await espera(180)
      }
      b.parar()
      await espera(200)
      return { suena: ll > 1e-3, parecido: lr / Math.sqrt(ll * rr), dif: dif / ll }
    }
    const x = { id: 'abierto', que: 'pad', manera: 'reves' }
    return { nube: await medir({ ...x, w: 0.5 }), acostada: await medir({ ...x, w: 1 }), una: await medir({ ...x, w: 0.5, una: true }) }
  })
  comprobar(r, `abierta, los lados son distintos (${m.nube.parecido.toFixed(2)}); al revés, contrarios (${m.acostada.parecido.toFixed(2)})`, m.nube.suena && Math.abs(m.nube.parecido) < 0.5 && m.acostada.parecido < -0.95, JSON.stringify(m))
  comprobar(r, 'en una bocina, los dos lados son iguales', m.una.suena && m.una.dif < 1e-6, JSON.stringify(m.una))
  await browser.close()
}

async function caja() {
  const r = (resultados.caja = {})
  const M = await import('../../src/theory/mezcla.js')
  const roto = M.limpiarMezcla({ caja: [0.5, 0.5, 0.4], hats: [0, 0.4, 7] })
  comprobar(r, 'un ancho guardado se conserva; uno roto, no', String(roto.caja) === '0.5,0.5,0.4' && String(roto.hats) === String(M.MEZCLA_CAJA.hats))
  const c = M.canalesCaja({ ...M.MEZCLA_CAJA, bombo: [0, 0.88, 1], hats: [0, 0.42, 1] })
  comprobar(r, 'el bombo no se estira', c.bombo.ancho === undefined && c.hats.ancho === 1 && c.caja.ancho === undefined)
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const oye = (x) => renderAnchoCaja(page, BASE, x)
  for (const [id, fila] of [['hats', 'hat'], ['caja', 'snare']]) {
    const de = (w, x = 0) => ({ mezcla: { ...M.MEZCLA_CAJA, [id]: [x, M.MEZCLA_CAJA[id][1], w] }, filas: [fila] })
    const [cerrado, medio, todo, lado, una] = [await oye(de(0)), await oye(de(0.5)), await oye(de(1)), await oye(de(1, 0.8)), await oye({ ...de(1), una: true })]
    const n = (v) => v.toFixed(1)
    comprobar(r, `${id}: abre (${[cerrado, medio, todo].map((x) => x.parecido.toFixed(2)).join(' → ')})`, cerrado.parecido > 0.999 && medio.parecido < 0.85 && medio.parecido > todo.parecido + 0.2 && Math.abs(todo.parecido) < 0.3)
    comprobar(r, `${id}: no sube ni se ladea (${[cerrado, medio, todo].map((x) => `${n(x.izq)}/${n(x.der)}`).join(' · ')} dB)`, [medio, todo].every((x) => Math.abs(x.izq - cerrado.izq) < 1.5 && Math.abs(x.der - cerrado.der) < 1.5 && x.pico < 1))
    comprobar(r, `${id}: en una bocina sigue ahí (${n(cerrado.junto)} → ${n(todo.junto)} dB)`, cerrado.junto - todo.junto < 3.2)
    comprobar(r, `${id}: de lado y estirado, sigue de su lado`, lado.der > lado.izq + 3, `${n(lado.izq)} ${n(lado.der)}`)
    comprobar(r, `${id}: «Una bocina» deja iguales los dos lados`, una.igual && Math.abs(una.izq - todo.junto) < 0.3, JSON.stringify(una))
  }
  const [sin, una] = [await oye({}), await oye({ una: true })]
  comprobar(r, 'sin mezcla, «Una bocina» también junta', !sin.igual && una.igual && Math.abs(sin.junto - una.izq) < 0.5, `${JSON.stringify(sin)} ${JSON.stringify(una)}`)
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
    await preparar({ lecciones: { '15.5': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.5/guiada')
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
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const ab = (id) => page.locator(`[data-ab="${id}"]`)
  /** Óyela con dos y con una. */
  const lasDos = async () => {
    await ab('una').click()
    await espera(1300)
    await ab('dos').click()
    await espera(1200)
  }
  const abierta = async () => Number(await page.locator('[data-nube]').getAttribute('data-nube'))
  /** Arrastra la orilla derecha hasta `w`. */
  const abrir = async (w) => {
    const c = await page.locator('[data-nube]').boundingBox()
    const x = (v) => c.x + (c.width * (170 + 140 * v)) / 340
    const y = c.y + c.height * 0.84
    await page.mouse.move(x(Math.max(0.03, await abierta())), y)
    await page.mouse.down()
    await page.mouse.move(x(w / 2), y)
    await page.mouse.move(x(w), y, { steps: 4 })
    await page.mouse.up()
    await espera(120)
  }
  const franja = (id) => page.locator(`[data-franja="${id}"]`)
  const vale = async (id) => Number(await franja(id).getAttribute('aria-valuenow'))
  const estira = async (id, v) => {
    await franja(id).focus()
    for (let i = 0; i < 25 && Math.abs((await vale(id)) - v) > 2; i++) await page.keyboard.press((await vale(id)) < v ? 'ArrowRight' : 'ArrowLeft')
  }
  const estado = (que) => page.locator(`[data-${que}]`).getAttribute(`data-${que}`)

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.5-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    for (const [nombre, w] of [['Raya', 0], ['Nube', 0.5], ['Acostada', 1]]) {
      await abrir(w)
      comprobar(r, `la nube: ${nombre}`, await oida(nombre), String(await abierta()))
      if (w === 0.5) await foto('15.5-nube')
    }
    comprobar(r, 'la nube: listo', (await listo()) && /se pelean/.test(await info()), await info())
    await foto('15.5-nube-listo')
    await irAlPaso(2)
    for (const id of ['tarde', 'tomas', 'reves']) {
      await ab(id).click()
      await lasDos()
    }
    comprobar(r, 'maneras: las tres, con dos y con una', (await listo()) && /desaparece/.test(await info()), await info())
    await foto('15.5-maneras')
  } else if (parte === 3) {
    await irAlPaso(3)
    comprobar(r, 'abrir: primero se oye y se mueve', await boton().isDisabled())
    await lasDos()
    await abrir(0.7)
    await apretar()
    comprobar(r, 'abrir: en oro si aún se va', (await estado('bocinas')) === 'aviso' && /se va/.test(await info()), await info())
    await foto('15.5-abrir-oro')
    await abrir(0.4)
    await apretar()
    comprobar(r, 'abrir: vale cerrarla un poco, sin cambiar de manera', (await estado('bocinas')) === 'bien', `${await abierta()} ${await info()}`)
    await foto('15.5-abrir-bien')
    await apretar()
    await ab('una').click()
    await espera(500)
    await foto('15.5-abrir-una')
    await lasDos()
    await abrir(0.9)
    await apretar()
    comprobar(r, 'abrir: avisa que queda hueca', /hueca/.test(await info()), await info())
    await apretar()
    comprobar(r, 'abrir: al segundo error, en rojo y con dos tomas', (await estado('bocinas')) === 'rojo' && (await ab('tomas').getAttribute('aria-pressed')) === 'true' && (await abierta()) === 0.8, await info())
    await foto('15.5-abrir-rojo')
    await apretar()
    await lasDos()
    await ab('tomas').click()
    await abrir(0.9)
    await apretar()
    comprobar(r, 'abrir: la tercera', (await estado('bocinas')) === 'bien', `${await abierta()} ${await info()}`)
  } else if (parte === 4) {
    await irAlPaso(5)
    await lasDos()
    await estira('0-medios', 30)
    await apretar()
    comprobar(r, 'zonas: en oro los graves', (await franja('0-graves').getAttribute('data-marca')) === 'oro' && /graves/.test(await info()), await info())
    await foto('15.5-zonas-oro')
    const c = await franja('0-graves').boundingBox()
    await page.mouse.move(c.x + c.width * 0.9, c.y + c.height * 0.6)
    await page.mouse.down()
    await page.mouse.move(c.x + c.width * 0.5, c.y + c.height * 0.6, { steps: 5 })
    await page.mouse.up()
    comprobar(r, 'zonas: arrastrar encoge', (await vale('0-graves')) < 20, String(await vale('0-graves')))
    await apretar()
    comprobar(r, 'zonas: ¡hay piso!', (await estado('zonas')) === 'bien', await info())
    await foto('15.5-zonas-bien')
    await irAlPaso(9)
    await lasDos()
    await estira('1-medios', 55)
    await apretar()
    comprobar(r, 'verso y coro: se sienten igual', /verso/.test(await info()), await info())
    await ab('una').click()
    await espera(400)
    await foto('15.5-coro-una')
    await apretar()
    comprobar(r, 'verso y coro: en rojo, con el verso cerrado', (await estado('zonas')) === 'rojo' && (await vale('0-medios')) === 10, await info())
    await foto('15.5-coro-rojo')
    await irAlPaso(11)
    await estira('0-graves', 45)
    await lasDos()
    comprobar(r, 'tu ancho: avisa en oro y no detiene', (await listo()) && (await franja('0-graves').getAttribute('data-marca')) === 'oro', await info())
    await estira('0-graves', 0)
    await estira('1-graves', 0)
    await espera(400)
    comprobar(r, 'tu ancho: aguanta', /Esa es tu mezcla/.test(await info()), await info())
    await foto('15.5-tuyo')
  } else if (parte === 5) {
    await irAlPaso(0)
    await page.locator('[data-sin-audifonos]').click()
    await espera(300)
    comprobar(r, 'sin audífonos: se salta sin contar', (await page.locator('[data-escena="sin-audifonos"]').count()) === 1 && !(await boton().isDisabled()))
    await foto('15.5-sin-audifonos')
    await page.locator('[data-ya-tengo]').click()
    comprobar(r, 'ya los trae: vuelve la pregunta', (await page.locator('[data-sin-audifonos]').count()) === 1)
    const opcion = (t) => page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: t })
    await irAlPaso(7)
    await opcion('La melodía').click()
    await apretar()
    comprobar(r, '¿qué se perdió?: la respuesta trae su dibujo', (await page.locator('[data-curva-respuesta] [data-queda-chico="melodia"]').count()) === 1, await info())
    await foto('15.5-perdio')
    await irAlPaso(10)
    await page.locator('[data-opcion-dibujo="Se abre en el coro"]').click()
    await apretar()
    comprobar(r, '¿cuándo se abre?', /compás 5/.test(await info()), await info())
    await foto('15.5-cuando')
    await irAlPaso(4)
    for (const f of pasos[4].rondas[0].fichas) {
      await page.locator(`[data-ficha="${f.nombre}"]`).click()
      await page.locator(`[data-caja="${f.caja}"]`).click()
    }
    await apretar()
    comprobar(r, 'clasificar', /copia de sí mismo/.test(await info()), await info())
    await foto('15.5-clasificar')
    await preparar({ lecciones: { '15.1': { completada: true }, '15.5': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel: 9, nivelMax: 9, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/mezcla')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('mezcla-9')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Mezcla 9: acertar enseña qué quedó', ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-queda-chico]').count()) === 1, `${buena} ${ancho} ${await info()}`)
    await foto('mezcla-9-respuesta')
  } else if (parte === 6) {
    const PATRON = { patron: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, bpm: 90, swing: 0 }
    const mezclaVista = () => page.locator('[data-ab="mezcla"]').click().then(() => espera(300))
    const abrir = async (lecciones) => {
      await preparar({ lecciones: { '12.1': { completada: true }, '15.1': { completada: true }, '15.2': { completada: true }, ...lecciones }, retos: {} })
      await page.evaluate((x) => localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(x)), PATRON)
      await page.goto(BASE + '#/caja')
      await page.reload()
      await espera(700)
      await mezclaVista()
    }
    const guardada = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).mezcla)
    const una = page.locator('[data-una-bocina]')
    const asa = page.locator('[data-asa="derecha"]')
    const jalar = async (loc, dx, dy = 0) => {
      const c = await loc.boundingBox()
      const [x, y] = [c.x + c.width / 2, c.y + c.height / 2]
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 })
      await page.mouse.move(x + dx, y + dy, { steps: 4 })
      await page.mouse.up()
      await espera(450)
    }
    await abrir({})
    comprobar(r, 'sin la P4.5 no salen', (await una.count()) + (await page.locator('[data-asa]').count()) === 0)
    await abrir({ '15.5': { completada: true } })
    comprobar(r, 'la elegida trae sus dos asas', (await page.locator('[data-asa]').count()) === 2)
    await foto('caja-ancho')
    await jalar(asa, 30)
    const w = (await guardada())?.caja?.[2]
    comprobar(r, 'jalar un asa la estira y enciende el ritmo', w > 0.5 && w <= 0.85 && (await page.locator('[data-rack="sonando"]').count()) === 1, String(w))
    await page.locator('[data-sonido="hats"]').click()
    await espera(300)
    comprobar(r, 'tocar otra bolita no la estira ni la mueve', !(await guardada()).hats?.[2])
    await jalar(asa, 40)
    await jalar(page.locator('[data-sonido="hats"] > circle').first(), -60, 5)
    const h = (await guardada()).hats
    comprobar(r, 'al moverla se queda estirada', h[0] < -0.3 && h[2] > 0.7, String(h))
    await foto('caja-ancho-abierto')
    await page.locator('[data-asa][role="slider"]').focus()
    await page.keyboard.press('ArrowLeft')
    comprobar(r, 'con teclado, el asa cambia su ancho', (await guardada()).hats[2] < h[2] && (await guardada()).hats[0] === h[0], String((await guardada()).hats))
    await page.locator('[data-sonido="bombo"]').click()
    await espera(300)
    comprobar(r, 'el bombo no tiene asas', (await page.locator('[data-asa]').count()) === 0)
    const antes = JSON.stringify(await guardada())
    await una.click()
    await espera(600)
    await foto('caja-una')
    const centros = await page.locator('[data-sonido] > circle').evaluateAll((l) => l.map((n) => Math.round(n.getBoundingClientRect().x + n.getBoundingClientRect().width / 2)))
    await jalar(page.locator('[data-sonido="caja"] > circle').first(), 50)
    comprobar(r, 'en una bocina todo queda al centro y nada se mueve', new Set(centros).size === 1 && JSON.stringify(await guardada()) === antes && (await page.locator('[data-rack="sonando"]').count()) === 1, centros.join())
    await page.locator('[data-ab="pasos"]').click()
    await mezclaVista()
    comprobar(r, 'al salir de la mezcla vuelven las dos', (await una.getAttribute('aria-pressed')) === 'false')
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Caja: sin scroll de lado', ancho <= 376, String(ancho))
    await page.reload()
    await espera(700)
    await mezclaVista()
    comprobar(r, 'al volver, sigue estirada', JSON.stringify(await guardada()) === antes)
    await page.locator('[data-mezcla-inicio]').click()
    comprobar(r, '«Como estaba» la regresa', (await guardada()) === null)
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
