// Prueba la P2.8 «Delay» (propuesta aprobada: https://claude.ai/artifact/UgwsnPRH7MQAkPDK5azrcZ) y el nivel 6 de la práctica
// Espacio, a 375 px en claro y oscuro:
//  - node: código P2.8, catálogo, banco, 16 pasos y sus códigos (S11, S12), código de tu camino; las cuentas (ms, pasos) y
//    el nivel 6 (se abre con la 14.8);
//  - audio (Tone.Offline, en el servidor de desarrollo): los ecos caen a su tiempo y a su altura, el feedback alto no
//    crece, ping-pong izquierda-derecha, cada eco más oscuro, el Mix no cambia el volumen y el envío abre UNA sílaba;
//  - los 16 pasos se ven, sin errores ni scroll de lado; Tiempo; S11 bien, en oro y en rojo; S7 de figura en figura; S12 en
//    oro y listo; «Solo ecos»;
//  - Entrenar: el nivel 6 cerrado sin la P2.8 y, abierto, enseña los ecos en la respuesta.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/delay.mjs [carpeta-de-capturas]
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

// ——— Datos y cuentas (node) ———
{
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.8', codigoLeccion('14.8') === 'P2.8', codigoLeccion('14.8'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 14.1 y 14.2', CATALOGO['14.8']?.requiere.join() === '14.1,14.2')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas', banco['14.8']?.length === 3)
  const leccion = getLeccion('14.8')
  const { CATALOGO: todas } = await import('../../src/content/catalogo.js')
  // `sonido` en vez de `sonidos` deja la pregunta sin botón para escuchar (pasó en la P2.7).
  const mudas = Object.keys(todas).flatMap((id) => (getLeccion(id)?.pasos ?? []).flatMap((p, i) => (p.tipo === 'elegir' && p.rondas.some((x) => x.sonido) ? [`${id}/${i}`] : [])))
  comprobar(r, 'ninguna pregunta de ninguna lección con `sonido` suelto', mudas.length === 0, mudas.join(' '))
  const { codigoPaso, puedeFallar, soloRonda } = await import('../../src/content/actividad.js')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 S3 S3 L2 L2 O3 S11 O2 L2 S7 S3 S12 O2 L2 L1 X1', codigos)
  comprobar(r, 'S11 se puede fallar (bandera y repaso)', puedeFallar(leccion.pasos[6]) && soloRonda(leccion.pasos[6], 2).rondas[0].figura === 'puntillo')
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 14.8', ORDEN.includes('14.8') && VERSIONES.at(-1) === ORDEN.length)

  const { ecosDe, pasosEco, tiempoEco } = await import('../../src/theory/ecos.js')
  const ms = (f, bpm) => Math.round(tiempoEco(f, bpm) * 1000)
  comprobar(r, 'la cuenta a 90', [ms('negra', 90), ms('puntillo', 90), ms('corchea', 90), ms('semicorchea', 90)].join() === '667,500,333,167')
  comprobar(r, 'negra a 120 y corchea a 150', ms('negra', 120) === 500 && ms('corchea', 150) === 200)
  comprobar(r, 'pasos de cada eco', [pasosEco('negra'), pasosEco('corchea'), pasosEco('puntillo')].join('|') === '5,9,13|3,5,7|4,7,10')
  const e = ecosDe({ tiempo: 0.5, feedback: 0.5 })
  comprobar(r, 'dibujo: alturas por el feedback', e.length === 5 && e[2].alto === 0.25 && Math.abs(e[1].paso - 6) < 1e-9, JSON.stringify(e))
  comprobar(r, 'dibujo: sin feedback, un solo eco', ecosDe({ tiempo: 0.1, feedback: 0 }).length === 1)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('espacio')
  comprobar(r, 'Espacio: 7 niveles, el 6 con la 14.8', m.niveles === 7 && m.requiereNivel[6] === '14.8')
  const raros = []
  const salieron = new Set()
  for (let d = 1; d <= 5; d++)
    for (let k = 0; k < 30; k++) {
      const p = m.generar(6, { dificultad: d }, null, { items: {}, nuevos: [] })
      salieron.add(p.item)
      const [efectos] = Object.values(p.sonido.efectos)
      if (efectos[0].tipo !== 'delay' || !p.ecos || !p.explicacion || !m.opciones(6).some((o) => o.id === p.item)) raros.push(p.item)
    }
  comprobar(r, 'nivel 6: las cuatro respuestas, con su delay', raros.length === 0 && salieron.size === 4, raros.join())
}

