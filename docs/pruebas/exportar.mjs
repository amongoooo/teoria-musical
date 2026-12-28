// Prueba la P4.8 «Exportar y publicar» (propuesta aprobada: https://claude.ai/artifact/MRmcTBwwkBuSgAhMgpHF3a) y el nivel 12 de Mezcla, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos; la compresión (cada calidad y cada copia, contra el original), los bordes, la ficha, el orden
//    de los pasos para publicar y la práctica;
//  - los 14 pasos y el reto sin errores ni scroll de lado; S38 con bordes, S58, S59, L32 y la fila de los pasos en todos sus usos, y la práctica jugada.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/exportar.mjs [carpeta-de-capturas]   (SOLO=datos  SOLO=claro1…oscuro5)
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
const A = await import('../../src/theory/archivo.js')
const F = await import('../../src/theory/ficha.js')
const { LANZAR, fallaLanzar } = await import('../../src/theory/lanzar.js')
const { SR, muestrasDe } = await import('../../src/theory/cortes.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.8')
const PASOS = pasos.length
/** Señal contra error (dB): qué tan parecidas son. */
const parecido = (a, b) => {
  let [s, e] = [0, 0]
  for (let i = 0; i < a.length; i++) {
    s += a[i] ** 2
    e += (a[i] - b[i]) ** 2
  }
  return 10 * Math.log10(s / e)
}
const pico = (d) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.8', codigoLeccion('15.8') === 'P4.8', codigoLeccion('15.8'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.8']?.requiere.join() === '15.7')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.8']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, 'códigos de los pasos', codigos === 'S38 S58 O2 O8 L32 O2 O8 O3 O3 S50 S59 S59 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,1,2,3,5,6,7,8,9,10', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.8 en su lugar', ORDEN.indexOf('15.8') === 111 && VERSIONES.includes(112) && VERSIONES.at(-1) === ORDEN.length)

  const original = A.muestrasArchivo()
  const por = A.CALIDADES.map((kbps) => parecido(original, A.muestrasArchivo({ kbps })))
  comprobar(r, `comprimir: más kbps, más parecido (${por.map((x) => x.toFixed(1))})`, por.every((x, i) => !i || x > por[i - 1]) && por[0] < 12 && por.at(-1) > 20)
  const copias = [1, 2, 5, 8].map((n) => parecido(original, A.muestrasArchivo({ kbps: 64, copias: n })))
  comprobar(r, `copia de la copia: cada una pierde más (${copias.map((x) => x.toFixed(1))})`, copias.every((x, i) => !i || x < copias[i - 1] - 0.5))
  const mala = A.muestrasArchivo({ kbps: 64 })
  const salvada = A.muestrasArchivo({ kbps: 320, desde: 64 })
  comprobar(r, 'subirle a 320 no regresa nada', Math.abs(parecido(original, salvada) - parecido(original, mala)) < 0.3 && parecido(mala, salvada) > 25)
  const wav = pasos[2].rondas[2].sonidos.map((s) => muestrasDe(s.bufer))
  comprobar(r, 'el WAV hecho de un MP3 suena idéntico', parecido(...wav) > 100)
  const tiro = muestrasDe(A.archivo({ kbps: 64, tiro: true }).bufer)
  comprobar(r, 'lo que tiró + la copia = el original', original.every((x, i) => Math.abs(x - tiro[i] - mala[i]) < 1e-5))
  comprobar(r, 'el bucle comprimido no salta en la unión', Math.abs(mala[0] - mala.at(-1)) < 0.2)
  const tirado = (x) => A.mapaArchivo(x).tirado.reduce((s, v) => s + v, 0)
  comprobar(r, 'dibujo: el original sin oro, y menos calidad, más oro', tirado({}) === 0 && tirado({ kbps: 32 }) > tirado({ kbps: 96 }) && tirado({ kbps: 96 }) > tirado({ kbps: 320 }))
  comprobar(r, 'zona: de 160 a 192', A.CALIDADES.filter((k) => !A.fallaCopia(k)).join() === '160,192')
  comprobar(r, 'pesa: WAV 48, 320 → 7,2, 160 → 3,6', Math.round(A.PESA_WAV) === 48 && A.pesaMB(320).toFixed(1) === '7.2' && A.PESA_WAV / A.pesaMB(160) > 10)

  for (const [k, x] of pasos[0].objetivo.rondas.entries()) comprobar(r, `bordes ${k}: empieza mal y la respuesta queda bien`, A.fallaBorde(x.que, x.desde) && !A.fallaBorde(x.que, x.sol) && Object.keys(x.avisos).includes(A.fallaBorde(x.que, x.desde)))
  comprobar(r, `bordes: la cola acaba bien dentro del disco (${A.FIN_COLA().toFixed(2)} s)`, A.FIN_COLA() > 3 && A.fallaBorde('final', 6) === 'largo')

  const ORDEN_BIEN = Object.keys(LANZAR)
  const permutar = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => permutar(l.filter((_, j) => j !== i)).map((p) => [x, ...p])))
  comprobar(r, 'publicar: un solo orden vale', permutar(ORDEN_BIEN).filter((o) => !fallaLanzar(o)).length === 1 && !fallaLanzar(ORDEN_BIEN))

  let f = F.fichaNueva()
  comprobar(r, 'ficha: vacía, pide el título', F.faltaFicha(f) === 'Ponle título' && F.suma(f) === 100)
  f = F.conOtra(F.conOtra({ ...f, titulo: 'Uno' }))
  comprobar(r, 'ficha: entre tres suman 100', F.suma(f) === 100 && f.personas.map((p) => p.parte).join() === '34,33,33')
  f = ['Ana', 'Leo', 'Yo'].reduce((g, nombre, i) => F.cambiarPersona(g, i, { nombre }), f)
  comprobar(r, 'ficha: si no suman 100, lo dice', /103 %/.test(F.faltaFicha(F.cambiarPersona(f, 0, { parte: '37' }))))
  const dias = F.calendario('2027-03-01', '2027-02-10')
  comprobar(r, 'ficha: cuenta hacia atrás', dias.map((d) => d.dia).join() === '2027-02-01,2027-02-22,2027-03-01' && dias.map((d) => d.tarde).join() === 'true,false,false', JSON.stringify(dias))
  comprobar(r, 'ficha: se copia entera', /^Uno\nAna: 34 %\n.*\n.*\nSúbela: lun 1 feb 2027\n/.test(F.textoFicha({ ...f, fecha: '2027-03-01' })), F.textoFicha({ ...f, fecha: '2027-03-01' }))
  comprobar(r, 'ficha: una guardada rota no truena', F.limpiarFicha({ personas: [null], titulo: 3 }).titulo === '' && F.limpiarFicha('x').personas.length === 1)

  const sonidos = pasos.flatMap((p) => [...(p.rondas ?? []).flatMap((x) => x.sonidos ?? []), ...(p.lados ?? []).map((l) => l.sonido)])
  // audio/bufer.js los toca a 0,6.
  const altos = sonidos.map((s) => 0.6 * pico(muestrasDe(s.bufer)))
  comprobar(r, `bajo el techo (${Math.max(...altos).toFixed(2)})`, Math.max(...altos) < 0.9 && altos.every((p) => p > 0.02))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: el nivel 12, con la 15.8', m.niveles >= 12 && m.requiereNivel[12] === '15.8')
  const malos = []
  const salieron = new Set()
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(12, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (/undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(12).some((o) => o.id === p.item) || !p.mezcla.archivo) malos.push(`${dif} ${p.item}`)
    }
  comprobar(r, 'Mezcla: salen las cinco', !malos.length && salieron.size === 5, `${malos.slice(0, 4)} ${salieron.size}`)
  for (const dif of [1, 5]) {
    const mitades = (que) => {
      const y = muestrasDe(A.elArchivo(que, dif).bufer)
      const n = (y.length - Math.round(0.35 * SR)) / 2
      return [y.slice(0, n), y.slice(-n), y.derecha.slice(-n)]
    }
    const [a, b, c] = mitades('bien')
    comprobar(r, `Mezcla ${dif}: «salió bien» es idéntico`, a.every((x, i) => x === b[i] && x === c[i]))
    const mide = Object.fromEntries(['chico', 'falta', 'cortado'].map((q) => [q, parecido(a, mitades(q)[1])]))
    comprobar(r, `Mezcla ${dif}: los demás se notan`, Object.values(mide).every((x) => x < 40) && parecido(a, mitades('lado')[2]) < 12, JSON.stringify(mide))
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
    await preparar({ lecciones: { '15.8': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.8/guiada')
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
      await foto(`15.8-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    /** Lleva la manija a `t` segundos, como el dedo. */
    const jalar = async (t) => {
      const svg = page.locator('[data-onda-sample]')
      const caja = await svg.boundingBox()
      const { disco, region } = await svg.evaluate((n) => ({ disco: n.dataset.ondaSample, region: n.dataset.region.split(',').map(Number) }))
      const dura = { cierre: 6.1565, tarde: 6.8565 }[disco]
      const x = (s) => caja.x + ((8 + (s / dura) * 284) / 300) * caja.width
      const y = caja.y + caja.height / 2
      await page.mouse.move(x(disco === 'cierre' ? region[1] : region[0]), y)
      await page.mouse.down()
      await page.mouse.move(x(t) + 4, y, { steps: 4 })
      await page.mouse.move(x(t), y, { steps: 3 })
      await page.mouse.up()
      await espera(200)
    }
    await irAlPaso(0)
    comprobar(r, 'bordes: primero se oye', await boton().isDisabled())
    await page.locator('[data-panel-play]').click()
    await espera(900)
    await jalar(2.6)
    await apretar()
    comprobar(r, 'bordes: en oro si se come la cola', (await estado('bordes')) === 'aviso' && /se corta/.test(await info()), await info())
    await foto('15.8-bordes-oro')
    await jalar(3.9)
    await apretar()
    comprobar(r, 'bordes: con su cola', (await estado('bordes')) === 'bien', await info())
    await apretar()
    if (!/Parar/.test(await page.locator('[data-panel-play]').textContent())) await page.locator('[data-panel-play]').click()
    await espera(900)
    await jalar(0.8)
    await apretar()
    comprobar(r, 'bordes: el principio, en oro', /nada/.test(await info()), await info())
    await jalar(2.4)
    await apretar()
    comprobar(r, 'bordes: al segundo error, en rojo', (await estado('bordes')) === 'rojo', await info())
    await foto('15.8-bordes-rojo')
  } else if (parte === 3) {
    const calidad = async (i) => {
      await page.locator('[data-calidad]').fill(String(i))
      await espera(300)
    }
    await irAlPaso(1)
    comprobar(r, 'copia: primero se oye', await boton().isDisabled())
    await page.locator('[data-panel-play]').click()
    await calidad(1)
    await espera(1800)
    await apretar()
    comprobar(r, 'copia: en oro si quedó muy chica', (await estado('copia')) === 'aviso' && /platillos/.test(await info()), await info())
    await foto('15.8-copia-oro')
    await calidad(4)
    await espera(1800)
    await apretar()
    comprobar(r, 'copia: 160 basta', (await estado('copia')) === 'bien' && /3,6 MB/.test(await page.locator('[data-pesa]').textContent()), await info())
    await page.locator('[data-ab="tiro"]').click()
    await espera(500)
    await foto('15.8-copia-tiro')
    await apretar()
    await calidad(7)
    await espera(1800)
    await apretar()
    comprobar(r, 'copia: a 320 no regresa nada', (await estado('copia')) === 'bien' && /regresó/.test(await info()), await info())
    await apretar()
    comprobar(r, 'copia de la copia: falta copiarla', /Cópiala/.test(await page.locator('body').textContent()))
    for (let k = 0; k < 5; k++) {
      await page.locator('[data-copiar]').click()
      await espera(400)
    }
    await espera(1500)
    await apretar()
    comprobar(r, 'copia de la copia: seis', (await estado('copia')) === 'bien' && /6 copias/.test(await page.locator('[data-copia]').textContent()), await info())
    await foto('15.8-copia-otra')
    await irAlPaso(4)
    await page.locator('[data-ab="escalones"]').click()
    await espera(500)
    await foto('15.8-escalones')
    await page.locator('[data-ab="soplido"]').click()
    await espera(300)
    comprobar(r, 'escalones o soplido', (await estado('escalones')) === 'soplido')
    await foto('15.8-soplido')
  } else if (parte === 4) {
    const mover = async (id, lugar) => {
      const a = await page.locator(`[data-pieza="${id}"]`).boundingBox()
      const fila = await page.locator('[data-pieza]').evaluateAll((l) => l.map((n) => n.getBoundingClientRect().x + n.getBoundingClientRect().width / 2).sort((x, y) => x - y))
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
      await page.mouse.down()
      await page.mouse.move(a.x + a.width / 2 + 10, a.y + a.height / 2, { steps: 2 })
      await page.mouse.move(fila[lugar], a.y + a.height / 2, { steps: 8 })
      await page.mouse.up()
      await espera(400)
    }
    await irAlPaso(9)
    await mover('sale', 4)
    await apretar()
    comprobar(r, 'publicar: en oro dice qué', (await estado('lanzar')) === 'aviso' && /oído/.test(await info()), await info())
    await foto('15.8-lanzar')
    for (const [i, id] of Object.keys(LANZAR).entries()) await mover(id, i)
    await apretar()
    comprobar(r, 'publicar: en orden', (await estado('lanzar')) === 'bien', await info())
    await foto('15.8-lanzar-bien')

    await irAlPaso(10)
    for (const [i, x] of pasos[10].objetivo.rondas.entries()) {
      const otro = x.es === 'sale' ? 'hizo' : 'sale'
      if (i < 2) {
        await page.locator(`[data-campo="${otro}"]`).click()
        await espera(300)
        comprobar(r, `ficha ${i}: en oro`, (await estado('ficha-paso')) === 'aviso', await info())
        if (!i) await foto('15.8-ficha-oro')
      }
      await page.locator(`[data-campo="${i === 1 ? 'archivo' : x.es}"]`).click()
      await espera(400)
      comprobar(r, `ficha ${i}: ${i === 1 ? 'en rojo' : 'bien'} y ya arreglada`, (await estado('ficha-paso')) === (i === 1 ? 'rojo' : 'bien') && (await page.locator(`[data-campo="${x.es}"]`).textContent()).includes(x.queda), await info())
      await foto(`15.8-ficha-${i}`)
      if (i < 3) await apretar()
    }

    await irAlPaso(11)
    await page.locator('[data-ficha-titulo]').fill('Noche en calma')
    await page.getByLabel('Nombre 1').fill('Jo')
    await page.locator('[data-otra-persona]').click()
    await page.getByLabel('Nombre 2').fill('Ana')
    await page.getByLabel('Porcentaje 2').fill('60')
    await espera(200)
    comprobar(r, 'tu ficha: avisa que no suma 100', (await estado('ficha-suma')) !== null && /110/.test(await page.locator('[data-ficha-suma]').textContent()) && (await boton().isDisabled()))
    await foto('15.8-tu-ficha-oro')
    await page.getByLabel('Porcentaje 1').fill('40')
    await page.locator('[data-ficha-fecha]').fill(F.mover(F.hoy(), 60))
    comprobar(r, 'tu ficha: lista, con sus tres fechas', (await listo()) && (await page.locator('[data-calendario] li').count()) === 3 && (await page.locator('[data-tarde]').count()) === 0)
    await page.locator('[data-calendario]').scrollIntoViewIfNeeded()
    await foto('15.8-tu-ficha')
    await page.locator('[data-copiar-ficha]').click()
    await espera(300)
    comprobar(r, 'tu ficha: se copia', (await estado('copiar-ficha')) === 'si')
    await page.reload()
    await espera(900)
    comprobar(r, 'tu ficha: se queda guardada', (await page.locator('[data-ficha-titulo]').inputValue()) === 'Noche en calma' && (await page.getByLabel('Porcentaje 2').inputValue()) === '60')
    await page.locator('[data-ficha-fecha]').fill(F.mover(F.hoy(), 10))
    await espera(200)
    comprobar(r, 'tu ficha: si ya es tarde, en oro', (await page.locator('[data-tarde]').count()) === 1)
  } else if (parte === 5) {
    await irAlPaso(5)
    await opcion('mudo').click()
    await apretar()
    comprobar(r, 'elegir: qué pasó al exportar', /acordes/.test(await info()), await info())
    await irAlPaso(8)
    await page.locator('[data-opcion-dibujo="Una idea"]').click()
    await apretar()
    comprobar(r, 'portada: una idea', /Correcto/.test(await info()), await info())
    await foto('15.8-portada-bien')
    await apretar()
    await foto('15.8-portada-2')
    for (const n of [3, 6]) {
      await irAlPaso(n)
      for (const f of pasos[n].rondas[0].fichas) {
        await page.locator('[data-ficha]', { hasText: f.nombre }).first().click()
        await page.locator(`[data-caja="${f.caja}"]`).click()
      }
      await apretar()
      comprobar(r, `clasificar ${n}`, (await info()).includes(pasos[n].rondas[0].explicacion.replaceAll('**', '').slice(0, 20)), await info())
      await foto(`15.8-clasificar-${n}`)
    }
    await preparar({ lecciones: { '15.1': { completada: true }, '15.8': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel: 12, nivelMax: 12, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/mezcla')
    await page.reload()
    await espera(900)
    await boton().click()
    for (let k = 0; k < 3; k++) {
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 15000 }).catch(() => null)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      if (!k) await foto('mezcla-12')
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `Mezcla 12, pregunta ${k}: acertar enseña su dibujo`, ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-archivo-chico]').count()) === 1, `${buena} ${ancho} ${await info()}`)
      await foto(`mezcla-12-respuesta-${k}`)
      await boton().click()
      await espera(300)
    }
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
