// Prueba la P4.2 «Buses y envíos» (propuesta aprobada: https://claude.ai/artifact/2SQ9ecR3eNy8i99o3E9D4o) y los niveles 5 y 6 de Mezcla, a 375 px en
// claro y oscuro:
//  - node: código, catálogo, banco, códigos de los pasos, código de tu camino, las cuentas del mapa y la práctica;
//  - audio (Tone.Offline): el bus baja a los suyos, el camino doble son 6 dB, antes y después del fader, y la reverb que entra al bus;
//  - los 15 pasos y el reto sin errores ni scroll de lado; S46 en sus tres usos, S47, la práctica jugada y el bus de la Caja de ritmos.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/buses.mjs [carpeta-de-capturas]   (SOLO=datos,audio  SOLO=claro1…oscuro5)
import { createRequire } from 'node:module'
import { renderCaja, renderMixer } from './render-mixer.mjs'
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
const B = await import('../../src/theory/buses.js')
const { MEZCLA_CAJA } = await import('../../src/theory/mezcla.js')
const { getLeccion, codigoLeccion } = await import('../../src/content/index.js')
const { pasos } = getLeccion('15.2')

async function datos() {
  const r = (resultados.datos = {})
  comprobar(r, 'código P4.2', codigoLeccion('15.2') === 'P4.2', codigoLeccion('15.2'))
  const { CATALOGO } = await import('../../src/content/catalogo.js')
  comprobar(r, 'catálogo', CATALOGO['15.2']?.requiere.join() === '15.1,14.5,14.7')
  const { PREGUNTAS } = await import('../../src/content/pruebas/index.js')
  comprobar(r, 'prueba rápida: 3 preguntas', PREGUNTAS['15.2']?.length === 3)
  const { codigoPaso, etiquetaPaso, puedeFallar } = await import('../../src/content/actividad.js')
  const codigos = pasos.map((p, i) => codigoPaso(p, i)).join(' ')
  comprobar(r, `códigos de los ${PASOS} pasos`, codigos === 'O5 S46 S46 O8 O2 S46 S3 L2 O2 S47 S46 S46 S46 L5 L1 X1', codigos)
  comprobar(r, 'todos los que practican llevan etiqueta', pasos.every((p, i) => /^L/.test(codigoPaso(p, i)) || etiquetaPaso(p, i)))
  comprobar(r, 'puntúan los que deben', pasos.map((p, i) => (puedeFallar(p) ? i : '')).filter((x) => x !== '').join() === '0,2,3,4,5,8,9,10', pasos.map((p, i) => (puedeFallar(p) ? i : '')).join())
  const { ORDEN, VERSIONES } = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código de tu camino: la 15.2, después de la 15.1', ORDEN[ORDEN.indexOf('15.1') + 1] === '15.2' && VERSIONES.at(-1) === ORDEN.length)

  const rondas = [2, 5, 10].flatMap((n) => pasos[n].objetivo.rondas)
  comprobar(r, 'lo que hay que arreglar empieza mal', rondas.length === 5 && rondas.every((x) => B.fallaMapa(x.desde, x)))
  const textos = rondas.map((x) => B.fallaMapa(x.desde, x).texto)
  comprobar(r, 'los avisos se leen bien', textos[0] === 'Faltan **el bombo, la caja y los hats** en el bus de **batería**.' && /El bombo\*\* tiene \*\*dos cables\*\*: llega por/.test(textos[1]) && /su lado\*\*. Mándala al bus/.test(textos[3]) && /otro bus/.test(textos[4]), textos.join(' | '))
  const libre = pasos[12].objetivo.mapa
  comprobar(r, 'tu mapa: avisa la reverb sola, la prestada y el bus mudo', !B.avisoMapa(libre) &&
    /queda \*\*sola/.test(B.avisoMapa({ ...libre, sale: B.EN_GRUPOS, manda: { caja: 0.5 } })?.texto) &&
    /reverb de \*\*la melodía/.test(B.avisoMapa({ ...libre, sale: B.EN_GRUPOS, manda: { melodia: 0.5 }, cuarto: 'bateria' })?.texto) &&
    B.avisoMapa({ ...libre, sale: B.EN_GRUPOS, buses: { bateria: -40, musica: 0 } })?.ids[0] === 'bateria')

  comprobar(r, 'Caja: un bus roto o en cero no se guarda', B.limpiarBus(undefined) === null && B.limpiarBus(B.BUS_CAJA) === null && JSON.stringify(B.limpiarBus({ cuarto: { caja: 9, x: 1 }, pegamento: 'a' })) === '{"cuarto":{"caja":1},"pegamento":0,"suciedad":0}')

  const { getModoOido } = await import('../../src/theory/oido.js')
  const m = getModoOido('mezcla')
  comprobar(r, 'Mezcla: 6 niveles, los dos últimos con la 15.2', m.niveles === 6 && m.requiereNivel[5] === '15.2' && m.requiereNivel[6] === '15.2')
  const raros = []
  const salieron = [new Set(), new Set()]
  for (const n of [5, 6])
    for (let dif = 1; dif <= 5; dif++)
      for (let k = 0; k < 30; k++) {
        const p = m.generar(n, { dificultad: dif }, null, { items: {}, nuevos: [] })
        salieron[n - 5].add(p.item)
        const { antes, ahora, envio } = p.mezcla
        const bajaron = n === 5 ? Object.keys(antes).filter((id) => ahora[id][1] < antes[id][1]) : []
        const bien = n === 5 ? bajaron.length === { 'uno-caja': 1, 'grupo-bateria': 3, 'uno-acordes': 1, 'grupo-musica': 2 }[p.item] : envio.antes === (p.item === 'antes') && p.sonido.mixer.cuarto.antes === envio.antes
        if (!bien || /undefined|NaN/.test(p.explicacion + JSON.stringify(p.sonido)) || !m.opciones(n).some((o) => o.id === p.item)) raros.push(`${n} ${p.item}`)
      }
  comprobar(r, 'Mezcla: salen todas y suena lo que se pregunta', !raros.length && salieron.map((s) => s.size).join() === '4,2', `${raros.slice(0, 4)} ${salieron.map((s) => s.size)}`)
}

