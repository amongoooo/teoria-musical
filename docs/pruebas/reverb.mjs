// Prueba la P2.7 «Reverb» (propuesta aprobada: https://claude.ai/artifact/Y6GieAvbQzLjcoffgxkA23) y la práctica Espacio, a
// 375 px en claro y oscuro:
//  - node: código P2.7, catálogo, banco, 17 pasos y sus códigos (L17, S10), código de tu camino; los cuatro lugares (se
//    apagan en su decay, misma energía, distintos entre sí) y el modo (6 niveles, 5 dificultades; el 6 lo prueba delay.mjs);
//  - audio (Tone.Offline, en el servidor de desarrollo): el pre-delay retrasa la cola; la mezcla no cambia el volumen; por
//    el bus solo pasa el canal que manda; el nivel 5 suena igual de fuerte con cada respuesta;
//  - los 17 pasos se ven, sin errores ni scroll de lado; L17; decay; pre-delay en oro; S7 con dos perillas; S10 en oro y listo;
//    «Solo la cola»;
//  - Entrenar: Espacio con candado hasta la P2.7; niveles 1 y 3.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/reverb.mjs [carpeta-de-capturas]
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
const PASOS = 17
const dB = (x) => 20 * Math.log10(x + 1e-12)

// ——— Datos y matemática (node) ———
{
  const r = (resultados.datos = {})
  const { codigoLeccion, getLeccion } = await import('../../src/content/index.js')
  comprobar(r, 'código P2.7', codigoLeccion('14.7') === 'P2.7', codigoLeccion('14.7'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo: requiere 14.1 y 14.2', CATALOGO['14.7']?.requiere.join() === '14.1,14.2')
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'prueba rápida: 3 preguntas', banco['14.7']?.length === 3)
  const leccion = getLeccion('14.7')
  const { codigoPaso } = await import('../../src/content/actividad.js')
  const codigos = leccion.pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'L2 L17 S3 L2 L2 O2 S3 O2 S7 L2 S10 S3 O8 O2 L2 L1 X1', codigos)
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: tiene la 14.7', ORDEN.includes('14.7') && VERSIONES.at(-1) === ORDEN.length)

  const { respuestaEspacio, LUGARES, perfilEspacio } = await import('../../src/theory/espacios.js')
  const SR = 44100
  const rms = (d, a, b) => {
    let s = 0
    for (let i = Math.floor(a * SR); i < b * SR; i++) s += d[i] ** 2
    return dB(Math.sqrt(s / ((b - a) * SR)))
  }
  const energia = (d) => 10 * Math.log10(d.reduce((s, x) => s + x * x, 0))
  for (const { id } of LUGARES) {
    const [d] = respuestaEspacio(id, 2, SR)
    // Entre 0,3 y 1,3 s baja la mitad de los 60 dB (±6: los agudos se apagan antes).
    const baja = rms(d, 0.28, 0.36) - rms(d, 1.28, 1.36)
    comprobar(r, `${id}: con decay de 2 s baja ~30 dB en 1 s`, baja > 24 && baja < 40, baja.toFixed(1))
    const cortaE = energia(respuestaEspacio(id, 0.4, SR)[0])
    comprobar(r, `${id}: misma energía corta o larga`, Math.abs(cortaE - energia(d)) < 1.5, (cortaE - energia(d)).toFixed(1))
    comprobar(r, `${id}: sin clic al final`, Math.abs(d.at(-1)) < 1e-4 && d.every(Number.isFinite))
  }
  const [todo] = respuestaEspacio('hall', 2, SR)
  const [reb] = respuestaEspacio('hall', 2, SR, 'rebotes')
  const [cola] = respuestaEspacio('hall', 2, SR, 'cola')
  comprobar(r, 'rebotes + cola = todo', todo.every((x, i) => Math.abs(x - reb[i] - cola[i]) < 1e-6))
  const seco = perfilEspacio('plate', 1.4)[0].x
  const hueco = perfilEspacio('plate', 1.4, { preDelay: 0.1 })[0].x
  comprobar(r, 'dibujo: el pre-delay corre la cola', hueco > seco + 0.1, `${seco} ${hueco}`)

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('espacio')
  comprobar(r, 'modo: 7 niveles, requiere 14.7', m?.niveles === 7 && m.requiere === '14.7')
  const raros = []
  for (let n = 1; n <= 5; n++)
    for (let d = 1; d <= 5; d++)
      for (let k = 0; k < 8; k++) {
        const p = m.generar(n, { dificultad: d }, null, { items: {}, nuevos: [] })
        if (!m.opciones(n).some((o) => o.id === p.item) || p.sonido.efectos?.[0].tipo !== 'espacio' || !p.sonido.groove?.length || !p.sonidoDe(p.item)) raros.push(`${n}/${d}`)
      }
  comprobar(r, 'modo: todas las preguntas con su reverb', raros.length === 0, raros.join(' '))
}