// ——— Audio (Tone.Offline) ———
{
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  /** Un clic (o el loop `sonido`) por `efectos` o por un bus que abre solo de `abre[0]` a `abre[1]`. Picos en cada ventana. */
  const medir = async ({ efectos = null, bus = null, abre = null, clics = [0], seg = 4, ventanas }) => {
    await page.goto(BASE + '?' + Math.random())
    return page.evaluate(
      async ({ efectos, bus, abre, clics, seg, ventanas }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { ponerEfectos, ponerBus } = await import('/teoria-musical/src/audio/efectos.js')
        const { canal } = await import('/teoria-musical/src/audio/canales.js')
        const buf = await Tone.Offline(
          () => {
            if (efectos) ponerEfectos(efectos)
            if (bus) {
              const b = ponerBus({ efecto: bus, envios: { voz: 0 } })
              b.enviarEn('voz', 1, abre[0])
              b.enviarEn('voz', 0, abre[1])
            }
            const ctx = Tone.getContext()
            for (const t of clics) {
              // Un golpe de ruido de 10 ms, siempre el mismo.
              const b = ctx.createBuffer(1, 0.01 * ctx.sampleRate, ctx.sampleRate)
              const d = b.getChannelData(0)
              let s = 1
              for (let i = 0; i < d.length; i++) {
                s = (s * 16807) % 2147483647
                d[i] = (s / 1073741823.5 - 1) * 0.5
              }
              const f = ctx.createBufferSource()
              f.buffer = b
              Tone.connect(f, canal('voz'))
              f.start(0.1 + t)
            }
          },
          seg,
          2,
        )
        const L = buf.getChannelData(0)
        const R = buf.getChannelData(1)
        const rms = (d, a, b) => {
          let s = 0
          for (let i = Math.floor(a * buf.sampleRate); i < b * buf.sampleRate; i++) s += d[i] ** 2
          return 10 * Math.log10(s / ((b - a) * buf.sampleRate) + 1e-14)
        }
        // Lo agudo: energía de la diferencia entre muestras contra la energía.
        const brillo = (d, a, b) => {
          let s = 0
          let x = 0
          for (let i = Math.floor(a * buf.sampleRate) + 1; i < b * buf.sampleRate; i++) {
            s += d[i] ** 2
            x += (d[i] - d[i - 1]) ** 2
          }
          return x / (s + 1e-14)
        }
        return ventanas.map(([a, b]) => ({ l: rms(L, 0.1 + a, 0.1 + b), r: rms(R, 0.1 + a, 0.1 + b), brillo: brillo(L, 0.1 + a, 0.1 + b) }))
      },
      { efectos, bus, abre, clics, seg, ventanas },
    )
  }
  const { delay } = await import('../../src/theory/ecos.js')
  const eco = (n, t = 0.5) => [n * t - 0.002, n * t + 0.03]
  const claro = { corteGraves: 20, corteAgudos: 18000 }

  const a = await medir({ efectos: [delay(0.5, { feedback: 0.5, mezcla: 0.5, ...claro })], ventanas: [eco(0), eco(1), eco(2), eco(3), [0.1, 0.45], [0.6, 0.95]] })
  comprobar(r, 'ecos en 0,5 · 1 · 1,5 s y silencio entre ellos', a[1].l > a[4].l + 40 && a[2].l > a[5].l + 40 && a[3].l > -60, JSON.stringify(a.map((x) => x.l.toFixed(1))))
  comprobar(r, 'feedback 50 %: cada eco 6 dB más bajo', Math.abs(a[1].l - a[2].l - 6) < 1 && Math.abs(a[2].l - a[3].l - 6) < 1, `${a[1].l} ${a[2].l} ${a[3].l}`)
  comprobar(r, 'Mix al 50 %: el primer eco casi igual que el golpe', Math.abs(a[0].l - a[1].l) < 1.5, `${a[0].l} ${a[1].l}`)

  const uno = await medir({ efectos: [delay(0.5, { feedback: 0, ...claro })], ventanas: [eco(1), eco(2)] })
  comprobar(r, 'sin feedback, un solo eco', uno[0].l > uno[1].l + 60, JSON.stringify(uno))

  const largo = await medir({ efectos: [delay(0.1, { feedback: 0.95, mezcla: 1, corteGraves: 150, corteAgudos: 4000 })], seg: 12, ventanas: [[0, 1], [3, 4], [10, 11]] })
  comprobar(r, 'feedback 95 %: no crece, se apaga', largo[0].l > largo[1].l && largo[1].l > largo[2].l, JSON.stringify(largo.map((x) => x.l)))

  const pp = await medir({ efectos: [delay(0.5, { feedback: 0.6, pingpong: true, ...claro })], ventanas: [eco(1), eco(2), eco(3)] })
  comprobar(r, 'ping-pong: izquierda, derecha, izquierda', pp[0].l > pp[0].r + 10 && pp[1].r > pp[1].l + 10 && pp[2].l > pp[2].r + 10, JSON.stringify(pp))

  const os = await medir({ efectos: [delay(0.5, { feedback: 0.8, mezcla: 1, corteGraves: 20, corteAgudos: 2500 })], ventanas: [eco(1), eco(2), eco(3)] })
  comprobar(r, 'cada eco, más oscuro', os[0].brillo > os[1].brillo * 1.1 && os[1].brillo > os[2].brillo * 1.05, JSON.stringify(os.map((x) => x.brillo)))

  // Con la figura (la perilla que brinca): igual que con el tiempo.
  const fig = await medir({ efectos: [{ ...delay(0.05, { feedback: 0, ...claro }), figura: 3 }], ventanas: [eco(1), [0.1, 0.45]] })
  comprobar(r, 'figura 3 = puntillo a 90 = 500 ms', fig[0].l > fig[1].l + 40, JSON.stringify(fig))

  // S12: tres sílabas (clics) y el envío abierto solo en la última.
  const s12 = await medir({ bus: delay(0.5, { feedback: 0, ...claro }), abre: [0.1 + 0.6 - 0.01, 0.1 + 0.6 + 0.1], clics: [0, 0.3, 0.6], ventanas: [eco(1), [0.798, 0.83], [1.098, 1.13]] })
  comprobar(r, 'lanzar: solo la sílaba abierta deja eco', s12[2].l > s12[0].l + 40 && s12[2].l > s12[1].l + 40, JSON.stringify(s12.map((x) => x.l)))
  await browser.close()
}

