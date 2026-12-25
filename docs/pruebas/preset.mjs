// Prueba la P3.13 «De la idea al preset» (propuesta aprobada: https://claude.ai/artifact/56m7L9MMSpFY8GSaGo8UNR) y el nivel 15 de Timbre, a
// 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, código de tu camino, cartas, macro, sonidos guardados y Timbre;
//  - audio (Tone.Offline): los 81 sonidos igual de fuertes y con brillos distintos; la perilla, del mismo volumen en todo su camino;
//  - los 16 pasos sin errores ni scroll de lado; S43, S44 y el preset que se guarda, jugados.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/preset.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro4)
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
const P = await import('../../src/theory/preset.js')
const M = await import('../../src/theory/macro.js')
const { SONIDOS, limpiarSonido } = await import('../../src/theory/sinte.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.13', codigoLeccion('13.13') === 'P3.13', codigoLeccion('13.13'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['13.13']?.requiere.join() === '13.10,14.7')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.13']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.13')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 O8 O2 S43 S43 S43 S44 S44 S3 L2 O2 O3 S43 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '1,2,4,5,7,10,11')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 13.13 entra', ORDEN.includes('13.13') && VERSIONES.at(-1) === ORDEN.length)

  // Las cartas y la macro.
  comprobar(r, 'retratos: todos empiezan mal y «una» se arregla con una carta', [4, 5].every((n) => pasos[n].objetivo.rondas.every((x) => (n === 5 ? P.distintas(x.meta, x.empieza).length === 1 : P.distintas(x.meta, x.empieza).length > 1))))
  const { rieles, solucion, avisos } = pasos[7].objetivo
  comprobar(r, 'perilla: empieza con las tres mal, la solución entra y todo aviso existe', P.rielesMal(rieles).join() === 'brillo,reverb,sucio' && !P.rielesMal(solucion).length && P.RIELES.every((q) => avisos[q]))
  const s = limpiarSonido({ ...SONIDOS[7], macro: { valor: 0, rieles: Object.keys(M.DESTINOS).slice(0, 3).map((que) => ({ que, de: 0.2, a: 0.8 })) } })
  comprobar(r, 'macro: cada destino queda donde dice', Object.entries(M.DESTINOS).every(([, d]) => [0, 0.3, 1].every((v) => Math.abs(d.en(d.pone({ ...s, lfo: { ...s.lfo, aTempo: false } }, v)) - v) < 0.01)))
  comprobar(r, 'macro: 0 y 100 llegan a sus orillas', [[0, 0.2], [1, 0.8]].every(([v, x]) => s.macro.rieles.every((q) => Math.abs(M.DESTINOS[q.que].en(M.girar(s, v)) - x) < 0.01)))
  comprobar(r, 'un sonido de antes queda seco y sin macro', SONIDOS.every((x) => {
    const { macro, espacio, ...viejo } = x
    return JSON.stringify(limpiarSonido(viejo)) === JSON.stringify(limpiarSonido(x)) && !M.conEspacio(limpiarSonido(viejo).espacio)
  }))
  const raro = limpiarSonido({ ...s, macro: { valor: 7, rieles: [{ que: 'toString' }, { que: 'eco', de: -1, a: 'x' }, { que: 'eco' }, null] }, espacio: { reverb: 9 } })
  comprobar(r, 'una macro rota se arregla sola', JSON.stringify([raro.macro, raro.espacio]) === '[{"valor":1,"rieles":[{"que":"eco","de":0,"a":1}]},{"reverb":1,"eco":0}]', JSON.stringify([raro.macro, raro.espacio]))

  // Timbre.
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: el 15 con la 13.13', m.niveles === 15 && m.requiereNivel[15] === '13.13' && m.elementosNuevos(15).length === 4)
  const salieron = new Set()
  const raros = []
  for (let dif = 1; dif <= 5; dif++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(15, { dificultad: dif }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const { que, antes, despues } = p.onda.partes
      const [a, b] = p.sonido.groove.filter((e) => e.inst).reduce((l, e) => (l.at(-1) === e.onda ? l : [...l, e.onda]), [])
      if (P.distintas(antes, despues).join() !== que || !new RegExp(que, 'i').test(p.item) || JSON.stringify(a) === JSON.stringify(b) || /undefined/.test(p.explicacion)) raros.push(p.item)
    }
  comprobar(r, 'Timbre 15: salen las cuatro y solo cambia una parte', !raros.length && salieron.size === 4, raros.join())
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const todas = P.valoresCarta('onda').flatMap((onda) => P.valoresCarta('forma').flatMap((forma) => P.valoresCarta('brillo').flatMap((brillo) => P.valoresCarta('mueve').map((mueve) => ({ onda, forma, brillo, mueve })))))
  /** Unos sonidos, uno tras otro (`seg` cada uno). Página nueva en cada render: los canales viven en el contexto de audio. */
  const medir = async (lista, seg, desde = 0) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ([lista, seg, desde]) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const { ponerCadena } = await import('/teoria-musical/src/audio/efectos.js')
        const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
        const buf = await Tone.Offline(() => {
          if (lista[0].efectos) ponerCadena(lista[0].efectos.melodia, { canal: 'melodia' })
          lista.forEach((s, k) => eventosSonido(s).forEach((e) => e.t < seg - 1 && notaOndaEn(e.nota, 0.02 + k * seg + e.t, e.duracion, e.velocidad, e.onda)))
        }, seg * lista.length)
        const sr = buf.sampleRate
        return lista.map((_, k) => {
          const d = buf.getChannelData(0).slice((k * seg + desde) * sr, (k + 1) * seg * sr)
          const es = []
          let [pico, cambio, suma] = [0, 0, 0]
          for (let i = 0; i + 1024 <= d.length; i += 1024) {
            let e = 0
            for (let j = i; j < i + 1024; j++) {
              e += d[j] ** 2
              pico = Math.max(pico, Math.abs(d[j]))
              if (j) cambio += (d[j] - d[j - 1]) ** 2
            }
            suma += e
            es.push(e / 1024)
          }
          es.sort((a, b) => b - a)
          const q = Math.ceil(es.length / 4)
          return { fuerte: Math.sqrt(es.slice(0, q).reduce((s, e) => s + e, 0) / q), pico, hz: (Math.sqrt(cambio / suma) * sr) / (2 * Math.PI) }
        })
      },
      [lista, seg, desde],
    )
  }
  const x = { uno: [], macro: [] }
  for (let i = 0; i < todas.length; i += 9) {
    const grupo = todas.slice(i, i + 9)
    const m = await medir(grupo.map((c) => P.frasePreset('melodia', P.ondaDe(c))), 2.2)
    x.uno.push(...grupo.map((c, k) => ({ ...c, ...m[k] })))
  }
  for (const v of [0, 0.25, 0.5, 0.75, 1]) x.macro.push((await medir([P.oirSonido(P.sonidoMacro(P.SUBE, v), 'pulso')], 5, 1.5))[0])
  if (process.env.VER) for (const f of P.valoresCarta('forma')) for (const m of P.valoresCarta('mueve')) console.log(f, m, x.uno.filter((s) => s.forma === f && s.mueve === m).map((s) => s.fuerte.toFixed(3)).join(' '))
  const db = (l) => 20 * Math.log10(Math.max(...l) / Math.min(...l))
  const fuertes = x.uno.map((s) => s.fuerte)
  comprobar(r, `los 81 suenan parejos: ${db(fuertes).toFixed(1)} dB entre el más fuerte y el más bajo`, db(fuertes) < 6, JSON.stringify(x.uno.toSorted((a, b) => a.fuerte - b.fuerte).filter((_, i) => i < 4 || i > 76)))
  comprobar(r, `ninguno se pasa del techo (${Math.max(...x.uno.map((s) => s.pico)).toFixed(2)})`, x.uno.every((s) => s.pico < 0.9))
  const claros = P.valoresCarta('brillo').map((b) => {
    const l = x.uno.filter((s) => s.brillo === b && s.mueve === 'quieto').map((s) => Math.round(s.hz))
    return [Math.min(...l), Math.max(...l)]
  })
  comprobar(r, `el brillo se distingue (Hz) ${JSON.stringify(claros)}`, x.uno.filter((s) => s.brillo !== 'claro' && s.mueve === 'quieto').every((s) => x.uno.find((o) => o.onda === s.onda && o.forma === s.forma && o.mueve === 'quieto' && o.brillo === (s.brillo === 'oscuro' ? 'medio' : 'claro')).hz > s.hz * 1.15))
  const m = x.macro.map((s) => s.fuerte)
  comprobar(r, `la perilla suena pareja: ${m.map((v) => v.toFixed(3))} · brillo ${x.macro.map((s) => Math.round(s.hz))}`, db(m) < 4 && x.macro.at(-1).hz > 2.5 * x.macro[0].hz)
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
  const preparar = async (progreso, { opciones = {}, oido = null, sinte = null } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, opciones, oido, sinte]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, ...opciones }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (oido) localStorage.setItem('teoria-musical:oido:v1', JSON.stringify(oido))
        if (sinte) localStorage.setItem('teoria-musical:sinte:v1', JSON.stringify(sinte))
      },
      [tema, progreso, opciones, oido, sinte],
    )
  }
  const irAlPaso = async (n, mas) => {
    await preparar({ lecciones: { '13.13': { paso: n } }, retos: {} }, mas)
    await page.goto(BASE + '#/leccion/13.13/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 9000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(350)
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).first().getAttribute(`data-${attr}`)
  const play = () => page.locator('[data-panel-play]').click()
  /** Toca cada carta hasta que diga lo que debe. */
  const armar = async (c) => {
    for (const [que, valor] of Object.entries(c))
      for (let i = 0; i < 3 && (await page.locator(`[data-carta="${que}"]`).getAttribute('data-valor')) !== valor; i++) {
        await page.locator(`[data-carta="${que}"]`).click()
        await espera(60)
      }
  }
  const girar = async (tecla) => {
    await page.locator('[data-macro]').press(tecla)
    await espera(100)
  }
  const manija = async (que, k, v) => {
    const riel = page.locator(`[data-riel="${que}"]`)
    const m = riel.locator(`[data-manija="${k}"]`)
    await m.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(120)
    const [b, via] = [await m.boundingBox(), await riel.locator('.h-11').boundingBox()]
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(via.x + v * via.width, b.y + b.height / 2, { steps: 6 })
    await page.mouse.up()
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.13-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(3)
    for (const que of P.PARTES_CARTA) {
      await page.locator(`[data-carta="${que}"]`).click()
      await espera(200)
    }
    comprobar(r, 'explorar: con las cuatro, listo', (await listo()) && /81/.test(await info()), await info())
    await foto('13.13-cartas')
    const { getLeccion } = await import('../../src/content/index.js')
    await irAlPaso(4)
    await play()
    const [una, dos] = getLeccion('13.13').pasos[4].objetivo.rondas
    await armar({ onda: 'campana' })
    await page.locator('[data-ab="original"]').click()
    await apretar()
    const oro = await page.locator('[data-marca="oro"]').count()
    comprobar(r, 'retrato: el primer error, en oro lo que falta', oro === 2 && (await estado('retrato')) === 'aviso', `${oro} ${await info()}`)
    await foto('13.13-retrato-oro')
    await armar(una.meta)
    await apretar()
    comprobar(r, 'retrato: ¡es ese!', (await estado('retrato')) === 'bien', await info())
    await foto('13.13-retrato-bien')
    await apretar()
    comprobar(r, 'retrato: la siguiente empieza en su lugar', (await estado('ronda')) === '1' && (await page.locator('[data-carta="onda"]').getAttribute('data-valor')) === dos.empieza.onda)
    await apretar()
    await apretar()
    comprobar(r, 'retrato: al segundo error, la respuesta en rojo', (await estado('retrato')) === 'rojo' && (await page.locator('[data-marca="mal"]').count()) === 4 && (await page.locator('[data-carta="mueve"]').getAttribute('data-valor')) === 'late', await info())
    await foto('13.13-retrato-rojo')
    await irAlPaso(5)
    await play()
    await page.locator('[data-carta="onda"]').click()
    await page.locator('[data-carta="forma"]').click()
    comprobar(r, 'una cosa a la vez: tocar otra carta regresa la de antes', (await page.locator('[data-carta="onda"]').getAttribute('data-valor')) === 'campana')
    await armar({ forma: 'lento' })
    await page.locator('[data-ab="original"]').click()
    await apretar()
    comprobar(r, 'una cosa a la vez: entra', (await estado('retrato')) === 'bien', await info())
  } else if (parte === 3) {
    await irAlPaso(6)
    await girar('Home')
    comprobar(r, 'perilla: en 0 (y girarla la enciende)', (await oida('0')) && (await page.locator('[data-riel="reverb"] [data-va]').getAttribute('data-va')) === '90')
    for (let i = 0; i < 10; i++) await girar('ArrowUp')
    comprobar(r, 'perilla: a la mitad', await oida('La mitad'), await estado('macro'))
    await girar('End')
    comprobar(r, 'perilla: en 100, listo', (await oida('100')) && (await listo()))
    await foto('13.13-perilla')
    await irAlPaso(7)
    await girar('Home')
    await espera(900)
    await girar('End')
    await espera(900)
    await apretar()
    const oro = await estado('macro-paso')
    await foto('13.13-cuenta-oro')
    await manija('brillo', 'de', 0.1)
    await manija('brillo', 'a', 0.95)
    // Cruzar una manija sobre la otra.
    await manija('reverb', 'a', 0.05)
    await manija('reverb', 'de', 0.9)
    await manija('sucio', 'a', 0.7)
    await apretar()
    comprobar(r, 'perilla: oro en las tres y luego se acerca', oro === 'aviso-brillo-reverb-sucio' && (await estado('macro-paso')) === 'bien', `${oro} ${await estado('macro-paso')} ${await info()}`)
    await foto('13.13-cuenta-bien')
    await irAlPaso(8)
    await play()
    comprobar(r, 'sin la reverb: con mucha', await oida('Con mucha'))
  } else {
    // Tu preset.
    const doce = Array.from({ length: 12 }, (_, i) => ({ ...SONIDOS[i], id: `mio-${i}`, nombre: `Mío ${i}` }))
    await irAlPaso(12)
    comprobar(r, 'preset: sin idea no sigue', await boton().isDisabled())
    await foto('13.13-preset-idea')
    await page.locator('[data-idea="Cueva"]').click()
    await apretar()
    await armar(P.cartas('campana lento oscuro quieto'))
    await play()
    await foto('13.13-preset-cartas')
    await apretar()
    await girar('End')
    await foto('13.13-preset-perilla')
    await apretar()
    await page.locator('[data-campo]').fill('Pad cueva lento')
    await foto('13.13-preset-nombre')
    await apretar()
    const guardado = await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:sinte:v1')))
    const mio = guardado?.mios?.[0]
    comprobar(r, 'preset: queda guardado con su nombre, su perilla y su espacio', mio?.nombre === 'Pad cueva lento' && mio.capas[0].fm?.r === 3.5 && mio.macro.rieles.length === 3 && mio.macro.valor === 1 && Math.abs(mio.espacio.reverb - 0.15) < 0.01 && guardado.actual.id === 'pluck', JSON.stringify(mio))
    comprobar(r, 'preset: lo guardado se lee igual', JSON.stringify(limpiarSonido(mio)) === JSON.stringify(mio))
    await foto('13.13-preset-listo')
    await page.goto(BASE + '#/sintetizador')
    comprobar(r, 'preset: sale entre los tuyos', await page.locator(`[data-sonido="${mio?.id}"]`).waitFor().then(() => true, () => false))
    // Con 12, se elige cuál se va.
    await irAlPaso(12, { sinte: { actual: SONIDOS[3], mios: doce, fondo: null } })
    await page.locator('[data-campo]').fill('Mi idea')
    for (let i = 0; i < 3; i++) await apretar()
    comprobar(r, 'preset: con 12, primero cuál reemplazar', await boton().isDisabled())
    await foto('13.13-preset-lleno')
    await page.locator('[data-reemplaza="mio-4"]').click()
    await apretar()
    const l = await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:sinte:v1')).mios.map((m) => m.nombre))
    comprobar(r, 'preset: reemplaza solo ese', l.length === 12 && l[4] === 'Mi idea' && l[3] === 'Mío 3', l.join())
    // Entrenar › Timbre, nivel 15.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 15, nivelMax: 15, ventana: [], ajustes: {} } } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 15: acertar enseña las dos cartas', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-partes]').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-15-respuesta')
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
