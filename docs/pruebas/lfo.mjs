// Prueba la P3.6 «LFO y matriz de modulación» (propuesta aprobada: https://claude.ai/artifact/EqW5wwjWRoSnSaN8EhXfuK) y el nivel 8 de
// Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L26, S25, S26, S27), código de tu camino y las cuentas de theory/lfo.js;
//  - audio (Tone.Offline): el filtro, la altura y el volumen que suenan = los que se dibujan (también por su cuenta y con entrada), el
//    techo, y que los cuatro de Timbre 8 no se distingan por el volumen;
//  - los 16 pasos sin errores ni scroll de lado; L26, S25 (zonas, oro, verde), S26 (oro, rojo) y S27 (cables, oro, verde y rojo).
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/lfo.mjs [carpeta-de-capturas]   (SOLO=datos,audio1,audio2  SOLO=claro1…oscuro3)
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
const L = await import('../../src/theory/lfo.js')
const F = await import('../../src/theory/filtro.js')
const M = await import('../../src/theory/mueve.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.6', codigoLeccion('13.6') === 'P3.6', codigoLeccion('13.6'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.5', CATALOGO['13.6']?.requiere.join() === '13.5')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.6']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.6')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L26 S25 O2 S25 O2 S26 S25 O2 S27 S27 S27 S27 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan arreglar, el wobble y los cables; formas y explorar no', [1, 2, 9].every((i) => !puedeFallar(pasos[i])) && [4, 6, 7, 10, 11, 12].every((i) => puedeFallar(pasos[i])))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: trae la 13.6', ORDEN.includes('13.6') && VERSIONES.at(-1) === ORDEN.length)
  comprobar(r, 'formas: de 0 a 1, y la altura empieza en su nota', L.FORMAS_LFO.every((f) => { const v = Array.from({ length: 200 }, (_, i) => L.haciaArriba(f, i / 200)); return Math.min(...v) >= 0 && Math.min(...v) < 0.02 && Math.max(...v) > 0.98 && Math.max(...v) <= 1 }) && ['seno', 'triangulo'].every((f) => Math.abs(L.aLosLados(f, 0)) < 1e-9))
  comprobar(r, 'la cresta cae donde se dibuja', L.FORMAS_LFO.every((f) => ['filtro', 'altura'].every((d) => L.nivelLfo({ forma: f, hz: 1 }, L.enCresta({ forma: f }, d), d) > 0.98)))
  comprobar(r, 'las figuras a tempo', L.FIGURAS_LFO.every(([n, v]) => L.figuraDe(v / 0.5, 0.5)[0] === n) && Math.abs(L.aTempo(4.4, 60 / 140) - 14 / 3) < 0.01)
  comprobar(r, 'las perillas van y vuelven', [0.3, 2, 12].every((h) => Math.abs(L.hzDePerilla(L.hzEnPerilla(h)) - h) < 1e-6) && Math.abs(L.CANTIDAD.altura.de(L.CANTIDAD.altura.en(0.35)) - 0.35) < 1e-6 && L.CANTIDAD.filtro.de(0.5) === 0 && Math.abs(L.entraDePerilla(L.entraEnPerilla(0.7)) - 0.7) < 1e-6)
  comprobar(r, 'textos', [L.textoAltura(0.35), L.textoAltura(3), L.textoEntra(0.7), L.textoEntra(0)].join() === '±35 cents,±3 st,700 ms,0', [L.textoAltura(0.35), L.textoAltura(3), L.textoEntra(0.7)].join())
  for (const i of [4, 7]) {
    const o = pasos[i].objetivo
    const T = L.tiempoDe(o.frase)
    const falla = (x) => L.FALLAS_LFO[o.falla](L.lfo(x), T)
    comprobar(r, `arreglar ${o.falla}: empieza mal y la solución pasa`, o.avisos[falla(o.lfo)] && falla({ ...o.lfo, ...o.solucion }) === null, `${falla(o.lfo)} ${falla({ ...o.lfo, ...o.solucion })}`)
  }
  const pelea = pasos[4].objetivo
  comprobar(r, 'arreglar: cada falla tiene su aviso', ['suelto', 'pocas', 'muchas'].every((k) => pelea.avisos[k]) && ['sirena', 'plano', 'pronto', 'tarde'].every((k) => pasos[7].objetivo.avisos[k]))
  comprobar(r, 'wobble: solo figuras que se pueden escribir', pasos[6].objetivo.rondas.every((x) => x.meta.length === 4 && x.meta.every((n) => L.FIGURA_DE[n])) && L.casillasMal([1, 1, 1, 1], [1, 1, 2, 4]).join() === '2,3')
  const cables = [10, 11, 12].flatMap((i) => pasos[i].objetivo.rondas)
  comprobar(r, 'cables: a cada ronda le falta o le sobra uno', cables.every((x) => L.fallaCables(x.cables, x.meta) && L.fallaCables(x.meta, x.meta) === null && [...x.cables, ...x.meta].every((k) => L.CABLES[k])))
  const claves = (c) => Object.keys(L.ondaCables(c, 1)).sort().join()
  comprobar(r, 'cables: siempre las mismas claves (se cambian por dentro)', Object.keys(L.CABLES).every((k) => claves([k]) === claves([])))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 8 niveles, el 8 con la 13.6', m.niveles === 8 && m.requiereNivel[8] === '13.6')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(8, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { groove, bpm } = p.sonido
      if (!m.opciones(8).some((o) => o.id === p.item) || !groove.some((e) => !e.inst) || bpm !== 80 || /undefined|NaN/.test(p.explicacion)) raros.push(d)
    }
  comprobar(r, 'Timbre 8: todas las respuestas salen, con su pulso', raros.length === 0 && salieron.size === 4, raros.join())
  comprobar(r, 'Timbre: lo nuevo del nivel 8', m.elementosNuevos(8).join() === 'vez,uno,dos,tres')
}

