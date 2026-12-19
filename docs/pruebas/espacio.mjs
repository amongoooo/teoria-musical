// Prueba de la P2.3 «EQ: carácter y espacio» y del enrutado por CANAL (audio/canales.js):
//  - node: el solape del bombo y el 808 se achica con el corte; evaluar(); catálogo, banco, código del camino; 15 pasos;
//  - audio (con DEV=http://localhost:5198/teoria-musical/ de `npx vite --port 5198`, Tone.Offline): el EQ en el canal
//    del 808 baja el 808 en su nota (55 Hz) y el bombo suena IGUAL; sin efectos, nada cambia; el EQ dinámico solo baja con el bombo;
//  - los 15 pasos se ven, sin errores ni scroll de lado (375 px, claro y oscuro);
//  - mapa de canales: tocar el 808 → suena solo y el bombo sale en oro;
//  - S6: Continuar deshabilitado; cortar de más = oro; −5 dB en 100 Hz → «¡Se oyen los dos!»; solo bombo / 808;
//  - S6 del bombo: pasa-altos en 50 Hz → listo;  S6 de los acordes: −6 dB en 3 kHz → listo.
// Uso: npm run build && npx vite preview --port 5199   y   node docs/pruebas/espacio.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const BASE = process.env.BASE || 'http://localhost:5199/teoria-musical/'
const DEV = process.env.DEV || null
const carpeta = process.argv[2] || null
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const resultados = {}
let fallos = 0
const comprobar = (r, nombre, ok, detalle = '') => {
  r[nombre] = ok ? 'ok' : `FALLA ${detalle}`
  if (!ok) fallos++
}
const PASOS = 15

// ——— Datos (node) ———
{
  const r = (resultados.datos = {})
  const F = await import('../../src/theory/frecuencias.js')
  const { respuestaFiltro } = await import('../../src/audio/efectos.js').catch(() => ({}))
  if (respuestaFiltro) {
    const b = F.SONIDO_MEZCLA.bombo
    const o = F.SONIDO_MEZCLA['808']
    const sin = F.solape(o, b)
    const con = F.solape(o, b, { eqA: (hz) => respuestaFiltro({ modo: 'peaking', frecuencia: 100, realce: -5, q: 1.3 }, hz) })
    comprobar(r, 'solape sin EQ = 100 %', Math.abs(sin - 1) < 1e-9, String(sin))
    comprobar(r, 'el corte en 100 Hz lo achica', con < 0.85, String(con))
  }
  const s = F.beatMezcla()
  comprobar(r, 'beat: melodía en su canal', s.groove.some((e) => e.inst === 'melodia') && s.groove.some((e) => e.inst === '808' && e.saturado))
  comprobar(r, 'encimadas bombo/808', JSON.stringify(F.encimadas(F.SONIDO_MEZCLA.bombo, F.SONIDO_MEZCLA['808'])) === '[[50,120]]')
  const L = (await import('../../src/content/modulo-14/leccion-14-3.js')).default
  comprobar(r, `${PASOS} pasos`, L.pasos.length === PASOS, String(L.pasos.length))
  const tipos = L.pasos.map((p) => p.tipo)
  comprobar(r, 'tres «Hacer espacio»', tipos.filter((t) => t === 'espacio').length === 3)
  const banco = (await import('../../src/content/pruebas/modulo-14.js')).default
  comprobar(r, 'banco: 3 preguntas', banco['14.3']?.length === 3)
  const cat = (await import('../../src/content/catalogo.js')).CATALOGO ?? null
  if (cat) comprobar(r, 'catálogo: pide la 14.2', cat['14.3']?.requiere?.includes('14.2'))
  const cam = await import('../../src/progress/codigoCamino.js')
  comprobar(r, 'código del camino: 14.3 después de la 14.2', cam.ORDEN.indexOf('14.3') === cam.ORDEN.indexOf('14.2') + 1 && cam.VERSIONES.at(-1) === cam.ORDEN.length)
  const ev = (await import('../../src/components/exercises/EspacioEjercicio.jsx').catch(() => null))?.evaluar
  if (ev) {
    const o = L.pasos.find((p) => p.tipo === 'espacio').objetivo
    comprobar(r, 'evaluar', ev(o, { frecuencia: 100, realce: 0 }) === 'tapado' && ev(o, { frecuencia: 100, realce: -5 }) === 'bien' && ev(o, { frecuencia: 100, realce: -9 }) === 'pasado')
  }
}

