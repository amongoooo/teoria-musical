// Prueba el SINTETIZADOR (#/sintetizador; propuesta aprobada: https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR):
//  - node: los sonidos, sus rangos, la frase en su octava, lo que se lee del dispositivo (roto o de más) y los dibujos;
//  - audio (Tone.Offline): los diecinueve sin pasarse del techo, bajarle a una onda se oye y sumar no sube; y en vivo: la tecla suena
//    mientras el dedo está, se apaga al soltar y se calla con «Parar»;
//  - pantalla a 375 px: tarjetita con candado, pestañas, puntos y perillas, varios dedos, deslizar, computadora, guardar, cambiar,
//    guardar aparte, borrar, tope de 12 y recordar al volver; con la P3.5, la envolvente del filtro; con la P3.6, el LFO; con la P3.7,
//    las tablas (y en `tablas`, que lo que suena es lo que se dibuja: quieta, con la envolvente y con el LFO); con la P3.8, la FM
//    (y en `fm`, lo mismo con sus parejas); con la P3.9, el toque (y en `toque`, que la caída, el glide y la suciedad suenan como se
//    dibujan en cualquier onda); con la P3.13, la Macro y el Espacio.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/sintetizador.mjs [carpeta-de-capturas]   (SOLO=datos,audio,tablas,fm,toque,duo  SOLO=claro1: 18 partes, claro1…oscuro9; en paralelo, de 3 en 3)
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
  comprobar(r, 'los veintidós sonidos ya vienen limpios', S.SONIDOS.length === 22 && S.SONIDOS.every((s) => JSON.stringify(S.limpiarSonido(s)) === JSON.stringify(s)))
  const roto = S.limpiarSonido({ nombre: 'x'.repeat(50), capas: [{ forma: 'nada', octava: 9, nivel: 7, voces: 4, sep: -1 }], filtro: { corte: 1e9, tipo: 'z' }, env: { a: NaN, d: 99, s: 2 }, octava: 40 })
  comprobar(r, 'algo roto se arregla', roto.nombre.length === 20 && roto.capas.length === 3 && roto.capas[0].nivel === 1 && roto.capas[0].voces === 1 && roto.filtro.corte === 12000 && roto.env.d === 3 && roto.env.a === 0.005 && roto.octava === 5 && S.limpiarSonido(null) === null && S.limpiarSonido({}) === null)
  const { mueve, lfo, pasa, fm, toque, ...viejo } = S.SONIDO.lead
  comprobar(r, 'uno guardado antes de la P3.5 suena igual', mueve.cant === 0 && JSON.stringify(S.ondaSinte(S.limpiarSonido(viejo))) === JSON.stringify(S.ondaSinte(S.SONIDO.lead)) && !S.ondaSinte(S.SONIDO.lead).filtro.mueve)
  comprobar(r, 'la cantidad se queda en su rango y mueve el filtro', S.limpiarSonido({ ...viejo, mueve: { a: 0.1, cant: 99 } }).mueve.cant === 5 && S.ondaSinte(S.SONIDO.wow).filtro.mueve.cant === 4 && S.CON_MUEVE.join() === 'wow,amanecer')
  comprobar(r, 'uno sin LFO se queda sin mover nada y con sus rangos', lfo.filtro + lfo.altura + lfo.volumen === 0 && S.CON_LFO.join() === 'wobble,canta' && JSON.stringify(S.limpiarSonido({ ...viejo, lfo: { forma: 'x', hz: 99, filtro: -9, altura: 40, entra: 9 } }).lfo) === JSON.stringify({ forma: 'seno', hz: 12, filtro: -5, altura: 12, volumen: 0, tabla: 0, entra: 2, aTempo: true, porNota: true }))
  comprobar(r, 'con LFO, la melodía toca notas largas', S.fraseSinte(S.SONIDO.wobble, {}).tiempos === 8 && S.fraseSinte(S.SONIDO.lead, {}).tiempos === 4)
  const T = await import('../../src/theory/tabla.js')
  const deAntes = { ...viejo, capas: viejo.capas.map(({ tabla, pos, ...c }) => c) }
  comprobar(r, 'uno guardado antes de la P3.7 sigue siendo de ondas', JSON.stringify(S.ondaSinte(S.limpiarSonido(deAntes))) === JSON.stringify(S.ondaSinte(S.SONIDO.lead)) && !JSON.stringify(S.ondaSinte(S.SONIDO.lead).capas).includes('tabla') && pasa.cant === 0)
  const rota = S.limpiarSonido({ ...viejo, capas: [{ ...viejo.capas[0], tabla: 'nada', pos: 3 }, { ...viejo.capas[0], tabla: 'voz', pos: 3, voces: 7 }], pasa: { cant: -8 }, lfo: { tabla: 9 } })
  comprobar(r, 'una tabla rota se arregla, y nunca pasa de 3 voces', rota.capas[0].tabla === null && rota.capas[1].tabla === 'voz' && rota.capas[1].pos === 1 && rota.capas[1].voces === 3 && rota.pasa.cant === -1 && rota.lfo.tabla === 1)
  comprobar(r, 'Cristal, Habla y Coro traen tabla; con el LFO en la tabla, notas largas', S.CON_TABLA.join() === 'cristal,habla,coro' && S.fraseSinte(S.SONIDO.habla, {}).tiempos === 8 && S.fraseSinte({ ...S.SONIDO.habla, capas: S.SONIDO.vacio.capas }, {}).tiempos === 4)
  comprobar(r, 'de una onda a su tabla: el mismo sonido', Object.entries(S.POS_FORMA).every(([f, p]) => T.lugarEn({ hojas: 'basica' }, p) === T.nombreHoja(f)))
  const deAntesFm = { ...viejo, mueve, lfo, pasa, capas: viejo.capas.map(({ fm, ...c }) => c) }
  comprobar(r, 'uno guardado antes de la P3.8 suena igual', JSON.stringify(S.ondaSinte(S.limpiarSonido(deAntesFm))) === JSON.stringify(S.ondaSinte(S.SONIDO.lead)) && !JSON.stringify(S.ondaSinte(S.SONIDO.lead).capas).includes('fm') && fm.cant === 0)
  const rotaFm = S.limpiarSonido({ ...viejo, capas: [{ ...viejo.capas[0], fm: { r: 6, cant: 9 }, voces: 7 }, { ...viejo.capas[0], tabla: 'voz', fm: { r: 2, cant: 0.5 } }, { ...viejo.capas[0], fm: 'x' }], fm: { cant: -8, d: 99 } })
  comprobar(r, 'una pareja rota se arregla: 3 voces, y tabla o pareja, nunca las dos', JSON.stringify(rotaFm.capas.map((c) => c.fm)) === '[{"r":1,"cant":1},null,null]' && rotaFm.capas[0].voces === 3 && rotaFm.capas[1].tabla === 'voz' && rotaFm.fm.cant === -1 && rotaFm.fm.d === 3, JSON.stringify(rotaFm))
  comprobar(r, 'los cuatro de FM salen con la P3.8', S.CON_FM.join() === 'piano,campana,metal,bajofm')
  comprobar(r, 'las barras de en medio llegan al dibujo del filtro', S.armonicosSuma(S.SONIDO.campana.capas).sueltas.some(([f]) => f === 4.5) && S.armonicosSuma([{ ...S.SONIDO.vacio.capas[0], fm: { r: 1, cant: 0 } }]).sueltas.filter(([, a]) => a > 1e-6).length === 1)
  comprobar(r, 'uno guardado antes de la P3.9 suena igual', JSON.stringify(S.ondaSinte(S.limpiarSonido({ ...viejo, mueve, lfo, pasa, fm }))) === JSON.stringify(S.ondaSinte(S.SONIDO.lead)) && toque.semis + toque.sucio + toque.glide === 0)
  comprobar(r, 'un toque roto se arregla', JSON.stringify(S.limpiarSonido({ ...viejo, toque: { semis: 99, t: 'x', sucio: -1, glide: 7 } }).toque) === '{"semis":48,"t":0.06,"sucio":0,"glide":0.4,"dedo":0}')
  comprobar(r, 'los tres 808 salen con la P3.9', S.CON_TOQUE.join() === '808limpio,808golpe,808sucio,solista' && S.CON_PAD.join() === 'nube,coro,solista')
  comprobar(r, 'uno guardado antes de la P3.10: al centro y sin dedo', S.limpiarSonido({ ...viejo, mueve, lfo, pasa, fm, capas: viejo.capas.map(({ lado, ...c }) => c), toque: { semis: 0, t: 0.06, sucio: 0, glide: 0 } }).toque.dedo === 0 && S.limpiarSonido({ ...viejo, capas: [{ ...viejo.capas[0], lado: 7 }] }).capas.map((c) => c.lado).join() === '1,0,0')
  const junta = (a, b, frase) => S.fraseSinte({ ...S.SONIDO[a], frase }, {}, S.SONIDO[b])
  const dura = (l) => Math.max(...l.map((e) => e.inicio + e.duracion))
  comprobar(r, 'acompañado: el otro toca lo que falta, en su canal, y nadie se sale de los 8 tiempos', S.SONIDOS.every(({ id }) => ['melodia', 'acordes'].every((f) => {
    const { groove, tiempos, bpm } = junta(id, 'nube', f)
    const [yo, el] = [groove.filter((e) => !e.fondo), groove.filter((e) => e.fondo)]
    return tiempos === 8 && bpm === 72 && dura(groove) <= 32 && Array.isArray(el[0].nota) === (f === 'melodia') && yo.length > 0 && el.every((e) => e.onda.canal === 'acordes')
  })))
  const ligada = S.fraseSinte(S.SONIDO['808sucio'], {})
  comprobar(r, 'con glide, una nota a la vez, también en acordes', ['melodia', 'acordes'].every((frase) => S.fraseSinte({ ...S.SONIDO['808sucio'], frase }, {}).groove.every((e) => typeof e.nota === 'string')) && ligada.groove[0].liga[0][0] === 'C3' && !S.fraseSinte(S.SONIDO['808golpe'], {}).groove.some((e) => e.liga) && Array.isArray(S.fraseSinte(S.SONIDO.pad, {}).groove[0].nota))
  const { GLIDE } = await import('../../src/theory/ocho.js')
  comprobar(r, 'glide: abajo del todo se apaga', GLIDE.de(0.04) === 0 && Math.abs(GLIDE.de(1) - 0.4) < 1e-9 && Math.abs(GLIDE.de(GLIDE.en(0.12)) - 0.12) < 1e-9)
  const { todasLasVoces } = await import('../../src/theory/capas.js')
  const c0 = S.SONIDO.vacio.capas[0]
  const nivelCon = (pos, cant = 0) => todasLasVoces(S.ondaSinte({ ...S.SONIDO.vacio, capas: [c0, { ...c0, tabla: 'basica', pos }, S.SONIDO.vacio.capas[2]], pasa: { ...pasa, cant } }))[0].nivel
  comprobar(r, 'tabla y sierra juntas: el volumen lo manda donde más suman', Math.abs(nivelCon(1) - 0.5) < 0.01 && nivelCon(0) > nivelCon(1) && Math.abs(nivelCon(0, 1) - nivelCon(1)) < 0.01, [nivelCon(0), nivelCon(1), nivelCon(0, 1)].join())
  const M = await import('../../src/theory/motivo.js')
  const veces = M.versiones([['igual', 0], ['volteada', 0], ['final', 2], ['corta', -1]])
  const tuyo = S.fraseMotivo({ idea: M.IDEA, veces })
  const conTuyo = (id, extra = {}, fondo = null) => S.fraseSinte({ ...S.SONIDO[id], frase: 'motivo', ...extra }, {}, fondo, tuyo)
  const escritas = M.suena({ compases: veces.map((v) => M.puesta(M.IDEA, v)) }).groove
  const { midi } = await import('../../src/theory/notas.js')
  const mio = conTuyo('pluck', { octava: 4 })
  comprobar(r, 'tu motivo (M3.3): las mismas notas y a la misma hora que en la lección', mio.tiempos === 16 && mio.bpm === M.BPM_MOTIVO && mio.groove.map((e) => `${midi(e.nota)} ${e.inicio}`).join() === escritas.map((e) => `${midi(e.nota)} ${e.inicio}`).join())
  comprobar(r, 'tu motivo con cada sonido y cada acompañante: cabe en sus cuatro compases, y los acordes caen en su compás', S.SONIDOS.every(({ id }) => [null, S.SONIDO.nube, S.SONIDO['808sucio']].every((f) => {
    const { groove, tiempos } = conTuyo(id, {}, f)
    const el = groove.filter((e) => e.fondo)
    return tiempos === 16 && Math.max(...groove.map((e) => e.inicio + e.duracion)) <= 64 && groove.every((e) => !e.liga || e.liga.every(([n, t]) => midi(n) > 0 && t > 0)) && (!f || el[0].inicio === 0) && (f !== S.SONIDO.nube || el.map((e) => e.inicio).join() === '0,16,32,48')
  })))
  comprobar(r, 'con glide, tu motivo se desliza: una nota por compás', conTuyo('808sucio').groove.length === 4 && conTuyo('808sucio').groove[0].liga.length === 3)
  comprobar(r, 'sin motivo guardado, toca la melodía', ['pluck', '808sucio', 'wobble'].every((id) => JSON.stringify(S.fraseSinte({ ...S.SONIDO[id], frase: 'motivo' }, {})) === JSON.stringify(S.fraseSinte({ ...S.SONIDO[id], frase: 'melodia' }, {}))) && S.limpiarSonido({ ...S.SONIDO.pluck, frase: 'motivo' }).frase === 'motivo')
  comprobar(r, 'la frase va en su octava', S.fraseSinte({ ...S.SONIDO.pluck, frase: 'melodia', octava: 2 }, {}).groove[0].nota === 'A2' && S.fraseSinte({ ...S.SONIDO.pluck, frase: 'acordes', octava: 4 }, {}).groove[0].nota.join() === 'A4,C5,E5')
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
  // Lo peor del filtro: resonancia al tope y cuatro notas graves, quieto y moviéndose cinco octavas a cada lado.
  const extremos = {}
  for (const cant of [5, 0, -5]) {
    const onda = S.ondaSinte({ ...S.SONIDO.wow, filtro: { ...S.SONIDO.wow.filtro, reso: 1, corte: cant > 0 ? 200 : cant ? 6000 : 1500 }, mueve: { a: 0.3, d: 0.6, s: 0.2, r: 0.3, cant } })
    extremos[cant] = +(await render(['C2', 'E2', 'G2', 'B2'].map((n) => [n, 0, 1.5, onda]), 2)).pico.toFixed(2)
  }
  comprobar(r, `con la resonancia al tope tampoco se pasa ${JSON.stringify(extremos)}`, Object.values(extremos).every((p) => p < 0.98 && p > 0.05))
  // Y con el LFO: solo, y sumado a la envolvente.
  const conLfo = {}
  for (const [k, cant, l] of [['+5', 0, 5], ['-5', 0, -5], ['los dos', 3, 4]]) {
    const onda = S.ondaSinte({ ...S.SONIDO.wow, filtro: { ...S.SONIDO.wow.filtro, reso: 1, corte: l > 0 ? 200 : 6000 }, mueve: { a: 0.3, d: 0.6, s: 0.2, r: 0.3, cant }, lfo: { ...S.SONIDO.wobble.lfo, filtro: l } })
    conLfo[k] = +(await render(['C2', 'E2', 'G2', 'B2'].map((n) => [n, 0, 1.5, onda]), 2)).pico.toFixed(2)
  }
  comprobar(r, `con el LFO y la resonancia al tope tampoco ${JSON.stringify(conLfo)}`, Object.values(conLfo).every((p) => p < 0.98 && p > 0.05))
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

