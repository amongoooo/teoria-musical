// Prueba la P3.4 «La envolvente (ADSR)» (propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR) y el nivel 6 de
// Timbre, a 375 px en claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos (L24, S22), código de tu camino y las cuentas de theory/envolvente.js;
//  - audio (Tone.Offline): el volumen que suena = el que se dibuja (también soltando a medio ataque), el clic del bajo y que se
//    quita, sin pasarse del techo; y una tecla sostenida de verdad;
//  - los 16 pasos sin errores ni scroll de lado; L24; S22 (zonas, igualar, arreglar: oro, verde y rojo); dibujos como opciones.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/envolvente.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1: 6 partes, claro1…oscuro3; en paralelo, de 3 en 3)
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
const E = await import('../../src/theory/envolvente.js')

async function datos() {
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P3.4', codigoLeccion('13.4') === 'P3.4', codigoLeccion('13.4'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 13.3 y 14.6', CATALOGO['13.4']?.requiere.join() === '13.3,14.6')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['13.4']?.length === 3)
  const { codigoPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const { pasos } = getLeccion('13.4')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L24 S22 S22 S22 O2 O2 S7 S22 S22 S22 O6 S22 L5 L1 X1', codigos)
  comprobar(r, 'puntúan igualar y arreglar; el dedo y explorar no', [1, 2, 3, 4, 8].every((i) => !puedeFallar(pasos[i])) && [7, 9, 10, 12].every((i) => puedeFallar(pasos[i])))
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 13.4', ORDEN.includes('13.4') && VERSIONES.at(-1) === ORDEN.length)
  const env = { a: 0.1, d: 0.5, s: 0.4, r: 1 }
  comprobar(r, 'la curva: a medio ataque 50 %, arriba 100 %, luego el sustain y al final nada', E.nivelEnv(env, 0.05) === 0.5 && E.nivelEnv(env, 0.1) === 1 && Math.abs(E.nivelEnv(env, 0.7) - 0.4) < 0.01 && E.nivelNota(env, 2.1, 1) < 0.004)
  comprobar(r, 'las perillas van y vienen', ['a', 'd', 's', 'r'].every((k) => Math.abs(E.dePerilla(k, E.enPerilla(k, env[k])) - env[k]) < 1e-9))
  comprobar(r, 'textos', [E.textoEnv('a', 0.001), E.textoEnv('d', 0.352), E.textoEnv('r', 1.24), E.textoEnv('s', 0.8)].join() === '1 ms,350 ms,1.2 s,80 %')
  comprobar(r, 'igualar: hacia dónde', E.fallaIgualar({ ...env, a: 0.005 }, env, ['a']) === 'aEntra' && E.fallaIgualar({ ...env, d: 2 }, env, ['d', 's']) === 'dRapido' && E.fallaIgualar({ ...env, s: 0.9 }, env, ['d', 's']) === 'sBajo' && E.fallaIgualar({ ...env, r: 0.1 }, env, ['r']) === 'rLargo' && E.fallaIgualar({ ...env, d: 0.6, s: 0.5 }, env, ['d', 's']) === null)
  comprobar(r, 'igualar: empiezan mal', pasos[7].objetivo.rondas.every((x) => E.fallaIgualar({ ...x.env, ...x.inicial }, x.env, x.partes)))
  const arreglos = [9, 10, 12].map((i) => pasos[i].objetivo)
  comprobar(r, 'arreglos: empiezan mal, la solución pasa y todo aviso tiene su texto', arreglos.every((o) => o.avisos[E.FALLAS[o.falla](o.env)] && E.FALLAS[o.falla]({ ...o.env, ...o.solucion }) === null) && E.FALLAS.enciman({ r: 0.1 }) === 'hueco' && ['entra', 'sostiene', 'cola', 'corta'].every((k) => arreglos[2].avisos[k]))
  const inicio = [2, 3, 4, 8].map((i) => pasos[i].objetivo)
  comprobar(r, 'explorar: las zonas caen dentro de lo que se puede arrastrar', inicio.every((o) => o.zonas.every((z) => ['a', 'd', 'r'].every((k) => !z[k] || (z[k][1] >= E.RANGO_ENV[k][0] && z[k][0] <= E.RANGO_ENV[k][1])))))

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  comprobar(r, 'Timbre: 6 niveles, el 6 con la 13.4', m.niveles === 6 && m.requiereNivel[6] === '13.4')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 40; k++) {
      const p = m.generar(6, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      if (!m.opciones(6).some((o) => o.id === p.item) || !p.onda.env || /undefined|NaN/.test(p.explicacion)) raros.push(d)
    }
  comprobar(r, 'Timbre 6: todas las respuestas salen', raros.length === 0 && salieron.size === 4, raros.join())
  comprobar(r, 'Timbre: lo nuevo del nivel 6', m.elementosNuevos(6).join() === 'corto,sostiene,lento,cola')
}

