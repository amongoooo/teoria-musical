// Prueba «Tu jarrón» (#/jarron) y su tarjeta de Inicio:
//  - node: las pelotitas (50 caben en cada forma, no se enciman, se revuelven sin salirse), la racha, los puntos y la lista
//    (copiar y pegar de ida y vuelta, fechas de las dos formas, sin repetir, líneas malas).
//    Con loops: 200 chicas o mitad y mitad también caben; cuatro valen un beat.
//  - Playwright a 375 px (claro y oscuro), con reducir movimiento y a 1280 px: el + de Inicio, soltar, tocar y revolver,
//    flechas, corregir, quitar y deshacer, pegar la lista, llenar el jarrón, la repisa y recargar.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/jarron.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro,quieto,ancho)
import { createRequire } from 'node:module'
import { ALTO, FORMAS, POR_JARRON, PREMIOS, VALE_LOOP, acomodar, crearMundo, mudar } from '../../src/theory/pelotitas.js'
import { conBeat, conCambio, conJarra, conLista, cuentaDe, enJarras, hoy, leerLista, limpiarBeats, porEstrenar, rachaDe, textoCuenta, textoLista, textoPuntos } from '../../src/progress/jarron.js'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const carpeta = process.argv[2] || null
const solo = process.env.SOLO?.split(',')
const va = (x) => !solo || solo.includes(x)
let fallos = 0
const comprobar = (donde, nombre, ok, detalle = '') => {
  console.log(`${donde} · ${nombre}: ${ok ? 'ok' : `FALLA ${detalle}`}`)
  if (!ok) fallos++
}

