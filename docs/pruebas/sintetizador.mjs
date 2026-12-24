// Prueba el SINTETIZADOR (#/sintetizador; propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR):
//  - node: los sonidos, sus rangos, la frase en su octava, lo que se lee del dispositivo (roto o de más) y los dibujos;
//  - audio (Tone.Offline): los seis sin pasarse del techo, bajarle a una onda se oye y sumar no sube; y en vivo: la tecla suena
//    mientras el dedo está, se apaga al soltar y se calla con «Parar»;
//  - pantalla a 375 px: tarjetita con candado, pestañas, puntos y perillas, varios dedos, deslizar, computadora, guardar, cambiar,
//    guardar aparte, borrar, tope de 12 y recordar al volver.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/sintetizador.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1: 4 partes)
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
const S = await import('../../src/theory/sinte.js')

async function datos() {
  const r = (resultados.datos = {})
  const { herramientaAbierta } = await import('../../src/content/rutas.js')
  comprobar(r, 'se abre con la P3.4', !herramientaAbierta('sinte', { lecciones: {} }) && herramientaAbierta('sinte', { lecciones: { '13.4': { completada: true } } }))
  comprobar(r, 'los seis sonidos ya vienen limpios', S.SONIDOS.length === 6 && S.SONIDOS.every((s) => JSON.stringify(S.limpiarSonido(s)) === JSON.stringify(s)))
  const roto = S.limpiarSonido({ nombre: 'x'.repeat(50), capas: [{ forma: 'nada', octava: 9, nivel: 7, voces: 4, sep: -1 }], filtro: { corte: 1e9, tipo: 'z' }, env: { a: NaN, d: 99, s: 2 }, octava: 40 })
  comprobar(r, 'algo roto se arregla', roto.nombre.length === 20 && roto.capas.length === 3 && roto.capas[0].nivel === 1 && roto.capas[0].voces === 1 && roto.filtro.corte === 12000 && roto.env.d === 3 && roto.env.a === 0.005 && roto.octava === 5 && S.limpiarSonido(null) === null && S.limpiarSonido({}) === null)
  comprobar(r, 'la frase va en su octava', S.fraseSinte({ frase: 'melodia', octava: 2 }, {}).groove[0].nota === 'A2' && S.fraseSinte({ frase: 'acordes', octava: 4 }, {}).groove[0].nota.join() === 'A4,C5,E5')
  const organo = S.armonicosSuma(S.SONIDO.organo.capas)
  comprobar(r, 'armónicos del órgano: 1, 2 y 4', [0, 1, 3].every((i) => organo.barras[i] > 0.1) && organo.barras[2] === 0 && organo.hz === 220)
  comprobar(r, 'con una octava abajo, la nota más grave manda', S.armonicosSuma(S.SONIDO.bajo.capas).hz === 110)
  comprobar(r, 'todo apagado no truena', S.sumaOndas([0, 1, 2].map(() => ({ forma: 'seno', octava: 0, nivel: 0 }))).every((x) => x === 0) && S.ondaSinte({ ...S.SONIDO.pluck, capas: S.SONIDO.pluck.capas.map((c) => ({ ...c, nivel: 0 })) }).capas.length === 1)
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  let page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const render = async (notas, segundos = 3) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ notas, segundos }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const buf = await Tone.Offline(() => notas.forEach(([n, t, d, v]) => notaOndaEn(n, 0.05 + t, d, 0.6, v)), segundos, 2)
        const d = buf.getChannelData(0)
        const s = d.slice(Math.round(0.5 * buf.sampleRate), Math.round(1 * buf.sampleRate))
        return { pico: d.reduce((m, x) => Math.max(m, Math.abs(x)), 0), rms: Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length) }
      },
      { notas, segundos },
    )
  }
  const picos = {}
  for (const s of S.SONIDOS) {
    const onda = S.ondaSinte(s)
    const f = S.fraseSinte(s, onda)
    const paso = 60 / f.bpm / 4
    // La frase y, encima, cuatro teclas a la vez.
    const notas = [...f.groove.filter((e) => e.inicio * paso < 2.5).map((e) => [e.nota, e.inicio * paso, e.duracion * paso, onda]), ...['C', 'E', 'G', 'B'].map((n) => [`${n}${s.octava}`, 0.9, 1.4, onda])]
    picos[s.id] = +(await render(notas)).pico.toFixed(2)
  }
  comprobar(r, `sin pasarse del techo, con la frase y cuatro dedos ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98))
  const vacio = S.SONIDO.vacio
  const con = async (capas) => (await render([['A3', 0, 1.5, S.ondaSinte({ ...vacio, capas })]], 2)).rms
  const c = vacio.capas
  const sola = await con(c)
  const media = await con([{ ...c[0], nivel: 0.5 }, c[1], c[2]])
  const tres = await con(c.map(() => ({ ...c[0] })))
  comprobar(r, 'a la mitad se oye a la mitad; tres iguales no suben', Math.abs(media / sola - 0.5) < 0.03 && Math.abs(tres / sola - 1) < 0.03, [media / sola, tres / sola].join())
  // En vivo, en una página nueva: se mide la salida de verdad.
  page = await browser.newPage()
  page.on('pageerror', (e) => errores.push(String(e)))
  await page.addInitScript(() => {
    const viejo = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (d, ...x) {
      if (d instanceof AudioDestinationNode && this.context instanceof AudioContext) {
        window.__m ??= this.context.createAnalyser()
        viejo.call(this, window.__m)
      }
      return viejo.call(this, d, ...x)
    }
  })
  await page.goto(BASE + '#/sintetizador')
  await page.waitForSelector('[data-teclado]')
  await page.locator('[data-sonido="vacio"]').click()
  await espera(300)
  await page.locator('[data-panel-play]').click()
  await espera(400)
  const suena = () => page.evaluate(() => {
    if (!window.__m) return -1
    const b = new Float32Array(2048)
    window.__m.getFloatTimeDomainData(b)
    return Math.sqrt(b.reduce((a, x) => a + x * x, 0) / 2048)
  })
  const silencio = await suena()
  await page.locator('[data-teclado]').scrollIntoViewIfNeeded()
  const t = await page.locator('[data-tecla="G3"]').boundingBox()
  await page.mouse.move(t.x + t.width / 2, t.y + t.height - 12)
  await page.mouse.down()
  await espera(1500)
  const firme = await suena()
  await page.mouse.up()
  await espera(500)
  const despues = await suena()
  comprobar(r, 'la tecla suena mientras está el dedo y luego se calla', silencio < 0.001 && firme > 0.02 && despues >= 0 && despues < 0.001, [silencio, firme, despues].map((x) => x.toFixed(4)).join())
  await page.locator('[data-panel-play]').click()
  await espera(700)
  const frase = await suena()
  await page.locator('[data-panel-play]').click()
  await espera(400)
  comprobar(r, '«Reproducir» suena y «Parar» calla', frase > 0.01 && (await suena()) < 0.001, frase)
  // Un unísono con release largo no junta osciladores sin fin.
  const vivos = await page.evaluate(async () => {
    const o = await import('/teoria-musical/src/audio/ondas.js')
    const { ondaSinte, SONIDO } = await import('/teoria-musical/src/theory/sinte.js')
    const onda = ondaSinte({ ...SONIDO.pad, capas: SONIDO.pad.capas.map(() => ({ forma: 'sierra', octava: 0, nivel: 1, voces: 7, sep: 20 })), env: { a: 0.001, d: 1, s: 1, r: 4 } })
    let n = 0
    const crear = BaseAudioContext.prototype.createOscillator
    BaseAudioContext.prototype.createOscillator = function () {
      const x = crear.call(this)
      n++
      x.addEventListener('ended', () => n--)
      return x
    }
    for (let i = 0; i < 12; i++) {
      o.notaSostenida(`C${2 + (i % 4)}`, onda, 0.4).soltar()
      await new Promise((r) => setTimeout(r, 60))
    }
    await new Promise((r) => setTimeout(r, 150))
    o.callarOndas()
    return n
  })
  comprobar(r, 'con muchas voces, las viejas se apagan', vivos > 0 && vivos <= 120, vivos)
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

async function pantallas(tema, parte) {
  const r = (resultados[tema + parte] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(6000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const preparar = async (progreso, sinte = null) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso, sinte]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
        if (sinte) localStorage.setItem('teoria-musical:sinte:v1', JSON.stringify(sinte))
      },
      [tema, progreso, sinte],
    )
  }
  const HECHA = { lecciones: { '13.4': { completada: true } }, retos: {} }
  const abrir = async (sinte) => {
    await preparar(HECHA, sinte)
    await page.goto(BASE + '#/sintetizador')
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    await espera(500)
  }
  const guardado = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:sinte:v1')))
  const cabe = async (n) => comprobar(r, `${n}: sin scroll de lado`, (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)

  if (parte === 1) {
    await preparar({ lecciones: {}, retos: {} })
    await page.goto(BASE + '#/herramientas')
    await page.reload()
    await page.locator('[data-tarjeta-sinte="bloqueada"]').waitFor()
    comprobar(r, 'tarjetita con candado: «Termina la P3.4»', /P3\.4/.test(await page.locator('[data-tarjeta-sinte]').innerText()))
    await preparar(HECHA)
    await page.goto(BASE + '#/herramientas')
    await page.reload()
    await page.locator('[data-tarjeta-sinte="abierta"]').waitFor()
    await espera(700)
    await foto('sinte-herramientas')
    await page.locator('[data-tarjeta-sinte="abierta"]').click()
    comprobar(r, 'abierta, lleva al Sintetizador', await page.waitForSelector('[data-sintetizador]').then(() => true, () => false))
    await espera(600)
    await cabe('envolvente')
    comprobar(r, 'cabe casi en una pantalla', (await page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)) <= 760, await page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY))
    await foto('sinte-envolvente')
    // Elegir un sonido lo carga y lo toca.
    await page.locator('[data-sonido="pad"]').click()
    await espera(500)
    comprobar(r, 'tocar un sonido lo carga y suena, con sus teclas encendidas', (await page.locator('[data-sintetizador="pad"] [data-panel-play][aria-pressed="true"]').count()) === 1 && (await page.locator('[data-tecla][data-on]').count()) > 0)
    comprobar(r, 'el punto de oro recorre la nota', (await page.locator('[data-vivo]').evaluate((e) => e.style.opacity)) === '1')
    // Arrastrar A y girar una perilla.
    const a0 = (await guardado()).actual.env.a
    const p = await page.locator('[data-punto-env="a"] circle').boundingBox()
    await page.mouse.move(p.x + 12, p.y + 12)
    await page.mouse.down()
    await page.mouse.move(p.x - 30, p.y + 12, { steps: 5 })
    await page.mouse.up()
    const a1 = (await guardado()).actual.env.a
    await page.locator('[data-perilla="r"] [role="slider"]').focus()
    await page.keyboard.press('ArrowDown')
    comprobar(r, 'el punto y la perilla mueven lo mismo', a1 < a0 && (await guardado()).actual.env.r < 2 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, `${a0} ${a1}`)
    // Filtro.
    await page.locator('[data-pestana="filtro"]').click()
    await espera(250)
    await cabe('filtro')
    const f = await page.locator('[data-punto]').boundingBox()
    await page.mouse.click(f.x + f.width * 0.35, f.y + f.height * 0.3)
    const fil = (await guardado()).actual.filtro
    comprobar(r, 'filtro: un punto, corte y resonancia', fil.corte > 300 && fil.corte < 700 && fil.reso > 0.5, JSON.stringify(fil))
    await page.locator('[data-tipo-filtro="altos"]').click()
    await page.locator('[data-pend="24"]').click()
    comprobar(r, 'filtro: tipo y pendiente', (await page.locator('[data-filtro="altos"]').count()) === 1 && (await guardado()).actual.filtro.pend === 24)
    await foto('sinte-filtro')
    // Onda.
    await page.locator('[data-pestana="onda"]').click()
    await espera(250)
    await cabe('onda')
    const antes = await page.locator('[data-suma] path').getAttribute('d')
    await page.locator('[data-capa="1"]').click()
    await page.locator('[data-forma="cuadrada"]').click()
    await page.locator('[data-perilla="octava"] [role="slider"]').focus()
    await page.keyboard.press('ArrowUp')
    const capa = (await guardado()).actual.capas[1]
    comprobar(r, 'onda: tocar la 2 la prende; forma y octava', capa.nivel > 0.5 && capa.forma === 'cuadrada' && capa.octava === 1 && antes !== (await page.locator('[data-suma] path').getAttribute('d')), JSON.stringify(capa))
    await foto('sinte-onda')
    await page.locator('[data-perilla="nivel"] [role="slider"]').focus()
    await page.keyboard.press('Home')
    comprobar(r, 'onda: con el volumen en 0 se apaga', /\+ Onda 2/.test(await page.locator('[data-capa="1"]').innerText()))
  } else {
    await abrir()
    // Varios dedos (eventos táctiles de verdad) y deslizar.
    const cdp = await page.context().newCDPSession(page)
    const en = async (n) => {
      const c = await page.locator(`[data-tecla="${n}"]`).boundingBox()
      return { x: c.x + c.width / 2, y: c.y + c.height - (n.includes('#') ? 20 : 12) }
    }
    const encendidas = () => page.locator('[data-tecla][data-on]').evaluateAll((l) => l.map((e) => e.dataset.tecla).sort().join())
    await page.locator('[data-teclado]').scrollIntoViewIfNeeded()
    const [c, e, g, fa] = [await en('C4'), await en('E4'), await en('G4'), await en('F#4')]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...c, id: 1 }, { ...e, id: 2 }, { ...g, id: 3 }] })
    await espera(120)
    const acorde = await encendidas()
    await foto('sinte-acorde')
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...c, id: 1 }, { ...e, id: 2 }, { ...fa, id: 3 }] })
    await espera(120)
    const movido = await encendidas()
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await espera(120)
    comprobar(r, 'tres dedos, deslizar a una negra y soltar', acorde === 'C4,E4,G4' && movido === 'C4,E4,F#4' && (await encendidas()) === '', `${acorde} · ${movido} · ${await encendidas()}`)
    await page.keyboard.down('z')
    await page.keyboard.down('d')
    const teclas = await encendidas()
    await page.keyboard.up('z')
    await page.keyboard.up('d')
    comprobar(r, 'con el teclado de la computadora', teclas === 'C4,D#4' && (await encendidas()) === '', teclas)
    await page.locator('[data-octava-mas]').click()
    comprobar(r, 'la octava sube el teclado', (await page.locator('[data-tecla="C6"]').count()) === 1 && (await page.locator('[data-octava-mas]').isDisabled()))
    await page.locator('[data-panel-play]').click()
    await espera(200)
    await page.locator('[data-frase="acordes"]').click()
    await espera(700)
    comprobar(r, 'cambiar a acordes no para', (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1 && (await encendidas()).split(',').length >= 2, await encendidas())
    await page.locator('[data-panel-play]').click()
    // Guardar.
    await page.locator('[data-guardar]').click()
    await espera(500)
    await foto('sinte-guardar')
    comprobar(r, 'guardar: propone un nombre', (await page.locator('[data-nombre-sonido]').inputValue()) === 'Mi sonido 1')
    await page.locator('[data-nombre-sonido]').fill('Campana zm')
    comprobar(r, 'escribir el nombre no toca el teclado', (await encendidas()) === '')
    await page.locator('[data-guardar-listo]').click()
    await espera(500)
    let d = await guardado()
    comprobar(r, 'guardar: queda en la fila y elegido', d.mios.length === 1 && d.mios[0].nombre === 'Campana zm' && (await page.locator('[data-sonido][aria-pressed="true"]').innerText()).includes('Campana zm'))
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'al volver, ahí sigue', (await page.locator('[data-sonido][aria-pressed="true"]').innerText()).includes('Campana zm') && (await page.locator('[data-octava]').getAttribute('data-octava')) === '5')
    await page.locator('[data-perilla="s"] [role="slider"]').focus()
    await page.keyboard.press('End')
    await page.locator('[data-guardar]').click()
    await page.locator('[data-nombre-sonido]').fill('Órgano mío')
    await page.locator('[data-guardar-listo]').click()
    await espera(400)
    d = await guardado()
    comprobar(r, 'tuyo: se cambia y se renombra', d.mios.length === 1 && d.mios[0].nombre === 'Órgano mío' && d.mios[0].env.s === 1)
    await page.locator('[data-guardar]').click()
    await espera(500)
    await foto('sinte-tuyo')
    await page.locator('[data-guardar-nuevo]').click()
    await espera(400)
    comprobar(r, 'tuyo: guardar aparte', (await guardado()).mios.length === 2)
    await page.locator('[data-guardar]').click()
    await page.locator('[data-borrar]').click()
    comprobar(r, 'borrar pide confirmar', (await guardado()).mios.length === 2 && /Sí, borrar/.test(await page.locator('[data-borrar]').innerText()))
    await page.locator('[data-borrar]').click()
    await espera(400)
    d = await guardado()
    comprobar(r, 'borrar: se va y lo que suena se queda como estaba', d.mios.length === 1 && d.actual.env.s === 1)
    const lleno = Array.from({ length: 12 }, (_, i) => ({ ...S.SONIDO.pluck, id: `m${i}`, nombre: `S${i}` }))
    await abrir({ actual: S.SONIDO.pluck, mios: lleno })
    await page.locator('[data-guardar]').click()
    await espera(400)
    comprobar(r, 'con 12, no cabe otro y lo dice', (await page.locator('[data-guardar-listo]').isDisabled()) && /Ya tienes 12/.test(await page.locator('[data-forma-guardar]').innerText()))
    // El final de la lección lleva directo.
    await preparar({ lecciones: { '13.4': { paso: 15 } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.4/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
    for (let i = 0; i < 4 && !(await page.locator('[data-abrir-sinte]').count()); i++) {
      await page.locator('[data-boton-accion] button').first().click({ timeout: 2000 }).catch(() => null)
      await espera(600)
    }
    comprobar(r, 'al terminar la lección: «Abrir el Sintetizador»', (await page.locator('[data-abrir-sinte]').count()) === 1)
    await foto('sinte-final')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