/** Lo que suena es lo que se dibuja, y un acorde cargado no pierde notas. */
async function tablas() {
  const r = (resultados.tablas = {})
  const T = await import('../../src/theory/tabla.js')
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  /** [notas, inicio, dura, onda]… → { pico, rms (0,5–1 s), espectros: por instante, los 16 armónicos de `hz` con energía 1 } */
  const render = async (notas, { segundos = 2, en = [], hz = 110 } = {}) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ notas, segundos, en, hz }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const buf = await Tone.Offline(() => notas.forEach(([n, t, d, v]) => notaOndaEn(n, 0.05 + t, d, 0.6, v)), segundos, 2)
        const d = buf.getChannelData(0)
        const sr = buf.sampleRate
        const s = d.slice(Math.round(0.5 * sr), Math.round(sr))
        const espectros = en.map((t) => {
          const n = Math.round((6 / hz) * sr)
          const i0 = Math.round((0.05 + t) * sr) - (n >> 1)
          const a = Array.from({ length: 16 }, (_, k) => {
            let [x, y] = [0, 0]
            for (let i = 0; i < n; i++) {
              const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)
              const f = (2 * Math.PI * hz * (k + 1) * i) / sr
              x += d[i0 + i] * w * Math.cos(f)
              y += d[i0 + i] * w * Math.sin(f)
            }
            return Math.hypot(x, y)
          })
          const e = Math.hypot(...a)
          return a.map((x) => x / e)
        })
        return { pico: d.reduce((m, x) => Math.max(m, Math.abs(x)), 0), rms: Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length), espectros }
      },
      { notas, segundos, en, hz },
    )
  }
  const v = S.SONIDO.vacio
  // Sin filtro que estorbe: lo que llega son los armónicos de la tabla.
  const abierto = { ...v.filtro, tipo: 'altos', corte: 80 }
  const con = (tabla, pos, otra = {}) => ({ ...v, filtro: abierto, capas: [{ ...v.capas[0], tabla, pos }, v.capas[1], v.capas[2]], ...otra })
  const EN = [0.15, 0.4, 0.8, 1.2]
  const { respuesta } = await import('../../src/theory/filtro.js')
  const quiere = (tabla, p, filtro) => {
    const a = T.recetaEn({ hojas: tabla }, p).map((x, i) => x * respuesta(filtro, 110 * (i + 1), 110).ganancia)
    const e = Math.hypot(...a)
    return a.map((x) => x / e)
  }
  const peor = {}
  for (const [k, s] of Object.entries({
    quieta: con('voz', 0.6),
    envolvente: con('basica', 0.1, { pasa: { a: 0.3, d: 0.9, s: 0.2, r: 0.3, cant: 0.9 } }),
    // Despacio: en seis hojas, un viaje rápido cambia dentro de la misma ventana que se mide.
    'hacia atrás': con('escalera', 1, { pasa: { a: 1.1, d: 3, s: 0.2, r: 0.3, cant: -0.8 } }),
    LFO: con('pulso', 0.2, { lfo: { ...v.lfo, hz: 0.7, tabla: 0.7 } }),
    'los dos': con('basica', 0.5, { pasa: { a: 0.2, d: 0.9, s: 0.4, r: 0.3, cant: -0.4 }, lfo: { ...v.lfo, hz: 0.6, tabla: 0.5 } }),
  })) {
    const { espectros } = await render([['A2', 0, 1.6, S.ondaSinte(s)]], { en: EN })
    peor[k] = +Math.max(...EN.map((t, i) => {
      const q = quiere(s.capas[0].tabla, T.posEn({ tabla: { pos: s.capas[0].pos, mueve: s.pasa }, lfo: s.lfo }, t), abierto)
      return Math.hypot(...q.map((x, j) => x - espectros[i][j]))
    })).toFixed(3)
  }
  comprobar(r, `los armónicos que suenan son los que se dibujan ${JSON.stringify(peor)}`, Object.values(peor).every((x) => x < 0.04))
  const fuerte = []
  for (const s of [v, con('basica', 1, { filtro: v.filtro }), con('voz', 0.5, { filtro: v.filtro }), { ...v, capas: v.capas.map((c, i) => ({ ...c, nivel: 1, tabla: ['escalera', 'voz', 'pulso'][i], pos: 0.4 })) }]) fuerte.push(+(await render([['A2', 0, 1.6, S.ondaSinte(s)]])).rms.toFixed(4))
  comprobar(r, `una tabla suena tan fuerte como una onda ${fuerte}`, fuerte.slice(1).every((x) => Math.abs(x / fuerte[0] - 1) < 0.12))
  // Lo más cargado: tres tablas de tres voces, resonancia al tope y todo moviéndose. Un acorde no pierde notas.
  const carga = S.ondaSinte({ ...v, capas: v.capas.map((c, i) => ({ ...c, nivel: 1, voces: 3, tabla: ['escalera', 'voz', 'basica'][i], pos: 0 })), filtro: { ...v.filtro, corte: 300, reso: 1, pend: 24 }, mueve: { ...v.mueve, a: 0.3, cant: 3 }, pasa: { ...v.pasa, a: 0.3, cant: 0.6 }, lfo: { ...v.lfo, filtro: 2, tabla: 0.4 } })
  const pico = (await render([[['C2', 'E2', 'G2', 'B2'], 0, 1.5, carga]])).pico
  comprobar(r, `con todo al tope no se pasa del techo (${pico.toFixed(2)})`, pico < 0.98 && pico > 0.05)
  const quieto = S.ondaSinte({ ...v, capas: v.capas.map((c, i) => ({ ...c, nivel: 1, voces: 3, tabla: 'escalera', pos: 0, octava: i - 1 })) })
  const acorde = await render([[['A2', 'C#3', 'E3'], 0, 1.5, quieto]], { en: [0.8], hz: 110 / 4 })
  // De 27,5 Hz en 27,5 Hz: el La2 es el 4.º, el Do♯3 el 5.º y el Mi3 el 6.º.
  comprobar(r, 'un acorde cargado suena con todas sus notas', [3, 4, 5].every((i) => acorde.espectros[0][i] > 0.15), acorde.espectros[0].slice(0, 8).map((x) => x.toFixed(2)).join())
  // Arrastrar mientras suena: la nota que ya está cambia de hoja.
  await page.goto(`${BASE}?vivo`)
  const vivo = await page.evaluate(async () => {
    const o = await import('/teoria-musical/src/audio/ondas.js')
    const { ondaSinte, SONIDO } = await import('/teoria-musical/src/theory/sinte.js')
    const s = (pos) => ondaSinte({ ...SONIDO.habla, capas: SONIDO.habla.capas.map((c, i) => (i ? c : { ...c, pos })) })
    const fijas = []
    const crear = BaseAudioContext.prototype.createConstantSource
    BaseAudioContext.prototype.createConstantSource = function () {
      const n = crear.call(this)
      fijas.push(n)
      return n
    }
    const { startAudio } = await import('/teoria-musical/src/audio/engine.js')
    startAudio()
    await new Promise((r) => setTimeout(r, 300))
    const n = o.notaSostenida('A2', s(0), 0.5)
    await new Promise((r) => setTimeout(r, 200))
    const antes = fijas[0].offset.value
    o.ajustarOndas(s(1))
    await new Promise((r) => setTimeout(r, 300))
    const despues = fijas[0].offset.value
    n.soltar()
    return [antes, despues]
  })
  comprobar(r, 'arrastrar la posición mueve la nota que suena', Math.abs(vivo[0] + 1) < 0.01 && Math.abs(vivo[1] - 1) < 0.02, vivo.join())
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