if (va('datos')) {
  for (const f of FORMAS) {
    const ids = Array.from({ length: POR_JARRON }, (_, i) => i + 1)
    const sitios = acomodar(ids, {}, f.id)
    const t = Object.entries(sitios).map(([id, [x, y]]) => ({ id, x, y }))
    comprobar('node', `${f.id}: caben las 50`, t.length === POR_JARRON && t.every((q) => q.y > f.lado[0][1] && q.y < ALTO && Math.abs(q.x) < 50), `${t.length}`)
    const sueltas = t.every((q, i) => t.slice(i + 1).every((z) => Math.hypot(q.x - z.x, q.y - z.y) > f.radio * 1.75))
    comprobar('node', `${f.id}: nunca una encima de otra`, sueltas)
    comprobar('node', `${f.id}: siempre quedan igual`, JSON.stringify(acomodar(ids, {}, f.id)) === JSON.stringify(sitios))
    // Revolver a lo loco: ninguna se sale ni se pierde y al soltar se quedan quietas.
    const m = crearMundo(f.id)
    ids.forEach((id) => m.poner(id, sitios[id]))
    for (let c = 0; c < 400; c++) {
      m.jalar(Math.sin(c / 5) * 90, 70 + Math.cos(c / 7) * 110, c < 200 ? 9 : null)
      m.paso()
      if (c === 199) m.soltar()
    }
    m.soltar()
    let n = 0
    while (m.paso() && n < 1200) n++
    const fuera = m.bolas.filter((q) => !(q.y > f.lado[0][1] && q.y < ALTO && Math.abs(q.x) < 50))
    comprobar('node', `${f.id}: revueltas, ninguna se sale y se aquietan`, m.bolas.length === 50 && !fuera.length && n <= 180, `${fuera.length} fuera, ${n} cuadros`)
    const movidas = m.sitios().filter(([id, [x, y]]) => Math.hypot(x - sitios[id][0], y - sitios[id][1]) > f.radio).length
    comprobar('node', `${f.id}: sí se revuelven`, movidas > 25, `${movidas}`)
  }

  for (const f of FORMAS) {
    const ids = Array.from({ length: 50 }, (_, i) => i + 1)
    const de = FORMAS[(FORMAS.indexOf(f) + 1) % FORMAS.length]
    const m = crearMundo(f.id)
    mudar(Object.entries(acomodar(ids, {}, de.id)).map(([id, s]) => [Number(id), s]), de, f).forEach(([id, s]) => m.poner(id, s))
    const bien = () => m.bolas.length === 50 && m.bolas.every((q) => q.y > f.lado[0][1] && q.y < ALTO && !(Math.abs(q.x) > 50))
    for (let c = 0; c < 200 && m.paso(); c++);
    comprobar('node', `${de.id} → ${f.id}: pasan las 50`, bien())
    for (let c = 0; c < 200; c++) {
      m.mover(Math.sin(c) * 12, Math.cos(c * 1.7) * 9)
      m.paso()
    }
    comprobar('node', `${f.id}: sacudida, ninguna se sale`, bien())
  }

  // Loops: chicas (200 = una jarra) y revueltas con beats; también sacudidas.
  for (const f of FORMAS) {
    for (const [nombre, n, es] of [['200 loops', POR_JARRON / VALE_LOOP, () => true], ['25 beats y 100 loops', 125, (i) => i % 5 > 0]]) {
      const ids = Array.from({ length: n }, (_, i) => i + 1)
      const chicas = new Set(ids.filter((_, i) => es(i)))
      const h = performance.now()
      const s = acomodar(ids, {}, f.id, chicas)
      const ms = performance.now() - h
      const m = crearMundo(f.id)
      ids.forEach((id) => s[id] && m.poner(id, s[id], chicas.has(id)))
      const bien = () => m.bolas.length === n && m.bolas.every((q) => q.y > f.lado[0][1] && q.y < ALTO && Math.abs(q.x) < 50)
      comprobar('node', `${f.id}: caben ${nombre} (${Math.round(ms)} ms)`, bien(), `${m.bolas.length}`)
      const t = performance.now()
      for (let c = 0; c < 200; c++) {
        m.mover(Math.sin(c) * 12, Math.cos(c * 1.7) * 9)
        m.jalar(Math.sin(c / 5) * 90, 70 + Math.cos(c / 7) * 110, 1)
        m.paso()
      }
      comprobar('node', `${f.id}: ${nombre}, sacudidas (${((performance.now() - t) / 200).toFixed(1)} ms por cuadro)`, bien())
    }
  }

  const L = (n, l) => Array.from({ length: n }, (_, k) => ({ id: k + 1, n: '', f: '2026-01-01', ...(l && { l: 1 }) }))
  comprobar('node', 'un loop vale ¼', cuentaDe([...L(2), ...L(3, 1)]).puntos === 2.75 && [0, 0.25, 1, 2.75, 12.5].map(textoPuntos).join() === '0 puntos,¼ de punto,1 punto,2¾ puntos,12½ puntos')
  comprobar('node', 'cómo se dice', textoCuenta([]) === '0 beats' && textoCuenta(L(1, 1)) === '1 loop' && textoCuenta([...L(2), ...L(1, 1)]) === '2 beats y 1 loop')
  comprobar('node', 'jarras: 50 beats o 200 loops', [L(0), L(50), L(51), L(200, 1), L(201, 1), [...L(49), ...L(4, 1), ...L(1)]].map((x) => enJarras(x).length).join() === '1,1,2,1,2,2')
  const con = conBeat(conBeat([], { n: 'loop uno.flp', f: '2026-03-02' }), { n: 'dos.flp', f: '2026-03-02', l: true })
  const vuelta = conLista([], leerLista(textoLista(con), '2026-12-30').beats).beats
  comprobar('node', 'la lista recuerda cuál es loop', JSON.stringify(vuelta) === JSON.stringify(con) && !con[0].l && con[1].l === 1 && JSON.stringify(limpiarBeats(con)) === JSON.stringify(con), textoLista(con))
  comprobar('node', 'de loop a beat', !('l' in conCambio(con, 2, { n: 'dos.flp', f: '2026-03-02', l: false })[1]))

  const dias = (...l) => l.map((f, id) => ({ id, n: '', f }))
  const r = (l, d) => JSON.stringify(Object.values(rachaDe(l, d)))
  comprobar('node', 'racha: hoy, ayer, dos en un día, cambio de año', r(dias('2026-12-30', '2026-12-31', '2026-12-31', '2027-01-01'), '2027-01-01') === '[3,3,true]' && r(dias('2026-12-30', '2026-12-31'), '2027-01-01') === '[2,2,false]')
  comprobar('node', 'racha: se corta y recuerda la mejor', r(dias('2026-12-01', '2026-12-02', '2026-12-03', '2026-12-20'), '2026-12-22') === '[0,3,false]' && r([], '2026-12-22') === '[0,0,false]')
  comprobar('node', 'puntos: qué se estrena', porEstrenar(4, 0).length === 0 && porEstrenar(10, 5).map((p) => p.id).join() === 'frasco' && PREMIOS.every((p, i) => !i || p.puntos > PREMIOS[i - 1].puntos))
  comprobar('node', 'una jarra nueva sale como la de antes', JSON.stringify(conJarra([{ forma: 'pecera', vidrio: 'rosa' }], 1, { vidrio: 'claro' })) === '[{"forma":"pecera","vidrio":"rosa"},{"forma":"pecera","vidrio":"claro"}]')

  let b = []
  for (const x of [['b.flp', '2026-03-02'], ['a  b 2024-01-01.flp', '2026-01-09'], ['', '2026-03-02'], ['', '2026-03-02']]) b = conBeat(b, { n: x[0], f: x[1] })
  const ida = leerLista(textoLista(b), '2026-12-30')
  comprobar('node', 'copiar y pegar en un teléfono vacío da lo mismo', textoLista(conLista([], ida.beats).beats) === textoLista(b) && !ida.mal)
  comprobar('node', 'pegar lo que ya está no suma', conLista(b, ida.beats).nuevos === 0)
  const l = leerLista('14/03/2026 uno.flp\ndos.flp\t2026/3/5\n\nsin fecha.flp\n31/02/2026 no existe\n2027-05-01 futuro\n2026-01-02', '2026-12-30')
  comprobar('node', 'las dos formas de fecha y las líneas malas', JSON.stringify(l) === JSON.stringify({ beats: [{ n: 'uno.flp', f: '2026-03-14' }, { n: 'dos.flp', f: '2026-03-05' }, { n: '', f: '2026-01-02' }], mal: 3 }), JSON.stringify(l))
  comprobar('node', 'limpia lo que no sirve', limpiarBeats([null, { id: 1, f: 'x' }, { id: 2, f: '2026-02-30' }, { id: 3, n: 7, f: '2026-02-03' }, { id: 3, f: '2026-02-04' }]).length === 1 && limpiarBeats('x').length === 0)
}