// ——— Audio (Tone.Offline) ———
{
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = async (sonido, seg) => {
    // Página nueva en cada render: los canales viven en el contexto de audio.
    await page.goto(BASE + '?' + Math.random())
    return page.evaluate(
      async ([sonido, seg]) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { ponerEfectos } = await import('/teoria-musical/src/audio/efectos.js')
        const { eventosSonido } = await import('/teoria-musical/src/audio/sonido.js')
        const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
        const { canal } = await import('/teoria-musical/src/audio/canales.js')
        const buf = await Tone.Offline(() => {
          ponerEfectos(sonido.efectos, sonido.bus)
          const filtro = new Tone.Filter(5000, 'lowpass').connect(canal('melodia'))
          const lead = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 16 }, envelope: { attack: 0.012, decay: 0.2, sustain: 0.65, release: 0.18 } }).connect(filtro)
          lead.volume.value = -17
          for (const e of eventosSonido(sonido)) {
            const t = 0.05 + e.t
            if (e.inst === '808') nota808(e.nota, t, e.duracion, e.velocidad, e)
            else if (e.inst === 'melodia') lead.triggerAttackRelease(e.nota, e.duracion, t, e.velocidad)
            else golpe(e.nota, t, e.velocidad)
          }
        }, seg)
        const d = buf.getChannelData(0)
        const tramo = (a, b) => {
          let s = 0
          for (let i = Math.floor(a * buf.sampleRate); i < b * buf.sampleRate; i++) s += d[i] * d[i]
          return 10 * Math.log10(s / ((b - a) * buf.sampleRate) + 1e-14)
        }
        return { todo: tramo(0, seg), antes: tramo(0.05, 0.12), luego: tramo(0.24, 0.32), cola: tramo(0.8, 1.2) }
      },
      [sonido, seg],
    )
  }
  const { espacio, loopEspacio, busEspacio } = await import('../../src/theory/espacios.js')
  const golpe = (efecto) => loopEspacio('golpe', { vueltas: 1, ...efecto })
  const soloMojado = (preDelay) => golpe({ efectos: [espacio('plate', { decay: 1.5, preDelay, mezcla: 1 })] })
  const sin = await medir(soloMojado(0), 2)
  const con = await medir(soloMojado(0.15), 2)
  comprobar(r, 'pre-delay de 150 ms: silencio antes de la cola', con.antes < sin.antes - 40 && con.luego > -60, JSON.stringify({ sin, con }))
  const seco = await medir(loopEspacio('caja'), 6)
  const mitad = await medir(loopEspacio('caja', { efectos: [espacio('hall', { mezcla: 0.5 })] }), 6)
  comprobar(r, 'Mix al 50 %: igual de fuerte que seco (±1,5 dB)', Math.abs(mitad.todo - seco.todo) < 1.5, `${seco.todo} ${mitad.todo}`)
  const golpeSeco = await medir(golpe({}), 2)
  const manda = await medir(golpe({ bus: busEspacio(espacio('hall'), { caja: 0.6 }) }), 2)
  const nada = await medir(golpe({ bus: busEspacio(espacio('hall'), { bombo: 1, caja: 0 }) }), 2)
  comprobar(r, 'bus: la caja que manda deja cola', manda.cola > golpeSeco.cola + 30, `${golpeSeco.cola} ${manda.cola}`)
  comprobar(r, 'bus: con el envío en cero, seca', nada.cola < manda.cola - 30, `${nada.cola} ${manda.cola}`)
  const { cadenaEspacio } = await import('../../src/theory/oidoEspacio.js')
  for (const d of [1, 3]) {
    const niveles = []
    for (const id of ['entera', 'singraves', 'oscura']) niveles.push((await medir(loopEspacio('beat', { efectos: cadenaEspacio(id, d) }), 6)).todo)
    comprobar(r, `nivel 5, dificultad ${d}: las tres igual de fuertes (±1 dB)`, Math.max(...niveles) - Math.min(...niveles) < 1, niveles.map((x) => x.toFixed(1)).join(' '))
  }
  await browser.close()
}