async function audio(parte) {
  const r = (resultados[`audio${parte}`] = {})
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
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  if (parte === 1) {
  const VOL = { a: 0.001, d: 0.1, s: 1, r: 0.1 }
  const seno = (otra, nota = 'A4') => ({ notas: [nota], modo: 'acorde', duracion: 1.6, onda: { forma: 'seno', env: VOL, ...otra } })
  const tiempos = Array.from({ length: 24 }, (_, i) => 0.12 + i * 0.06)
  const firme = rms(await render(seno({})), 0.5, 0.52)
  // El filtro y el volumen: lo fuerte que sale un seno de 440 Hz dice dónde van.
  const lejos = {}
  const filtro = { corte: 200, pend: 24, reso: 0 }
  for (const [k, l] of [
    ['filtro, seno', { forma: 'seno', hz: 1.7, filtro: 3 }],
    ['filtro, triángulo, al revés', { forma: 'triangulo', hz: 1.1, filtro: -2 }],
    ['filtro, por su cuenta', { forma: 'seno', hz: 1.3, filtro: 3, porNota: false }],
    ['filtro, entra tarde', { forma: 'seno', hz: 2, filtro: 3, entra: 1 }],
    ['volumen, sierra', { forma: 'sierra', hz: 1.2, volumen: 0.8 }],
    ['volumen, cuadrada', { forma: 'cuadrada', hz: 1.5, volumen: 0.9 }],
  ]) {
    const f = k.startsWith('filtro') ? { ...filtro, corte: l.filtro < 0 ? 900 : 200 } : null
    const s = await render(seno({ lfo: L.lfo(l), ...(f ? { filtro: f } : {}) }))
    const f0 = l.porNota === false ? (0.05 * l.hz) % 1 : 0
    const lista = tiempos.map((t) => {
      const w = L.nivelLfo(L.lfo(l), t, f ? 'filtro' : 'volumen', f0)
      const quiere = f ? F.respuesta({ ...f, corte: M.llegaA(f.corte, l.filtro, w) }, 440, 440).ganancia : 1 - l.volumen * w
      return Math.abs(rms(s, t - 0.006, t + 0.006) / firme - quiere)
    })
    // Los saltos de la cuadrada caen a veces dentro de la ventana: se mira la mediana alta.
    lejos[k] = +lista.sort((a, b) => a - b)[Math.floor(lista.length * 0.85)].toFixed(3)
  }
  comprobar(r, `el filtro y el volumen suenan como se dibujan (0–1) ${JSON.stringify(lejos)}`, Object.values(lejos).every((x) => x < 0.07))
  const vib = L.lfo({ hz: 2, altura: 3 })
  const v = await render(seno({ lfo: vib }))
  const hz = (t) => {
    const n = []
    for (let i = Math.round((0.05 + t - 0.012) * v.sr); i < (0.05 + t + 0.012) * v.sr; i++) if (v.d[i - 1] < 0 && v.d[i] >= 0) n.push(i - v.d[i] / (v.d[i] - v.d[i - 1]))
    return ((n.length - 1) * v.sr) / (n.at(-1) - n[0])
  }
  const semis = Math.max(...tiempos.map((t) => Math.abs(12 * Math.log2(hz(t) / 440) - 3 * L.nivelLfo(vib, t, 'altura'))))
  comprobar(r, `la altura tiembla como se dibuja (${semis.toFixed(2)} semitonos de diferencia)`, semis < 0.3)
  // Las cuatro notas: por nota, iguales; por su cuenta, no.
  const cuatro = async (porNota) => { const s = await render(L.loopLfo('iguales', L.conLfo({ hz: 1.1, filtro: 4, porNota }))); const alto = { sr: s.sr, d: s.d.map((x, i) => x - (s.d[i - 1] ?? 0)) }; const v = [0, 1, 2, 3].map((i) => rms(alto, i / 1.5 + 0.02, i / 1.5 + 0.2) / rms(s, i / 1.5 + 0.02, i / 1.5 + 0.2)); return Math.max(...v) / Math.min(...v) }
  const [si, no] = [await cuatro(true), await cuatro(false)]
  comprobar(r, `por nota salen iguales y por su cuenta no (${si.toFixed(2)} y ${no.toFixed(2)})`, si < 1.05 && no > 1.5)
  // Timbre 8: mismo volumen en toda la nota.
  const vol = {}
  for (const id of ['vez', 'uno', 'dos', 'tres']) vol[id] = +(20 * Math.log10(rms(await render(m.generar(8, { dificultad: 1 }, null, { items: {}, nuevos: [] }).sonidoDe(id), 3), 0.1, 2.8) / 0.07)).toFixed(1)
  comprobar(r, `Timbre 8: mismo volumen (dB) ${JSON.stringify(vol)}`, Math.max(...Object.values(vol)) - Math.min(...Object.values(vol)) < 3)
  } else {
  // Techo.
  const { getLeccion } = await import('../../src/content/index.js')
  const { pasos } = getLeccion('13.6')
  const TODOS = Object.keys(L.CABLES)
  const cable = (c, notas, vibra) => L.loopCables([1, 0.25].map((f) => L.ondaCables(c, f, { vibra })), notas)
  const lista = {
    una: pasos[0].sonidos, preguntas: [3, 5, 8].flatMap((i) => pasos[i].rondas.flatMap((x) => x.sonidos)), siente: pasos[13].lados.map((x) => x.sonido),
    explorar: [[5, 0.4], [5, 12]].map(([filtro, h]) => L.loopLfo('larga', L.conLfo({ filtro, hz: h }))),
    formas: L.FORMAS_LFO.map((f) => L.loopLfo('quieta', L.conLfo({ ...pasos[1].objetivo.lfo, forma: f }))),
    beat: [L.loopLfo('beat', L.conLfo({ hz: 14 / 3, filtro: 4.2 }, { corte: 200 }))], canta: [L.loopLfo('canta', L.conLfo(pasos[7].objetivo.lfo, L.LEAD))],
    wobble: pasos[6].objetivo.rondas.map((x) => L.loopCasillas(x.meta.map(L.ondaCasilla))),
    cables: [...TODOS.map((k) => cable([k])), cable(['lfo-filtro', 'envolvente-filtro', 'fuerza-filtro', 'fuerza-volumen']), cable(pasos[12].objetivo.rondas[0].cables, 'acorde', 1.6)],
    timbre: [1, 4, 5].flatMap((d) => { const p = m.generar(8, { dificultad: d }, null, { items: {}, nuevos: [] }); return ['vez', 'uno', 'dos', 'tres'].map((id) => p.sonidoDe(id)) }),
  }
  const picos = {}
  for (const [k, l] of Object.entries(lista)) for (const s of l) picos[k] = Math.max(picos[k] ?? 0, +(await render(s, 4)).d.reduce((a, x) => Math.max(a, Math.abs(x)), 0).toFixed(2))
  comprobar(r, `sin pasarse del techo ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98 && p > 0.1))
  }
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
    await preparar({ lecciones: { '13.6': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.6/guiada')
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
  const lfo = async () => {
    const [forma, hz, destino, cant] = (await page.locator('svg[data-lfo]').first().getAttribute('data-lfo')).split(',')
    return { forma, hz: +hz, destino, cant: +cant }
  }
  /** Mueve la cresta unos píxeles. */
  const jalar = async (dx, dy) => {
    const c = page.locator('[data-cresta]')
    await c.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const b = await c.boundingBox()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, { steps: 5 })
    await page.mouse.up()
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).getAttribute(`data-${attr}`)
  const perilla = async (id, tecla, veces) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const play = () => page.locator('[data-panel-play]').click()
  const conectar = async (k) => {
    for (const id of k.split('-')) await page.locator(`[data-nodo="${id}"]`).click()
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.6-paso-${String(n).padStart(2, '0')}`)
    }
    // L26.
    await irAlPaso(1)
    const curva = () => page.locator('[data-dibujo-onda="filtro"] [data-trazo]').getAttribute('d')
    const quieta = await curva()
    await play()
    await espera(700)
    comprobar(r, 'L26: la curva se mueve sola', (await curva()) !== quieta)
    await foto('13.6-formas')
    for (const f of ['seno', 'triangulo', 'sierra', 'cuadrada']) {
      await page.locator(`[data-forma-lfo="${f}"]`).click()
      comprobar(r, `L26: ${f} oída`, await page.locator(`[data-forma-lfo="${f}"][data-oida]`).waitFor({ timeout: 5000 }).then(() => true, () => false))
    }
    comprobar(r, 'L26: las cuatro lo terminan', (await listo()) && /Cuatro formas/.test(await info()))
  } else if (parte === 2) {
    // S25 explorar.
    await irAlPaso(2)
    await play()
    for (const [nombre, hz, cant] of [['Respira', 0.55, 3], ['Habla', 2.2, 4], ['Tiembla', 8, 3]]) {
      for (let i = 0; i < 40; i++) {
        const a = await lfo()
        const dx = Math.abs(Math.log(a.hz / hz)) < 0.2 ? 0 : a.hz > hz ? 14 : a.hz > 4 ? -3 : -10
        const dy = Math.abs(a.cant - cant) < 0.4 ? 0 : a.cant < cant ? -8 : 8
        if (!dx && !dy) break
        await jalar(dx, dy)
      }
      comprobar(r, `explorar: ${nombre}`, await oida(nombre), JSON.stringify(await lfo()))
      if (nombre === 'Habla') await foto('13.6-habla')
    }
    comprobar(r, 'explorar: listo', await listo())
    // El wobble que se pelea.
    await irAlPaso(4)
    await play()
    await espera(1700)
    await comprobarBoton()
    const suelto = await estado('arreglar')
    await page.locator('[data-modo-lfo="aTempo"]').click()
    const figura = await page.locator('[data-perilla="hz"]').textContent()
    for (let i = 0; i < 6 && Math.abs((await lfo()).hz - 14 / 3) > 0.02; i++) await perilla('hz', 'ArrowRight', 1)
    await comprobarBoton()
    comprobar(r, 'pelea: suelto en oro, a tempo salta a una figura y 1/8 lo arregla', suelto === 'aviso-suelto' && /1\//.test(figura) && (await estado('arreglar')) === 'bien', `${suelto} ${figura} ${JSON.stringify(await lfo())} ${await info()}`)
    await foto('13.6-pelea-bien')
    // La sirena.
    await irAlPaso(7)
    await play()
    await espera(1700)
    await comprobarBoton()
    const sirena = await estado('arreglar')
    for (let i = 0; i < 80 && (await lfo()).cant > 0.45; i++) await perilla('cant', 'ArrowLeft', 1)
    await perilla('entra', 'ArrowRight', 60)
    await espera(100)
    await comprobarBoton()
    comprobar(r, 'sirena: oro y luego canta', sirena === 'aviso-sirena' && (await estado('arreglar')) === 'bien', `${sirena} ${JSON.stringify(await lfo())} ${await info()}`)
    await foto('13.6-sirena-bien')
  } else {
    // S26.
    await irAlPaso(6)
    const escribir = async (l) => {
      for (const [i, n] of l.entries()) {
        await page.locator(`[data-casilla="${i}"]`).click()
        await page.locator(`[data-figura="${n}"]`).click()
      }
    }
    await play()
    await espera(1500)
    comprobar(r, 'wobble: se enciende el tiempo que suena', (await page.locator('[data-suena]').count()) === 1)
    comprobar(r, 'wobble: vacío no se comprueba', await boton().isDisabled())
    await espera(2200)
    await escribir([1, 1, 1, 4])
    await comprobarBoton()
    comprobar(r, 'wobble: marca en oro la que no es', (await page.locator('[data-mal="oro"]').count()) === 1 && /Una no es/.test(await info()), await info())
    await foto('13.6-wobble-oro')
    await escribir([1, 1, 2, 4])
    await page.locator('[data-ab="tuyo"]').click()
    await espera(500)
    await comprobarBoton()
    comprobar(r, 'wobble: ¡Igual!', (await estado('wobble')) === 'bien', await info())
    await boton().click()
    await espera(400)
    comprobar(r, 'wobble: segunda ronda, casillas vacías', (await page.locator('[data-ronda="1"]').count()) === 1 && (await page.locator('[data-casilla][data-vueltas=""]').count()) === 4)
    await espera(3600)
    await escribir([1, 1, 1, 1])
    await comprobarBoton()
    await boton().click()
    await espera(400)
    const lista = await page.locator('[data-casilla]').evaluateAll((l) => l.map((e) => e.dataset.vueltas).join())
    comprobar(r, 'wobble: al segundo error, la respuesta en rojo', (await estado('wobble')) === 'rojo' && lista === '2,3,1,3', lista)
    await foto('13.6-wobble-rojo')
    // S27.
    await irAlPaso(9)
    await conectar('envolvente-altura')
    comprobar(r, 'cables: dice qué se oye', /Caída/.test(await page.locator('[data-que-es]').textContent()))
    await page.locator('[data-quitar="envolvente-altura"]').click()
    comprobar(r, 'cables: el ✕ lo quita', (await estado('tablero')) === '')
    for (const [k, n] of [['lfo-filtro', 'Wobble'], ['altura-lfo', 'Vibrato'], ['fuerza-filtro', 'Fuerte = brillante']]) {
      await conectar(k)
      comprobar(r, `cables: ${n}`, await oida(n))
    }
    comprobar(r, 'cables: listo', (await listo()) && (await page.locator('[data-cable]').count()) === 3)
    await foto('13.6-cables')
    await irAlPaso(10)
    await play()
    await espera(1700)
    await comprobarBoton()
    const falta = await estado('cables-arreglar')
    await conectar('fuerza-filtro')
    await espera(1700)
    await comprobarBoton()
    comprobar(r, 'fuerte = brillante: oro y luego bien', /falta/.test(falta) && (await estado('cables-arreglar')) === 'bien', `${falta} ${await info()}`)
    await irAlPaso(11)
    await play()
    await espera(1700)
    await conectar('lfo-altura')
    await espera(1700)
    await comprobarBoton()
    const vibrato = await info()
    await comprobarBoton()
    comprobar(r, '¿qué cable falta?: dice qué pusiste y al segundo enseña el bueno', /Vibrato/.test(vibrato) && /brillo/.test(vibrato) && (await estado('cables-arreglar')) === 'rojo' && (await estado('tablero')) === 'fuerza-volumen,lfo-filtro' && /LFO → Filtro/.test(await info()), `${vibrato} ${await info()}`)
    await foto('13.6-cable-rojo')
    await irAlPaso(12)
    await play()
    await espera(1700)
    await page.locator('[data-quitar="lfo-altura"]').click()
    await espera(1700)
    await comprobarBoton()
    comprobar(r, 'todo se mueve: quitar el de la altura', (await estado('cables-arreglar')) === 'bien', await info())
    await foto('13.6-quitar-bien')

    // Entrenar › Timbre, nivel 8.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 8, nivelMax: 8, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-8')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 8: acertar enseña el dibujo', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] :is([data-camino], [data-dibujo-onda="lfo"])').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-8-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio1: () => audio(1), audio2: () => audio(2), ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