/** Las parejas: lo que suena es lo que se dibuja, el volumen no salta y se mueven mientras suenan. */
async function fm() {
  const r = (resultados.fm = {})
  const F = await import('../../src/theory/fm.js')
  const { respuesta } = await import('../../src/theory/filtro.js')
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  /** `en`: [segundos, vueltas de 110 Hz que se miran, [veces la nota…]] → sus amplitudes, con energía 1 */
  const render = async (notas, { segundos = 2, en = [] } = {}) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ notas, segundos, en }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const buf = await Tone.Offline(() => notas.forEach(([n, t, d, v]) => notaOndaEn(n, 0.05 + t, d, 0.6, v)), segundos, 2)
        const d = buf.getChannelData(0)
        const sr = buf.sampleRate
        const s = d.slice(Math.round(0.5 * sr), Math.round(sr))
        const espectros = en.map(([t, vueltas, veces]) => {
          const n = Math.round((vueltas / 110) * sr)
          const i0 = Math.round((0.05 + t) * sr) - (n >> 1)
          const a = veces.map((k) => {
            let [x, y] = [0, 0]
            for (let i = 0; i < n; i++) {
              const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)
              const f = (2 * Math.PI * 110 * k * i) / sr
              x += d[i0 + i] * w * Math.cos(f)
              y += d[i0 + i] * w * Math.sin(f)
            }
            return Math.hypot(x, y)
          })
          const e = Math.hypot(...a)
          return a.map((x) => x / e)
        })
        return { pico: d.reduce((m, x) => Math.max(m, Math.abs(x)), 0), rms: Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length), espectros }
      },
      { notas, segundos, en },
    )
  }
  const v = S.SONIDO.vacio
  const abierto = { ...v.filtro, tipo: 'altos', corte: 80 }
  const con = (parejas, otra = {}) => ({ ...v, filtro: abierto, capas: v.capas.map((c, i) => (parejas[i] ? { ...c, nivel: 1, ...parejas[i] } : { ...c, nivel: 0 })), ...otra })
  /** Las barras que se esperan de todas las capas a los `t` segundos (sumadas con su signo). */
  const quiere = (s, t) => {
    const suma = new Map()
    for (const c of s.capas.filter((x) => x.nivel)) {
      const cant = F.cantEn({}, { cant: c.fm.cant, mueve: s.fm }, t)
      const parejo = c.nivel / F.energiaFm(c.fm.r, cant)
      for (const [f, a] of F.lineasFm(c.fm.r, cant)) {
        const en = Math.round(f * 2 ** c.octava * 1000) / 1000
        suma.set(en, (suma.get(en) ?? 0) + a * parejo)
      }
    }
    const lista = [...suma].filter(([f]) => f <= 40).map(([f, a]) => [f, Math.abs(a) * respuesta(abierto, 110 * f, 110).ganancia])
    const e = Math.hypot(...lista.map((x) => x[1]))
    return lista.map(([f, a]) => [f, a / e])
  }
  const mueve = (cant, a = 0.5, d = 2) => ({ fm: { a, d, s: 0.2, r: 0.3, cant } })
  const peor = {}
  for (const [k, [s, vueltas]] of Object.entries({
    quieta: [con([{ fm: { r: 2, cant: 0.3 } }]), 20],
    metal: [con([{ fm: { r: 1.4, cant: 0.5 } }]), 40],
    grave: [con([{ fm: { r: 0.5, cant: 0.4 } }]), 20],
    'dos parejas': [con([{ fm: { r: 1, cant: 0.2 } }, { fm: { r: 14, cant: 0.1 }, nivel: 0.4 }]), 20],
    'una octava arriba': [con([{ fm: { r: 3, cant: 0.3 }, octava: 1 }]), 20],
    envolvente: [con([{ fm: { r: 2, cant: 0.1 } }], mueve(0.5)), 6],
    'hacia abajo': [con([{ fm: { r: 1, cant: 0.6 } }], mueve(-0.5)), 6],
  })) {
    const EN = [0.3, 0.8, 1.3]
    const metas = EN.map((t) => quiere(s, t))
    const { espectros } = await render([['A2', 0, 1.7, S.ondaSinte(s)]], { en: metas.map((m, i) => [EN[i], vueltas, m.map((x) => x[0])]) })
    peor[k] = +Math.max(...metas.map((m, i) => Math.hypot(...m.map(([, a], j) => a - espectros[i][j])))).toFixed(3)
  }
  comprobar(r, `las barras que suenan son las que se dibujan ${JSON.stringify(peor)}`, Object.values(peor).every((x) => x < 0.04))
  const fuerte = []
  for (const s of [v, con([{ fm: { r: 2, cant: 0 } }]), con([{ fm: { r: 1.4, cant: 0.8 } }]), con([{ fm: { r: 1, cant: 0.3 } }, { fm: { r: 1, cant: 0.3 } }, { fm: { r: 7, cant: 0.5 } }])]) fuerte.push(+(await render([['A2', 0, 1.6, S.ondaSinte({ ...s, filtro: v.filtro })]])).rms.toFixed(4))
  comprobar(r, `una pareja suena tan fuerte como una onda ${fuerte}`, fuerte.slice(1).every((x) => Math.abs(x / fuerte[0] - 1) < 0.12))
  const cargado = con([0.5, 3.5, 14].map((x) => ({ fm: { r: x, cant: 0.6 }, voces: 3 })), { ...mueve(0.4, 0.3), filtro: { ...v.filtro, corte: 300, reso: 1, pend: 24 }, mueve: { ...v.mueve, a: 0.3, cant: 3 }, lfo: { ...v.lfo, filtro: 2, altura: 1 } })
  const pico = (await render([[['C2', 'E2', 'G2', 'B2'], 0, 1.5, S.ondaSinte(cargado)]])).pico
  comprobar(r, `con todo al tope no se pasa del techo (${pico.toFixed(2)})`, pico < 0.98 && pico > 0.05)
  await page.addInitScript(() => {
    const viejo = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (d, ...x) {
      if (d instanceof AudioDestinationNode && this.context instanceof AudioContext) {
        window.__m ??= new AnalyserNode(this.context, { fftSize: 16384, smoothingTimeConstant: 0 })
        viejo.call(this, window.__m)
      }
      return viejo.call(this, d, ...x)
    }
  })
  // Arrastrar mientras suena: la nota que ya está cambia de proporción y de cantidad. Se mide su espectro en vivo.
  await page.goto(`${BASE}?vivo`)
  const vivo = await page.evaluate(async () => {
    const o = await import('/teoria-musical/src/audio/ondas.js')
    const { ondaSinte, SONIDO } = await import('/teoria-musical/src/theory/sinte.js')
    const { startAudio } = await import('/teoria-musical/src/audio/engine.js')
    const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
    const s = (r, cant) => ondaSinte({ ...SONIDO.vacio, capas: SONIDO.vacio.capas.map((c, i) => (i ? c : { ...c, fm: { r, cant } })) })
    startAudio()
    await pausa(300)
    const n = o.notaSostenida('A3', s(1, 0), 0.5)
    const barras = () => {
      const m = window.__m
      const f = new Float32Array(m.frequencyBinCount)
      m.getFloatFrequencyData(f)
      const bin = m.context.sampleRate / m.fftSize
      return [1, 2, 2.5, 4.5].map((k) => Math.max(...[-1, 0, 1].map((j) => f[Math.round((220 * k) / bin) + j])))
    }
    await pausa(700)
    const sola = barras()
    o.ajustarOndas(s(1, 0.4))
    await pausa(700)
    const llena = barras()
    o.ajustarOndas(s(3.5, 0.4))
    await pausa(700)
    const metal = barras()
    n.soltar()
    return { sola, llena, metal }
  })
  const [uno, dos, medio, alto] = [0, 1, 2, 3]
  comprobar(r, 'arrastrar el punto cambia la nota que suena', vivo.sola[dos] < vivo.sola[uno] - 40 && vivo.llena[dos] > vivo.llena[uno] - 15 && vivo.llena[medio] < vivo.llena[dos] - 25 && vivo.metal[medio] > vivo.metal[dos] + 25 && vivo.metal[alto] > vivo.metal[dos] + 25, JSON.stringify(vivo))
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

