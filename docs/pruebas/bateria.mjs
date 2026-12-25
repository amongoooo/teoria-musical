// Prueba la P4.3 «Mezclar la batería» (propuesta aprobada: https://claude.ai/artifact/V5dY5qkyF4PobZXUH9u8Cq) y el nivel 7 de Mezcla, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, código de tu camino, las cuentas del kit y la práctica;
//  - audio (Tone.Offline): cada golpe dura lo que se dibuja, el volumen de la batería de siempre, el tono contra el 808 y las bandas de S49;
//  - los 15 pasos y el reto sin errores ni scroll de lado; S48 en sus cuatro usos, S49, la práctica jugada y «Golpes» en la Caja de ritmos.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/bateria.mjs [carpeta-de-capturas]   (SOLO=datos,audio,caja  SOLO=claro1…oscuro5)
import { createRequire } from 'node:module'
import { renderGolpes } from './render-golpes-caja.mjs'
import { renderKit } from './render-kit.mjs'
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
const K = await import('../../src/theory/kit.js')
const { loopMapa } = await import('../../src/theory/buses.js')
const { SEIS } = await import('../../src/theory/mezcla.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.3')

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.3', codigoLeccion('15.3') === 'P4.3', codigoLeccion('15.3'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.3']?.requiere.join() === '15.2,14.6,14.3')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.3']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, /^O\d S48 S48 S48 O\d O\d S3 S5 S49 O\d S3 O8 S48 L5 L1 X1$/.test(codigos), codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  const puntuan = pasos.flatMap((p, i) => (puedeFallar(p) ? [i] : [])).join()
  comprobar(r, 'puntúan los que deben', puntuan === '0,2,3,4,5,8,9,11', puntuan)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.3, después de la 15.2', ORDEN[ORDEN.indexOf('15.2') + 1] === '15.3' && VERSIONES.includes(ORDEN.indexOf('15.3') + 1) && VERSIONES.at(-1) === ORDEN.length)

  const rondas = pasos[2].objetivo.rondas
  comprobar(r, 'lo que hay que arreglar empieza mal y la respuesta está bien', rondas.every((x) => K.fallaKit(x.desde, x.bpm) && !K.fallaKit(x.sol, x.bpm)))
  comprobar(r, 'a 140 fallan los tres, todos a la vez', K.fallaKit(rondas[2].desde, 140).ids.join() === 'bombo,caja,hats')
  comprobar(r, 'el kit bueno, a 140, ya no cabe', K.pisan(K.BIEN, 140).length > 0 && !K.pisan(K.BIEN).length)
  comprobar(r, 'avisa el puro clic y lo que no pega', /solo un clic/.test(K.fallaKit(K.kit({ bombo: { golpe: 0.6, cola: 0.05 } })).texto) && /no pega/.test(K.fallaKit(K.kit({ caja: { golpe: 0.1, cola: 0.2 } })).texto))
  comprobar(r, 'como la oíste: empieza lejos y la meta entra', pasos[3].objetivo.rondas.every((x) => K.fallaIgual(x.desde[x.id], x.meta) && !K.fallaIgual(x.meta, x.meta)))
  comprobar(r, 'las zonas no se cumplen solas', pasos[1].objetivo.zonas.every((z) => !K.enZonaKit(pasos[1].objetivo.kit, z)))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: el nivel 7, con la 15.3', m.niveles >= 7 && m.requiereNivel[7] === '15.3')
  const raros = []
  const salieron = new Set()
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(7, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { id, antes, ahora } = p.mezcla.kit
      const distintos = K.KIT.filter((x) => JSON.stringify(antes[x]) !== JSON.stringify(ahora[x]))
      if (distintos.join() !== (id ?? '') || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(7).some((o) => o.id === p.item)) raros.push(`${dif} ${p.item} ${distintos}`)
    }
  comprobar(r, 'Mezcla: salen las cinco y cambia un solo sonido', !raros.length && salieron.size === 5, `${raros.slice(0, 4)} ${salieron.size}`)
  const largo = [1, 2, 3, 4, 5].map((d) => K.kitCon('bombo-largo', d).bombo.cola)
  comprobar(r, 'Mezcla: aun en lo más difícil el bombo pisa a la caja', largo.every((c, i) => c > K.hueco('bombo') * (15 / 92) * 0.9 && (!i || c < largo[i - 1])), largo.map((x) => x.toFixed(2)).join())
  const una = { golpe: 0.8, cola: 0.4, semis: -3 }
  comprobar(r, 'Caja: solo se guarda lo que se movió', K.limpiarGolpes(undefined) === null && K.limpiarGolpes(K.GOLPES_CAJA) === null && JSON.stringify(K.limpiarGolpes({ ...K.GOLPES_CAJA, kick: una, snare: { golpe: 9 }, x: una })) === JSON.stringify({ kick: una }))
}

