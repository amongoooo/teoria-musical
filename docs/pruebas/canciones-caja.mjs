// «Tus canciones» y las notas en la Caja de ritmos (P5.5): node + Playwright (375 px). Con `npm run dev` abierto:
//   node docs/pruebas/canciones-caja.mjs [carpeta de fotos]     SOLO=datos,claro1,…,claro3,oscuro1,…,oscuro3 corre esas partes
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const BASE = process.env.BASE ?? 'http://localhost:5173/teoria-musical/'
const carpeta = process.argv[2]
const solo = (process.env.SOLO ?? 'datos,claro1,claro2,claro3,oscuro1,oscuro2,oscuro3').split(',')
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
let fallas = 0
const comprobar = (que, bien, dato = '') => {
  if (!bien) fallas++
  console.log(`${bien ? 'ok   ' : 'FALLA'} ${que}${bien ? '' : `  ${dato}`}`)
}
const K = await import('../../src/theory/cancionesCaja.js')
const { BREAKS, GENEROS, PATRONES } = await import('../../src/theory/rack.js')

function datos() {
  const [a, b] = [{ id: 'cancion-a', nombre: 'Noche' }, { id: 'cancion-b', nombre: 'Canción 1' }]
  comprobar('la de ahora, al día en la lista', K.con([a, b], { ...a, bpm: 7 })[0].bpm === 7 && K.con([a], b).length === 2 && K.con([a], { id: null }).length === 1)
  comprobar('nombres que no se repiten', K.nombreLibre([a, b]) === 'Canción 2' && K.nombreLibre([a, b], 'Noche') === 'Noche 2' && K.nombreLibre([a, { nombre: 'Noche 2' }], 'Noche 2') === 'Noche 3' && K.nombreLibre([{ nombre: 'x'.repeat(20) }], 'x'.repeat(20)).length <= 20)
  comprobar('un ritmo de la app sin tocar no es tuyo', ![{}, PATRONES.boomBap, GENEROS.house.patron, BREAKS.amen.patron].some((patron) => K.esSuya({ ...K.vacia(), patron })))
  comprobar('uno tocado, o con algo más, sí', K.esSuya({ ...K.vacia(), patron: { kick: [0, 3] } }) && K.esSuya({ ...K.vacia(), notas: [{ en: 1 }] }))
  comprobar('sus audios, sin repetir y con los de antes', K.audiosDe([{ voz: { audio: 'caja-voz-1' } }, { voz: { audio: 'caja-voz-1' }, referencia: 'x' }, { voz: {} }], ['V', 'R']).join() === 'caja-voz-1,R,V')
  let x = K.marcar(null, 9.5)
  x = K.marcar(x.notas, 2.123)
  comprobar('las notas van en orden', x.notas.map((n) => n.en).join() === '2.12,9.5' && x.en === 2.12)
  comprobar('dos toques juntos son una', K.marcar(x.notas, 9.6).notas.length === 2 && K.marcar(x.notas, 9.6).en === 9.5)
  comprobar('hay un máximo', K.marcar(Array.from({ length: 12 }, (_, i) => ({ en: i * 2 })), 99).en === null)
  const partes = { mapa: [['V', 2], ['C', 1]] }
  comprobar('se oye desde un compás antes, y nunca fuera del mapa', K.desdeNota({ en: 8.2 }, partes) === 7 && K.desdeNota({ en: 9.5 }, partes) === 8 && K.desdeNota({ en: 0 }, partes) === 0 && K.desdeNota({ en: 80 }, partes) === 10)
  comprobar('borrar la última no deja rastro', K.quitarNota([{ en: 1 }], 1) === null)
  const bien = [{ en: 1, causa: 'crece', texto: 'hola' }, { en: 2, lista: true }]
  comprobar('ida y vuelta', JSON.stringify(K.limpiarNotas(JSON.parse(JSON.stringify(bien)))) === JSON.stringify(bien))
  comprobar('guardadas rotas', K.limpiarNotas('x') === null && K.limpiarNotas([null, { en: 'a' }, { en: -1 }]) === null && JSON.stringify(K.limpiarNotas([{ en: 3, causa: 'zzz', texto: 4 }])) === '[{"en":3}]')
}

