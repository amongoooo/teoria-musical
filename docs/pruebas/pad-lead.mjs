// Prueba la P3.10 «Diseña tu pad y tu lead» (propuesta aprobada: https://claude.ai/artifact/NQQ8HfKQCA5FGmSMaTacCg) y el nivel 12 de
// Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (S35, S36, S37), código de tu camino, las cuentas de theory/duo.js y las fallas;
//  - audio (Tone.Offline y en vivo): la altura y el pad que suenan = los que se dibujan, el volumen parejo, el techo, y el dedo, que hace
//    temblar y brillar sin cortar la nota;
//  - los 16 pasos sin errores ni scroll de lado; S35, S7, S19, S25, S36 y S37 jugados.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/pad-lead.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const D = await import('../../src/theory/duo.js')
const IDS = ['recto', 'desliza', 'tiembla', 'ambas']

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.10', codigoLeccion('13.10') === 'P3.10', codigoLeccion('13.10'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['13.10']?.requiere.join() === '13.4,13.6,13.9')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.10']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.10')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'S35 S35 L2 S19 S25 S7 S36 S36 S36 S37 O2 S35 O8 L5 L2 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L[125]$/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '5,7,8,10,11,12')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.10 entra', ORDEN.includes('13.10') && VERSIONES.at(-1) === ORDEN.length)
  const zonas = pasos[1].objetivo.zonas.map((z) => z.nombre)
  comprobar(r, 'fundir: empieza fuera de las zonas', !zonas.includes(D.quePad({ ...D.PAD, ...pasos[1].objetivo.pad })))
  comprobar(r, 'fundir: las tres zonas existen', D.quePad({ a: 0.05, r: 0.2 }) === zonas[0] && D.quePad(D.PAD) === zonas[1] && D.quePad({ a: 0.5, r: 5 }) === zonas[2])
  comprobar(r, 'igualar: empieza lejos', pasos[5].objetivo.rondas.every((x) => D.fallaIgualarPad(x.inicial, x.pad) && !D.fallaIgualarPad(x.pad, x.pad)))
  const seis = pasos[8].objetivo
  comprobar(r, 'temblor: empieza mal y la solución pasa', seis.avisos[D.fallaCanto('seis', seis.modos)[0]] && D.fallaCanto('seis', seis.solucion) === null && D.fallaCanto('seis', [0, 1, 1, 1, 1, 3])[0] === 'largas')
  const f = pasos[11].objetivo
  comprobar(r, 'frente: empieza mal, la solución pasa y cada falla tiene aviso', f.avisos[D.fallaFrente(f.pad, f.lead)] && D.fallaFrente(f.solucion.pad, f.solucion.lead) === null && f.avisos[D.fallaFrente({ corte: 260 }, f.lead)] && f.avisos[D.fallaFrente({ corte: 900 }, f.lead)])
  const o = D.ondasCanto(D.FRASE_CANTO, [0, 1, 2, 1])
  comprobar(r, 'la primera ligada trae a las demás', o.map((x) => (x.muda ? 'm' : x.desliza.notas.length)).join() === '1,m,1,m')
  comprobar(r, 'solo tiembla donde debe', o[0].lfo.tramos.length === 0 && o[2].lfo.tramos.length === 1)
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: el 12 con la 13.10', m.niveles >= 12 && m.requiereNivel[12] === '13.10')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(12, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(12).some((x) => x.id === p.item) || /undefined|NaN/.test(p.explicacion) || !p.onda.canto || /null,null/.test(JSON.stringify(p.sonido.groove.map((e) => e.nota)))) raros.push(`${d}:${p.item}:${p.explicacion}`)
    }
  comprobar(r, 'Timbre 12: todas las respuestas salen', raros.length === 0 && salieron.size === 4, raros[0])
  comprobar(r, 'Timbre: lo nuevo del nivel 12', m.elementosNuevos(12).join() === IDS.join())
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const render = async (sonido, segundos = 2.2) => {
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
        }, segundos, 1)
        return { sr: buf.sampleRate, d: Array.from(buf.getChannelData(0)) }
      },
      { sonido, segundos },
    )
  }
  const trozo = ({ sr, d }, de, a) => d.slice(Math.round((0.05 + de) * sr), Math.round((0.05 + a) * sr))
  const rms = (s, de, a) => Math.sqrt(trozo(s, de, a).reduce((x, y, _, l) => x + (y * y) / l.length, 0))
  const db = (x) => 20 * Math.log10(x)
  /** La altura (midi) alrededor de `t`: el retraso con el que la onda más se parece a sí misma. */
  const altura = ({ sr, d }, t, cerca) => {
    const i0 = Math.round((0.05 + t) * sr)
    const n = Math.round((sr / 440) * 3)
    const parecido = (k) => {
      let [xy, xx, yy] = [0, 0, 0]
      for (let i = 0; i < n; i++) {
        const [x, y] = [d[i0 + i - (k >> 1)], d[i0 + i - (k >> 1) + k]]
        xy += x * y
        xx += x * x
        yy += y * y
      }
      return xy / Math.sqrt(xx * yy || 1)
    }
    const p0 = sr / (440 * 2 ** ((cerca - 69) / 12))
    let mejor = [0, -1]
    for (let k = Math.floor(p0 * 0.86); k <= p0 * 1.16; k++) {
      const c = parecido(k)
      if (c > mejor[1]) mejor = [k, c]
    }
    const [a, b, c] = [-1, 0, 1].map((j) => parecido(mejor[0] + j))
    return 69 + 12 * Math.log2(sr / (mejor[0] + (0.5 * (a - c)) / (a - 2 * b + c)) / 440)
  }
  const desvios = {}
  for (const modos of [[0, 1, 2, 1], [2, 3, 3, 3], [0, 0, 0, 0]]) {
    const s = await render(D.loopCanto('cuatro', modos), 8)
    const trazos = D.trazosCanto(D.FRASE_CANTO, D.ondasCanto(D.FRASE_CANTO, modos, D.LEAD_CANTO))
    let peor = 0
    for (const l of trazos) for (const [t, m, v] of l.filter((_, i) => i % 9 === 4)) if (t + 0.05 < l.at(-1)[0]) peor = Math.max(peor, Math.abs(altura(s, t, m + v) - m - v))
    desvios[modos.join('')] = +peor.toFixed(3)
  }
  comprobar(r, `la altura que suena es la que se dibuja (semitonos) ${JSON.stringify(desvios)}`, Object.values(desvios).every((x) => x < 0.12))
  // El pad: su volumen, contra el dibujo (una nota sola, sin que sus voces laten).
  const uno = (p) => ({ ...D.conPad(p), capas: [{ forma: 'sierra' }] })
  const p = { a: 0.8, r: 1.6, corte: 1100 }
  const s = await render({ notas: ['A3'], modo: 'acorde', duracion: D.COMPAS_DUO * 0.95, onda: uno(p) }, 5)
  const tope = rms(s, 1.5, 2)
  const nivel = [0.2, 0.5, 2.4, 2.6, 3].map((t) => +(rms(s, t - 0.02, t + 0.02) / tope - D.nivelPad(p, 0, t, 4)).toFixed(3))
  comprobar(r, `el pad que suena es el que se dibuja ${nivel}`, nivel.every((x) => Math.abs(x) < 0.05))
  const { getLeccion } = await import('../../src/content/index.js')
  const { pasos } = getLeccion('13.10')
  const brillos = {}
  for (const corte of [350, 1100, 4200]) brillos[corte] = +db(rms(await render(D.loopPad(D.conPad({ ...D.PAD, corte })), 5), 1, 4.5)).toFixed(1)
  comprobar(r, `cerrar el pad no lo hace sonar mucho más bajito (dB) ${JSON.stringify(brillos)}`, Math.max(...Object.values(brillos)) - Math.min(...Object.values(brillos)) < 3)
  const dos = [await render(pasos[2].sonidos[0], 5), await render(pasos[2].sonidos[1], 5)]
  const hoyo = dos.map((x) => +(rms(x, 2.42, 2.5) / rms(x, 1.4, 2)).toFixed(2))
  comprobar(r, `tocadas otra vez dan un paso; ligadas, no ${hoyo}`, hoyo[0] < 0.75 && hoyo[1] > 0.8)
  const m = (await import('../../src/theory/oido.js')).getModoOido('timbre')
  const vol = {}
  const p12 = m.generar(12, { dificultad: 1 }, null, { items: {}, nuevos: [] })
  for (const id of IDS) vol[id] = +db(rms(await render(p12.sonidoDe(id), 3.6), 0, 3.4)).toFixed(1)
  comprobar(r, `nivel 12: el volumen no delata (dB) ${JSON.stringify(vol)}`, Math.max(...Object.values(vol)) - Math.min(...Object.values(vol)) < 1.5)
  const picos = {}
  const lodo = D.conPad({ a: 0.02, r: 7, corte: 6000 })
  const todos = { lodo: D.loopDuo(lodo, D.ondasCanto(D.LINEA_DUO, D.MODOS_DUO, { ...D.LEAD_DUO, corte: 8000 })), oscuro: pasos[13].lados[0].sonido, claro: pasos[13].lados[1].sonido, beat: m.generar(12, { dificultad: 5 }, null, { items: {}, nuevos: [] }).sonido }
  for (const [k, x] of Object.entries(todos)) picos[k] = +(await render(x, 9.8)).d.reduce((a, y) => Math.max(a, Math.abs(y)), 0).toFixed(2)
  comprobar(r, `sin pasarse del techo ${JSON.stringify(picos)}`, Object.values(picos).every((x) => x < 0.98 && x > 0.1))
  // El dedo, en vivo: quieta, arriba y de regreso, sin volver a golpear.
  await page.goto(`${BASE}?${Math.random()}`)
  const vivo = await page.evaluate(async () => {
    const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { notaSostenida } = await import('/teoria-musical/src/audio/ondas.js')
    const { salidaCanal } = await import('/teoria-musical/src/audio/canales.js')
    const { conLead } = await import('/teoria-musical/src/theory/duo.js')
    await Tone.start()
    const a = Tone.getContext().createAnalyser()
    a.fftSize = 32768
    Tone.connect(salidaCanal('melodia'), a)
    const espera = (ms) => new Promise((x) => setTimeout(x, ms))
    const v = notaSostenida('A4', conLead({ corte: 1700 }, { glide: 0.09, dedo: 1 }))
    const foto = async () => {
      await espera(1000)
      const d = new Float32Array(a.fftSize)
      a.getFloatTimeDomainData(d)
      return Array.from(d)
    }
    const quieta = await foto()
    v.expresar(1)
    const arriba = await foto()
    v.expresar(0)
    const regresa = await foto()
    v.soltar()
    return { sr: Tone.getContext().sampleRate, quieta, arriba, regresa }
  })
  const mide = (d) => {
    const x = { sr: vivo.sr, d }
    const l = Array.from({ length: 60 }, (_, i) => altura(x, 0.01 + i * 0.008, 69))
    const agudo = Math.sqrt(d.reduce((s, y, i) => s + (i ? (y - d[i - 1]) ** 2 : 0), 0) / d.reduce((s, y) => s + y * y, 0))
    return { hondo: +((Math.max(...l) - Math.min(...l)) / 2).toFixed(2), brillo: +agudo.toFixed(3), fuerte: +Math.sqrt(d.reduce((s, y) => s + y * y, 0) / d.length).toFixed(3), hoyo: 0 }
  }
  const [q, a, z] = [mide(vivo.quieta), mide(vivo.arriba), mide(vivo.regresa)]
  comprobar(r, `el dedo tiembla y brilla ${JSON.stringify([q, a, z])}`, q.hondo < 0.05 && Math.abs(a.hondo - 0.7) < 0.1 && a.brillo > q.brillo * 1.25 && z.hondo < 0.05 && Math.abs(z.brillo / q.brillo - 1) < 0.05)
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
    await preparar({ lecciones: { '13.10': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.10/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 9000 }).then(() => true, () => false)
  const comprobarBoton = async () => {
    await listo()
    await boton().click()
    await espera(300)
  }
  const pad = async () => (await page.locator('[data-dibujo-duo]').first().getAttribute('data-dibujo-duo')).split(',').map(Number)
  /** Arrastra un punto (dx, dy) unidades del dibujo (300 de ancho). */
  const arrastrar = async (cual, dx, dy = 0) => {
    const e = page.locator(cual === 'cresta' ? '[data-cresta]' : `[data-punto-pad="${cual}"] circle`)
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }))
    await espera(120)
    const escala = (await page.locator('[data-dibujo-duo], [data-dibujo-onda]').first().boundingBox()).width / 300
    const b = await e.boundingBox()
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx * escala, y - dy * escala, { steps: 6 })
    await page.mouse.up()
    await espera(60)
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).first().getAttribute(`data-${attr}`)
  const play = () => page.locator('[data-panel-play]').click()
  const ab = (x) => page.locator(`[data-ab="${x}"]`).click()

  /** Gira una perilla con el teclado. */
  const girar = async (id, tecla, veces) => {
    const p = page.locator(`[data-perilla="${id}"] [role=slider]`)
    await p.focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const nota = (i) => page.locator(`[data-nota-canto="${i}"]`).click()
  const canto = () => estado('canto')

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.10-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    // S35: cada papel.
    await irAlPaso(0)
    await play()
    const papel = (x) => page.locator(`[data-ab="${x}"] [data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
    comprobar(r, 'papeles: los dos', await papel('dos'))
    await foto('13.10-dos')
    await ab('fondo')
    comprobar(r, 'papeles: solo el fondo', await papel('fondo'))
    await ab('frente')
    comprobar(r, 'papeles: solo el frente, listo', (await papel('frente')) && (await listo()))
    // S35: fundir.
    await irAlPaso(1)
    await arrastrar('entra', -20)
    await arrastrar('seva', -40)
    comprobar(r, 'fundir: escalones', await oida('Escalones'), String(await pad()))
    await arrastrar('entra', 40)
    await arrastrar('seva', 16)
    comprobar(r, 'fundir: fundido', await oida('Fundido'), String(await pad()))
    await arrastrar('seva', 40)
    comprobar(r, 'fundir: lodo, listo', (await oida('Lodo')) && (await listo()), String(await pad()))
    await foto('13.10-lodo')
    // S19: tres capas.
    await irAlPaso(3)
    await girar('volumen-2', 'ArrowUp', 7)
    comprobar(r, 'capas: con coro', await oida('Con coro'))
    await girar('volumen-3', 'ArrowUp', 6)
    comprobar(r, 'capas: las tres', await oida('Las tres'))
    await girar('volumen-2', 'ArrowUp', 8)
    comprobar(r, 'capas: de más, se avisa', (await page.locator('[data-capa="2"][data-sola]').count()) === 1)
    await foto('13.10-capas')
    await girar('volumen-2', 'ArrowDown', 15)
    comprobar(r, 'capas: con brillo, listo', (await oida('Con brillo')) && (await listo()))
    // S25: el LFO lento.
    await irAlPaso(4)
    await arrastrar('cresta', 11)
    comprobar(r, 'respirar: se nota, y cae justo en el compás', (await oida('Se nota')) && (await page.locator('[data-valor="hz"]').textContent()) === '2.4 s', await page.locator('[data-valor="hz"]').textContent())
    await arrastrar('cresta', 76)
    await page.locator('[data-zona-efecto="Respira"][data-oida]').waitFor({ timeout: 10000 }).catch(() => null)
    comprobar(r, 'respirar: respira, listo', (await oida('Respira')) && (await listo()), await page.locator('[data-valor="hz"]').textContent())
    await foto('13.10-respira')
  } else if (parte === 3) {
    // S36: explorar.
    await irAlPaso(6)
    await play()
    comprobar(r, 'canto: recta', await oida('Recta'))
    await nota(1)
    await nota(2)
    await nota(2)
    comprobar(r, 'canto: se desliza y tiembla, listo', (await oida('Se desliza')) && (await oida('Tiembla')) && (await listo()) && (await canto()) === '0120', await canto())
    await foto('13.10-canto')
    // S36: arreglar.
    await irAlPaso(8)
    await play()
    await nota(0)
    await comprobarBoton()
    const cortas = await estado('arreglar')
    await foto('13.10-tiembla-oro')
    for (const i of [1, 3, 4]) await nota(i)
    await comprobarBoton()
    comprobar(r, 'temblor: oro y luego bien', cortas === 'aviso-cortas' && (await estado('arreglar')) === 'bien', `${cortas} ${await canto()} ${await info()}`)
    // S37: el dedo.
    await irAlPaso(9)
    const tecla = await page.locator('[data-tecla="E5"]').boundingBox()
    const [x, y] = [tecla.x + tecla.width / 2, tecla.y + tecla.height * 0.85]
    await page.mouse.move(x, y)
    await page.mouse.down()
    comprobar(r, 'dedo: quieta', await oida('Quieta'))
    await page.mouse.move(x, y - 100, { steps: 8 })
    comprobar(r, 'dedo: arriba, y la tecla es la misma', (await oida('Sube el dedo')) && (await page.locator('[data-tecla="E5"][data-on]').count()) === 1)
    await foto('13.10-dedo')
    await page.mouse.move(x + tecla.width, y - 100, { steps: 4 })
    comprobar(r, 'dedo: a otra tecla, listo', (await oida('A otra tecla')) && (await page.locator('[data-tecla="F5"][data-on]').count()) === 1 && (await listo()))
    await page.mouse.up()
    await espera(200)
    comprobar(r, 'dedo: al soltar se apaga', (await page.locator('[data-tecla][data-on]').count()) === 0)
  } else {
    // S7: iguala el pad.
    await irAlPaso(5)
    await play()
    await espera(3300)
    await ab('tuyo')
    await espera(3300)
    await comprobarBoton()
    const oro = await estado('igualar')
    await foto('13.10-igualar-oro')
    await arrastrar('entra', 75, -40)
    await arrastrar('seva', 16)
    await comprobarBoton()
    comprobar(r, 'igualar: oro y luego igual', oro.startsWith('aviso-') && (await estado('igualar')) === 'bien', `${oro} ${await pad()} ${await info()}`)
    // S36: escribir.
    await irAlPaso(7)
    await play()
    await espera(5200)
    await comprobarBoton()
    comprobar(r, 'escribir: tres en oro', (await estado('canto-paso')) === 'aviso-3' && (await page.locator('[data-nota-canto][data-mal]').count()) === 3, await info())
    await foto('13.10-escribir-oro')
    for (const i of [1, 2, 2, 3]) await nota(i)
    await comprobarBoton()
    comprobar(r, 'escribir: ¡eso es!', (await estado('canto-paso')) === 'bien', `${await canto()} ${await info()}`)
    await boton().click()
    await espera(5600)
    await comprobarBoton()
    await comprobarBoton()
    comprobar(r, 'escribir: segunda ronda, al segundo error la respuesta en rojo', (await estado('canto-paso')) === 'rojo' && (await canto()) === '0210', `${await estado('canto-paso')} ${await canto()}`)
    // S35: que pase al frente.
    await irAlPaso(11)
    await play()
    await espera(2600)
    await comprobarBoton()
    const tapado = await estado('arreglar')
    await foto('13.10-frente-oro')
    await girar('brillo-pad', 'ArrowDown', 25)
    await girar('brillo-lead', 'ArrowUp', 32)
    await comprobarBoton()
    comprobar(r, 'frente: oro y luego bien', tapado === 'aviso-fondoClaro' && (await estado('arreglar')) === 'bien', `${tapado} ${await pad()} ${await info()}`)
    await foto('13.10-frente-bien')
    // Entrenar › Timbre, nivel 12.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 12, nivelMax: 12, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await foto('timbre-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-12')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 12: acertar enseña su línea', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-canto]').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-12-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