async function audio() {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const medir = (m, o) => renderMixer(page, BASE, { m, ...o })
  const { mapa, DIRECTO, EN_GRUPOS, NADA } = B
  const bat = { cual: B.BATERIA }
  const [directo, bus, bajo, nada] = [await medir(mapa({ sale: DIRECTO }), bat), await medir(mapa(), bat), await medir(mapa({ buses: { bateria: -7, musica: 0 } }), bat), await medir(mapa({ buses: { bateria: NADA, musica: 0 } }), bat)]
  comprobar(r, 'por el bus a 0 dB suena igual que directo', Math.abs(directo.rms - bus.rms) < 0.1, `${directo.rms} ${bus.rms}`)
  comprobar(r, 'el bus a −7 baja 7 dB, y a «Nada» calla', Math.abs(bus.rms - bajo.rms - 7) < 0.1 && nada.rms < -90, `${bus.rms} ${bajo.rms} ${nada.rms}`)
  const bombo = { cual: ['bombo'] }
  const [uno, dos] = [await medir(mapa(), bombo), await medir(mapa({ sale: { ...EN_GRUPOS, bombo: ['bateria', 'master'] } }), bombo)]
  comprobar(r, `dos caminos: +6 dB (${(dos.rms - uno.rms).toFixed(2)})`, Math.abs(dos.rms - uno.rms - 6.02) < 0.1)
  const cuarto = { manda: { caja: 1.4 }, cuarto: 'master' }
  const calla = { ...cuarto, sube: { caja: NADA } }
  const caja = { cual: ['caja'], desde: 2.6 }
  const [desp, ant, suena] = [await medir(mapa(calla), caja), await medir(mapa({ ...calla, antes: true }), caja), await medir(mapa(cuarto), caja)]
  comprobar(r, `después del fader se va; antes, se queda (${desp.rms.toFixed(0)} y ${ant.rms.toFixed(0)} dB)`, desp.rms < -90 && ant.rms > -45, JSON.stringify([desp, ant]))
  const pre = await medir(mapa({ ...cuarto, antes: true }), caja)
  comprobar(r, `con el fader arriba, las dos suenan igual (${(pre.rms - suena.rms).toFixed(2)})`, Math.abs(pre.rms - suena.rms) < 0.6)
  const callada = { buses: { bateria: NADA, musica: 0 }, manda: { caja: 2 }, antes: true }
  const [lado, junto] = [await medir(mapa({ ...callada, cuarto: 'master' }), caja), await medir(mapa({ ...callada, cuarto: 'bateria' }), caja)]
  comprobar(r, `la reverb por su lado se queda (${lado.rms.toFixed(0)} dB); en el bus, se va`, lado.rms > -45 && junto.rms < -90, JSON.stringify([lado, junto]))
  const pasa = await medir(mapa({ manda: { caja: 2 }, antes: true, cuarto: 'master' }), { ...caja, despues: mapa({ ...callada, cuarto: 'bateria' }) })
  comprobar(r, 'mover de un mapa a otro mientras suena', pasa.rms < -80, JSON.stringify(pasa))
  const eco = (alCuarto) => mapa({ manda: {}, cuarto: 'master', eco: { manda: { melodia: 0.7 }, a: 'musica', alCuarto } })
  const [seco, mojado] = [await medir(eco(0), { cual: ['melodia'], golpes: 0.1, desde: 1.5 }), await medir(eco(0.7), { cual: ['melodia'], golpes: 0.1, desde: 1.5 })]
  comprobar(r, `el eco que va al cuarto deja más cola (${seco.rms.toFixed(0)} → ${mojado.rms.toFixed(0)} dB)`, mojado.rms > seco.rms + 1)
  const todo = []
  for (const n of [1, 2, 5, 10, 11]) for (const m of pasos[n].objetivo.rondas?.map((x) => x.desde) ?? [pasos[n].objetivo.mapa]) todo.push((await medir(m)).pico)
  comprobar(r, `ningún mapa se pasa del techo (${todo.map((p) => p.toFixed(2)).join(' ')})`, todo.every((p) => p < 1))
  const [limpia, cada, suma] = pasos[7].sonidos.map((s) => s.efectos)
  const [l, c, s] = [await medir(mapa(), { ...bat, efectos: limpia }), await medir(mapa(), { ...bat, efectos: cada }), await medir(mapa(), { ...bat, efectos: suma })]
  comprobar(r, `la suciedad: al mismo volumen (${[l, c, s].map((x) => x.rms.toFixed(1)).join(' · ')}; brillo ${[l, c, s].map((x) => x.brillo.toFixed(1)).join(' · ')}; pico ${[l, c, s].map((x) => x.pico.toFixed(2)).join(' · ')})`, Math.abs(c.rms - s.rms) < 1 && Math.abs(c.rms - l.rms) < 1.5)
  // El bus de la Caja de ritmos.
  const caja3 = (bus, mezcla = null, desde = 0) => renderCaja(page, BASE, { mezcla, bus, desde })
  const [sinNada, conMezcla, enCero, conMezclaSolo] = [await caja3(undefined), await caja3(null, MEZCLA_CAJA), await caja3(B.BUS_CAJA), await caja3(undefined, MEZCLA_CAJA)]
  comprobar(r, `Caja: con las perillas en cero suena igual (${[sinNada, conMezcla, enCero].map((x) => x.rms.toFixed(2)).join(' · ')})`, Math.abs(conMezcla.rms - enCero.rms) < 0.3 && Math.abs(sinNada.rms - enCero.rms) < 0.6 && Math.abs(conMezclaSolo.rms - conMezcla.rms) < 0.3)
  const mide = async (k) => [await caja3({ ...B.BUS_CAJA, [k]: 0.5 }), await caja3({ ...B.BUS_CAJA, [k]: 1 })]
  const [pega, sucia] = [await mide('pegamento'), await mide('suciedad')]
  const dicho = (l) => l.map((x) => `${(x.rms - enCero.rms).toFixed(1)} dB, cresta ${(x.cresta - enCero.cresta).toFixed(1)}, brillo ${(x.brillo - x.rms - enCero.brillo + enCero.rms).toFixed(1)}, pico ${x.pico.toFixed(2)}`).join(' | ')
  comprobar(r, `Caja: pegamento (${dicho(pega)}; entre el bombo y el hat, ${[enCero, ...pega].map((x) => x.rango.toFixed(1)).join(' → ')} dB)`, pega.every((x) => Math.abs(x.rms - enCero.rms) < 1.5 && x.pico < 1) && pega[0].rango < enCero.rango - 0.5 && pega[1].rango < enCero.rango - 2 && pega[1].rango > enCero.rango - 8)
  comprobar(r, `Caja: suciedad (${dicho(sucia)})`, sucia.every((x) => Math.abs(x.rms - enCero.rms) < 1.5 && x.pico < 1) && sucia[1].cresta < enCero.cresta - 1.5)
  const cola = [await caja3(B.BUS_CAJA, null, 2.75), await caja3({ ...B.BUS_CAJA, cuarto: { caja: 0.5 } }, null, 2.75)]
  comprobar(r, `Caja: el cuarto deja cola (${cola.map((x) => x.rms.toFixed(0)).join(' → ')} dB)`, cola[1].rms > cola[0].rms + 10)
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
    await preparar({ lecciones: { '15.2': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/15.2/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(450)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent({ timeout: 1500 }).catch(() => '')
  const listo = () => page.waitForFunction(() => !document.querySelector('[data-boton-accion] button').disabled, null, { timeout: 8000 }).then(() => true, () => false)
  const oida = (nombre) => page.locator(`[data-zona-efecto="${nombre}"][data-oida]`).waitFor({ timeout: 6000 }).then(() => true, () => false)
  const apretar = async () => {
    await listo()
    await boton().click()
    await espera(350)
  }
  const estado = () => page.locator('[data-mapa-paso]').getAttribute('data-mapa-paso')
  const play = () => page.locator('[data-panel-play]').click()
  const nodo = (id) => page.locator(`[data-nodo="${id}"]`)
  const va = (id) => nodo(id).getAttribute('data-va')
  const marcados = (m) => page.locator(`[data-nodo][data-marca="${m}"]`).evaluateAll((l) => l.map((e) => e.dataset.nodo).join())
  const fader = (id, v) => page.locator(`[data-fader="${id}"]`).fill(String(v))
  const centro = async (id) => {
    const c = await nodo(id).locator('rect, circle').first().boundingBox()
    return [c.x + c.width / 2, c.y + (/^\d|bombo|caja|hats|acordes|melodia/.test(id) ? c.height / 3 : c.height / 2)]
  }
  /** Arrastra un cable de un nodo a otro. */
  const arrastrar = async (id, a) => {
    await page.locator('[data-mapa]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    const [de, hasta] = [await centro(id), await centro(a)]
    await page.mouse.move(...de)
    await page.mouse.down()
    await page.mouse.move((de[0] + hasta[0]) / 2, (de[1] + hasta[1]) / 2)
    await page.mouse.move(...hasta)
    await page.mouse.up()
    await espera(60)
  }
  const tocar = async (...ids) => {
    await page.locator('[data-mapa]').evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await espera(80)
    for (const id of ids) {
      const [x, y] = await centro(id)
      await page.mouse.click(x, y)
      await espera(60)
    }
  }

  if (parte === 1) {
    for (let n = 0; n < PASOS; n++) {
      await irAlPaso(n)
      const titulo = await page.locator('h1').first().textContent()
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `paso ${n} se ve, sin scroll de lado`, !!titulo && ancho <= 376, `${titulo} ${ancho}`)
      await foto(`15.2-paso-${String(n).padStart(2, '0')}`)
    }
  } else if (parte === 2) {
    await irAlPaso(1)
    await tocar('bateria')
    comprobar(r, 'explorar: tocar un bus lo apaga y enciende el beat', (await page.locator('[data-fader="bateria"]').inputValue()) === '-40' && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1)
    comprobar(r, 'explorar: sin batería', await oida('Sin batería'))
    await foto('15.2-explorar')
    await tocar('bateria', 'musica')
    comprobar(r, 'explorar: sin música', await oida('Sin música'))
    await tocar('musica')
    comprobar(r, 'explorar: todo junto, listo', (await oida('Todo junto')) && (await listo()) && /directo/.test(await info()), await info())
    await irAlPaso(2)
    comprobar(r, 'arma el bus: primero se escucha', await boton().isDisabled())
    await arrastrar('bombo', 'bateria')
    comprobar(r, 'arma el bus: arrastrar muda el cable', (await va('bombo')) === 'bateria', await va('bombo'))
    await tocar('caja', 'bateria')
    comprobar(r, 'arma el bus: tocar uno y luego el otro', (await va('caja')) === 'bateria', await va('caja'))
    await apretar()
    comprobar(r, 'arma el bus: en oro quien falta', (await estado()) === 'aviso' && (await marcados('oro')) === 'hats', `${await estado()} ${await marcados('oro')} ${await info()}`)
    await foto('15.2-arma-oro')
    await tocar('hats', 'bateria')
    await fader('bateria', -7)
    await apretar()
    comprobar(r, 'arma el bus: ¡juntos!', (await estado()) === 'bien' && /balance/.test(await info()), await info())
    await foto('15.2-arma-bien')
    await page.locator('[data-ab="antes"]').click()
    comprobar(r, 'arma el bus: «Antes» enseña cómo estaba', (await va('bombo')) === 'master')
    await irAlPaso(3)
    for (const f of pasos[3].rondas[0].fichas) {
      await page.locator(`[data-ficha="${f.nombre}"]`).click()
      await page.locator(`[data-caja="${[f.caja].flat().at(-1)}"]`).click()
    }
    await apretar()
    comprobar(r, 'clasificar: el 808 vale con la música', /tres valen/.test(await info()) && (await page.locator('[data-caja="musica"] [data-ficha="808"]').count()) === 1, await info())
    await foto('15.2-clasificar')
  } else if (parte === 3) {
    await irAlPaso(5)
    await play()
    await espera(200)
    await tocar('bombo', 'master')
    await apretar()
    comprobar(r, 'dos veces: fuera del bus no es', (await estado()) === 'aviso' && (await marcados('oro')) === 'bombo', await info())
    await apretar()
    comprobar(r, 'dos veces: al segundo error, en rojo y resuelto', (await estado()) === 'rojo' && (await va('bombo')) === 'bateria' && (await marcados('mal')) === 'bombo', `${await estado()} ${await va('bombo')}`)
    await foto('15.2-dos-rojo')
    await apretar()
    comprobar(r, 'dos veces: la melodía llega dos veces', (await va('melodia')) === 'musica,master')
    await tocar('melodia', 'musica')
    await fader('musica', -40)
    await apretar()
    comprobar(r, 'dos veces: pide regresar el fader', /Regresa/.test(await info()), await info())
    await fader('musica', 0)
    await apretar()
    comprobar(r, 'dos veces: ¡ya obedece!', (await estado()) === 'bien', await info())
    await irAlPaso(6)
    await play()
    comprobar(r, 'bus que escucha la suma: nada', await oida('Nada'))
    const perilla = page.getByRole('slider').first()
    await perilla.focus()
    const falta = (z) => page.locator(`[data-zona-efecto="${z}"][data-oida]`).count().then((n) => !n)
    for (let i = 0; i < 40 && ((await falta('Pegamento')) || (await falta('Se agachan'))); i++) {
      await page.keyboard.press('ArrowDown')
      await espera((await falta('Pegamento')) ? 500 : 250)
    }
    comprobar(r, 'bus que escucha la suma: pegamento y se agachan', (await oida('Pegamento')) && (await oida('Se agachan')), await perilla.getAttribute('aria-valuetext'))
    await foto('15.2-bus-suma')
  } else if (parte === 5) {
    const abrir = async (lecciones, caja) => {
      await preparar({ lecciones: { '12.1': { completada: true }, '15.1': { completada: true }, ...lecciones }, retos: {} })
      await page.evaluate((x) => localStorage.setItem('teoria-musical:caja:v1', JSON.stringify(x)), caja)
      await page.goto(BASE + '#/caja')
      await page.reload()
      await espera(700)
      await page.locator('[data-ab="mezcla"]').click()
      await espera(300)
    }
    const guardado = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:caja:v1')).bus)
    const PATRON = { patron: { kick: [0, 7, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] }, bpm: 90, swing: 0 }
    const perilla = (id) => page.locator(`[data-perilla="${id}"]`)
    const girar = async (id, veces) => {
      await perilla(id).getByRole('slider').focus()
      for (let i = 0; i < veces; i++) await page.keyboard.press('ArrowUp')
    }
    await abrir({}, PATRON)
    comprobar(r, 'Caja: sin la P4.2 no salen', (await perilla('cuarto').count()) === 0 && (await guardado()) === null)
    await abrir({ '15.2': { completada: true } }, PATRON)
    await foto('caja-bus')
    comprobar(r, 'Caja: tres perillas en cero, con la caja elegida', (await page.locator('[data-perilla][data-valor="0"]').count()) >= 3 && (await page.locator('[data-elegido]').getAttribute('data-sonido')) === 'caja')
    await girar('cuarto', 8)
    comprobar(r, 'Caja: girar enciende el ritmo y se guarda', (await guardado())?.cuarto.caja === 0.4 && (await page.locator('[data-rack="sonando"]').count()) === 1, JSON.stringify(await guardado()))
    await page.locator('[data-sonido="hats"]').click()
    comprobar(r, 'Caja: cada sonido con su cuarto', (await perilla('cuarto').getAttribute('data-valor')) === '0' && (await page.locator('[data-elegido]').getAttribute('data-sonido')) === 'hats')
    await girar('cuarto', 3)
    await girar('pegamento', 10)
    await girar('suciedad', 6)
    const b = await guardado()
    comprobar(r, 'Caja: las tres se guardan', b.cuarto.caja === 0.4 && b.cuarto.hats === 0.15 && b.pegamento === 0.5 && b.suciedad === 0.3, JSON.stringify(b))
    await espera(400)
    await foto('caja-bus-movido')
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, 'Caja: sin scroll de lado', ancho <= 376, String(ancho))
    await page.reload()
    await espera(700)
    await page.locator('[data-ab="mezcla"]').click()
    comprobar(r, 'Caja: al volver siguen ahí', (await perilla('pegamento').getAttribute('data-valor')) === '50')
    await page.locator('[data-mezcla-inicio]').click()
    comprobar(r, 'Caja: «Como estaba» las regresa', (await guardado()) === null && (await perilla('suciedad').getAttribute('data-valor')) === '0')
    await girar('suciedad', 2)
    await page.locator('[data-inicio="house"]').click()
    comprobar(r, 'Caja: otro ritmo empieza limpio', (await guardado()) === null)
  } else {
    await irAlPaso(9)
    comprobar(r, 'fader: no deja contestar sin oírlo', await page.locator('[data-antes="true"]').isDisabled())
    await fader('sonido', -40)
    await page.locator('[data-antes="true"]:not([disabled])').waitFor()
    await foto('15.2-fader')
    await page.locator('[data-antes="false"]').click()
    await apretar()
    comprobar(r, 'fader: ¡eso!', (await page.locator('[data-fader-paso]').getAttribute('data-fader-paso')) === 'bien', await info())
    await foto('15.2-fader-bien')
    await apretar()
    comprobar(r, 'fader: la siguiente empieza con la caja arriba', (await page.locator('[data-fader="sonido"]').inputValue()) === '0' && (await page.locator('[data-antes="true"]').isDisabled()))
    await fader('sonido', -40)
    await page.locator('[data-antes="false"]:not([disabled])').click()
    await apretar()
    comprobar(r, 'fader: un solo intento', (await page.locator('[data-fader-paso]').getAttribute('data-fader-paso')) === 'rojo' && /antes/.test(await info()), await info())
    await foto('15.2-fader-rojo')
    await irAlPaso(10)
    await fader('bateria', -40)
    await espera(600)
    await foto('15.2-reverb')
    await apretar()
    comprobar(r, 'reverb: en oro, por su lado', (await marcados('oro')) === 'cuarto' && /su lado/.test(await info()), await info())
    await arrastrar('cuarto', 'bateria')
    await fader('bateria', 0)
    await apretar()
    comprobar(r, 'reverb: ¡ahora se van juntas!', (await estado()) === 'bien', await info())
    await foto('15.2-reverb-bien')
    await irAlPaso(11)
    await play()
    comprobar(r, 'eco: seco', await oida('Eco seco'))
    await tocar('eco', 'cuarto')
    comprobar(r, 'eco: en el cuarto, listo', (await oida('Eco en el cuarto')) && (await listo()), await info())
    await foto('15.2-eco')
    await irAlPaso(12)
    comprobar(r, 'tu mapa: pide el bus primero', (await boton().isDisabled()))
    for (const id of B.BATERIA) await tocar(id, 'bateria')
    for (const id of B.MUSICA) await tocar(id, 'musica')
    await tocar('caja', 'cuarto')
    comprobar(r, 'tu mapa: avisa la reverb sola y no detiene', (await marcados('oro')) === 'cuarto' && !(await boton().isDisabled()) && (await page.locator('[data-cable="caja>cuarto"]').count()) === 1, `${await marcados('oro')} ${await info()}`)
    await foto('15.2-tuyo-oro')
    await tocar('cuarto', 'bateria')
    comprobar(r, 'tu mapa: en orden', /orden/.test(await info()), await info())
    await foto('15.2-tuyo')
    for (const nivel of [5, 6]) {
      await preparar({ lecciones: { '15.1': { completada: true }, '15.2': { completada: true } }, retos: {} }, { opciones: { admin: true }, oido: { version: 1, dias: {}, mejorRacha: 0, modos: { mezcla: { v: 2, nivel, nivelMax: nivel, ventana: [], ajustes: {} } } } })
      await page.goto(BASE + '#/oido/mezcla')
      await page.reload()
      await espera(900)
      if (nivel === 5) await foto('mezcla-arranque')
      await boton().click()
      const pista = page.locator('[data-opcion][data-pista]')
      await pista.waitFor({ timeout: 15000 }).catch(() => null)
      const buena = await pista.getAttribute('data-opcion').catch(() => null)
      await foto(`mezcla-${nivel}`)
      await page.locator(`[data-opcion="${buena}"]`).click()
      await espera(500)
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
      comprobar(r, `Mezcla ${nivel}: acertar enseña qué pasó`, ancho <= 376 && /Correcto/.test(await info()) && (await page.locator(`[data-curva-respuesta] [${nivel === 5 ? 'data-escenario-chico' : 'data-envio'}]`).count()) === 1, `${buena} ${ancho} ${await info()}`)
      await foto(`mezcla-${nivel}-respuesta`)
    }
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