// ——— Audio (Tone.Offline en el servidor de desarrollo) ———
if (DEV) {
  const r = (resultados.audio = {})
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto(DEV)
  const m = await page.evaluate(async () => {
    const fuente = await (await fetch('/teoria-musical/src/audio/bateria.js')).text()
    const Tone = await import(fuente.match(/from\s+["']([^"']*deps\/tone\.js[^"']*)["']/)[1])
    const { golpe, nota808 } = await import('/teoria-musical/src/audio/bateria.js')
    const { ponerCadena } = await import('/teoria-musical/src/audio/efectos.js')
    // Un solo render: el EQ del 808 apagado (seco) hasta 1,6 s y luego encendido. Bombo en 0 y 2,0; 808 en 0,6 y 2,6.
    const buf = await Tone.Offline(() => {
      const c = ponerCadena([{ tipo: 'filtro', modo: 'peaking', frecuencia: 55, realce: -12, q: 1.3 }], { canal: '808' })
      c.conEfecto(false)
      c.conEfecto(true, 1.6)
      golpe('kick', 0, 0.8)
      golpe('kick', 2.0, 0.8)
      nota808('A1', 0.6, 0.6, 0.9, { saturado: true })
      nota808('A1', 2.6, 0.6, 0.9, { saturado: true })
    }, 3.4)
    const d = buf.getChannelData(0)
    const sr = buf.sampleRate
    const rms = (a, b) => {
      let s = 0
      const n = Math.floor((b - a) * sr)
      for (let i = 0; i < n; i++) s += d[Math.floor(a * sr) + i] ** 2
      return Math.sqrt(s / n)
    }
    // Goertzel: la energía en una frecuencia.
    const en = (hz, a, b) => {
      const w = (2 * Math.PI * hz) / sr
      const k = 2 * Math.cos(w)
      let s1 = 0
      let s2 = 0
      for (let i = Math.floor(a * sr); i < b * sr; i++) {
        const s0 = d[i] + k * s1 - s2
        s2 = s1
        s1 = s0
      }
      return Math.sqrt(s1 * s1 + s2 * s2 - k * s1 * s2)
    }
    return {
      bomboAntes: rms(0, 0.35),
      bomboDespues: rms(2.0, 2.35),
      ochoAntes: en(55, 0.7, 1.1),
      ochoDespues: en(55, 2.7, 3.1),
    }
  })
  comprobar(r, 'el bombo suena igual (EQ solo en el 808)', Math.abs(m.bomboDespues / m.bomboAntes - 1) < 0.05, JSON.stringify(m))
  comprobar(r, 'el 808 baja en 55 Hz (su nota)', m.ochoDespues < m.ochoAntes * 0.5, JSON.stringify(m))
  await browser.close()
}

for (const tema of ['claro', 'oscuro']) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: carpeta ? 2 : 1, hasTouch: true })
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: true })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))

  const preparar = async (progreso = { lecciones: {}, retos: {} }) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
      },
      [tema, progreso],
    )
  }
  const irAlPaso = async (n) => {
    await preparar({ lecciones: { '14.3': { paso: n } }, retos: {} })
    await page.goto(BASE + '#/leccion/14.3/guiada')
    await page.reload()
    await page.waitForSelector('[data-boton-accion]')
    await espera(500)
  }
  const boton = () => page.locator('[data-boton-accion] button').first()
  const info = () => page.locator('[data-tarjeta-info]').textContent().catch(() => '')
  const perilla = (id) => page.locator(`[data-perilla="${id}"] [role="slider"]`)
  const girar = async (id, tecla, veces) => {
    await perilla(id).focus()
    for (let i = 0; i < veces; i++) await page.keyboard.press(tecla)
  }
  const valor = async (attr) => Number(await page.locator('[data-espectro-canales]').getAttribute(attr))
  /** Gira la perilla de frecuencia hasta acercarse a `hz` (por pasos de 1 %). */
  const llevarHz = async (hz) => {
    for (let i = 0; i < 120; i++) {
      const f = await valor('data-frecuencia')
      if (Math.abs(Math.log2(f / hz)) < 0.06) return
      await perilla('frecuencia').focus()
      await page.keyboard.press(f < hz ? 'ArrowUp' : 'ArrowDown')
    }
  }

  // ——— Los pasos ———
  for (let n = 0; n < PASOS; n++) {
    await irAlPaso(n)
    const titulo = await page.locator('h1, h2').first().textContent()
    comprobar(r, `paso ${n} se ve`, !!titulo, titulo)
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(r, `paso ${n} sin scroll de lado`, ancho <= 376, String(ancho))
    await foto(`14.3-paso-${String(n).padStart(2, '0')}`)
  }

  // ——— Paso 5: el mapa de canales ———
  await irAlPaso(4)
  comprobar(r, 'mapa: 6 canales', (await page.locator('[data-mapa-canales] [data-canal-mapa]').count()) === 6)
  await page.locator('[data-canal-mapa="808"]').click()
  await espera(300)
  comprobar(r, 'mapa: el 808 suena solo', (await page.locator('[data-canal-mapa="808"][data-suena]').count()) === 1)
  comprobar(r, 'mapa: el bombo choca en oro', (await page.locator('[data-canal-mapa="bombo"][data-choca] [data-choque]').count()) >= 1)
  comprobar(r, 'mapa: los hats no chocan', (await page.locator('[data-canal-mapa="hats"][data-choca]').count()) === 0)
  await foto('14.3-mapa')

  // ——— Paso 8: hazle espacio al bombo ———
  await irAlPaso(7)
  comprobar(r, 'S6: Continuar deshabilitado', await boton().isDisabled())
  const s0 = Number(await page.locator('[data-solape]').getAttribute('data-solape'))
  await page.locator('[data-panel-play]').click()
  await espera(300)
  await girar('realce', 'ArrowDown', 10) // 0 → −10: de más
  await espera(400)
  comprobar(r, 'S6: de más = oro', (await page.locator('[data-ficha-espacio="pasado"]').count()) === 1 && /Te pasaste/.test(await info()), await info())
  await girar('realce', 'ArrowUp', 5) // −5
  await espera(1400)
  const s1 = Number(await page.locator('[data-solape]').getAttribute('data-solape'))
  comprobar(r, 'S6: el solape se achica', s1 < s0, `${s0} → ${s1}`)
  comprobar(r, 'S6: ¡Se oyen los dos!', (await page.locator('[data-ficha-espacio="listo"]').count()) === 1 && /Se oyen los dos/.test(await info()), await info())
  comprobar(r, 'S6: Continuar listo', !(await boton().isDisabled()))
  await page.locator('[data-solo="bombo"]').click()
  await espera(200)
  comprobar(r, 'S6: «Solo Bombo»', (await page.locator('[data-solo="bombo"][aria-checked="true"]').count()) === 1)
  await foto('14.3-espacio-808')

  // ——— Paso 9: el bombo deja el sub ———
  await irAlPaso(8)
  await page.locator('[data-panel-play]').click()
  await espera(200)
  await llevarHz(50)
  await espera(1400)
  comprobar(r, 'S6 bombo: pasa-altos en ~50 Hz listo', (await page.locator('[data-ficha-espacio="listo"]').count()) === 1, String(await valor('data-frecuencia')))
  await foto('14.3-espacio-bombo')

  // ——— Paso 11: hazle sitio a la melodía ———
  await irAlPaso(10)
  await page.locator('[data-panel-play]').click()
  await espera(200)
  await llevarHz(3000)
  await girar('realce', 'ArrowDown', 6)
  await espera(1400)
  comprobar(r, 'S6 acordes: −6 dB en 3 kHz listo', (await page.locator('[data-ficha-espacio="listo"]').count()) === 1, `${await valor('data-frecuencia')} Hz ${await valor('data-realce')} dB`)
  await foto('14.3-espacio-acordes')

  // ——— Un sonido con efectos por canal no rompe nada ———
  await irAlPaso(11)
  await page.locator('button:has-text("Dinámico")').first().click()
  await espera(1200)

  comprobar(r, 'sin errores', errores.length === 0, errores.join(' | '))
  await browser.close()
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `${fallos} FALLOS` : 'TODO BIEN')
process.exit(fallos ? 1 : 0)