// Los dos temas a la vez (cada uno con su navegador).
await Promise.all(['claro', 'oscuro'].map(async (tema) => {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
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
    await preparar({ lecciones: { '14.7': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.7/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent().catch(() => '')
  const girar = async (id, tecla, veces) => {
    await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).count()

  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1').first().textContent()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
    await foto(`14.7-paso-${String(n).padStart(2, '0')}`)
  }

  // L17: cada parte suena sola.
  await irAlPaso(1)
  for (const parte of ['directo', 'rebotes', 'cola']) {
    await page.locator(`[data-tocar-parte="${parte}"]`).click()
    await espera(150)
    comprobar(r, `L17: suena ${parte}`, (await page.locator(`[data-tocar-parte="${parte}"][aria-pressed="true"]`).count()) === 1 && (await page.locator('[data-tocar-parte][aria-pressed="true"]').count()) === 1)
  }

  // S3: el decay hasta la catedral.
  await irAlPaso(2)
  await page.locator('[data-panel-play]').click()
  await girar('decay', 'End', 1)
  await espera(1600)
  comprobar(r, 'decay: «Catedral» se enciende', (await oida('Catedral')) === 1, await page.locator('[data-perilla="decay"]').textContent())
  await foto('14.7-catedral')

  // O2: cada pregunta trae su botón para escuchar.
  await irAlPaso(5)
  await page.getByRole('button', { name: 'Escuchar', exact: true }).click()
  comprobar(r, '«¿Qué espacio es?» se puede escuchar', (await page.locator('[data-sonando]').count()) === 1)

  // S3: el pre-delay deja el hueco en oro.
  await irAlPaso(6)
  comprobar(r, 'pre-delay en 0: sin hueco', (await page.locator('[data-hueco]').count()) === 0)
  await page.locator('[data-panel-play]').click()
  await girar('preDelay', 'ArrowUp', 8)
  await espera(1600)
  comprobar(r, 'pre-delay de 40 ms: hueco en oro y «Al frente»', (await page.locator('[data-hueco]').count()) === 1 && (await oida('Al frente')) === 1, await page.locator('[data-perilla="preDelay"]').textContent())
  await foto('14.7-hueco')

  // S7: Decay (oro, rojo) y luego Mix.
  await irAlPaso(8)
  comprobar(r, 'S7: Comprobar pide oír el original', await boton().isDisabled())
  await page.locator('[data-ab="original"]').click()
  await espera(300)
  await page.locator('[data-ab="tuyo"]').click()
  await boton().click()
  await espera(400)
  comprobar(r, 'S7: larga de más = oro «Te pasaste»', /se apaga antes/.test(await info()), await info())
  await foto('14.7-iguala-oro')
  await boton().click()
  await espera(400)
  comprobar(r, 'S7: segundo fallo = rojo «Era 0,8 s»', /Era 0,8 s/.test(await info()), await info())
  await boton().click()
  await espera(500)
  comprobar(r, 'S7: la segunda ronda gira el Mix', (await page.locator('[data-perilla="mezcla"]').count()) === 1 && /85/.test(await page.locator('[data-perilla="mezcla"]').textContent()), await page.locator('[data-perilla]').first().textContent())
  await page.locator('[data-ab="original"]').click()
  await espera(200)
  await page.locator('[data-ab="tuyo"]').click()
  for (let i = 0; i < 80 && !/25 %/.test(await page.locator('[data-perilla="mezcla"]').textContent()); i++) await girar('mezcla', 'ArrowDown', 1)
  await boton().click()
  await espera(400)
  comprobar(r, 'S7: Mix igualado', /Igual! Era 25/.test(await info()), await info())

  // S10: retumba y luego listo.
  await irAlPaso(10)
  await page.locator('[data-panel-play]').click()
  await espera(500)
  comprobar(r, 'S10: el bombo mandando = oro «Retumba»', /Retumba/.test(await info()) && (await page.locator('[data-envios="retumba"]').count()) === 1, await info())
  await foto('14.7-envios-oro')
  await girar('bombo', 'Home', 1)
  await girar('caja', 'End', 1)
  await espera(300)
  comprobar(r, 'S10: la caja al máximo = «Se fue al fondo»', /fondo/.test(await info()), await info())
  await girar('caja', 'ArrowDown', 10)
  for (const c of ['caja', 'melodia']) {
    await girar(c, 'Home', 1)
    for (let i = 0; i < 60; i++) {
      const v = Number(await page.locator(`[data-perilla="${c}"] [role="slider"]`).getAttribute('aria-valuenow'))
      if ((v > 1 ? v / 100 : v) >= 0.4) break
      await page.keyboard.press('ArrowUp')
    }
  }
  await espera(2600)
  comprobar(r, 'S10: caja y melodía, graves secos → listo', (await page.locator('[data-envios="listo"]').count()) === 1 && !(await boton().isDisabled()), await info())
  await foto('14.7-envios-listo')

  // «Solo la cola».
  await irAlPaso(11)
  await page.locator('[data-panel-play]').click()
  await page.locator('[data-ab="quita"]').click()
  comprobar(r, 'el botón dice «Solo la cola»', /Solo la cola/.test(await page.locator('[data-ab="quita"]').textContent()))
  await girar('corteGraves', 'Home', 1)
  await espera(1500)
  comprobar(r, 'solo la cola: «Con lodo» se escucha', (await oida('Con lodo')) === 1)
  await foto('14.7-cola')

  // Entrenar › Oído: candado y niveles.
  await preparar()
  await page.goto(BASE + '#/entrenar')
  await page.reload()
  await espera(700)
  comprobar(r, 'Espacio con candado en Entrenar', /P2\.7/.test(await page.locator('body').textContent()))
  await foto('entrenar')
  for (const nivel of [1, 3, 5]) {
    const modo = { v: 2, nivel, nivelMax: nivel, ventana: [], ajustes: {} }
    await preparar({ lecciones: { '14.7': { completada: true } }, retos: {} }, { admin: true }, { version: 1, dias: {}, mejorRacha: 0, modos: { espacio: modo } })
    await page.goto(BASE + '#/oido/espacio')
    await page.reload()
    await espera(900)
    if (nivel === 1) await foto('espacio-arranque')
    await boton().click()
    const pista = page.locator('[data-opcion][data-pista]')
    await pista.waitFor({ timeout: 15000 }).catch(() => null)
    const buena = await pista.getAttribute('data-opcion').catch(() => null)
    if (buena) await page.locator(`[data-opcion="${buena}"]`).click()
    await espera(600)
    comprobar(r, `Espacio, nivel ${nivel}: acertar enseña la reverb`, /Correcto/.test(await info()) && (await page.locator('[data-curva-respuesta] [data-dibujo-espacio]').count()) === 1, `${buena} ${await info()}`)
    await foto(`espacio-nivel-${nivel}`)
  }

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}))

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