/** El toque en cualquier onda: la altura que cae y se liga, la suciedad con el mismo volumen, y la tecla que no vuelve a golpear. */
async function toque() {
  const r = (resultados.toque = {})
  const { alturaEn } = await import('../../src/theory/mueve.js')
  const { frecuencia } = await import('../../src/theory/notas.js')
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  /** `en`: segundos en los que se mide la altura (cuánto dura una vuelta, por autocorrelación alrededor de `cerca` Hz). */
  const render = async (notas, { segundos = 2, en = [], barras = [] } = {}) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ notas, segundos, en, barras }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const buf = await Tone.Offline(() => notas.forEach(([n, t, d, v, liga]) => notaOndaEn(n, 0.05 + t, d, 0.6, v, liga)), segundos, 2)
        const d = buf.getChannelData(0)
        const sr = buf.sampleRate
        const s = d.slice(Math.round(0.1 * sr), Math.round(1 * sr))
        const alturas = en.map(([t, cerca]) => {
          const [i0, n] = [Math.round((0.05 + t) * sr), Math.round((2.5 / cerca) * sr)]
          let mejor = [-2, 0]
          const parecido = (k) => {
            let [a, b, c] = [0, 0, 0]
            for (let i = i0 - (n >> 1); i < i0 + (n >> 1); i++) {
              const [x, y] = [d[i - (k >> 1)], d[i - (k >> 1) + k]]
              a += x * y
              b += x * x
              c += y * y
            }
            return a / Math.sqrt(b * c)
          }
          for (let k = Math.floor((sr / cerca) * 0.85); k <= (sr / cerca) * 1.18; k++) {
            const p = parecido(k)
            if (p > mejor[0]) mejor = [p, k]
          }
          const [a, b, c] = [-1, 0, 1].map((j) => parecido(mejor[1] + j))
          return sr / (mejor[1] + (a - c) / (2 * (a - 2 * b + c)))
        })
        const espectros = barras.map(([t, hz]) => {
          const n = Math.round((20 / hz) * sr)
          const i0 = Math.round((0.05 + t) * sr) - (n >> 1)
          const a = Array.from({ length: 12 }, (_, k) => {
            let [x, y] = [0, 0]
            for (let i = 0; i < n; i++) {
              const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)
              const f = (2 * Math.PI * hz * (k + 1) * i) / sr
              x += d[i0 + i] * w * Math.cos(f)
              y += d[i0 + i] * w * Math.sin(f)
            }
            return Math.hypot(x, y)
          })
          const e = Math.hypot(...a)
          return a.map((x) => x / e)
        })
        return { pico: d.reduce((m, x) => Math.max(m, Math.abs(x)), 0), rms: Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length), alturas, espectros }
      },
      { notas, segundos, en, barras },
    )
  }
  const v = S.SONIDO.vacio
  const con = (capa, t = {}, otra = {}) => S.ondaSinte({ ...v, capas: v.capas.map((c, i) => (i ? c : { ...c, ...capa })), toque: { ...v.toque, ...t }, ...otra })
  const ONDAS = { seno: { forma: 'seno' }, sierra: {}, tabla: { tabla: 'escalera', pos: 0.4 }, fm: { fm: { r: 1, cant: 0.25 } }, metal: { fm: { r: 3, cant: 0.3 } } }
  const cents = (a, b) => Math.abs(1200 * Math.log2(a / b))
  const [cae, liga] = [{}, {}]
  for (const [k, capa] of Object.entries(ONDAS)) {
    // Una caída lenta, para poder medirla: 12 semitonos en 0,5 s.
    const EN = [0.06, 0.12, 0.2, 0.7].map((t) => [t, 110 * 2 ** (alturaEn({ semis: 12, t: 0.5 }, t) / 12)])
    const a = (await render([['A2', 0, 1.2, con(capa, { semis: 12, t: 0.5 })]], { en: EN })).alturas
    cae[k] = Math.round(Math.max(...a.map((x, i) => cents(x, EN[i][1]))))
    const LI = [[0.3, 110], [0.7, 110 * 2 ** (3.5 / 12)], [1, frecuencia('E3')], [1.5, frecuencia('E2')]]
    const b = (await render([['A2', 0, 1.8, con(capa, { glide: 0.4 }), [['E3', 0.5], ['E2', 1.05]]]], { en: LI })).alturas
    liga[k] = Math.round(Math.max(...b.map((x, i) => cents(x, LI[i][1]))))
  }
  comprobar(r, `el golpe cae como se dibuja, en cualquier onda (cents) ${JSON.stringify(cae)}`, Object.values(cae).every((x) => x < 40))
  comprobar(r, `el glide pasa por donde debe y llega (cents) ${JSON.stringify(liga)}`, Object.values(liga).every((x) => x < 25))
  // Una pareja que se deslizó suena como si hubiera nacido en esa nota.
  const suelta = con({ fm: { r: 1, cant: 0.3 } }, { glide: 0.1 }, { filtro: { ...v.filtro, tipo: 'altos', corte: 40 } })
  const E3 = frecuencia('E3')
  const [x] = (await render([['A2', 0, 1.5, suelta, [['E3', 0.4]]]], { barras: [[1, E3]] })).espectros
  const [y] = (await render([['E3', 0, 1.5, suelta]], { barras: [[1, E3]] })).espectros
  const lejos = Math.hypot(...x.map((a, i) => a - y[i]))
  comprobar(r, `FM: al llegar suena como la nota de verdad (${lejos.toFixed(3)})`, lejos < 0.03)
  const db = {}
  for (const [k, capa] of Object.entries(ONDAS)) {
    const [l, t, s] = await Promise.all([0]).then(async () => [(await render([['A2', 0, 1.2, con(capa)]])).rms, (await render([['A2', 0, 1.2, con(capa, { sucio: 0.4 })]])).rms, (await render([['A2', 0, 1.2, con(capa, { sucio: 1 })]])).rms])
    db[k] = [t, s].map((z) => +(20 * Math.log10(z / l)).toFixed(1))
  }
  comprobar(r, `ensuciar no sube el volumen (dB) ${JSON.stringify(db)}`, Object.values(db).flat().every((z) => Math.abs(z) < 1.6))
  const carga = S.ondaSinte({ ...S.SONIDO.pad, toque: { semis: 48, t: 0.2, sucio: 1, glide: 0 }, capas: S.SONIDO.pad.capas.map((c) => ({ ...c, nivel: 1, voces: 7 })), filtro: { ...S.SONIDO.pad.filtro, reso: 1, corte: 400 } })
  const { pico } = await render([[['C2', 'E2', 'G2', 'B2'], 0, 1.5, carga]])
  comprobar(r, `con todo al tope no se pasa del techo (${pico.toFixed(2)})`, pico < 0.98 && pico > 0.05)
  // En vivo: la tecla ligada, la suciedad con el dedo y la voz que ya se apagó.
  await page.goto(`${BASE}?vivo`)
  const vivo = await page.evaluate(async () => {
    const o = await import('/teoria-musical/src/audio/ondas.js')
    const { ondaSinte, SONIDO } = await import('/teoria-musical/src/theory/sinte.js')
    const { startAudio } = await import('/teoria-musical/src/audio/engine.js')
    const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
    let n = 0
    const crear = BaseAudioContext.prototype.createWaveShaper
    BaseAudioContext.prototype.createWaveShaper = function () {
      n++
      return crear.call(this)
    }
    const s = (toque) => ondaSinte({ ...SONIDO['808sucio'], toque: { ...SONIDO['808sucio'].toque, ...toque } })
    startAudio()
    await pausa(300)
    const a = o.notaSostenida('A2', s({ sucio: 0 }), 0.5)
    const limpia = n
    await pausa(150)
    const liga = a.deslizar('E3', 0.1)
    o.ajustarOndas(s({ sucio: 0.5 }))
    const sucia = n
    await pausa(1600)
    const callada = a.deslizar('A2', 0.1)
    a.soltar()
    const b = o.notaSostenida('A2', s({ glide: 0 }), 0.5)
    const sinGlide = b.deslizar('E3', 0.1)
    b.soltar()
    return { limpia, sucia, liga, callada, sinGlide }
  })
  comprobar(r, 'la tecla se liga; si ya se apagó o no hay glide, golpea de nuevo; la suciedad se mueve sonando', vivo.liga === true && vivo.callada === false && vivo.sinGlide === false && vivo.limpia === 0 && vivo.sucia === 1, JSON.stringify(vivo))
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