async function parte(navegador, donde, { tema = 'claro', ancho = 375, alto = 740, quieto = false }) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, reducedMotion: quieto ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(5000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.addInitScript((t) => localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema: t })), tema)
  const es = (n, ok, d) => comprobar(donde, n, ok, d)
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/jarron-${donde}-${n}.png` })
  const ficha = () => page.locator('[data-ficha]').innerText()
  const quedan = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:jarron:v1'))?.beats.length)
  const sinHoja = () => page.waitForSelector('[role=dialog]', { state: 'detached' })
  const grande = page.locator('[data-pagina-jarron] [data-jarron]').first()
  const posado = () => page.waitForFunction(() => !document.querySelector('[data-cayendo]'), null, { timeout: 40000 })

  await page.goto(BASE)
  await page.locator('[data-nuevo-beat]').click()
  await page.fill('[data-nombre-beat]', 'mi <b>beat</b>.flp')
  await page.waitForTimeout(500)
  await foto('hoja')
  await page.click('[data-soltar]')
  await sinHoja()
  if (!quieto) es('cae', (await page.locator('[data-cayendo]').count()) === 1)
  await posado()
  es('el primero', (await ficha()).includes('mi <b>beat</b>.flp') && (await quedan()) === 1, await ficha())
  es('el + no vuelve a abrir al recargar', page.url().endsWith('#/jarron'), page.url())
  es('sin scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), await page.evaluate(() => `${document.documentElement.scrollHeight} > ${innerHeight}`))

  es('racha de hoy', (await page.locator('[data-racha]').getAttribute('data-racha')) === '1')

  // Quitar y deshacer.
  await page.click('[data-editar]')
  await page.click('[data-quitar]')
  await sinHoja()
  es('quitar', (await quedan()) === 0 && (await ficha()).includes('Quitado'))
  await page.click('[data-deshacer]')
  es('deshacer', (await quedan()) === 1 && (await ficha()).startsWith('1'), await ficha())

  // Pegar 48 de antes y una línea mala.
  const a = Number(hoy().slice(0, 4)) - 1
  const viejos = Array.from({ length: 48 }, (_, k) => `${a}-${String(1 + Math.floor(k / 4)).padStart(2, '0')}-${String(3 + (k % 4) * 7).padStart(2, '0')} beat ${k + 1}.flp`)
  await page.click('[data-ver-lista]')
  await page.click('[data-pegar-lista]')
  await page.fill('[data-texto-lista]', [...viejos, 'sin fecha'].join('\n'))
  es('avisa de la línea sin fecha', (await page.locator('[data-lineas-mal="1"]').count()) === 1)
  await page.waitForTimeout(400)
  await foto('pegar')
  await page.click('[data-echar-lista]')
  await sinHoja()
  es('48 nuevos', (await quedan()) === 49 && (await ficha()).includes('48 beats nuevos'), await ficha())
  await foto('pegados')

  await posado()

  // Revolver con el dedo: se mueven, no eligen nada y se quedan donde las dejaste.
  const caja = await grande.boundingBox()
  const sitios = () => page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:jarron-sitios:v1')))
  const antes = await sitios()
  const en = (x, y) => [caja.x + caja.width * x, caja.y + caja.height * y]
  await page.mouse.move(...en(0.5, 0.9))
  await page.mouse.down()
  for (const [x, y] of [[0.3, 0.6], [0.7, 0.5], [0.3, 0.8], [0.7, 0.85], [0.5, 0.4], [0.5, 0.9]]) await page.mouse.move(...en(x, y), { steps: 12 })
  await foto('revolviendo')
  await page.mouse.up()
  await page.waitForFunction((a) => JSON.stringify(a) !== localStorage.getItem('teoria-musical:jarron-sitios:v1'), antes, { timeout: 30000 })
  const luego = await sitios()
  const movidas = Object.keys(luego).filter((k) => Math.hypot(luego[k][0] - antes[k][0], luego[k][1] - antes[k][1]) > 7).length
  es('se revuelven', Object.keys(luego).length === 49 && movidas > 8, `${movidas}`)
  es('revolver no elige', (await page.locator('[data-nombre]').count()) === 0)
  await page.reload()
  await page.waitForSelector('[data-jarron]')
  es('siguen revueltas al volver', JSON.stringify(await sitios()) === JSON.stringify(luego))

  // Agarrar el vidrio y sacudir: la jarra sigue al dedo, las pelotitas brincan y todo regresa a su lugar.
  await page.waitForTimeout(600)
  const canto = [caja.x + (caja.width * (52 + 48)) / 104, caja.y + (caja.height * (12 + 57)) / 146]
  await page.mouse.move(...canto)
  await page.mouse.down()
  await page.mouse.move(canto[0] + 30, canto[1], { steps: 4 })
  const corrida = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('[data-caja]')).transform).e)
  await page.waitForTimeout(150)
  const fue = await corrida()
  for (let k = 0; k < 8; k++) await page.mouse.move(canto[0] + (k % 2 ? 40 : -40), canto[1] - (k % 3) * 20, { steps: 5 })
  es('la jarra sigue al dedo', fue > 15 && fue < 36, `${fue}`)
  es('sacudir no ensancha la página', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await foto('sacudida')
  await page.mouse.up()
  await page.waitForFunction((a) => a !== localStorage.getItem('teoria-musical:jarron-sitios:v1'), JSON.stringify(luego), { timeout: 30000 })
  const final = await sitios()
  const brincaron = Object.keys(final).filter((k) => Math.hypot(final[k][0] - luego[k][0], final[k][1] - luego[k][1]) > 3).length
  es('sacudir mueve muchas y no pierde ninguna', Object.keys(final).length === 49 && brincaron > 15, `${brincaron}`)
  es('la jarra regresa', (await corrida()) === 0 && (await page.locator('[data-nombre]').count()) === 0)

  // Tocar una pelotita, flechas y corregir. (La de un beat de en medio, donde haya quedado.)
  const ids = await page.evaluate(() => JSON.parse(localStorage.getItem('teoria-musical:jarron:v1')).beats)
  const cual = ids[9]
  const toca = async (b) => page.mouse.click(...en((52 + final[b.id][0]) / 104, (12 + final[b.id][1]) / 146))
  await page.waitForTimeout(500)
  await toca(cual)
  const abajo = await page.locator('[data-nombre]').innerText()
  es('tocar una la elige', abajo === cual.n, abajo)
  await foto('elegido')
  await page.click('[data-flecha=luego]')
  es('el de después', (await page.locator('[data-nombre]').innerText()) === `beat ${Number(abajo.match(/\d+/)[0]) + 1}.flp`)
  await page.click('[data-editar]')
  await page.fill('[data-nombre-beat]', 'corregido.flp')
  await page.fill('[data-fecha-beat]', `${a}-12-31`)
  await page.click('[data-soltar]')
  await sinHoja()
  es('corregir', (await ficha()).includes('corregido.flp') && (await ficha()).includes(`31 de diciembre de ${a}`), await ficha())
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height * 0.11)
  es('tocar donde no hay vuelve al total', (await ficha()).startsWith('49'), await ficha())

  // El 50 lo llena y se tapa; el 51 empieza otro.
  const suelta = async (n) => {
    await page.click('[data-termine]')
    await page.fill('[data-nombre-beat]', n)
    await page.click('[data-soltar]')
    await sinHoja()
    await posado()
  }
  await suelta('el 50.flp')
  es('lleno y tapado', (await grande.getAttribute('data-jarron')) === '50' && (await grande.getAttribute('data-tapado')) !== null)
  await page.waitForTimeout(500)
  await foto('lleno')

  // Jarras: con 50 puntos hay algo por estrenar; lo de 75 y 100 sigue cerrado.
  es('avisa que hay jarras', (await page.locator('[data-por-estrenar]').count()) === 1)
  await page.click('[data-abrir-jarras]')
  await page.waitForTimeout(500)
  es('50 puntos', (await page.locator('[data-puntos="50"]').count()) === 1 && (await page.locator('[data-cerrada]').count()) === 2)
  await foto('jarras')
  // Lo cerrado se ve con tus pelotitas, pero no se pone.
  const previa = page.locator('[data-vista-previa] [data-jarron]')
  await page.click('[data-opcion=anfora]')
  await page.click('[data-opcion=noche]')
  await page.waitForTimeout(3500)
  es('vista previa de lo cerrado', (await previa.getAttribute('data-forma')) === 'anfora' && (await previa.getAttribute('data-vidrio')) === 'noche' && (await grande.getAttribute('data-forma')) === 'jarron' && (await grande.getAttribute('data-vidrio')) === 'claro')
  es('dice cuánto falta', (await page.locator('[data-falta=anfora]').innerText()).includes('te faltan 50.'))
  es('la vista previa no guarda', Object.values(await sitios()).every((x) => x[2] === 'jarron'))
  await foto('previa')
  for (const f of ['frasco', 'matraz', 'pecera']) {
    await page.click(`[data-opcion=${f}]`)
    es(`se pone: ${f}`, (await grande.getAttribute('data-forma')) === f && (await previa.getAttribute('data-forma')) === f)
    await page.waitForFunction((x) => Object.values(JSON.parse(localStorage.getItem('teoria-musical:jarron-sitios:v1'))).filter((s) => s[2] === x).length === 50, f, { timeout: 30000 })
  }
  await page.click('[data-opcion=mar]')
  await page.keyboard.press('Escape')
  await sinHoja()
  es('ya no avisa', (await page.locator('[data-por-estrenar]').count()) === 0)
  await page.waitForTimeout(600)
  await foto('pecera')
  await suelta('el 51.flp')
  es('empieza otro', (await grande.getAttribute('data-jarron')) === '1' && (await page.locator('[data-repisa] [data-jarron]').count()) === 2)
  await page.waitForTimeout(400)
  await foto('repisa')
  es('con la repisa tampoco hay scroll', await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), await page.evaluate(() => `${document.documentElement.scrollHeight} > ${innerHeight}`))
  await page.locator('[data-repisa] button').first().click()
  es('la repisa', (await grande.getAttribute('data-jarron')) === '50')
  await page.click('[data-ver-lista]')
  await page.waitForTimeout(400)
  await foto('lista')
  await page.locator('[data-beat]').first().click()
  await sinHoja()
  es('de la lista al jarrón', (await ficha()).includes('el 51.flp') && (await grande.getAttribute('data-jarron')) === '1', await ficha())

  // Un loop: chica, vale ¼ y también cuenta para la racha; se puede volver beat.
  await page.click('[data-hice-loop]')
  es('la hoja ya dice loop', (await page.locator('[data-tipo=loop]').getAttribute('aria-pressed')) === 'true')
  await page.fill('[data-nombre-beat]', 'guitarra.flp')
  await page.waitForTimeout(400)
  await foto('hoja-loop')
  await page.click('[data-soltar]')
  await sinHoja()
  await posado()
  await page.waitForTimeout(400)
  es('el loop cae en la jarra', (await grande.getAttribute('data-jarron')) === '2' && (await ficha()).includes('loop · '), await ficha())
  await page.click('[data-editar]')
  await page.click('[data-tipo=beat]')
  await page.click('[data-soltar]')
  await sinHoja()
  es('de loop a beat', !(await ficha()).includes('loop'), await ficha())
  await page.click('[data-editar]')
  await page.click('[data-tipo=loop]')
  await page.click('[data-soltar]')
  await sinHoja()
  await page.click('[data-ver-lista]')
  await page.click('[data-pegar-lista]')
  await page.fill('[data-texto-lista]', Array.from({ length: 12 }, (_, k) => `${hoy()} (loop) loop ${k}.flp`).join('\n'))
  await page.click('[data-echar-lista]')
  await sinHoja()
  es('pegar loops', (await ficha()).includes('12 loops nuevos'), await ficha())
  await posado()
  await page.reload()
  await page.waitForTimeout(900)
  es('beats y loops aparte', /51\s*beats\s*13\s*loops/.test(await ficha()), await ficha())
  es('con loops tampoco hay scroll', await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth))
  await foto('loops')
  await page.click('[data-abrir-jarras]')
  await page.waitForTimeout(600)
  es('54¼ puntos', (await page.locator('[data-puntos="54.25"]').innerText()) === '54¼ puntos')
  await foto('jarras-loops')
  await page.keyboard.press('Escape')
  await sinHoja()
  await page.goto(`${BASE}#/bingo`)
  await page.waitForTimeout(600)
  es('el Bingo cuenta solo beats', (await page.evaluate(() => document.body.innerText)).includes('3/24'))

  await page.goto(BASE)
  await page.reload()
  es('Inicio lo recuerda', (await page.locator('[data-tarjeta-jarron]').innerText()).includes('51 beats') && (await page.locator('[data-tarjeta-jarron] [data-forma=pecera]').count()) === 1)
  await page.waitForTimeout(700)
  await foto('inicio')
  es('sin errores', !errores.length, errores.join(' | '))
  await ctx.close()
}

const partes = { claro: {}, oscuro: { tema: 'oscuro' }, quieto: { quieto: true }, ancho: { ancho: 1280, alto: 800 } }
if (Object.keys(partes).some(va)) {
  const navegador = await chromium.launch()
  await Promise.all(Object.entries(partes).filter(([k]) => va(k)).map(([k, x]) => parte(navegador, k, x).catch((e) => comprobar(k, 'termina', false, e.message))))
  await navegador.close()
}
console.log(fallos ? `${fallos} FALLAS` : 'Todo bien')
process.exit(fallos ? 1 : 0)