await Promise.all(['claro', 'oscuro'].map(async (tema) => {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))

  const preparar = async (progreso = { lecciones: {}, retos: {} }, opciones = {}, oido = null) => {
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
    await preparar({ lecciones: { '14.8': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.8/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const girar = async (id, tecla, veces) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).count()
  const texto = (id) => page.locator(`[data-perilla="${id}"]`).textContent()

  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`14.8-paso-${String(n).padStart(2, '0')}`)
  }

  // S3: el Tiempo, de doblado a eco.
  await irAlPaso(1)
  await page.locator('[data-panel-play]').click()
  await girar('tiempo', 'Home', 1)
  await espera(1500)
  await girar('tiempo', 'End', 1)
  await espera(1500)
  comprobar(r, 'Tiempo: «Doblado» y «Eco»', (await oida('Doblado')) === 1 && (await oida('Eco')) === 1, await texto('tiempo'))
  comprobar(r, 'el dibujo sigue a la perilla', (await page.locator('[data-dibujo-ecos="700"]').count()) === 1)
  await foto('14.8-tiempo')

  // S11: negra bien; corchea en oro y luego bien; puntillo en rojo.
  await irAlPaso(6)
  const tocar = async (pasos) => {
    for (const p of pasos) await page.locator(`[data-paso-eco="${p}"]`).click()
  }
  comprobar(r, 'S11: Comprobar espera tres casillas', await boton().isDisabled())
  await tocar([5, 9, 13])
  await foto('14.8-ecos-marcados')
  await boton().click()
  await espera(900)
  comprobar(r, 'S11: negra = 5 · 9 · 13', /5 · 9 · 13/.test(await info()) && (await page.locator('[data-ecos="bien"]').count()) === 1, await info())
  await foto('14.8-ecos-bien')
  await boton().click()
  await espera(600)
  await tocar([3, 6, 7])
  await boton().click()
  await espera(400)
  comprobar(r, 'S11: oro «Te falta 1», las buenas en verde', /Te falta 1/.test(await info()) && (await page.locator('[data-paso-eco][data-estado="bien"]').count()) === 2, await info())
  await foto('14.8-ecos-oro')
  await tocar([5])
  await boton().click()
  await espera(400)
  comprobar(r, 'S11: corchea al segundo intento', /3 · 5 · 7/.test(await info()), await info())
  await boton().click()
  await espera(600)
  await tocar([5, 9, 13])
  await boton().click()
  await espera(300)
  await tocar([4, 8, 12])
  await boton().click()
  await espera(400)
  comprobar(r, 'S11: segundo fallo = rojo «Caían en 4 · 7 · 10»', /Caían en 4 · 7 · 10/.test(await info()) && (await page.locator('[data-paso-eco][data-estado="falta"]').count()) === 2, await info())
  await foto('14.8-ecos-rojo')
  const guardado = await page.evaluate(() => [localStorage.getItem('teoria-musical:progreso:v1'), localStorage.getItem('teoria-musical:banderas:v1')])
  comprobar(r, 'S11: el rojo va al repaso y a las banderas', /\[6,2\]/.test(guardado[0]) && /p6:r2/.test(guardado[1] ?? ''), guardado.join(' '))

  // O2: la pregunta trae su botón para escuchar.
  await irAlPaso(7)
  const escuchar = page.getByRole('button', { name: 'Escuchar', exact: true })
  await escuchar.click()
  comprobar(r, '«¿Qué eco es?» se puede escuchar', (await page.locator('[data-sonando]').count()) === 1)

  // S7: el Tiempo brinca de figura en figura y luego el Feedback.
  await irAlPaso(9)
  await page.locator('[data-ab="original"]').click()
  await espera(300)
  await page.locator('[data-ab="tuyo"]').click()
  await girar('figura', 'End', 1)
  comprobar(r, 'S7: la perilla dice «Negra»', /Negra/.test(await texto('figura')), await texto('figura'))
  await boton().click()
  await espera(400)
  comprobar(r, 'S7: larga de más = «contesta antes»', /contesta antes/.test(await info()), await info())
  await foto('14.8-iguala-oro')
  await girar('figura', 'ArrowDown', 1)
  await boton().click()
  await espera(400)
  comprobar(r, 'S7: «Era Corchea con puntillo»', /Igual! Era Corchea con puntillo/.test(await info()), await info())
  await boton().click()
  await espera(500)
  comprobar(r, 'S7: la segunda ronda gira el Feedback', /85 %/.test(await texto('feedback')), await texto('feedback'))
  await page.locator('[data-ab="original"]').click()
  await espera(200)
  await page.locator('[data-ab="tuyo"]').click()
  await girar('feedback', 'ArrowDown', 10)
  await boton().click()
  await espera(400)
  comprobar(r, 'S7: Feedback igualado', /Igual! Era 35/.test(await info()), await info())

  // «Solo ecos».
  await irAlPaso(10)
  await page.locator('[data-panel-play]').click()
  await page.locator('[data-ab="quita"]').click()
  comprobar(r, 'el botón dice «Solo ecos»', /Solo ecos/.test(await page.locator('[data-ab="quita"]').textContent()))
  await girar('corteAgudos', 'Home', 1)
  await espera(1500)
  comprobar(r, 'solo ecos: «Teléfono viejo» se escucha', (await oida('Teléfono viejo')) === 1)
  await foto('14.8-solo-ecos')

  // S12: todo lanzado = oro; solo el final = listo.
  await irAlPaso(11)
  comprobar(r, 'S12: espera a Reproducir', await boton().isDisabled())
  await page.locator('[data-panel-play]').click()
  await espera(400)
  comprobar(r, 'S12: las del principio lanzadas = oro «tapan»', /tapan/.test(await info()), await info())
  await foto('14.8-lanzar-oro')
  for (const i of [0, 1, 2]) await page.locator(`[data-silaba="${i}"]`).click()
  comprobar(r, 'S12: sin ninguna, no está listo', (await page.locator('[data-lanzar="nada"]').count()) === 1 && (await boton().isDisabled()))
  await page.locator('[data-silaba="4"]').click()
  const prendida = await page.waitForSelector('[data-silaba][data-suena]').then(() => true, () => false)
  comprobar(r, 'S12: la sílaba que suena se enciende', prendida)
  const listo = await page.waitForSelector('[data-lanzar="listo"]', { timeout: 14000 }).then(() => true, () => false)
  comprobar(r, 'S12: solo el final y oído = listo', listo && !(await boton().isDisabled()), await info())
  await espera(400)
  await foto('14.8-lanzar-listo')

  // Entrenar › Espacio: nivel 6.
  const modo = { v: 2, nivel: 6, nivelMax: 6, ventana: [], ajustes: {} }
  const datos = { version: 1, dias: {}, mejorRacha: 0, modos: { espacio: modo } }
  await preparar({ lecciones: { '14.7': { completada: true } }, retos: {} }, {}, datos)
  await page.goto(BASE + '#/oido/espacio')
  await page.reload()
  await espera(900)
  comprobar(r, 'nivel 6 cerrado sin la P2.8: empieza en el 5', /Nv\s*5/.test(await page.locator('body').textContent()))
  await foto('espacio-cerrado')
  await preparar({ lecciones: { '14.7': { completada: true }, '14.8': { completada: true } }, retos: {} }, { admin: true }, datos)
  await page.goto(BASE + '#/oido/espacio')
  await page.reload()
  await espera(900)
  await boton().click()
  const pista = page.locator('[data-opcion][data-pista]')
  await pista.waitFor({ timeout: 15000 }).catch(() => null)
  const buena = await pista.getAttribute('data-opcion').catch(() => null)
  if (buena) await page.locator(`[data-opcion="${buena}"]`).click()
  await espera(600)
  comprobar(r, 'nivel 6: acertar enseña los ecos', /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-ecos]').count()) === 1, `${buena} ${await info()}`)
  await foto('espacio-nivel-6')

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}))

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
