// Prueba la P4.7 «El máster y los LUFS» (propuesta aprobada: https://claude.ai/artifact/SWUsVAMCbcfPUVo5FG68Nn) y el nivel 11 de Mezcla, a 375 px
// en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos; los LUFS contra tonos conocidos, el limitador bajo su techo, las respuestas de cada ronda
//    contra lo que se mide, y la práctica;
//  - caja: el muro en vivo (audio/muro.js) da lo mismo que el calculado, y sus LUFS también;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S56, S57, L30, L31 y la cadena del máster en todos sus usos, la práctica jugada, y «Máster»
//    en la Caja de ritmos (parte 6): empuja, mide, empareja, se guarda y se apaga.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/master.mjs [carpeta-de-capturas]   (SOLO=datos,caja  SOLO=claro1…oscuro6)
import { readFileSync } from 'node:fs'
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
const M = await import('../../src/theory/master.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.7')
const PASOS = pasos.length
const n1 = (v) => v.toFixed(1)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.7', codigoLeccion('15.7') === 'P4.7', codigoLeccion('15.7'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.7']?.requiere.join() === '14.4,15.6')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.7']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'O2 L30 O2 S56 O2 S56 L31 O3 S57 O8 S50 S56 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,2,4,5,7,8,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.7 en su lugar', ORDEN.indexOf('15.7') === 110 && VERSIONES.includes(111) && VERSIONES.at(-1) === ORDEN.length)

  // La norma: un tono de 997 Hz a fondo, por las dos bocinas, mide 0 LUFS (−3,01 por una sola); 20 dB abajo, −20.
  const tono = (hz, k, s = 4) => Float32Array.from({ length: s * SR }, (_, i) => k * Math.sin((2 * Math.PI * hz * i) / SR))
  comprobar(r, 'LUFS: 997 Hz a fondo = 0', Math.abs(M.lufs(tono(997, 1))) < 0.1, String(M.lufs(tono(997, 1))))
  comprobar(r, 'LUFS: 20 dB abajo = −20', Math.abs(M.lufs(tono(997, 0.1)) + 20) < 0.1)
  comprobar(r, 'LUFS: el grave cuenta menos', M.lufs(tono(50, 0.5)) < M.lufs(tono(997, 0.5)) - 1)
  // Una cuarta parte de la frecuencia de muestreo, a medio paso: los puntos llegan a 0,707 y la curva a 1.
  const cruzado = Float32Array.from({ length: SR }, (_, i) => Math.sin((Math.PI / 2) * i + Math.PI / 4))
  comprobar(r, 'pico real: la curva se asoma 3 dB', Math.abs(M.picoReal(cruzado)) < 0.15 && Math.abs(M.aDb(M.pico(cruzado)) + 3) < 0.05, String(M.picoReal(cruzado)))

  const empujes = [0, 4, 8, 12, 16, 18].map((empuje) => M.medidas({ empuje }))
  comprobar(r, 'limitador: nada pasa del techo', empujes.every((m) => m.pico < M.TECHO + 0.3), empujes.map((m) => n1(m.pico)).join())
  comprobar(r, 'limitador: más empuje, más LUFS y más aplastado', empujes.every((m, i) => !i || (m.lufs > empujes[i - 1].lufs && m.baja > empujes[i - 1].baja)))
  comprobar(r, 'limitador: sin empujar no toca nada', empujes[0].baja < 0.1 && Math.abs(empujes[0].lufs - M.medidas({}).lufs) < 0.1)
  const { d } = { d: M.muestrasMaster({ empuje: 8 }) }
  comprobar(r, 'el bucle no tiene un salto en la unión', Math.abs(d[0] - d[d.length - 1]) < 0.2, String(d[0] - d[d.length - 1]))

  comprobar(r, 'plataforma: −8 baja 6, −14 igual, −20 con pico −3 sube 2', [[-8, -1], [-14, -1], [-20, -3]].map(([lufs, pico]) => M.mueve({ lufs, pico })).join() === '-6,0,2')
  const elegir = (i, k) => pasos[i].rondas[k].sonidos.map((s) => M.lufs(muestrasDe(s.bufer)))
  const picos = pasos[0].rondas.flatMap((x) => x.sonidos.map((s) => M.picoReal(muestrasDe(s.bufer))))
  comprobar(r, 'paso 1: el mismo pico', picos.every((p) => Math.abs(p + 1) < 0.35), picos.map(n1).join())
  for (const [i, k] of [[0, 0], [0, 1], [2, 0], [2, 1], [2, 2]]) {
    const [a, b] = elegir(i, k)
    const gana = Math.abs(a - b) < 0.2 ? 2 : a > b ? 0 : 1
    comprobar(r, `paso ${i} ronda ${k}: la respuesta es la que mide (${n1(a)} y ${n1(b)})`, gana === pasos[i].rondas[k].correcta && (gana === 2 || Math.abs(a - b) > 1.5))
  }
  for (const [k, x] of pasos[5].objetivo.rondas.entries()) {
    const con = (v) => ({ ...x.x, caja: x.x.caja + v.caja, empuje: v.empuje })
    comprobar(r, `hasta aquí ${k}: empieza mal y la respuesta queda bien`, M.fallaMuro(con({ empuje: x.empuje, caja: 0 })) && !M.fallaMuro(con(x.sol)), JSON.stringify(M.medidas(con(x.sol))))
  }
  const [, , uno] = pasos[5].objetivo.rondas
  comprobar(r, 'hasta aquí 2: sin bajar la caja no se llega', Array.from({ length: 19 }, (_, e) => M.fallaMuro({ ...uno.x, empuje: e })).every(Boolean))
  const cabe = Array.from({ length: 19 }, (_, e) => e).filter((e) => !M.fallaMuro({ empuje: e }))
  comprobar(r, `hasta aquí 0: caben varios empujes (${cabe})`, cabe.length >= 3)
  pasos[8].objetivo.rondas.forEach((x, k) => {
    const [a, b] = x.m.map((y) => M.suenaA({ ...y, alla: true }))
    const [ga, gb] = x.m.map((y) => M.medidas(y).pico + M.mueve(M.medidas(y)))
    const bien = x.es === 2 ? Math.abs(a - b) < 1 : k === 1 ? ga > gb + 3 : b > a + 3
    comprobar(r, `dos másters ${k}: es la que mide allá (${n1(a)} y ${n1(b)}; picos ${n1(ga)} y ${n1(gb)})`, bien)
  })
  const casos = [['muro,eq,pega', 'pasa'], ['eq,pega,muro', null], ['pega,eq,muro', null], ['medidor,muro,pega,eq', 'pasa'], ['eq,pega,medidor,muro', 'medidor'], ['eq,pega,muro,medidor', null]]
  for (const [o, f] of casos) comprobar(r, `orden ${o}: ${f}`, M.fallaOrden(o.split(',')) === f, String(M.fallaOrden(o.split(','))))
  // audio/bufer.js los toca a 0,6.
  const sonidos = pasos.flatMap((p) => [...(p.rondas ?? []).flatMap((x) => x.sonidos ?? []), ...(p.lados ?? []).map((l) => l.sonido)])
  const altos = sonidos.map((s) => 0.6 * M.pico(muestrasDe(s.bufer)))
  comprobar(r, `bajo el techo (${Math.max(...altos).toFixed(2)})`, Math.max(...altos) < 0.9 && altos.every((p) => p > 0.02))
  const lista = M.relojes(M.muestrasMaster({ cancion: true, empuje: 5 }))
  comprobar(r, 'tres relojes: el coro sube a los tres', ['ahora', 'tres', 'toda'].every((id) => lista[70][id] > lista[20][id] + 2) && Math.abs(lista.at(-1).toda - M.medidas({ cancion: true, empuje: 5 }).lufs) < 0.5)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: el nivel 11, con la 15.7', m.niveles >= 11 && m.requiereNivel[11] === '15.7')
  const malos = []
  const salieron = new Set()
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(11, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(11).some((o) => o.id === p.item) || !p.mezcla.master) malos.push(`${dif} ${p.item}`)
    }
  comprobar(r, 'Mezcla: salen las cinco', !malos.length && salieron.size === 5, `${malos.slice(0, 4)} ${salieron.size}`)
  const danos = ['golpe', 'truena', 'respira', 'apagado', 'bien'].flatMap((que) => [1, 5].map((dif) => muestrasDe(M.oye(M.conDano(que, dif)).bufer)))
  comprobar(r, 'Mezcla: todos igual de fuertes y sin pasarse', danos.every((x) => Math.abs(M.lufs(x) - M.PAREJO) < 0.1 && 0.6 * M.pico(x) < 0.9))
}