const LISTAS = ['12.1', '15.1', '15.4', '15.6', '10.1', '10.2', '10.3', '10.5']
const pat = (kick) => ({ kick })
const caja = (x = {}) => ({ patron: pat([0, 8]), bpm: 180, swing: 0, partes: { cual: 'V', otras: { C: pat([0, 3]) }, mapa: [['V', 1], ['C', 1], ['V', 1]], mano: true }, ...x })

async function pantallas(tema, parte) {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: tema === 'oscuro', isMobile: tema === 'oscuro' })
  page.setDefaultTimeout(8000)
  const foto = (n, entera = true) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png`, fullPage: entera })
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const abrir = async (c, { hechas = LISTAS, mias = null, a = '#/caja' } = {}) => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, hechas, c, mias]) => {
        localStorage.clear()
        const g = (k, x) => localStorage.setItem(`teoria-musical:${k}:v1`, JSON.stringify(x))
        g('opciones', { tema })
        g('progreso', { lecciones: Object.fromEntries(hechas.map((x) => [x, { completada: true }])), retos: {} })
        if (c) g('caja', c)
        if (mias) g('canciones', mias)
      },
      [tema, hechas, c, mias],
    )
    await page.goto(BASE + a)
    await page.reload()
    await espera(700)
  }
  const el = (s) => page.locator(s)
  const guardado = (k = 'caja') => page.evaluate((k) => JSON.parse(localStorage.getItem(`teoria-musical:${k}:v1`)), k)
  const boton = () => el('[data-tus-canciones]').textContent()
  const hoja = async () => {
    await el('[data-tus-canciones]').click()
    await espera(500)
  }
  const cierra = async () => {
    await page.keyboard.press('Escape')
    await espera(450)
  }
  const bombo = () => el('[data-fila="kick"] [data-on]').count()
  const sinScroll = async (que) => {
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth)
    comprobar(`${que}: sin scroll de lado`, ancho <= 376, String(ancho))
  }

  if (parte === 1) {
    await abrir(caja(), { hechas: LISTAS.slice(0, -1) })
    comprobar('sin la P5.5 no sale', (await el('[data-tus-canciones]').count()) === 0 && (await el('[data-aqui]').count()) === 0)
    await abrir(caja())
    comprobar('la tuya, aún sin guardar', /Sin guardar/.test(await boton()))
    await foto('canciones-boton')
    await hoja()
    await foto('canciones-hoja-nueva', false)
    await el('[data-nombre-cancion]').fill('Noche')
    await el('[data-guardar-cancion]').click()
    await espera(200)
    comprobar('guardar con nombre', (await guardado()).nombre === 'Noche' && (await guardado('canciones')).length === 1 && (await el('[data-guardar-cancion]').count()) === 0)
    await el('[data-copiar-cancion]').click()
    await espera(200)
    comprobar('copiar deja la copia puesta', (await guardado()).nombre === 'Noche 2' && (await guardado('canciones')).length === 2)
    await cierra()
    await el('[data-fila="kick"] [data-paso="4"]').click()
    comprobar('se cambia la copia', (await bombo()) === 3)
    await hoja()
    await el('[data-cancion] [data-abrir-cancion]').nth(0).click()
    await espera(500)
    comprobar('la otra sigue igual', /Noche/.test(await boton()) && !/Noche 2/.test(await boton()) && (await bombo()) === 2)
    await hoja()
    await el('[data-nueva-cancion]').click()
    await espera(500)
    comprobar('una nueva empieza vacía, sin partes', (await bombo()) === 0 && (await el('[data-tu-mapa]').count()) === 0 && /Tus canciones/.test(await boton()))
    await el('[data-fila="kick"] [data-paso="5"]').click()
    await hoja()
    await el('[data-cancion] [data-abrir-cancion]').nth(1).click()
    await espera(500)
    comprobar('la copia, con su cambio', /Noche 2/.test(await boton()) && (await bombo()) === 3)
    comprobar('lo que no tenía nombre se guardó solo', (await guardado('canciones'))[2]?.nombre === 'Canción 1' && (await guardado('canciones'))[2].patron.kick.join() === '5')
    await page.reload()
    await espera(700)
    comprobar('al volver, donde estabas', /Noche 2/.test(await boton()) && (await bombo()) === 3)
    await hoja()
    await sinScroll('la hoja')
    await foto('canciones-hoja', false)
    await el('[data-nombre-cancion]').fill('Madrugada')
    await el('[data-borrar-cancion]').nth(0).click()
    comprobar('borrar pregunta', (await guardado('canciones')).length === 3)
    await el('[data-borrar-cancion]').nth(0).click()
    await espera(200)
    comprobar('y borra esa', (await el('[data-cancion]').count()) === 2 && (await guardado()).nombre === 'Madrugada', JSON.stringify((await guardado('canciones')).map((c) => c.nombre)))
  }
  if (parte === 2) {
    await abrir(caja({ id: 'cancion-a', nombre: 'Noche' }))
    comprobar('«Aquí» espera a que suene', await el('[data-aqui]').isDisabled())
    await el('[data-panel-play]').click()
    await espera(2600)
    const antes = Date.now()
    await el('[data-aqui]').click()
    await espera(150)
    const [n] = (await guardado()).notas
    comprobar(`marca lo que suena (compás ${n.en})`, n.en > 1.3 && n.en < 2.8, `${n.en} ${Date.now() - antes}`)
    comprobar('y sigue sonando', (await el('[data-cancion-caja]').getAttribute('data-cancion-caja')) === 'sonando')
    await el('[data-causa="crece"]').click()
    await espera(3300)
    await el('[data-aqui]').click()
    await espera(150)
    await el('[data-texto-nota]').fill('La caja entra tarde')
    await espera(100)
    comprobar('qué pasó, elegido o escrito', JSON.stringify((await guardado()).notas.map((x) => x.causa ?? x.texto)) === '["crece","La caja entra tarde"]', JSON.stringify((await guardado()).notas))
    await sinScroll('las notas')
    await foto('notas-caja')
    await el('[data-tachar]').nth(0).click()
    comprobar('se tacha', (await guardado()).notas[0].lista === true && (await el('[data-lista="si"]').count()) === 1 && (await el('[data-pin="lista"]').count()) === 1)
    await el('[data-rack-play]').click()
    await el('[data-oir-nota]').nth(1).click()
    await espera(500)
    const va = await page.evaluate(() => parseFloat(document.querySelector('[data-tu-mapa] .bg-sky-500').style.left) * 0.12)
    const suya = (await guardado()).notas[1].en
    comprobar('oírla arranca un compás antes', (await el('[data-cancion-caja]').getAttribute('data-cancion-caja')) === 'sonando' && va > suya - 2 && va < suya + 0.3, `${va} ${suya}`)
    await el('[data-rack-play]').click()
    const seg = await el('[data-oir-nota]').nth(1).textContent()
    for (let i = 0; i < 12; i++) await el('[aria-label="Más lento"]').click()
    comprobar('con otro tempo, sigue en su compás', (await guardado()).notas[1].en > 4 && (await el('[data-oir-nota]').nth(1).textContent()) !== seg, seg)
    await hoja()
    comprobar('la lista dice cuántas faltan', /1 nota/.test(await el('[data-cancion]').textContent()))
    await el('[data-nueva-cancion]').click()
    await espera(400)
    comprobar('cada canción, las suyas', (await guardado()).notas === null && (await guardado('canciones'))[0].notas.length === 2)
    await hoja()
    await el('[data-abrir-cancion]').first().click()
    await espera(400)
    await el('[data-abrir-nota]').nth(1).click()
    await el('[data-quitar-nota]').click()
    comprobar('se borra', (await guardado()).notas.length === 1)
  }
  if (parte === 3) {
    // Los audios: cada canción con el suyo, y se borran al quedarse sin canción.
    await abrir(caja({ id: 'cancion-a', nombre: 'A' }))
    const poner = async () => {
      await page.evaluate(async (base) => {
        const { guardarAudio } = await import(base + 'src/progress/audios.js')
        const { MARGEN_VOZ, vozNueva } = await import(base + 'src/theory/vozCaja.js')
        const { SR } = await import(base + 'src/theory/cortes.js')
        const tono = (hz) => Float32Array.from({ length: Math.round((16 * 60 / 180 + 2 * MARGEN_VOZ) * SR) }, (_, i) => 0.3 * Math.sin((2 * Math.PI * hz * i) / SR))
        for (const x of ['caja-voz', 'caja-voz-b', 'caja-voz-nadie', 'caja-referencia-b', 'audio-cortadora']) await guardarAudio(x, tono(500))
        const g = (k, x) => localStorage.setItem(`teoria-musical:${k}:v1`, JSON.stringify(x))
        const c = JSON.parse(localStorage.getItem('teoria-musical:caja:v1'))
        const a = { ...c, voz: vozNueva(180) }
        g('caja', a)
        g('canciones', [a, { ...c, id: 'cancion-b', nombre: 'B', voz: { ...vozNueva(180), audio: 'caja-voz-b' }, referencia: 'Mi disco', referenciaAudio: 'caja-referencia-b' }])
      }, new URL(BASE).pathname)
      await page.reload()
      await espera(900)
    }
    const audios = () =>
      page.evaluate(
        () =>
          new Promise((bien) => {
            const r = indexedDB.open('teoria-musical-audios', 1)
            r.onsuccess = () => {
              const t = r.result.transaction('audios').objectStore('audios').getAllKeys()
              t.onsuccess = () => bien(t.result.sort().join())
            }
          }),
      )
    await poner()
    comprobar('se quedan los que se usan (y los de la Cortadora)', (await audios()) === 'audio-cortadora,caja-referencia-b,caja-voz,caja-voz-b', await audios())
    await el('[data-ab="voz"]').click()
    await page.waitForSelector('[data-voz-caja="lista"]')
    comprobar('la voz de antes sigue en su canción', true)
    await hoja()
    await el('[data-abrir-cancion]').nth(1).click()
    await espera(500)
    await el('[data-ab="mezcla"]').click()
    await page.waitForSelector('[data-referencia="tuya"]')
    await el('[data-ab="voz"]').click()
    await page.waitForSelector('[data-voz-caja="lista"]')
    comprobar('la otra, con su voz y su referencia', true)
    await el('[data-borrar-voz]').click()
    await el('[data-borrar-voz]').click()
    await espera(400)
    comprobar('borrar la voz de una no toca la otra', (await audios()) === 'audio-cortadora,caja-referencia-b,caja-voz', await audios())
    await hoja()
    await el('[data-borrar-cancion]').nth(1).click()
    await el('[data-borrar-cancion]').nth(1).click()
    await espera(700)
    comprobar('borrar la de ahora abre otra', /^A/.test(await boton()) && (await audios()) === 'audio-cortadora,caja-voz', `${await boton()} ${await audios()}`)
    // Un break de la Historia no pisa tu canción.
    await abrir(caja({ id: 'cancion-a', nombre: 'Noche' }), { a: '#/caja/amen' })
    comprobar('un break empieza aparte', (await guardado()).id === null && (await guardado('canciones')).length === 1 && (await guardado('canciones'))[0].patron.kick.join() === '0,8')
    await page.reload()
    await espera(500)
    comprobar('y no se acumula', (await guardado('canciones')).length === 1)
    await abrir(caja(), { a: '#/caja/amen' })
    comprobar('sin nombre, se guarda sola', (await guardado('canciones')).map((c) => c.nombre).join() === 'Canción 1', JSON.stringify(await guardado('canciones')))
    // Llena: dejar una sin guardar pregunta antes.
    const seis = Array.from({ length: 6 }, (_, i) => ({ ...caja(), id: `cancion-${i}`, nombre: `Canción ${i + 1}` }))
    await abrir(caja({ patron: pat([0, 5]) }), { mias: seis })
    await hoja()
    await foto('canciones-llena', false)
    comprobar('con seis no se guarda otra', await el('[data-guardar-cancion]').isDisabled())
    await el('[data-abrir-cancion]').nth(2).click()
    comprobar('dejarla pregunta', (await guardado()).id === null && /¿Perder/.test(await el('[data-cancion]').nth(2).textContent()))
    await el('[data-abrir-cancion]').nth(2).click()
    await espera(400)
    comprobar('y con otro toque, abre', (await guardado()).id === 'cancion-2' && (await guardado('canciones')).length === 6)
  }
  comprobar(`${tema}${parte} sin errores`, !errores.length, errores.join(' | '))
  await browser.close()
}

for (const s of solo) {
  if (s === 'datos') datos()
  else await pantallas(s.slice(0, -1), Number(s.at(-1)))
}
console.log(fallas ? `${fallas} FALLAS` : 'TODO BIEN')
process.exit(fallas ? 1 : 0)