async function audio() {
  const r = (resultados.audio = {})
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
  /** El volumen alrededor de `t` (rms de dos ciclos de La3). */
  const nivel = ({ sr, d }, t) => {
    const n = Math.round((2 / 220) * sr)
    const i = Math.round((0.05 + t) * sr)
    const s = d.slice(i - n / 2, i + n / 2)
    return Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length)
  }
  // Un seno sin filtro: su volumen es la envolvente.
  const seno = (env, duracion) => ({ notas: ['A3'], modo: 'acorde', duracion, onda: { forma: 'seno', env } })
  const arriba = nivel(await render(seno({ a: 0.005, d: 0.1, s: 1, r: 0.05 }, 1)), 0.5)
  const lejos = {}
  for (const [k, env, dura] of [
    ['pluck', { a: 0.003, d: 0.4, s: 0, r: 0.2 }, 0.8],
    ['pad', { a: 0.5, d: 0.6, s: 0.6, r: 1 }, 1.3],
    ['soltada a medio ataque', { a: 0.8, d: 0.6, s: 0.6, r: 0.6 }, 0.4],
    ['soltada a medio decay', { a: 0.02, d: 1.5, s: 0.2, r: 0.8 }, 0.4],
  ]) {
    const s = await render(seno(env, dura))
    lejos[k] = +Math.max(...Array.from({ length: 22 }, (_, i) => 0.06 + i * 0.1).map((t) => Math.abs(nivel(s, t) / arriba - E.nivelNota(env, t, dura)))).toFixed(3)
  }
  comprobar(r, `suena lo que se dibuja (diferencia máxima, 0–1) ${JSON.stringify(lejos)}`, Object.values(lejos).every((x) => x < 0.03))
  // El clic: brillo (arriba de 2 kHz) en los primeros 12 ms y al soltar.
  const golpeteo = ({ d, sr }, t) => {
    const i = Math.round((0.05 + t) * sr)
    const x = d.slice(i - 96, i + Math.round(0.012 * sr))
    let e = 0
    for (let k = 2; k < x.length; k++) e = Math.max(e, Math.abs(x[k] - 2 * x[k - 1] + x[k - 2]))
    return e
  }
  const bajo = async (a, rel) => render({ notas: ['A2'], modo: 'acorde', duracion: 0.5, onda: E.bajoClic({ a, d: 0.3, s: 1, r: rel }) }, 1)
  const [mal, bien] = [await bajo(0.001, 0.005), await bajo(0.01, 0.06)]
  comprobar(r, 'el clic se oye y se quita (al entrar y al soltar)', golpeteo(mal, 0) > 6 * golpeteo(bien, 0) && golpeteo(mal, 0.5) > 3 * golpeteo(bien, 0.5), [mal, bien].flatMap((s) => [golpeteo(s, 0), golpeteo(s, 0.5)]).map((x) => x.toFixed(5)).join())
  // Techo.
  const { getLeccion } = await import('../../src/content/index.js')
  const { pasos } = getLeccion('13.4')
  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('timbre')
  const lista = [
    ...pasos[0].sonidos, ...pasos[5].rondas.flatMap((x) => x.sonidos), ...pasos[11].rondas[0].parejas.map((x) => x.sonido),
    E.loopEnv('acordes', E.conEnv(pasos[10].objetivo.env), { vueltas: 2 }), E.loopEnv('rebote', E.conEnv(pasos[12].objetivo.env), { beat: true, vueltas: 2 }), E.loopEnv('rebote', E.conEnv({ ...pasos[12].objetivo.env, s: 1, r: 4 }), { beat: true, vueltas: 3 }),
    ...[1, 4, 5].map((d) => m.generar(6, { dificultad: d }, null, { items: {}, nuevos: [] }).sonidoDe('cola')),
  ]
  const picos = []
  for (const s of lista) picos.push((await render(s, 5)).d.reduce((a, x) => Math.max(a, Math.abs(x)), 0))
  comprobar(r, 'sin pasarse del techo', picos.every((p) => p < 0.98), picos.map((p) => p.toFixed(2)).join())
  // Los cuatro de Timbre no se confunden: arriba, a la mitad y después de soltar.
  const perfil = {}
  for (const id of ['corto', 'sostiene', 'lento', 'cola']) {
    const s = await render(m.generar(6, { dificultad: 1 }, null, { items: {}, nuevos: [] }).sonidoDe(id), 2.5)
    const tope = nivel(await render(E.notaEnv({ a: 0.005, d: 0.05, s: 1, r: 0.05 }), 2), 0.5)
    perfil[id] = [0.05, 0.7, 1.15].map((t) => Math.round((nivel(s, t) / tope) * 100))
  }
  comprobar(r, `Timbre 6: entra / se queda / se va ${JSON.stringify(perfil)}`, perfil.corto[1] < 5 && perfil.sostiene[1] > 90 && perfil.sostiene[2] < 3 && perfil.lento[0] < 25 && perfil.lento[1] > 90 && perfil.cola[2] > 25)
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
    await preparar({ lecciones: { '13.4': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.4/guiada')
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
  const env = async () => {
    const [a, d, s, rel] = (await page.locator('[data-dibujo-onda="envolvente"]').first().getAttribute('data-env')).split(',').map(Number)
    return { a, d, s, r: rel }
  }
  /** Arrastra un punto hasta un valor: { a }, { d, s } o { r }. Se acerca en dos jalones (el dibujo se acomoda al arrastrar). */
  const arrastrar = async (id, meta) => {
    const t = page.locator(`[data-punto-env="${id}"]`)
    await t.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const caja = await page.locator('svg[data-env]').first().boundingBox()
    const px = caja.width / 300
    const ANCHO = { a: 0.25, d: 0.22, r: 0.26 }
    for (let vez = 0; vez < 2; vez++) {
      const c = await t.locator('circle').boundingBox()
      const ahora = await env()
      const x0 = c.x + c.width / 2
      const y0 = c.y + c.height / 2
      const dx = meta[id] === undefined ? 0 : (E.enPerilla(id, meta[id]) - E.enPerilla(id, ahora[id])) * 268 * ANCHO[id] * px
      const dy = meta.s === undefined ? 0 : (ahora.s - meta.s) * 116 * px
      if (Math.abs(dx) + Math.abs(dy) < 0.5) break
      await page.mouse.move(x0, y0)
      await page.mouse.down()
      await page.mouse.move(x0 + dx, y0 + dy, { steps: 5 })
      await page.mouse.up()
    }
  }
  const estado = (attr) => page.locator(`[data-${attr}]`).getAttribute(`data-${attr}`)

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`13.4-paso-${String(n).padStart(2, '0')}`)
    }
    await irAlPaso(0)
    comprobar(r, 'tres sonidos: tres envolventes dibujadas', (await page.locator('[data-dibujo-onda="envolvente"]').count()) === 3)
    // L24.
    await irAlPaso(1)
    const tecla = page.locator('[data-tecla-grande]')
    const c = await tecla.boundingBox()
    await page.mouse.move(c.x + 60, c.y + 40)
    await page.mouse.down()
    await espera(150)
    const partes = [await page.locator('[data-dedo]').getAttribute('data-parte')]
    await page.mouse.up()
    comprobar(r, 'L24: el toque corto cuenta', await oida('Corto'))
    comprobar(r, 'L24: con uno solo no basta', await boton().isDisabled())
    await espera(300)
    await page.mouse.down()
    await espera(500)
    partes.push(await page.locator('[data-dedo]').getAttribute('data-parte'))
    await foto('13.4-dedo')
    await espera(1100)
    partes.push(await page.locator('[data-dedo]').getAttribute('data-parte'))
    const vivo = Number(await page.locator('[data-vivo]').evaluate((e) => e.style.opacity))
    await page.mouse.up()
    await espera(200)
    partes.push(await page.locator('[data-dedo]').getAttribute('data-parte'))
    comprobar(r, 'L24: ataque, decay, sustain y release se encienden, con su punto', partes.join() === 'a,d,s,r' && vivo === 1, partes.join())
    comprobar(r, 'L24: el largo lo termina', (await oida('Largo')) && (await listo()) && /Tu dedo manda/.test(await info()))
    await espera(1100)
    comprobar(r, 'L24: al apagarse, el punto se va', (await page.locator('[data-vivo]').evaluate((e) => e.style.opacity)) === '0')
  } else if (parte === 2) {
    // S22 explorar.
    await irAlPaso(2)
    await arrastrar('a', { a: 0.001 })
    comprobar(r, 'ataque: arrastrar lo enciende; Golpe', (await oida('Golpe')) && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, JSON.stringify(await env()))
    await arrastrar('a', { a: 0.1 })
    comprobar(r, 'ataque: Suave', await oida('Suave'), JSON.stringify(await env()))
    await arrastrar('a', { a: 1 })
    comprobar(r, 'ataque: Entra flotando, y listo', (await oida('Entra flotando')) && (await listo()))
    await foto('13.4-ataque')
    const antes = await env()
    await page.locator('[data-punto-env="a"]').focus()
    await page.keyboard.press('ArrowLeft')
    comprobar(r, 'ataque: también con el teclado, y solo se mueve él', (await env()).a < antes.a && (await env()).d === antes.d)
    await irAlPaso(3)
    await arrastrar('d', { d: 0.2, s: 0 })
    comprobar(r, 'decay y sustain: Pluck', await oida('Pluck'), JSON.stringify(await env()))
    await arrastrar('d', { s: 0.5 })
    comprobar(r, 'decay y sustain: Con cuerpo', await oida('Con cuerpo'), JSON.stringify(await env()))
    await arrastrar('d', { s: 1 })
    comprobar(r, 'decay y sustain: Órgano, y listo', (await oida('Órgano')) && (await listo()), JSON.stringify(await env()))
    await foto('13.4-sustain')
    await irAlPaso(4)
    await arrastrar('r', { r: 0.02 })
    comprobar(r, 'release: Cortado', await oida('Cortado'))
    await arrastrar('r', { r: 0.3 })
    comprobar(r, 'release: Natural', await oida('Natural'))
    await arrastrar('r', { r: 2.5 })
    comprobar(r, 'release: Se queda flotando, y listo', (await oida('Se queda flotando')) && (await listo()))
    await foto('13.4-release')
    // El clic.
    await irAlPaso(8)
    await page.locator('[data-panel-play]').click()
    comprobar(r, 'clic: así empieza', await oida('Con clic'))
    await arrastrar('a', { a: 0.01 })
    await arrastrar('r', { r: 0.06 })
    comprobar(r, 'clic: Limpio con las dos', await oida('Limpio'), JSON.stringify(await env()))
    await arrastrar('a', { a: 0.4 })
    comprobar(r, 'clic: Ya no pega, y listo', (await oida('Ya no pega')) && (await listo()))
    await foto('13.4-clic')
  } else {
    // Preguntas: la respuesta trae el dibujo.
    await irAlPaso(5)
    await page.locator('button[aria-pressed]:not([data-boton-bandera])', { hasText: 'El ataque' }).click()
    await boton().click()
    await espera(400)
    comprobar(r, '¿qué cambió?: la respuesta enseña la envolvente', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda="envolvente"]').count()) === 1, await info())
    await irAlPaso(6)
    comprobar(r, 'dibujos: tres opciones, sin decir su nombre', (await page.locator('[data-opcion-dibujo] [data-dibujo-onda="envolvente"]').count()) === 3 && !/Entra lento/.test(await page.locator('main').innerText()) && (await page.locator('[data-opcion-dibujo]').evaluateAll((l) => l.every((e) => /^Dibujo \d$/.test(e.getAttribute('aria-label'))))))
    await page.locator('[data-opcion-dibujo="Se sostiene"]').click()
    await boton().click()
    await espera(400)
    comprobar(r, 'dibujos: el primer fallo, en oro', /principio/.test(await info()), await info())
    await foto('13.4-dibujos-oro')
    await page.locator('[data-opcion-dibujo="Entra lento"]').click()
    await boton().click()
    await espera(500)
    comprobar(r, 'dibujos: bien, y salen los nombres', /Correcto|poco a poco/.test(await info()) && /Entra lento/.test(await page.locator('main').innerText()), await info())
    await foto('13.4-dibujos-bien')
    // S7.
    await irAlPaso(7)
    await oir('original')
    comprobar(r, 'igualar: del original no se ve nada', (await page.locator('[data-valor="a"]').textContent()) === '?' && !(await page.locator('[data-punto-env]').count()) && (await boton().isDisabled()))
    await foto('13.4-original')
    await oir('tuyo')
    await comprobarBoton()
    comprobar(r, 'igualar: «entra más despacio» en oro', (await estado('igualar')) === 'aviso-aEntra' && /más despacio/.test(await info()), await info())
    await arrastrar('a', { a: 0.3 })
    await comprobarBoton()
    comprobar(r, 'igualar: ¡Igual!', (await estado('igualar')) === 'bien' && /300 ms/.test(await info()), await info())
    await foto('13.4-igualar-bien')
    await boton().click()
    await espera(400)
    await oir('original')
    await oir('tuyo')
    await comprobarBoton()
    const oro = await estado('igualar')
    await boton().click()
    await espera(300)
    comprobar(r, 'igualar, ronda 2: dos fallos = rojo en su sitio', /^aviso-[ds]/.test(oro) && (await estado('igualar')) === 'rojo' && (await env()).s === 0.15, `${oro} ${await info()}`)
    // Arreglar.
    await irAlPaso(9)
    await page.locator('[data-panel-play]').click()
    await comprobarBoton()
    comprobar(r, 'nunca llega: en oro', (await estado('arreglar')) === 'aviso-llega', await info())
    await arrastrar('a', { a: 0.01 })
    await comprobarBoton()
    comprobar(r, 'nunca llega: bien', (await estado('arreglar')) === 'bien', await info())
    await irAlPaso(10)
    await arrastrar('r', { r: 0.03 })
    await comprobarBoton()
    const hueco = await estado('arreglar')
    await boton().click()
    await espera(300)
    comprobar(r, 'se enciman: de más = hueco y luego rojo, con lo tuyo detrás', hueco === 'aviso-hueco' && (await estado('arreglar')) === 'rojo' && (await env()).r === 0.5, hueco)
    await foto('13.4-enciman-rojo')
    await irAlPaso(12)
    await arrastrar('a', { a: 0.003 })
    await comprobarBoton()
    const sostiene = await estado('arreglar')
    await foto('13.4-pluck-oro')
    await arrastrar('d', { d: 0.3, s: 0 })
    await arrastrar('r', { r: 0.2 })
    await comprobarBoton()
    comprobar(r, 'pluck: falta soltarlo, y luego los tres puntos = bien', sostiene === 'aviso-sostiene' && (await estado('arreglar')) === 'bien', `${sostiene} ${JSON.stringify(await env())} ${await info()}`)
    await foto('13.4-pluck-bien')

    // Entrenar › Timbre, nivel 6.
    await preparar({ lecciones: { '13.1': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { timbre: { v: 2, nivel: 6, nivelMax: 6, ventana: [], ajustes: {} } } })
    await page.goto(BASE + '#/oido/timbre')
    await page.reload()
    await espera(900)
    await foto('timbre-6-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    await foto('timbre-6')
    await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(500)
    comprobar(r, 'Timbre 6: acertar enseña la envolvente', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-onda="envolvente"]').count()) === 1, `${buena} ${await info()}`)
    await foto('timbre-6-respuesta')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 200)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