/** El procesador del worklet en node, contra el calculado: el mismo ritmo dando vueltas. */
async function caja() {
  const r = (resultados.caja = {})
  const fuente = readFileSync(new URL('../../src/audio/muro.js', import.meta.url), 'utf8')
  const definir = new Function(`return (${fuente.slice(fuente.indexOf('function definirMuro'), fuente.indexOf('const cargas'))})`)()
  class Base {
    port = {
      l: [],
      postMessage(x) {
        this.l.push(x)
      },
    }
  }
  const Muro = definir(() => {}, Base, SR)
  const d = M.muestrasMaster({})
  for (const empuje of [0, 8, 15]) {
    const muro = new Muro({ processorOptions: { empuje, techo: M.TECHO, entre: M.ENTRE, k: M.filtrosK(SR) } })
    const sale = new Float32Array(Math.ceil((2.2 * d.length) / 128) * 128)
    for (let b = 0; b < sale.length; b += 128) {
      const x = Float32Array.from({ length: 128 }, (_, i) => d[(b + i) % d.length])
      muro.process([[x, x]], [[sale.subarray(b, b + 128), new Float32Array(128)]])
    }
    const debe = M.muestrasMaster({ empuje })
    let dif = 0
    for (let i = 2 * d.length; i < sale.length; i++) dif = Math.max(dif, Math.abs(sale[i] - debe[(i - 100) % d.length]))
    comprobar(r, `empuje ${empuje}: suena lo que se calcula (${dif.toFixed(3)})`, dif < 0.05)
    const vuelta = Math.round(d.length / 512)
    const mide = 10 * Math.log10(muro.port.l.slice(vuelta, 2 * vuelta).reduce((s, x) => s + x.sale / x.n, 0) / vuelta) - 0.691
    comprobar(r, `empuje ${empuje}: y mide lo mismo (${n1(mide)} LUFS)`, Math.abs(mide - M.medidas({ empuje }).lufs) < 1, n1(M.medidas({ empuje }).lufs))
  }
}

