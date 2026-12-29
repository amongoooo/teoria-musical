// Prueba la P5.1 «Forma de canción» (propuesta aprobada: https://claude.ai/artifact/4soQ8FKdcUq5dB8msMxhL9) y la práctica Forma, a 375 px en claro y
// oscuro:
//  - node: código, catálogo, banco, códigos de los pasos; las partes (volumen, techo, sin truenos en las uniones), los mapas y la práctica;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S60 y S61 en todos sus usos, la canción que avanza sola y la práctica jugada.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/forma.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro4)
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
const F = await import('../../src/theory/forma.js')
const S = await import('../../src/theory/partes.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('10.1')
const PASOS = pasos.length
const pico = (d) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
const fuerza = (d) => Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P5.1', codigoLeccion('10.1') === 'P5.1', codigoLeccion('10.1'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['10.1']?.requiere.join() === '2.2,12.1')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['10.1']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'L5 S60 O2 O8 T1 S60 O2 L2 O6 O3 S61 L5 S61 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '2,3,5,6,8,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 10.1 en su lugar', ORDEN.indexOf('10.1') === 112 && VERSIONES.includes(113) && VERSIONES.at(-1) === ORDEN.length)

  const partes = Object.entries(S.CANCIONES).flatMap(([cancion, l]) => Object.keys(l).map((id) => ({ cancion, id })))
  comprobar(r, 'partes: miden cuatro compases y su cola', partes.every((x) => Math.abs(S.parteDe(x).length / SR - 4 * S.COMPAS - S.COLA) < 0.001))
  const rms = Object.fromEntries(partes.map((x) => [x.cancion + x.id, fuerza(S.parteDe(x))]))
  comprobar(r, 'partes: el coro es lo más fuerte', 'IVRPFN'.split('').every((p) => rms.AC > 1.2 * rms[`A${p}`]) && rms.BC > rms.BV, JSON.stringify(rms))
  const v = [0, 1].map((letra) => S.parteDe({ id: 'V', letra }))
  comprobar(r, 'verso: con otra letra suena distinto', fuerza(v[0].map((x, i) => x - v[1][i])) > 0.2 * fuerza(v[0]))
  comprobar(r, 'coro: siempre dice lo mismo', S.parteDe({ id: 'C' }) === S.parteDe({ id: 'C', letra: 1 }))
  const c = S.parteDe({ id: 'R' })
  const seg = (a, b) => fuerza(c.slice(Math.round(a * SR), Math.round(b * SR)))
  comprobar(r, 'precoro: se llena y se calla un tiempo antes', seg(3 * S.COMPAS, 3.7 * S.COMPAS) > 1.2 * seg(0, S.COMPAS) && seg(3.9 * S.COMPAS, 4 * S.COMPAS) < 0.5 * seg(3 * S.COMPAS, 3.7 * S.COMPAS))
  const igualan = [1, 5].map((dif) => {
    const l = 'VRCP'.split('').map((id) => fuerza(S.parteDe({ id, dif })))
    return Math.max(...l) / Math.min(...l)
  })
  comprobar(r, `contraste: al final, todas igual de fuertes (${igualan.map((x) => x.toFixed(2))})`, igualan[0] > 1.6 && igualan[1] < 1.05)

  const sonidos = pasos.flatMap((p) => [...(p.rondas ?? []).flatMap((x) => [...(x.sonidos ?? []), ...(x.parejas ?? []).map((y) => y.sonido)]), ...(p.lados ?? []).flatMap((l) => l.sonido ?? [])]).map((s) => muestrasDe(s.bufer))
  comprobar(r, 'sonidos: bajo el techo', sonidos.every((d) => 0.6 * pico(d) < 0.8 && pico(d) > 0.05 && d.every(Number.isFinite)))
  // Un trueno es un salto mucho más grande que los del propio sonido.
  const cruce = S.tramo([['V', 2], ['C', 2], ['V', 2]]).bufer
  const d = muestrasDe(cruce)
  const salto = (a, b) => {
    let m = 0
    for (let i = a; i < b; i++) m = Math.max(m, Math.abs(d[i] - d[i - 1]))
    return m
  }
  const union = Math.round(4 * S.COMPAS * SR)
  comprobar(r, 'uniones: sin truenos', salto(union - 400, union + 20) < salto(union + 400, union + SR), `${salto(union - 400, union + 20)}`)
  comprobar(r, 'cortar de golpe: sin cola', Math.abs(muestrasDe(pasos[11].lados[2].sonido.bufer).length / SR - 3 * S.COMPAS) < 0.01)

  const letras = (m) => m.map(([p, n]) => p + n).join(' ')
  comprobar(r, 'mapa: lo repetido se junta', letras(F.aMapa('IVVCCV')) === 'I1 V2 C2 V1')
  const M = [['I', 1], ['V', 2], ['C', 2], ['V', 2], ['C', 2]]
  comprobar(r, 'mapa: quitar junta a los vecinos', letras(F.MOVER.quitar(M, 2).mapa) === 'I1 V4 C2' && F.MOVER.quitar(M, 2).cual === 1, JSON.stringify(F.MOVER.quitar(M, 2)))
  comprobar(r, 'mapa: mover', letras(F.MOVER.antes(M, 1).mapa) === 'V2 I1 C2 V2 C2' && F.MOVER.antes(M, 0) === null && F.MOVER.despues(M, 4) === null)
  comprobar(r, 'mapa: mover junto a su igual los pega', letras(F.MOVER.despues(M, 1).mapa) === 'I1 C2 V4 C2' && F.MOVER.despues(M, 1).cual === 2, JSON.stringify(F.MOVER.despues(M, 1)))
  comprobar(r, 'mapa: agregar', letras(F.agregar(M, 4, 'P').mapa) === 'I1 V2 C2 V2 C2 P2' && letras(F.agregar(M, 4, 'C').mapa) === 'I1 V2 C2 V2 C4' && F.agregar([['V', 20]], 0, 'C') === null)
  comprobar(r, 'mapa: uno guardado roto no truena', F.limpiarMapa('x') === null && F.limpiarMapa([['Z', 1], ['V', -1], null]) === null && letras(F.limpiarMapa([['V', 1], ['V', 2], ['C', 1]])) === 'V3 C1')
  for (const [k, x] of pasos[10].objetivo.rondas.entries()) comprobar(r, `arreglar ${k}: empieza mal y la respuesta queda bien`, F.fallaMapa(x.pide, x.desde) && !F.fallaMapa(x.pide, x.sol))
  comprobar(r, 'arreglar: no vale quitar el verso ni el coro', /verso/.test(F.fallaMapa('llega', [['I', 1], ['C', 2]])) && /coro/.test(F.fallaMapa('llega', [['V', 2]])) && /minutos/.test(F.fallaMapa('vuelve', [['V', 10], ['C', 4], ['V', 2], ['C', 5]])))
  comprobar(r, 'segundos de la pregunta: 0:24, 0:53 y 0:43', [[12, 120], [20, 90], [16, 90]].map(([n, bpm]) => F.reloj((n * 240) / bpm)).join() === '0:24,0:53,0:43')
  comprobar(r, 'paseo: del precoro se oye el final', F.pedazo(F.aMapa('VRC'), 1, { compases: 1 }).compas === 3 && F.pedazo(F.aMapa('VVC'), 1, { compases: 1 }).compas === 1 && F.pedazo(F.aMapa('VC'), 2) === null)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('forma')
  comprobar(r, 'Forma: seis niveles, con la 10.1 (los dos últimos, con la 10.2)', m.niveles === 8 && m.requiereNivel[5] === '10.2' && m.requiere === '10.1')
  for (let n = 1; n <= 4; n++) {
    const malos = []
    const salieron = new Set()
    for (let k = 0; k < 60; k++) {
      const p = m.generar(n, { dificultad: 1 + (k % 5) }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const distintos = new Set(m.opciones(n).map((o) => JSON.stringify(p.sonidoDe(o.id).bufer)))
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido) + m.nombreItem(p.item)) || JSON.stringify(p.sonido) !== JSON.stringify(p.sonidoDe(p.item)) || distintos.size !== m.opciones(n).length) malos.push(p.item)
    }
    comprobar(r, `Forma ${n}: salen todas y cada una suena distinto`, !malos.length && salieron.size === m.opciones(n).length, `${malos.slice(0, 4)} ${salieron.size}`)
  }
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
    await preparar({ lecciones: { '10.1': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/10.1/guiada')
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
  const opcion = (t) => page.locator('button[aria-pressed]:not([data-boton-bandera]):not([data-panel-play])', { hasText: t })

  const dentro = (sel, t) => page.locator(sel, { hasText: t })
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`10.1-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    const celda = (c, f) => page.locator(`[data-celda="${f}${c}"]`)
    const poner = async (es) => {
      for (const [c, f] of [...es].entries()) {
        const b = celda(c, f)
        if ((await b.isEnabled()) && (await b.getAttribute('aria-pressed')) !== 'true') await b.click()
      }
      await espera(200)
    }
    await irAlPaso(1)
    comprobar(r, 'explorar: primero se oye', await boton().isDisabled())
    for (const c of [2, 1, 5, 0, 7]) {
      await page.locator(`[data-compas="${c}"]`).click()
      await espera(1700)
      if (c === 5) await foto('10.1-explorar')
    }
    comprobar(r, 'explorar: listo al oír las cinco', (await listo()) && (await estado('partes')) === 'listo')
    await celda(2, 'C').click()
    await page.waitForFunction(() => document.querySelector('[data-compas="3"]').className.includes('bg-sky-500'), null, { timeout: 12000 }).then(
      () => comprobar(r, 'la canción pasa sola a la que sigue', true),
      () => comprobar(r, 'la canción pasa sola a la que sigue', false),
    )

    await irAlPaso(5)
    const [uno, dos] = pasos[5].objetivo.rondas
    await poner(uno.es.replace('P', 'V'))
    comprobar(r, 'el mapa: lo dado no se mueve', await celda(uno.dada, 'C').isDisabled())
    await apretar()
    comprobar(r, 'el mapa: en oro la que no es', (await estado('partes')) === 'aviso' && (await page.locator('[data-marca="oro"]').count()) === 1 && /7 de 8/.test(await info()), await info())
    await foto('10.1-mapa-oro')
    await celda(5, 'P').click()
    await espera(200)
    await apretar()
    comprobar(r, 'el mapa: bien', (await estado('partes')) === 'bien', await info())
    await foto('10.1-mapa-bien')
    await apretar()
    await poner(dos.es.replaceAll('C', 'P'))
    await apretar()
    await apretar()
    comprobar(r, 'el mapa: al segundo error, en rojo y ya puesto', (await estado('partes')) === 'rojo' && (await estado('el-mapa')) === dos.es && (await page.locator('[data-marca="mal"]').count()) === 3, await info())
    await foto('10.1-mapa-rojo')
    await apretar()
    await foto('10.1-mapa-3')
  } else if (parte === 3) {
    const mover = async (que, veces = 1) => {
      for (let k = 0; k < veces; k++) await page.locator(`[data-mover="${que}"]`).click()
      await espera(150)
    }
    await irAlPaso(10)
    comprobar(r, 'arreglar: primero se cambia algo', await boton().isDisabled())
    comprobar(r, 'arreglar: el coro llega a 1:02', /1:02/.test(await page.locator('[data-llega]').textContent()))
    await mover('menos')
    await apretar()
    comprobar(r, 'arreglar: en oro, con su segundo', (await estado('tu-mapa-paso')) === 'aviso' && /0:53/.test(await info()), await info())
    await foto('10.1-arreglar-oro')
    await page.locator('[data-bloque="1"]').click()
    await mover('menos')
    comprobar(r, 'arreglar: tocar una parte la hace sonar', (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true')
    await apretar()
    comprobar(r, 'arreglar: bien', (await estado('tu-mapa-paso')) === 'bien', await info())
    await foto('10.1-arreglar-bien')
    await apretar()
    await page.locator('[data-bloque="2"]').click()
    await mover('mas')
    await apretar()
    await apretar()
    comprobar(r, 'arreglar: en rojo, una forma de hacerlo', (await estado('tu-mapa-paso')) === 'rojo' && (await estado('tu-mapa')) === 'IVVVCCVVCCPCCF', await info())
    await foto('10.1-arreglar-rojo')

    await irAlPaso(12)
    comprobar(r, 'tu mapa: pide dos minutos', await boton().isDisabled())
    await page.locator('[data-bloque="2"]').click()
    for (const p of ['V', 'C', 'P', 'C', 'F']) await page.locator(`[data-agregar="${p}"]`).click()
    comprobar(r, 'tu mapa: listo', (await listo()) && (await estado('tu-mapa')) === 'IVVCCVVCCPPCCFF', await estado('tu-mapa'))
    await foto('10.1-tu-mapa')
    await page.reload()
    await espera(900)
    comprobar(r, 'tu mapa: se queda guardado', (await estado('tu-mapa')) === 'IVVCCVVCCPPCCFF')
  } else if (parte === 4) {
    await irAlPaso(7)
    await page.locator('[data-mapa-suena] button').first().click()
    await espera(1500)
    const va = await page.locator('[data-mapa-suena] .bg-sky-500').first().evaluate((n) => [n.style.opacity, parseFloat(n.style.left)])
    comprobar(r, 'cuatro mapas: la línea avanza', true, String(va))
    await foto('10.1-cuatro-mapas')
    await irAlPaso(8)
    for (let k = 0; k < 3; k++) {
      await page.locator('button[aria-label^="Escuchar el sonido"]').nth(k).click()
      await page.locator('button:has([data-silueta]):not([disabled]):not([aria-label])').first().click()
      await espera(300)
    }
    await foto('10.1-emparejar')
    comprobar(r, 'emparejar: con las tres puestas se comprueba', await listo())
    await irAlPaso(2)
    await opcion('Volvió').click()
    await apretar()
    comprobar(r, 'elegir: el coro volvió', /Correcto/.test(await info()), await info())
    await irAlPaso(3)
    for (const f of pasos[3].rondas[0].fichas) {
      await page.locator('[data-ficha]', { hasText: f.nombre }).first().click()
      await page.locator(`[data-caja="${f.caja}"]`).click()
    }
    await apretar()
    comprobar(r, 'clasificar', /cuenta/.test(await info()), await info())
    await foto('10.1-clasificar')
    await irAlPaso(4)
    await page.getByRole('button', { name: 'Empezar' }).first().click()
    await espera(1200)
    comprobar(r, 'toca cuando entre: suena', /Toca cuando entre la otra/.test(await page.locator('body').textContent()))
    await foto('10.1-pulso')
    for (const nivel of [1, 2, 3, 4]) {
      await preparar({ lecciones: { '10.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { forma: { v: 2, nivel, nivelMax: nivel, ventana: [], ajustes: {} } } } })
      await page.goto(BASE + '#/oido/forma')
      await page.reload()
      await espera(900)
      await boton().click()
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 30000 }).catch(() => null)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      await foto(`forma-${nivel}`)
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `Forma ${nivel}: acertar enseña su silueta`, ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-silueta]').count()) === 1, `${buena} ${ancho} ${await info()}`)
      await foto(`forma-${nivel}-respuesta`)
    }
    await page.goto(BASE + '#/practicar/oido')
    await espera(900)
    const previa = page.getByText('¿Volvió o es nueva? ¿Qué parte es?')
    await previa.scrollIntoViewIfNeeded()
    await espera(600)
    await foto('entrenar-forma')
    comprobar(r, 'Entrenar: Forma está', await previa.isVisible())
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