/** La P3.10: los lados en cualquier onda, el dedo en las notas largas y dos sonidos a la vez. */
async function duo() {
  const r = (resultados.duo = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage()
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  const render = async (notas, segundos, en = []) => {
    await page.goto(`${BASE}?${Math.random()}`)
    return page.evaluate(
      async ({ notas, segundos, en }) => {
        const texto = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
        const Tone = await import(texto.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
        const { notaOndaEn } = await import('/teoria-musical/src/audio/ondas.js')
        const buf = await Tone.Offline(() => notas.forEach(([n, t, d, v, vel, liga]) => notaOndaEn(n, 0.05 + t, d, vel ?? 0.6, v, liga)), segundos, 2)
        const [a, b] = [0, 1].map((c) => buf.getChannelData(c))
        const sr = buf.sampleRate
        const rms = (d, x, y) => Math.sqrt(d.slice(Math.round(x * sr), Math.round(y * sr)).reduce((s, z) => s + z * z, 0) / ((y - x) * sr))
        // Brillo: cuánto cambia de una muestra a otra, frente a su volumen.
        const brillo = (x, y) => rms(a.map((z, i) => z - (a[i - 1] ?? 0)), x, y) / rms(a, x, y)
        const dif = rms(a.map((z, i) => z - b[i]), 0.5, segundos - 0.2)
        const [l, d] = [rms(a, 0.5, segundos - 0.2), rms(b, 0.5, segundos - 0.2)]
        return { pico: Math.max(...[a, b].map((x) => x.reduce((m, z) => Math.max(m, Math.abs(z)), 0))), l, d, dif, total: Math.hypot(l, d), brillos: en.map(([x, y]) => brillo(x, y)) }
      },
      { notas, segundos, en },
    )
  }
  const v = S.SONIDO.vacio
  const con = (capa, lado) => S.ondaSinte({ ...v, capas: v.capas.map((c, i) => (i ? c : { ...c, voces: 3, sep: 24, ...capa, lado })) })
  const abre = {}
  for (const [k, capa] of Object.entries({ sierra: {}, tabla: { tabla: 'voz', pos: 0.5 }, fm: { fm: { r: 2, cant: 0.3 } } })) {
    const [centro, lados] = [await render([['A3', 0, 3.4, con(capa, 0)]], 3.5), await render([['A3', 0, 3.4, con(capa, 1)]], 3.5)]
    abre[k] = { centro: +(centro.dif / centro.l).toFixed(3), lados: +(lados.dif / lados.l).toFixed(2), dB: +(20 * Math.log10(lados.total / centro.total)).toFixed(1), equilibrio: +(20 * Math.log10(lados.l / lados.d)).toFixed(1) }
  }
  comprobar(r, `Lados abre cualquier onda y no cambia el volumen ${JSON.stringify(abre)}`, Object.values(abre).every((x) => x.centro < 0.001 && x.lados > 0.5 && Math.abs(x.dB) < 1.5 && Math.abs(x.equilibrio) < 3.5))
  const solista = S.ondaSinte(S.SONIDO.solista)
  const [crece, quieta] = [solista, { ...solista, dedo: 0 }].map((o) => [['A4', 0, 2, o]])
  const [x, y] = [(await render(crece, 2.4, [[0.5, 0.75], [1.5, 1.9]])).brillos, (await render(quieta, 2.4, [[0.5, 0.75], [1.5, 1.9]])).brillos]
  comprobar(r, 'en la frase, una nota larga crece como con el dedo', Math.abs(x[0] - y[0]) < 0.001 && x[1] > y[1] * 1.2, JSON.stringify([x, y]))
  const picos = {}
  for (const [a, b] of [['solista', 'nube'], ['lead', 'coro'], ['nube', 'solista'], ['wobble', 'nube'], ['808sucio', 'coro'], ['bajo', 'organo']]) {
    const s = S.SONIDO[a]
    const onda = S.ondaSinte(s)
    const f = S.fraseSinte(s, onda, S.SONIDO[b])
    const paso = 60 / f.bpm / 4
    const notas = f.groove.filter((e) => e.inicio * paso < 3).map((e) => [e.nota, e.inicio * paso, e.duracion * paso, e.onda, e.velocity, e.liga])
    picos[`${a} + ${b}`] = +(await render([...notas, ...['C', 'E', 'G'].map((n) => [`${n}${s.octava}`, 1.2, 1.2, onda])], 3.2)).pico.toFixed(2)
  }
  comprobar(r, `dos sonidos y tres dedos: no se pasan del techo ${JSON.stringify(picos)}`, Object.values(picos).every((p) => p < 0.98 && p > 0.05))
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
  const CON_FILTRO = { lecciones: { ...HECHA.lecciones, '13.5': { completada: true } }, retos: {} }
  const abrir = async (sinte, hechas = HECHA) => {
    await preparar(hechas, sinte)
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
  } else if (parte === 3) {
    // La envolvente del filtro: llega con la P3.5.
    await abrir()
    comprobar(r, 'sin la P3.5: ni selector ni sonidos nuevos', !(await page.locator('[data-mira]').count()) && !(await page.locator('[data-sonido="wow"]').count()))
    await abrir(null, CON_FILTRO)
    const abajo = () => page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    await cabe('volumen')
    comprobar(r, 'empieza en Volumen', (await page.locator('[data-mira="volumen"][aria-pressed="true"]').count()) === 1 && !(await page.locator('[data-camino]').count()))
    await page.locator('[data-mira="filtro"]').click()
    await espera(250)
    await cabe('filtro')
    comprobar(r, 'el teclado sigue a la vista', (await abajo()) <= 765, await abajo())
    await foto('sinte-mueve-cero')
    // La cantidad, con la perilla (sale del cero) y con el punto.
    const cant = async () => (await guardado()).actual.mueve.cant
    await page.locator('[data-perilla="cant"] [role="slider"]').focus()
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowUp')
    const conPerilla = await cant()
    const p = await page.locator('[data-punto-env="a"] circle').boundingBox()
    await page.mouse.move(p.x + 12, p.y + 12)
    await page.mouse.down()
    await page.mouse.move(p.x + 40, p.y + 60, { steps: 6 })
    await page.mouse.up()
    const m = (await guardado()).actual.mueve
    comprobar(r, 'cantidad: la perilla y el punto mueven lo mismo; de lado, el ataque', conPerilla === 2 && m.cant < 0 && m.a > 0.01, `${conPerilla} ${JSON.stringify(m)}`)
    comprobar(r, 'el volumen no se toca', JSON.stringify((await guardado()).actual.env) === JSON.stringify(S.SONIDO.pluck.env))
    await foto('sinte-mueve-abajo')
    // El Wow y la pestaña Filtro: la curva se mueve sola y el alcance va en oro.
    await page.locator('[data-sonido="wow"]').click()
    await espera(500)
    await foto('sinte-wow')
    await page.locator('[data-pestana="filtro"]').click()
    await espera(250)
    const curvas = new Set()
    for (let i = 0; i < 10; i++) {
      curvas.add(await page.locator('[data-dibujo-onda="filtro"] [data-trazo]').getAttribute('d'))
      await espera(60)
    }
    comprobar(r, 'Filtro: la curva se mueve sola, con su alcance en oro', curvas.size > 3 && (await page.locator('[data-alcance]').count()) === 1 && (await page.locator('[data-hasta]').count()) === 1, curvas.size)
    await foto('sinte-wow-filtro')
    await page.locator('[data-panel-play]').click()
    await espera(700)
    await page.locator('[data-perilla="corte"] [role="slider"]').focus()
    await page.keyboard.press('ArrowUp')
    comprobar(r, 'Filtro: el corte se sigue girando', (await guardado()).actual.filtro.corte > 260)
    // Se guarda con todo.
    await page.locator('[data-guardar]').click()
    await espera(300)
    await page.locator('[data-guardar-listo]').click()
    await espera(300)
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'se guarda con su envolvente del filtro', (await guardado()).mios[0].mueve.cant === 4 && (await cant()) === 4)
  } else if (parte === 4) {
    // La pestaña LFO: llega con la P3.6.
    await abrir(null, CON_FILTRO)
    comprobar(r, 'sin la P3.6: ni pestaña ni sonidos', !(await page.locator('[data-pestana="lfo"]').count()) && !(await page.locator('[data-sonido="wobble"]').count()))
    await abrir(null, { lecciones: { ...CON_FILTRO.lecciones, '13.6': { completada: true } }, retos: {} })
    const l = async () => (await guardado()).actual.lfo
    const abajo = () => page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    await page.locator('[data-pestana="lfo"]').click()
    await espera(300)
    await cabe('LFO')
    comprobar(r, 'el teclado sigue a la vista', (await abajo()) <= 765, await abajo())
    await foto('sinte-lfo-cero')
    // Prenderlo mientras suena: la melodía pasa a notas largas y no se para.
    await page.locator('[data-panel-play]').click()
    await espera(300)
    const jalar = async (dx, dy) => {
      const c = await page.locator('[data-cresta]').boundingBox()
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
      await page.mouse.down()
      await page.mouse.move(c.x + c.width / 2 + dx, c.y + c.height / 2 + dy, { steps: 5 })
      await page.mouse.up()
    }
    await page.locator('[data-destino-lfo="volumen"]').click()
    const antes = await l()
    await jalar(0, 40)
    comprobar(r, 'la cresta le da cantidad a su destino, y sigue sonando', (await l()).volumen > 0.3 && (await l()).filtro === 0 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, JSON.stringify(await l()))
    await jalar(-14, 0)
    const figura = await page.locator('[data-perilla="hz"]').textContent()
    comprobar(r, 'a la izquierda, más rápido y de figura en figura', (await l()).hz > antes.hz && /1\//.test(figura), `${antes.hz} ${(await l()).hz} ${figura}`)
    await page.locator('[data-modo-lfo="aTempo"]').click()
    await page.locator('[data-modo-lfo="porNota"]').click()
    await page.locator('[data-forma-lfo="cuadrada"]').click()
    await page.locator('[data-perilla="entra"] [role="slider"]').focus()
    for (let i = 0; i < 30; i++) await page.keyboard.press('ArrowUp')
    const m = await l()
    comprobar(r, 'libre, por su cuenta, cuadrada y con entrada', !m.aTempo && !m.porNota && m.forma === 'cuadrada' && m.entra > 0.1 && /Hz/.test(await page.locator('[data-perilla="hz"]').textContent()), JSON.stringify(m))
    await espera(400)
    await cabe('LFO en Hz')
    await foto('sinte-lfo-volumen')
    // Los sonidos nuevos.
    await page.locator('[data-sonido="canta"]').click()
    await espera(300)
    comprobar(r, 'Canta abre en Altura', (await page.locator('[data-destino-lfo="altura"][aria-pressed="true"]').count()) === 1 && /35/.test(await page.locator('[data-destino-lfo="altura"]').textContent()))
    await page.locator('[data-sonido="wobble"]').click()
    await espera(500)
    await foto('sinte-wobble')
    comprobar(r, 'el punto de oro recorre la onda', (await page.locator('[data-vivo]').evaluate((e) => e.style.opacity)) === '1')
    await page.locator('[data-pestana="filtro"]').click()
    await espera(250)
    const curvas = new Set()
    for (let i = 0; i < 10; i++) {
      curvas.add(await page.locator('[data-dibujo-onda="filtro"] [data-trazo]').getAttribute('d'))
      await espera(60)
    }
    comprobar(r, 'Filtro: la curva se mueve con el LFO, con su alcance en oro', curvas.size > 3 && (await page.locator('[data-hasta]').count()) === 1, curvas.size)
    await page.locator('[data-guardar]').click()
    await espera(300)
    await page.locator('[data-guardar-listo]').click()
    await espera(300)
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'se guarda con su LFO', (await guardado()).mios[0].lfo.filtro === 4.2)
    comprobar(r, 'sin la P3.7: ni tablas ni sus sonidos', !(await page.locator('[data-destino-lfo="tabla"]').count()) && !(await page.locator('[data-sonido="habla"]').count()))
    await page.locator('[data-pestana="onda"]').click()
    comprobar(r, 'sin la P3.7: Onda como antes', !(await page.locator('[data-modo-onda]').count()) && /Onda 1/.test(await page.locator('[data-capa="0"]').innerText()))
  } else if (parte === 5) {
    // Las tablas: llegan con la P3.7.
    await abrir(null, { lecciones: { ...CON_FILTRO.lecciones, '13.6': { completada: true }, '13.7': { completada: true } }, retos: {} })
    const s = async () => (await guardado()).actual
    const abajo = () => page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    const revisar = async (n) => {
      await espera(300)
      await cabe(n)
      comprobar(r, `${n}: el teclado sigue a la vista`, (await abajo()) <= 765, await abajo())
      await foto(`sinte-tabla-${n}`)
    }
    const arrastrar = async (sel, dx, dy) => {
      const c = await page.locator(sel).boundingBox()
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
      await page.mouse.down()
      await page.mouse.move(c.x + c.width / 2 + dx, c.y + c.height / 2 + dy, { steps: 5 })
      await page.mouse.up()
    }
    const DIBUJO = '[data-dibujo-onda="tabla"] svg'
    // Sin tabla todavía: un botón la pone, con la misma forma que tenía.
    await page.locator('[data-mira="tabla"]').click()
    await page.locator('[data-poner="tabla"]').click()
    comprobar(r, 'sin tabla: un botón la pone y suena igual', (await s()).capas[0].tabla === 'basica' && (await s()).capas[0].pos === 1 && (await page.locator('[data-camino="tabla"]').count()) === 1)
    await arrastrar('[data-punto-env="a"] circle', 30, 60)
    const p1 = (await s()).pasa
    await page.locator('[data-perilla="cant"] [role="slider"]').focus()
    await page.keyboard.press('Home')
    comprobar(r, 'envolvente: el punto y la perilla mueven lo mismo; volumen y filtro, quietos', p1.cant < -0.3 && p1.a > 0.005 && (await s()).pasa.cant === -1 && (await s()).mueve.cant === 0 && JSON.stringify((await s()).env) === JSON.stringify(S.SONIDO.pluck.env), JSON.stringify(p1))
    await revisar('envolvente')
    // Onda: una onda o una tabla, y la posición con el dedo.
    await page.locator('[data-pestana="onda"]').click()
    await page.locator('[data-tabla="voz"]').click()
    await page.locator('[data-panel-play]').click()
    await arrastrar(DIBUJO, 0, 30)
    const pos = (await s()).capas[0].pos
    comprobar(r, 'onda: hacia abajo regresa, y no deja de sonar', (await s()).capas[0].tabla === 'voz' && pos < 0.7 && pos > 0.2 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, pos)
    comprobar(r, 'en oro, a dónde la llevan', (await page.locator('[data-dibujo-onda="tabla"] [data-llega]').count()) === 1)
    await page.locator('[data-perilla="voces"] [role="slider"]').focus()
    await page.keyboard.press('End')
    comprobar(r, 'hasta 3 voces', (await s()).capas[0].voces === 3)
    await revisar('onda')
    await page.locator('[data-modo-onda="onda"]').click()
    comprobar(r, 'de regreso a una onda', (await s()).capas[0].tabla === null && (await page.locator('[data-suma]').count()) === 1)
    await page.locator('[data-capa="1"]').click()
    await page.locator('[data-modo-onda="tabla"]').click()
    comprobar(r, 'la 2 se prende y puede ser tabla, sin tocar la 1', (await s()).capas[1].tabla === 'basica' && (await s()).capas[1].nivel > 0.5 && (await s()).capas[0].tabla === null)
    // Cristal y Habla.
    await page.locator('[data-sonido="cristal"]').click()
    await espera(500)
    const lineas = new Set()
    for (let i = 0; i < 10; i++) {
      lineas.add(await page.locator('[data-dibujo-onda="tabla"] [data-trazo]').getAttribute('d'))
      await espera(60)
    }
    comprobar(r, 'Cristal: la onda que suena se mueve sola', lineas.size > 3, lineas.size)
    await foto('sinte-cristal')
    await page.locator('[data-sonido="habla"]').click()
    await page.locator('[data-pestana="lfo"]').click()
    await espera(500)
    comprobar(r, 'Habla abre en Tabla, con su cantidad y el punto de oro', (await page.locator('[data-destino-lfo="tabla"][aria-pressed="true"]').count()) === 1 && /50/.test(await page.locator('[data-destino-lfo="tabla"]').textContent()) && (await page.locator('[data-vivo]').evaluate((e) => e.style.opacity)) === '1')
    await revisar('lfo')
    await page.locator('[data-panel-play]').click()
    await arrastrar('[data-cresta]', 0, -18)
    comprobar(r, 'la cresta sube: recorre más tabla', (await s()).lfo.tabla > 0.6 && (await s()).lfo.filtro === 0, (await s()).lfo.tabla)
    await page.locator('[data-guardar]').click()
    await espera(300)
    await page.locator('[data-guardar-listo]').click()
    await espera(300)
    const antes = (await guardado()).mios[0]
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'se guarda con su tabla', antes.capas[0].tabla === 'voz' && antes.lfo.tabla > 0.6 && JSON.stringify((await guardado()).mios[0]) === JSON.stringify(antes))
    // El final de la P3.7 lleva directo.
    await preparar({ lecciones: { '13.4': { completada: true }, '13.7': { paso: 15 } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.7/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
    for (let i = 0; i < 4 && !(await page.locator('[data-abrir-sinte]').count()); i++) {
      await page.locator('[data-boton-accion] button').first().click({ timeout: 2000 }).catch(() => null)
      await espera(600)
    }
    comprobar(r, 'al terminar la P3.7: «Abrir el Sintetizador»', (await page.locator('[data-abrir-sinte]').count()) === 1)
  } else if (parte === 6) {
    // La FM: llega con la P3.8.
    const HASTA = Object.fromEntries(['13.4', '13.5', '13.6', '13.7'].map((id) => [id, { completada: true }]))
    await abrir(null, { lecciones: HASTA, retos: {} })
    await page.locator('[data-pestana="onda"]').click()
    comprobar(r, 'sin la P3.8: ni FM ni sus sonidos', !(await page.locator('[data-modo-onda="fm"]').count()) && (await page.locator('[data-modo-onda="tabla"]').count()) === 1 && !(await page.locator('[data-sonido="piano"]').count()))
    await abrir(null, { lecciones: { ...HASTA, '13.8': { completada: true } }, retos: {} })
    const s = async () => (await guardado()).actual
    const abajo = () => page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    const revisar = async (n) => {
      await espera(300)
      await cabe(n)
      comprobar(r, `${n}: el teclado sigue a la vista`, (await abajo()) <= 765, await abajo())
      const partidos = await page.locator('[data-mira], [data-modo-onda]').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.clientHeight > 52).map((e) => e.innerText))
      comprobar(r, `${n}: ningún botón se parte`, partidos.length === 0, partidos.join())
      await foto(`sinte-fm-${n}`)
    }
    const arrastrar = async (sel, dx, dy) => {
      const c = await page.locator(sel).boundingBox()
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
      await page.mouse.down()
      await page.mouse.move(c.x + c.width / 2 + dx, c.y + c.height / 2 + dy, { steps: 5 })
      await page.mouse.up()
    }
    await page.locator('[data-mira="fm"]').click()
    await page.locator('[data-poner="fm"]').click()
    comprobar(r, 'sin pareja: un botón la pone', (await s()).capas[0].fm?.r === 2 && (await page.locator('[data-camino="fm"]').count()) === 1)
    await arrastrar('[data-punto-env="a"] circle', 30, -40)
    const e1 = (await s()).fm
    await page.locator('[data-perilla="cant"] [role="slider"]').focus()
    await page.keyboard.press('End')
    comprobar(r, 'envolvente: el punto y la perilla mueven lo mismo; lo demás, quieto', e1.cant > 0.2 && e1.a > 0.005 && (await s()).fm.cant === 1 && (await s()).pasa.cant === 0 && (await s()).mueve.cant === 0 && JSON.stringify((await s()).env) === JSON.stringify(S.SONIDO.pluck.env), JSON.stringify(e1))
    await revisar('envolvente')
    // Onda: un solo punto, proporción y cantidad.
    await page.locator('[data-pestana="onda"]').click()
    comprobar(r, 'onda: en oro, a dónde la llevan', (await page.locator('[data-dibujo-onda="fm"] [data-llega]').count()) === 1)
    await page.locator('[data-panel-play]').click()
    await arrastrar('[data-punto-fm] circle', 60, -30)
    const p = (await s()).capas[0].fm
    comprobar(r, 'onda: un punto, dos cosas, y no deja de sonar', p.r > 2 && p.cant > 0.4 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, JSON.stringify(p))
    await page.locator('[data-perilla="voces"] [role="slider"]').focus()
    await page.keyboard.press('End')
    comprobar(r, 'hasta 3 voces', (await s()).capas[0].voces === 3)
    await revisar('onda')
    await page.locator('[data-modo-onda="tabla"]').click()
    comprobar(r, 'de pareja a tabla', (await s()).capas[0].fm === null && (await s()).capas[0].tabla === 'basica')
    await page.locator('[data-modo-onda="fm"]').click()
    comprobar(r, 'de tabla a pareja', (await s()).capas[0].tabla === null && (await s()).capas[0].fm.r === 2)
    await page.locator('[data-modo-onda="onda"]').click()
    await page.locator('[data-capa="1"]').click()
    await page.locator('[data-modo-onda="fm"]').click()
    comprobar(r, 'la 2 puede ser una pareja, sin tocar la 1', (await s()).capas[0].fm === null && (await s()).capas[1].fm.r === 2)
    // Los sonidos nuevos.
    await page.locator('[data-sonido="metal"]').click()
    await espera(500)
    const lineas = new Set()
    for (let i = 0; i < 10; i++) {
      lineas.add(await page.locator('[data-dibujo-onda="fm"] [data-trazo]').getAttribute('d'))
      await espera(60)
    }
    comprobar(r, 'Metal: la onda que suena se mueve sola', lineas.size > 3, lineas.size)
    await page.locator('[data-sonido="campana"]').click()
    await espera(400)
    await page.locator('[data-pestana="filtro"]').click()
    comprobar(r, 'Campana: sus barras se ven en el filtro', (await page.locator('[data-dibujo-onda="filtro"] [data-armonico]').count()) > 8)
    await revisar('filtro')
    await page.locator('[data-sonido="piano"]').click()
    await page.locator('[data-pestana="env"]').click()
    await espera(500)
    comprobar(r, 'Piano: el punto de oro recorre su envolvente', (await page.locator('[data-camino="fm"]').count()) === 1 && Number(await page.locator('[data-vivo]').evaluate((e) => e.style.opacity)) > 0.1)
    await foto('sinte-piano')
    await page.locator('[data-panel-play]').click()
    await page.locator('[data-guardar]').click()
    await espera(300)
    await page.locator('[data-guardar-listo]').click()
    await espera(300)
    const antes = (await guardado()).mios[0]
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'se guarda con sus parejas', antes.capas[1].fm.r === 14 && antes.fm.cant === 0.17 && JSON.stringify((await guardado()).mios[0]) === JSON.stringify(antes))
    // El final de la P3.8 lleva directo.
    await preparar({ lecciones: { '13.4': { completada: true }, '13.8': { paso: 14 } }, retos: {} })
    await page.goto(BASE + '#/leccion/13.8/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
    for (let i = 0; i < 4 && !(await page.locator('[data-abrir-sinte]').count()); i++) {
      await page.locator('[data-boton-accion] button').first().click({ timeout: 2000 }).catch(() => null)
      await espera(600)
    }
    comprobar(r, 'al terminar la P3.8: «Abrir el Sintetizador»', (await page.locator('[data-abrir-sinte]').count()) === 1)
  } else if (parte === 7) {
    // El toque: llega con la P3.9.
    const HASTA = Object.fromEntries(['13.4', '13.5', '13.6', '13.7', '13.8'].map((id) => [id, { completada: true }]))
    await abrir(null, { lecciones: HASTA, retos: {} })
    comprobar(r, 'sin la P3.9: ni pestaña ni 808', !(await page.locator('[data-pestana="toque"]').count()) && !(await page.locator('[data-sonido="808sucio"]').count()))
    await abrir(null, { lecciones: { ...HASTA, '13.9': { completada: true } }, retos: {} })
    const s = async () => (await guardado()).actual
    await page.locator('[data-pestana="toque"]').click()
    await espera(300)
    await cabe('toque')
    const abajo = await page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    comprobar(r, 'el teclado sigue a la vista', abajo <= 765, abajo)
    const partidas = await page.locator('[data-pestana]').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.clientHeight > 48).map((e) => e.innerText))
    comprobar(r, 'la onda del toque se dibuja', await page.locator('[data-dibujo-onda="808"] [data-trazo]').evaluate((e) => e.getBBox().height > 20))
    comprobar(r, 'las cinco pestañas caben', partidas.length === 0 && (await page.locator('[data-pestana]').count()) === 5, partidas.join())
    comprobar(r, 'un Pluck no se llama 808', (await page.locator('[data-que]').textContent()) === '')
    const arrastrar = async (k, dx, dy) => {
      const c = await page.locator(`[data-punto-808="${k}"] circle`).boundingBox()
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
      await page.mouse.down()
      await page.mouse.move(c.x + c.width / 2 + dx, c.y + c.height / 2 + dy, { steps: 5 })
      await page.mouse.up()
    }
    await page.locator('[data-panel-play]').click()
    await arrastrar('golpe', 10, -50)
    await arrastrar('cola', 60, 0)
    await arrastrar('sucio', 0, -40)
    const uno = await s()
    comprobar(r, 'los tres puntos, y no deja de sonar', uno.toque.semis > 20 && uno.toque.sucio > 0.2 && uno.env.d > 0.6 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, JSON.stringify([uno.toque, uno.env]))
    await page.locator('[data-panel-play]').click()
    const gira = async (id, tecla, veces = 1) => {
      await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
      for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
    }
    await gira('cola', 'End')
    const cola = await s()
    await page.locator('[data-pestana="env"]').click()
    comprobar(r, 'la Cola es el decay de Volumen', cola.env.d === 3 && /3\.0 s/.test(await page.locator('[data-perilla="d"]').textContent()))
    await page.locator('[data-pestana="toque"]').click()
    for (const [id, k] of [['golpe', 'semis'], ['tarda', 't'], ['sucio', 'sucio']]) {
      await gira(id, 'Home')
      const [antes] = [(await s()).toque[k]]
      await gira(id, 'End')
      comprobar(r, `perilla ${id}`, (await s()).toque[k] > antes, antes)
    }
    comprobar(r, 'glide apagado: «No»', /No/.test(await page.locator('[data-perilla="glide"]').textContent()) && (await s()).toque.glide === 0)
    // El teclado con glide: una nota a la vez.
    await page.locator('[data-sonido="808sucio"]').click()
    await espera(600)
    await foto('sinte-toque-808')
    comprobar(r, '808 sucio: su nombre y el punto de oro', /808/.test(await page.locator('[data-que]').textContent()) && (await page.locator('[data-vivo]').evaluate((e) => e.style.opacity)) === '1')
    await page.locator('[data-frase="acordes"]').click()
    await espera(500)
    comprobar(r, 'con glide, los acordes son una nota', (await page.locator('[data-tecla][data-on]').count()) <= 1)
    await page.locator('[data-panel-play]').click()
    await espera(200)
    await page.evaluate(() => {
      window.__voces = 0
      const crear = BaseAudioContext.prototype.createOscillator
      BaseAudioContext.prototype.createOscillator = function () {
        window.__voces++
        return crear.call(this)
      }
    })
    const voces = () => page.evaluate(() => window.__voces)
    await page.keyboard.down('z')
    await espera(80)
    await page.keyboard.down('b')
    await espera(80)
    const ligadas = await voces()
    const juntas = await page.locator('[data-tecla][data-on]').count()
    await page.keyboard.up('b')
    await espera(80)
    const vuelve = await voces()
    await page.keyboard.up('z')
    await espera(80)
    await page.keyboard.down('z')
    await page.keyboard.up('z')
    comprobar(r, 'encimar no golpea, soltar regresa, y sola golpea otra vez', ligadas === 1 && juntas === 2 && vuelve === 1 && (await voces()) === 2 && (await page.locator('[data-tecla][data-on]').count()) === 0, [ligadas, juntas, vuelve, await voces()].join())
    await gira('glide', 'Home')
    await page.keyboard.down('z')
    await page.keyboard.down('b')
    const dos = await voces()
    await page.keyboard.up('z')
    await page.keyboard.up('b')
    comprobar(r, 'sin glide, dos teclas son dos voces', dos === 4, dos)
    await page.locator('[data-guardar]').click()
    await espera(300)
    await page.locator('[data-guardar-listo]').click()
    await espera(300)
    const antes = (await guardado()).mios[0]
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'se guarda con su toque', antes.toque.semis === 26 && antes.toque.glide === 0 && JSON.stringify((await guardado()).mios[0]) === JSON.stringify(antes))
    await page.locator('[data-sonido="pad"]').click()
    await page.locator('[data-pestana="toque"]').click()
    await espera(500)
    await foto('sinte-toque-pad')
  } else if (parte === 8) {
    // La P3.10: Dedo, Lados y otro sonido que acompaña.
    const HASTA = Object.fromEntries(['13.4', '13.5', '13.6', '13.7', '13.8', '13.9'].map((id) => [id, { completada: true }]))
    await abrir(null, { lecciones: HASTA, retos: {} })
    comprobar(r, 'sin la P3.10: ni «Acompaña» ni sus sonidos', !(await page.locator('[data-acompana]').count()) && !(await page.locator('[data-sonido="nube"]').count()) && (await page.locator('[data-frase]').count()) === 2)
    const mia = { ...S.SONIDO.nube, id: 'mia', nombre: 'Mi nube' }
    await abrir({ actual: S.SONIDO.lead, mios: [mia] }, { lecciones: { ...HASTA, '13.10': { completada: true } }, retos: {} })
    const s = async () => (await guardado()).actual
    const gira = async (id, tecla) => {
      await page.locator(`[data-perilla="${id}"] [role="slider"]`).focus()
      await page.keyboard.press(tecla)
    }
    const abajo = () => page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    await page.locator('[data-pestana="onda"]').click()
    await espera(300)
    comprobar(r, 'Lados empieza al centro', /Al centro/.test(await page.locator('[data-perilla="lado"]').textContent()))
    await gira('lado', 'End')
    comprobar(r, 'Lados se guarda en su onda', (await s()).capas.map((c) => c.lado).join() === '1,0,0')
    await cabe('onda')
    comprobar(r, 'Onda: el teclado sigue a la vista', (await abajo()) <= 765, await abajo())
    await page.locator('[data-pestana="toque"]').click()
    comprobar(r, 'Dedo empieza apagado', /No/.test(await page.locator('[data-perilla="dedo"]').textContent()) && !(await page.locator('[data-estela]').count()))
    await gira('dedo', 'End')
    comprobar(r, 'Dedo: el teclado lo sabe', (await s()).toque.dedo === 1 && (await page.locator('[data-estela]').count()) === 1)
    await cabe('toque')
    // Subir el dedo sin soltar: brilla y no cambia de tecla.
    await page.locator('[data-teclado]').scrollIntoViewIfNeeded()
    const c = await page.locator('[data-tecla="C4"]').boundingBox()
    await page.mouse.move(c.x + c.width / 2, c.y + c.height - 12)
    await page.mouse.down()
    await page.mouse.move(c.x + c.width / 2, c.y + 20, { steps: 5 })
    await espera(250)
    const arriba = await page.locator('[data-estela]').evaluate((e) => [Number(getComputedStyle(e).opacity) > 0.5, parseFloat(e.style.height)])
    await foto('sinte-dedo')
    comprobar(r, 'subir el dedo se ve', arriba[0] && arriba[1] > 80 && (await page.locator('[data-tecla][data-on]').count()) === 1, arriba.join())
    await page.mouse.up()
    // Acompaña.
    await page.locator('[data-acompana]').click()
    await espera(600)
    await foto('sinte-acompana')
    comprobar(r, 'elegir quién: «Nadie» puesto y el tuyo entre los primeros', (await page.locator('[data-fondo="nadie"]').getAttribute('aria-pressed')) === 'true' && (await page.locator('[data-fondo]').nth(1).getAttribute('data-fondo')) === 'mia')
    await page.locator('[data-fondo="mia"]').click()
    await espera(900)
    comprobar(r, 'suena con el tuyo de fondo, y el teclado enseña solo tu melodía', (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1 && (await guardado()).fondo === 'mia' && (await page.locator('[data-tecla][data-on]').count()) <= 1)
    await page.locator('[data-pestana="onda"]').click()
    await espera(300)
    await foto('sinte-con-fondo')
    await cabe('con fondo')
    // Tocar encima calla la melodía de la app; el fondo sigue.
    await page.keyboard.down('z')
    await espera(150)
    await page.keyboard.up('z')
    let encendidas = 0
    for (let i = 0; i < 12; i++) {
      await espera(120)
      encendidas += await page.locator('[data-tecla][data-on]').count()
    }
    comprobar(r, 'si tocas tú, la app deja solo el fondo', encendidas === 0 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, encendidas)
    const frase = page.locator('[data-frase]')
    await frase.click()
    comprobar(r, 'un botón: Melodía ↔ Acordes', (await frase.count()) === 1 && (await frase.getAttribute('data-frase')) === 'acordes' && (await s()).frase === 'acordes')
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'al volver, sigue acompañando', (await page.locator('[data-acompana]').getAttribute('data-acompana')) === 'mia')
    // Si borras el que acompaña, se queda nadie.
    await page.locator('[data-sonido="mia"]').click()
    await page.locator('[data-guardar]').click()
    await page.locator('[data-borrar]').click()
    await page.locator('[data-borrar]').click()
    await espera(400)
    comprobar(r, 'borrar el que acompaña: nadie', (await guardado()).fondo === null && (await page.locator('[data-acompana]').getAttribute('data-acompana')) === '')
  } else if (parte === 9) {
    // La P3.13: Macro y Espacio, dentro de Toque.
    const HASTA = Object.fromEntries(['13.4', '13.5', '13.6', '13.7', '13.8', '13.9', '13.10'].map((id) => [id, { completada: true }]))
    await abrir(null, { lecciones: HASTA, retos: {} })
    await page.locator('[data-pestana="toque"]').click()
    comprobar(r, 'sin la P3.13: ni Macro ni Espacio', !(await page.locator('[data-parte-toque]').count()) && (await page.locator('[data-perilla="golpe"]').count()) === 1)
    const { macro, espacio, ...deAntes } = S.SONIDO.nube
    await abrir({ actual: S.SONIDO.pluck, mios: [{ ...deAntes, id: 'viejo', nombre: 'De antes' }] }, { lecciones: { ...HASTA, '13.13': { completada: true } }, retos: {} })
    const s = async () => (await guardado()).actual
    const cadena = () =>
      page.evaluate(async () => {
        const { cadenaActual } = await import('/teoria-musical/src/audio/efectos.js')
        return [cadenaActual('melodia')?.efectos.map((e) => +e.mezcla.toFixed(2)).join() ?? null, cadenaActual('acordes') && 'acordes']
      })
    const abajo = () => page.locator('[data-teclado]').evaluate((e) => e.getBoundingClientRect().bottom + scrollY)
    const revisar = async (n) => {
      await espera(300)
      await cabe(n)
      comprobar(r, `${n}: el teclado sigue a la vista`, (await abajo()) <= 765, await abajo())
      const partidos = await page.locator('[data-parte-toque], [data-destino-macro], [data-riel] p').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.clientHeight > 52).map((e) => e.innerText))
      comprobar(r, `${n}: ningún texto se parte`, partidos.length === 0, partidos.join())
      await foto(`sinte-${n}`)
    }
    const gira = async (sel, tecla) => {
      await page.locator(sel).focus()
      await page.keyboard.press(tecla)
      await espera(80)
    }
    await page.locator('[data-pestana="toque"]').click()
    const parteToque = (id) => page.locator(`[data-parte-toque="${id}"]`).click()
    await parteToque('toque')
    await revisar('toque-corto')
    await parteToque('macro')
    await revisar('macro-vacia')
    // Seco: sin cadena, igual que antes.
    await page.locator('[data-panel-play]').click()
    await espera(300)
    comprobar(r, 'seco: ningún efecto puesto', (await cadena()).every((x) => !x), await cadena())
    const antes = await s()
    for (const que of ['brillo', 'reverb', 'sucio']) await page.locator(`[data-destino-macro="${que}"]`).click()
    const puestos = await s()
    comprobar(r, 'poner rieles no cambia el sonido, y el cuarto no entra', Math.abs(puestos.filtro.corte - antes.filtro.corte) < 1 && puestos.espacio.reverb === 0 && puestos.toque.sucio === 0 && puestos.macro.valor === 0 && (await page.locator('[data-destino-macro="eco"]').isDisabled()), JSON.stringify(puestos.macro))
    await revisar('macro')
    await gira('[data-macro]', 'End')
    const cien = await s()
    comprobar(r, 'en 100: cada cosa en su orilla, y no deja de sonar', cien.espacio.reverb === 1 && cien.toque.sucio === 1 && cien.filtro.corte < 230 && (await page.locator('[data-panel-play][aria-pressed="true"]').count()) === 1, JSON.stringify([cien.espacio, cien.toque, cien.filtro]))
    comprobar(r, 'la reverb entra mientras suena, solo en su canal', (await cadena()).join() === '0,0.62,', await cadena())
    // Arrastrar un 100 cambia lo que se oye ahora.
    const m = page.locator('[data-riel="reverb"] [data-manija="a"]')
    const c = await m.boundingBox()
    await page.mouse.move(c.x + 16, c.y + 16)
    await page.mouse.down()
    await page.mouse.move(c.x - 80, c.y + 16, { steps: 5 })
    await page.mouse.up()
    const menos = await s()
    comprobar(r, 'arrastrar su 100 mueve el espacio', menos.espacio.reverb > 0.3 && menos.espacio.reverb < 0.8 && menos.macro.rieles.length === 3, JSON.stringify(menos.espacio))
    await foto('sinte-macro-girada')
    await parteToque('espacio')
    await gira('[data-perilla="eco"] [role="slider"]', 'End')
    await revisar('espacio')
    comprobar(r, 'Eco entra con la reverb', (await cadena())[0].startsWith('0.5,') && (await s()).espacio.eco === 1, await cadena())
    await page.locator('[data-panel-play]').click()
    await page.keyboard.down('z')
    await espera(100)
    await page.keyboard.up('z')
    comprobar(r, 'el teclado solo suena con su espacio', (await cadena())[0]?.startsWith('0.5,'), await cadena())
    // Se guarda y vuelve; el de antes, seco.
    await page.locator('[data-guardar]').click()
    await espera(300)
    await page.locator('[data-guardar-listo]').click()
    await espera(300)
    const mio = (await guardado()).mios.at(-1)
    await page.locator('[data-sonido="viejo"]').click()
    await espera(500)
    comprobar(r, 'uno de antes suena seco y sin macro', (await cadena())[0] === null && (await s()).macro.rieles.length === 0, await cadena())
    await page.locator(`[data-sonido="${mio.id}"]`).click()
    await page.reload()
    await page.waitForSelector('[data-teclado]')
    comprobar(r, 'al volver, con su macro y su espacio', JSON.stringify((await guardado()).mios.at(-1)) === JSON.stringify(mio) && (await s()).macro.rieles.length === 3 && (await s()).espacio.eco === 1)
    await page.keyboard.down('z')
    await espera(150)
    await page.keyboard.up('z')
    comprobar(r, 'recién abierto, la primera tecla ya trae su espacio', (await cadena())[0]?.startsWith('0.5,'), await cadena())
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
  if (parte === 10) {
    const TODO = { lecciones: Object.fromEntries(['13.4', '13.10'].map((id) => [id, { completada: true }])), retos: {} }
    const motivo = { idea: [[0, 4, 0], [4, 4, 2], [8, 8, 4]], veces: [['igual', 0], ['volteada', 0], ['igual', 1], ['corta', 0]].map(([f, p]) => ({ f, p })) }
    const conMotivo = async (hechas) => {
      await abrir(null, hechas)
      await page.evaluate((m) => localStorage.setItem('teoria-musical:melodia:v1', JSON.stringify({ motivo: m })), motivo)
      await page.reload()
      await page.waitForSelector('[data-teclado]')
      await espera(500)
    }
    const toca = () => page.locator('[data-frase]').getAttribute('data-frase')
    await conMotivo(HECHA)
    comprobar(r, 'con tu motivo, un solo botón', (await page.locator('[data-frase]').count()) === 1)
    await conMotivo(TODO)
    const pasa = []
    for (let i = 0; i < 4; i++) {
      pasa.push(await toca())
      await page.locator('[data-frase]').click()
    }
    comprobar(r, 'el botón pasa por los tres y vuelve', new Set(pasa.slice(0, 3)).size === 3 && pasa[3] === pasa[0], pasa.join())
    while ((await toca()) !== 'motivo') await page.locator('[data-frase]').click()
    await cabe('con tu motivo')
    await page.locator('[data-panel-play]').click()
    await page.waitForFunction(() => document.querySelector('[data-tecla][data-on]'))
    comprobar(r, 'tu motivo suena y enciende sus teclas', true)
    await foto('sinte-motivo')
    await page.locator('[data-sonido="lead"]').click()
    await espera(400)
    comprobar(r, 'al probar otro sonido, sigue tu motivo', (await toca()) === 'motivo' && (await guardado()).actual.frase === 'motivo', await toca())
    await page.locator('[data-acompana]').click()
    await page.locator('[data-fondo="pad"]').click()
    await espera(600)
    comprobar(r, 'con alguien acompañando, sigue', (await toca()) === 'motivo' && (await page.locator('[data-panel-play]').getAttribute('aria-pressed')) === 'true')
    await page.reload()
    await espera(700)
    comprobar(r, 'y se queda al volver', (await toca()) === 'motivo')
    await page.evaluate(() => localStorage.removeItem('teoria-musical:melodia:v1'))
    await page.reload()
    await espera(700)
    comprobar(r, 'sin motivo, vuelve a la melodía', (await toca()) === 'melodia')
  }
  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, audio, tablas, fm, toque, duo, ...Object.fromEntries(['claro', 'oscuro'].flatMap((t) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((p) => [t + p, () => pantallas(t, p)]))) }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