/** Un WAV mono de 16 bits. */
function wav(d) {
  const b = Buffer.alloc(44 + d.length * 2)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + d.length * 2, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(SR, 24)
  b.writeUInt32LE(SR * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(d.length * 2, 40)
  d.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2))
  return b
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
    await preparar({ lecciones: { '15.7': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.7/guiada')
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
  /** Un fader hasta `v`, como lo deja el dedo. */
  const poner = async (id, v) => {
    await page.locator(`[data-fader="${id}"]`).fill(String(v))
    await espera(120)
  }
  const opcion = (t) => page.locator('button[aria-pressed]:not([data-boton-bandera]):not([data-panel-play])', { hasText: t })

  const dentro = (sel, t) => page.locator(sel, { hasText: t })
  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent({ timeout: 3000 }).catch(() => null)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.7-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    await page.locator('[data-panel-play]').click()
    await espera(2500)
    const toda = await page.locator('[data-reloj="toda"]').textContent()
    comprobar(r, 'tres relojes: se mueven al sonar', /−\d+,\d/.test(toda), toda)
    await foto('15.7-relojes')
    await irAlPaso(3)
    comprobar(r, 'empuja: primero se oye', await boton().isDisabled())
    for (const v of [4, 9, 16]) {
      await poner('empuje', v)
      await espera(1500)
      if (v === 9) await foto('15.7-empuja')
    }
    comprobar(r, 'empuja: las tres zonas y el mensaje', (await listo()) && /limitador/.test(await info()), await info())
    await page.locator('[data-al-parejo]').click()
    await page.locator('[data-ab="mezcla"]').click()
    await espera(400)
    comprobar(r, 'empuja: en la mezcla no hay oro', (await page.locator('[data-muro="mezcla"]').count()) === 1 && (await page.locator('[data-pasa]').count()) === 0)
    await irAlPaso(6)
    comprobar(r, 'entre los puntos: con el techo en 0 se asoma', (await estado('puntos')) === 'pasa')
    await page.locator('[data-ab="bajo"]').click()
    await espera(300)
    comprobar(r, 'entre los puntos: en −1 cabe', (await estado('puntos')) === 'cabe')
    await foto('15.7-puntos-cabe')
  } else if (parte === 3) {
    await irAlPaso(5)
    await poner('empuje', 2)
    await espera(1400)
    await apretar()
    comprobar(r, 'hasta aquí: en oro si llega bajita', (await estado('muro-paso')) === 'aviso' && /bajita/.test(await info()), await info())
    await foto('15.7-muro-oro')
    await poner('empuje', 6)
    await espera(1200)
    await apretar()
    comprobar(r, 'hasta aquí: en la zona', (await estado('muro-paso')) === 'bien', await info())
    await foto('15.7-muro-bien')
    await apretar()
    for (const v of [15, 14]) {
      await poner('empuje', v)
      await espera(1400)
      await apretar()
    }
    comprobar(r, 'hasta aquí: al segundo error, en rojo y con el fader en su lugar', (await estado('muro-paso')) === 'rojo' && (await page.locator('[data-fader="empuje"]').inputValue()) === '7')
    await foto('15.7-muro-rojo')
    await apretar()
    await poner('empuje', 10)
    await espera(1400)
    await apretar()
    comprobar(r, 'hasta aquí: el aviso habla de un solo sonido', /un solo sonido/.test(await info()), await info())
    await poner('caja', -10)
    await poner('empuje', 12)
    await espera(1400)
    await apretar()
    comprobar(r, 'hasta aquí: la tercera, bajando la caja', (await estado('muro-paso')) === 'bien', await info())
    await foto('15.7-muro-caja')
  } else if (parte === 4) {
    await irAlPaso(8)
    comprobar(r, 'dos másters: no se contesta sin oírlos allá', await page.locator('[data-cual="2"]').isDisabled())
    for (const [i, x] of pasos[8].objetivo.rondas.entries()) {
      await page.locator('[data-ab="alla"]').click()
      for (const t of [0, 1]) {
        await page.locator(`[data-toma="${t}"]`).click()
        await espera(1300)
      }
      if (!i) {
        comprobar(r, 'dos másters: los LUFS no salen antes', (await page.locator('[data-mide]').count()) === 0)
        await page.locator('[data-cual="0"]').click()
        await apretar()
        comprobar(r, 'dos másters: en oro', (await estado('masters')) === 'aviso' && /allá/.test(await info()), await info())
        await foto('15.7-masters-oro')
      }
      await page.locator(`[data-cual="${x.es}"]`).click()
      await apretar()
      comprobar(r, `dos másters ${i}: bien`, (await estado('masters')) === 'bien' && (await page.locator('[data-mide]').count()) === 2, await info())
      await foto(`15.7-masters-${i}`)
      if (i < 2) await apretar()
    }
    await irAlPaso(11)
    await poner('empuje', 7)
    await espera(1500)
    await page.locator('[data-ab="alla"]').click()
    await espera(1400)
    comprobar(r, 'tu máster: lo que ganó y lo que dio', (await listo()) && /ganaste.*aplastaste.*plataforma/.test(await info()), await info())
    await foto('15.7-tu-master')
  } else if (parte === 5) {
    const mover = async (id, lugar) => {
      const a = await page.locator(`[data-pieza="${id}"]`).boundingBox()
      const fila = await page.locator('[data-pieza]').evaluateAll((l) => l.map((n) => n.getBoundingClientRect().x + n.getBoundingClientRect().width / 2).sort((x, y) => x - y))
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
      await page.mouse.down()
      await page.mouse.move(a.x + a.width / 2 + 10, a.y + a.height / 2, { steps: 2 })
      await page.mouse.move(fila[lugar] + (lugar === fila.length - 1 ? 12 : 0), a.y + a.height / 2, { steps: 8 })
      await page.mouse.up()
      await espera(400)
    }
    await irAlPaso(10)
    comprobar(r, 'cadena: con el muro primero, algo se asoma', (await page.locator('[data-pasa]').count()) > 0)
    await foto('15.7-cadena')
    await page.locator('[data-panel-play]').click()
    await espera(500)
    await mover('muro', 1)
    await apretar()
    comprobar(r, 'cadena: en oro si algo sube después', (await estado('orden-master')) === 'aviso' && /techo/.test(await info()), await info())
    await mover('muro', 2)
    await apretar()
    comprobar(r, 'cadena: el muro al final', (await estado('orden-master')) === 'bien' && (await page.locator('[data-pasa]').count()) === 0, await info())
    await foto('15.7-cadena-bien')
    await apretar()
    await mover('muro', 3)
    await apretar()
    comprobar(r, 'cadena: el medidor, en oro', /todavía va a cambiar/.test(await info()), await info())
    await foto('15.7-cadena-medidor')
    await mover('medidor', 3)
    await apretar()
    comprobar(r, 'cadena: el medidor al final', (await estado('orden-master')) === 'bien', await info())
    await irAlPaso(0)
    await opcion('La segunda').click()
    await apretar()
    comprobar(r, 'elegir: la respuesta trae su dibujo', (await page.locator('[data-curva-respuesta] [data-master-chico]').count()) === 1, await info())
    await foto('15.7-pico')
    await irAlPaso(9)
    for (const f of pasos[9].rondas[0].fichas) {
      await dentro('[data-ficha]', f.nombre).first().click()
      await page.locator(`[data-caja="${f.caja}"]`).click()
    }
    await apretar()
    comprobar(r, 'clasificar', /es del máster/.test(await info()), await info())
    await foto('15.7-clasificar')
    await preparar({ lecciones: { '15.1': { completada: true }, '15.7': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel: 11, nivelMax: 11, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/mezcla')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('mezcla-11')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Mezcla 11: acertar enseña los dos con sus LUFS', ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-master-chico]').count()) === 1, `${buena} ${ancho} ${await info()}`)
    await foto('mezcla-11-respuesta')
  }
  if (parte === 6) {
    const PATRON = { patron: { kick: [0, 2, 3, 6, 8, 10, 11, 14], snare: [4, 7, 12, 15], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], ohat: [2, 6, 10, 14], tom: [1, 5, 9, 13] }, bpm: 130, swing: 0 }
    const abrir = async (lecciones) => {
      await preparar({ lecciones: { '12.1': { completada: true }, '15.1': { completada: true }, '15.3': { completada: true }, '15.4': { completada: true }, '15.6': { completada: true }, ...lecciones }, retos: {} })
      await page.evaluate((x) => localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(x)), PATRON)
      await page.goto(BASE + '#/caja')
      await page.reload()
      await espera(700)
    }
    const vista = (id) => page.locator(`[data-ab="${id}"]`).click().then(() => espera(300))
    const guardado = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).master)
    const mide = async () => Number(await page.locator('[data-lufs]').getAttribute('data-lufs'))
    /** Lo que sale de las bocinas en una vuelta: { rms (dB), pico }. */
    const oye = () =>
      page.evaluate(async () => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const a = Tone.getContext().createAnalyser()
        a.fftSize = 4096
        Tone.connect(Tone.getDestination().output, a)
        let [pico, e] = [0, 0]
        for (let k = 0; k < 60; k++) {
          const d = new Float32Array(4096)
          a.getFloatTimeDomainData(d)
          for (const x of d) [pico, e] = [Math.max(pico, Math.abs(x)), e + x * x]
          await new Promise((x) => setTimeout(x, 43))
        }
        return { rms: 10 * Math.log10(e / 60 / 4096 + 1e-12), pico }
      })
    await abrir({})
    comprobar(r, 'sin la P4.7 no sale', (await page.locator('[data-ab="master"]').count()) === 0)
    await abrir({ '15.7': { completada: true } })
    await vista('master')
    comprobar(r, 'cinco pestañas en su renglón', await page.locator('[data-ab="pasos"]').evaluate((n) => [...n.parentElement.children].length === 5 && [...n.parentElement.children].every((x) => x.scrollWidth <= x.clientWidth && x.clientHeight < 50)))
    await foto('caja-master-vacia')
    await page.locator('[data-ab="master-solo"]').click()
    await espera(4500)
    const [antes, sin] = [await mide(), await oye()]
    comprobar(r, 'empieza sin muro', (await page.locator('[data-muro="mezcla"]').count()) === 1 && (await guardado()) == null)
    await poner('empuje', 14)
    await espera(4000)
    const [con, suena] = [await mide(), await oye()]
    comprobar(r, `empujar sube los LUFS (${antes} → ${con}) y lo que suena (${n1(sin.rms)} → ${n1(suena.rms)} dB)`, con > antes + 1.5 && suena.rms > sin.rms + 1.5)
    comprobar(r, `nada pasa del techo (${suena.pico.toFixed(2)})`, suena.pico < 0.9)
    comprobar(r, 'se ve lo aplastado', (await page.locator('[data-pasa]').count()) > 2 && Number(await page.locator('[data-aplastado]').getAttribute('data-aplastado')) > 1)
    await foto('caja-master')
    await page.locator('[data-como="parejo"]').click()
    await espera(3500)
    const parejo = await oye()
    comprobar(r, `al parejo, como la mezcla (${n1(parejo.rms)} dB)`, Math.abs(parejo.rms - sin.rms) < 2.5)
    await page.locator('[data-como="alla"]').click()
    await espera(3500)
    const alla = await oye()
    const dice = await page.locator('[data-como="alla"]').textContent()
    comprobar(r, `en la plataforma baja (${n1(alla.rms)} dB)`, alla.rms < suena.rms - 1 && /−14,0/.test(dice), dice)
    await foto('caja-master-plataforma')
    await vista('pasos')
    const fuera = await oye()
    comprobar(r, 'al salir se queda el muro y se apaga lo demás', Math.abs(fuera.rms - suena.rms) < 1.5 && (await guardado()) === 14, `${n1(fuera.rms)} ${await guardado()}`)
    await vista('mezcla')
    await page.locator('[data-abrir-referencia]').click()
    await espera(400)
    await page.locator('[data-archivo]').setInputFiles({ name: 'Mi cancion.wav', mimeType: 'audio/wav', buffer: wav(M.muestrasMaster({ empuje: 8 })) })
    await page.locator('[data-usar]').click()
    await espera(700)
    await vista('master')
    const suya = Number(await page.locator('[data-lufs-referencia]').getAttribute('data-lufs-referencia'))
    comprobar(r, `los LUFS de tu referencia (${suya})`, Math.abs(suya - M.medidas({ empuje: 8 }).lufs) < 0.6)
    await foto('caja-master-referencia')
    await page.locator('[data-master-inicio]').click()
    await espera(3500)
    const vuelve = await oye()
    comprobar(r, 'como estaba', Math.abs(vuelve.rms - sin.rms) < 1.5 && (await guardado()) === null, `${n1(vuelve.rms)} ${n1(sin.rms)}`)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Caja: sin scroll de lado', ancho <= 376, String(ancho))
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, caja, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5, 6].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