/** La Caja de ritmos: los golpes calculados contra los de siempre. */
async function audioCaja() {
  const r = (resultados.caja = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const filas = Object.keys(K.GOLPES_CAJA)
  const d = K.GOLPES_CAJA
  const casos = [...filas.flatMap((fila) => [{ fila }, { fila, forma: d[fila] }]), ...filas.flatMap((fila) => [{ fila, forma: { ...d[fila], cola: 0.45 } }, { fila, forma: { ...d[fila], semis: 5 } }]), { fila: 'ohat', forma: { ...d.ohat, cola: 0.6 }, luego: 0.2 }]
  const m = await renderGolpes(page, BASE, casos)
  filas.forEach((f, i) => {
    const [antes, igual] = [m[2 * i], m[2 * i + 1]]
    comprobar(r, `${f}: en su sitio suena como siempre (${antes.rms.toFixed(1)} y ${igual.rms.toFixed(1)} dB; ${antes.cae} y ${igual.cae} s)`, Math.abs(antes.rms - igual.rms) < 2 && Math.abs(antes.cae - igual.cae) <= 0.04)
    const [larga, aguda] = [m[2 * (filas.length + i)], m[2 * (filas.length + i) + 1]]
    comprobar(r, `${f}: se alarga (${larga.cae} s) y cambia de tono`, larga.cae > 0.3 && larga.pico < 1 && aguda.pico < 1 && aguda.pico !== igual.pico)
  })
  comprobar(r, `el hat cerrado calla al abierto (${m.at(-1).cae} s)`, m.at(-1).cae <= 0.24)
  await browser.close()
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = (sonido, como = {}) => renderKit(page, BASE, [sonido, como])
  const uno = (id, forma) => K.loopKit(K.kit({ [id]: forma }), { cual: [id] })
  const PASO = 15 / 92
  for (const id of K.KIT) {
    const [viejo, nuevo] = [await medir(loopMapa(undefined, { cual: [id] })), await medir(uno(id, K.BIEN[id]))]
    comprobar(r, `${id}: al volumen del de siempre (${viejo.rms.toFixed(1)} y ${nuevo.rms.toFixed(1)} dB)`, Math.abs(viejo.rms - nuevo.rms) < 1.5)
  }
  // El bombo entra en el paso 0: a mitad de su cola ya bajó 15 dB, y al terminar calla.
  const cola = 0.6
  const ventana = async (de, a) => (await medir(uno('bombo', { golpe: 0.6, cola }), { ventanas: [[de, a]] })).rms
  const [pronto, medio, tras] = [await ventana(0.1, 0.16), await ventana(0.4, 0.46), await ventana(cola + 0.08, cola + 0.14)]
  comprobar(r, `dura lo que se dibuja (${[pronto, medio, tras].map((x) => x.toFixed(0)).join(' → ')} dB)`, Math.abs(pronto - medio - 15) < 3 && tras < -80)
  const caja = async (golpe) => (await medir(uno('caja', { golpe, cola: 0.28 }), { ventanas: [[4 * PASO, 4 * PASO + 0.012]] })).rms
  const [sin, con] = [await caja(0), await caja(1)]
  comprobar(r, `más golpe, más principio (${sin.toFixed(0)} → ${con.toFixed(0)} dB)`, con > sin + 6)
  // Contra el 808: el que no está afinado tiembla.
  const [desafinado, afinado] = pasos[4].rondas[0].sonidos
  const tiembla = async (s) => {
    const l = []
    for (let i = 0; i < 9; i++) l.push((await medir(s, { ventanas: [[0.1 + 0.08 * i, 0.18 + 0.08 * i]] })).rms)
    return Math.max(...l.slice(1).map((x, i) => x - l[i]))
  }
  const [mal, bien] = [await tiembla(desafinado), await tiembla(afinado)]
  comprobar(r, `el bombo desafinado tiembla con el 808 (sube ${mal.toFixed(1)} dB; afinado, ${bien.toFixed(1)})`, mal > bien + 3)
  // Lo que enseña «Solo engaña» es lo que suena.
  const enBarra = (db) => Math.max(0, Math.min(100, ((db + 80) * 100) / 60))
  const lejos = []
  const aBarras = async (sonido, ventanas) => (await medir(sonido, { ventanas, bandas: true })).bandas.map((b) => Math.round(enBarra(b)))
  for (const id of K.KIT) {
    // Los hats, donde no cae la caja.
    const ventanas = K.GOLPES_KIT[id].filter((p) => id !== 'hats' || p % 8 !== 4).flatMap((p) => [p, p + 16]).map((p) => [p * PASO, p * PASO + 0.12])
    const otros = await aBarras(K.loopKit(K.BIEN, { cual: SEIS.filter((x) => x !== id) }), ventanas)
    const suyas = []
    for (const v of K.VERSIONES_SOLO[id]) suyas.push(await aBarras(uno(id, v), ventanas))
    lejos.push({ id, suyas, otros })
  }
  const peor = Math.max(...lejos.flatMap(({ id, suyas, otros }) => [...suyas, otros].flatMap((l, i) => l.map((x, j) => Math.abs(x - [...K.BANDAS_SOLO[id].suyas, K.BANDAS_SOLO[id].otros][i][j])))))
  comprobar(r, `Solo engaña: las barras son las que suenan (diferencia máxima ${peor} de 100)`, peor < 6, JSON.stringify(lejos))
  const picos = []
  for (const k of [K.BIEN, pasos[0].rondas[0].sonidos[0], ...K.KIT.flatMap((id) => K.VERSIONES_SOLO[id].map((v) => K.kit({ [id]: v })))]) picos.push((await medir(k.groove ? k : K.loopKit(k))).pico)
  comprobar(r, `nada se pasa del techo (${picos.map((p) => p.toFixed(2)).join(' ')})`, picos.every((p) => p < 1))
  const [a, b] = pasos[13].lados.map((l) => l.sonido)
  const [seca, larga] = [await medir(a), await medir(b)]
  comprobar(r, `¿Qué se siente?: volúmenes parecidos (${seca.rms.toFixed(1)} y ${larga.rms.toFixed(1)} dB)`, Math.abs(seca.rms - larga.rms) < 3)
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
    await preparar({ lecciones: { '15.3': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.3/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 9000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(350)
  }
  const estado = () => page.locator('[data-golpes-paso]').getAttribute('data-golpes-paso')
  const play = () => page.locator('[data-panel-play]').click()
  const fila = (id) => page.locator(`[data-golpe="${id}"]`)
  const forma = async (id) => (await fila(id).getAttribute('data-valor')).split(',').map(Number)
  const marcados = (m) => page.locator(`[data-golpe][data-marca="${m}"]`).evaluateAll((l) => l.map((e) => e.dataset.golpe).join())
  /** Arrastra el punto de un sonido hasta esa forma. */
  const llevar = async (id, golpe, cola, bpm = 92) => {
    await page.locator('[data-golpes]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const [g, c] = await forma(id)
    const ancho = (await page.locator('[data-golpes]').boundingBox()).width
    const p = await page.locator(`[data-punto="${id}"]`).boundingBox()
    const [x, y] = [p.x + p.width / 2, p.y + p.height / 2]
    const k = ancho / 340
    await page.mouse.move(x, y)
    await page.mouse.down()
    const a = [x + (cola - c) * (bpm / 15) * 18 * k, y - (golpe - g) * 44 * k]
    await page.mouse.move((x + a[0]) / 2, (y + a[1]) / 2)
    await page.mouse.move(...a)
    await page.mouse.up()
    await espera(60)
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.3-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    await llevar('bombo', 0.6, 0.8)
    comprobar(r, 'explorar: arrastrar enciende el beat', (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1 && Math.abs((await forma('bombo'))[1] - 0.8) < 0.03, String(await forma('bombo')))
    comprobar(r, 'explorar: bombo largo', await oida('Bombo largo'))
    await llevar('caja', 0.95, 0.1)
    comprobar(r, 'explorar: caja, puro golpe', await oida('Caja con golpe'), String(await forma('caja')))
    await foto('15.3-explorar')
    await fila('hats').focus()
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft')
    comprobar(r, 'explorar: hats con las flechas, listo', (await oida('Hats secos')) && (await listo()) && /ocupa/.test(await info()), `${await forma('hats')} ${await info()}`)
    await irAlPaso(2)
    comprobar(r, 'que quepan: primero se escucha', await boton().isDisabled())
    await llevar('bombo', 0.6, 0.6)
    await apretar()
    comprobar(r, 'que quepan: en oro el que pisa', (await estado()) === 'aviso' && (await marcados('oro')) === 'bombo' && (await page.locator('[data-pisa]').count()) > 0, `${await estado()} ${await info()}`)
    await foto('15.3-quepan-oro')
    await llevar('bombo', 0.6, 0.25)
    await apretar()
    comprobar(r, 'que quepan: ¡ya respira!', (await estado()) === 'bien' && /mejor/.test(await info()) && (await marcados('bien')) === 'bombo', await info())
    await foto('15.3-quepan-bien')
    await page.locator('[data-ab="antes"]').click()
    comprobar(r, 'que quepan: «Antes» enseña cómo estaba', (await forma('bombo'))[1] === 0.9)
    await apretar()
    await llevar('caja', 0.7, 0.27)
    await apretar()
    comprobar(r, 'que quepan: la caja', (await estado()) === 'bien', await info())
    await apretar()
    await llevar('bombo', 0.6, 0.29, 140)
    await apretar()
    comprobar(r, 'que quepan: a 140 marca los tres', (await marcados('oro')) === 'bombo,caja,hats', `${await marcados('oro')} ${await info()}`)
    await apretar()
    comprobar(r, 'que quepan: al segundo error, en rojo y resuelto', (await estado()) === 'rojo' && (await marcados('mal')) === 'bombo,caja,hats' && (await forma('hats'))[1] === 0.06, `${await estado()} ${await forma('hats')}`)
    await foto('15.3-quepan-rojo')
  } else if (parte === 3) {
    await irAlPaso(3)
    comprobar(r, 'como la oíste: no enseña la original', (await page.locator('[data-punto="caja"]').count()) === 0 && (await boton().isDisabled()))
    await play()
    await espera(400)
    await foto('15.3-igual-original')
    await page.locator('[data-ab="tuya"]').click()
    await llevar('caja', 0.4, 0.12)
    await apretar()
    comprobar(r, 'como la oíste: en oro dice hacia dónde', (await estado()) === 'aviso' && /pega más/.test(await info()) && !/dura/.test(await info()), await info())
    await llevar('caja', 0.95, 0.12)
    await apretar()
    comprobar(r, 'como la oíste: ¡suenan igual!', (await estado()) === 'bien', await info())
    await foto('15.3-igual-bien')
    await irAlPaso(12)
    comprobar(r, 'tu batería: pide las tres', await boton().isDisabled())
    await llevar('bombo', 0.7, 0.7)
    await llevar('caja', 0.8, 0.25)
    await llevar('hats', 0.5, 0.06)
    comprobar(r, 'tu batería: avisa en oro y no detiene', (await marcados('oro')) === 'bombo' && !(await boton().isDisabled()), `${await marcados('oro')} ${await info()}`)
    await foto('15.3-tuya-oro')
    await llevar('bombo', 0.7, 0.25)
    await page.locator('[data-fader="bombo"]').fill('-3')
    comprobar(r, 'tu batería: en su lugar', /en su lugar/.test(await info()) && (await page.locator('[data-fader="bombo"]').inputValue()) === '-3', await info())
    await foto('15.3-tuya')
  } else if (parte === 5) {
    const abrir = async (lecciones, caja) => {
      await preparar({ lecciones: { '12.1': { completada: true }, '15.1': { completada: true }, ...lecciones }, retos: {} })
      await page.evaluate((x) => localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(x)), caja)
      await page.goto(BASE + '#/caja')
      await page.reload()
      await espera(700)
    }
    const guardado = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).golpes)
    const PATRON = { patron: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, bpm: 90, swing: 0 }
    const vista = (v) => page.locator(`[data-ab="${v}"]`)
    await abrir({}, PATRON)
    comprobar(r, 'Caja: sin la P4.3 no sale', (await vista('golpes').count()) === 0 && (await vista('mezcla').count()) === 1)
    await abrir({ '15.3': { completada: true } }, PATRON)
    await vista('golpes').click()
    await espera(300)
    comprobar(r, 'Caja: un punto por fila con golpes', (await page.locator('[data-punto]').evaluateAll((l) => l.map((e) => e.dataset.punto).join())) === 'kick,snare,hat' && (await guardado()) === null)
    await foto('caja-golpes')
    await llevar('kick', 0.8, 0.6, 90)
    const g = await guardado()
    comprobar(r, 'Caja: mover enciende el ritmo y guarda solo esa fila', Object.keys(g).join() === 'kick' && Math.abs(g.kick.cola - 0.6) < 0.03 && (await page.locator('[data-rack="sonando"]').count()) === 1, JSON.stringify(g))
    await page.locator('[data-perilla="tono"]').getByRole('slider').focus()
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowUp')
    comprobar(r, 'Caja: el tono llega a 5 semitonos', (await guardado()).kick.semis === 5, JSON.stringify(await guardado()))
    await fila('hat').focus()
    await page.keyboard.press('ArrowRight')
    comprobar(r, 'Caja: cada fila con su tono', (await page.locator('[data-perilla="tono"]').getAttribute('data-valor')) === '50' && (await guardado()).hat.semis === 0)
    await espera(500)
    await foto('caja-golpes-movidos')
    await vista('pasos').click()
    comprobar(r, 'Caja: cambiar de vista no lo para', (await page.locator('[data-rack="sonando"]').count()) === 1)
    await page.reload()
    await espera(700)
    await vista('golpes').click()
    comprobar(r, 'Caja: al volver siguen ahí', (await forma('kick'))[0] === 0.8 && (await page.locator('[data-golpes-caja="movidos"]').count()) === 1)
    await page.locator('[data-golpes-inicio]').click()
    comprobar(r, 'Caja: «Como estaban» los regresa', (await guardado()) === null)
    await abrir({ '15.3': { completada: true } }, { ...PATRON, patron: { kick: [0, 6], clap: [4], snare: [12], hat: [0, 2, 4, 6], ohat: [10], tom: [14], cencerro: [3, 9] }, golpes: { tom: { golpe: 1, cola: 0.5, semis: -4 } } })
    await vista('golpes').click()
    await espera(300)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Caja: caben las siete, sin scroll de lado', (await page.locator('[data-punto]').count()) === 7 && ancho <= 376, String(ancho))
    await foto('caja-golpes-siete')
    await page.locator('[data-inicio="house"]').click()
    comprobar(r, 'Caja: otro ritmo empieza limpio', (await guardado()) === null)
  } else {
    await irAlPaso(8)
    const version = (l) => page.locator(`[data-version="${l}"]`)
    await version('B').click()
    await espera(1800)
    comprobar(r, 'solo: en solo no basta', await boton().isDisabled())
    await page.locator('[data-ab="todos"]').click()
    await espera(1900)
    comprobar(r, 'solo: falta oír la otra', await boton().isDisabled())
    await version('A').click()
    comprobar(r, 'solo: oídas las dos, se puede', await listo())
    await foto('15.3-solo')
    await version('B').click()
    await apretar()
    comprobar(r, 'solo: ¡eso!, con sus barras', (await page.locator('[data-solo-paso="bien"]').count()) === 1 && (await page.locator('[data-bandas]').count()) === 2, await info())
    await foto('15.3-solo-bien')
    await apretar()
    await page.locator('[data-ab="todos"]').click()
    await espera(1900)
    await version('B').click()
    await espera(1900)
    await apretar()
    comprobar(r, 'solo: un solo intento', (await page.locator('[data-solo-paso="rojo"]').count()) === 1 && /queda la A/.test(await info()), await info())
    await foto('15.3-solo-rojo')
    await irAlPaso(9)
    await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'Menos cola' }).click()
    await apretar()
    comprobar(r, '¿qué le falta?: la respuesta trae su dibujo', (await page.locator('[data-curva-respuesta] [data-golpes-chico="bombo"]').count()) === 1, await info())
    await foto('15.3-falta-bien')
    await irAlPaso(11)
    for (const f of pasos[11].rondas[0].fichas) {
      await page.locator(`[data-ficha="${f.nombre}"]`).click()
      await page.locator(`[data-caja="${[f.caja].flat().at(-1)}"]`).click()
    }
    await foto('15.3-clasificar')
    await apretar()
    comprobar(r, 'clasificar: valen las dos cajas', /valían en dos/.test(await info()), await info())
    await preparar({ lecciones: { '15.1': { completada: true }, '15.3': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel: 7, nivelMax: 7, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/mezcla')
    await page.reload()
    await espera(900)
    await foto('mezcla-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('mezcla-7')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Mezcla 7: acertar enseña qué pasó', ancho <= 376 && /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-golpes-chico]').count()) === 1, `${buena} ${ancho} ${await info()}`)
    await foto('mezcla-7-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, caja: audioCaja, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
