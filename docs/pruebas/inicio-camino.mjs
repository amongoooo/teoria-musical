// Prueba el camino de Inicio (pedido del usuario, 2026-12-29: «que ese botón guarde lo último que hiciste. si ya terminamos un módulo o ruta recomienda
// el siguiente») y que el Curso completo ya no tenga una página aparte, a 375 px en claro y oscuro.
//  - node (`datos`): qué sigue después de cada módulo y ruta, y lo que se adivina de quien ya usaba la app;
//  - abrir una lección desde un módulo, una ruta o el curso cambia Inicio; mirar, no; al terminar, el que sigue.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/inicio-camino.mjs [carpeta-de-capturas]   (SOLO=datos,claro,oscuro)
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
const { MODULOS_POR_AREA, getModulo, leccionDisponible } = await import('../../src/content/index.js')
const S = await import('../../src/content/siguiente.js')
const hecha = (fecha = '2026-12-01') => ({ completada: true, fecha })
const modulos = (...n) => Object.fromEntries(n.flatMap((x) => getModulo(x).lecciones.filter((l) => leccionDisponible(l.id)).map((l) => [l.id, hecha()])))
const con = (lecciones) => ({ lecciones, retos: {} })

async function datos() {
  const r = (resultados.datos = {})
  const nada = { acabada: () => false, cursoAcabado: false }
  const va = (ultimo, lecciones, op = nada) => {
    const { camino, termino } = S.caminoQueSigue(ultimo, con(lecciones), op)
    return `${camino.tipo}:${camino.id}${termino ? ` tras ${termino.tipo}:${termino.id}` : ''}`
  }
  const m = (id) => ({ tipo: 'modulo', id })
  comprobar(r, 'sin nada: el curso', va(null, {}) === 'curso:null', va(null, {}))
  comprobar(r, 'un módulo a medias: ahí sigue', va(m(12), { '12.1': hecha() }) === 'modulo:12')
  comprobar(r, 'módulo terminado: el que sigue en su área', va(m(12), modulos(12)) === 'modulo:14 tras modulo:12', va(m(12), modulos(12)))
  comprobar(r, 'si ese también está hecho, el otro', va(m(12), modulos(12, 14)) === 'modulo:13 tras modulo:12', va(m(12), modulos(12, 14)))
  comprobar(r, 'área terminada: otra área', /^modulo:\d+ tras/.test(va(m(5), modulos(4, 5))) && !/modulo:[45] tras/.test(va(m(5), modulos(4, 5))), va(m(5), modulos(4, 5)))
  const todo = modulos(...MODULOS_POR_AREA.map((x) => x.numero))
  comprobar(r, 'todo hecho: no truena', va(m(10), todo) === 'modulo:10 tras modulo:10', va(m(10), todo))
  comprobar(r, 'ruta terminada: la que sigue', va({ tipo: 'ruta', id: 'beats' }, {}, { acabada: (id) => id !== 'letras' }) === 'ruta:letras tras ruta:beats')
  comprobar(r, 'curso terminado: un módulo con algo pendiente', /^modulo:\d+ tras curso/.test(va({ tipo: 'curso', id: null }, modulos(1), { ...nada, cursoAcabado: true })))
  const adivina = (l) => JSON.stringify(S.adivinarCamino(con(l)))
  comprobar(r, 'ya la usaba, por módulos', adivina({ '1.1': hecha('2026-11-10'), '10.3': hecha('2026-12-28') }) === '{"tipo":"modulo","id":10}', adivina({ '1.1': hecha('2026-11-10'), '10.3': hecha('2026-12-28') }))
  comprobar(r, 'ya la usaba, con el curso', adivina({ '1.1': hecha('2026-11-10'), '2.1': hecha('2026-12-28') }) === '{"tipo":"curso","id":null}')
  comprobar(r, 'lo que llegó de otro dispositivo no cuenta', adivina({ '13.1': { ...hecha(), otroDispositivo: true } }) === '{"tipo":"curso","id":null}')
}

async function pantallas(tema) {
  const r = (resultados[tema] = {})
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, deviceScaleFactor: 1, hasTouch: true })
  page.setDefaultTimeout(8000)
  const errores = []
  page.on('pageerror', (e) => errores.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !/Failed to load|ERR_|CORS/.test(m.text()) && errores.push(m.text()))
  const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${tema}.png` })
  const preparar = async (progreso = con({}), hash = '#/') => {
    await page.goto(BASE)
    await page.evaluate(
      ([tema, progreso]) => {
        localStorage.clear()
        localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema }))
        localStorage.setItem('teoria-musical:progreso:v1', JSON.stringify(progreso))
      },
      [tema, progreso],
    )
    await page.goto(BASE + hash)
    await page.reload()
    await espera(700)
  }
  const ir = async (hash) => {
    await page.evaluate((h) => (window.location.hash = h), hash)
    await espera(700)
  }
  const inicio = async () => {
    await ir('#/')
    return [await page.locator('[data-boton-camino]').getAttribute('data-boton-camino'), await page.locator('[data-sigue-aqui]').getAttribute('data-sigue-aqui'), (await page.locator('[data-termino]').count()) ? await page.locator('[data-termino]').textContent() : ''].join('|')
  }
  const hash = () => page.evaluate(() => window.location.hash)

  await preparar()
  comprobar(r, 'nuevo: el curso', (await inicio()) === 'curso|1.1|', await inicio())
  await page.locator('[data-boton-camino]').click()
  await espera(700)
  comprobar(r, 'el curso abre su pestaña, no otra página', (await hash()) === '#/aprender' && (await page.locator('[data-aprender="curso"][aria-selected="true"]').count()) === 1 && (await page.locator('[data-avance-curso]').count()) === 1, await hash())
  await foto('curso-pestana')
  await ir('#/curso')
  comprobar(r, 'el enlace de antes (#/curso) también', (await page.locator('[data-aprender="curso"][aria-selected="true"]').count()) === 1)
  await ir('#/curso/bloque/1')
  comprobar(r, 'un bloque: su cabecera y la flechita a la pestaña', (await page.locator('[data-barra-curso]').count()) === 1 && (await page.getAttribute('[data-volver-curso]', 'href')) === '#/aprender')

  // Por módulos.
  await ir('#/modulo/12')
  comprobar(r, 'mirar un módulo no cambia nada', (await inicio()) === 'curso|1.1|', await inicio())
  await ir('#/modulo/12')
  await ir('#/leccion/12.1')
  comprobar(r, 'abrir su lección, sí', (await inicio()) === 'modulo|12.1|', await inicio())
  comprobar(r, 'sin scroll de lado', (await page.evaluate(() => document.documentElement.scrollWidth)) <= 376)
  await foto('inicio-modulo')
  await page.reload()
  await espera(600)
  comprobar(r, 'se queda guardado', (await inicio()) === 'modulo|12.1|')
  await ir('#/leccion/3.1')
  comprobar(r, 'repasar una lección suelta no lo cambia', (await inicio()) === 'modulo|12.1|', await inicio())
  await page.locator('[data-sigue-aqui]').click()
  await espera(700)
  comprobar(r, '«Sigue aquí» abre esa lección', (await hash()) === '#/leccion/12.1', await hash())

  // Por rutas: una lección y una práctica.
  await ir('#/ruta/beats')
  await ir('#/leccion/2.1/guiada')
  comprobar(r, 'por rutas', /^ruta\|/.test(await inicio()), await inicio())
  await foto('inicio-ruta')
  await page.locator('[data-boton-camino]').click()
  await espera(700)
  comprobar(r, 'el botón abre la ruta', (await hash()) === '#/ruta/beats', await hash())

  // Terminado: el que sigue.
  await preparar(con(modulos(12)), '#/modulo/12')
  await ir('#/leccion/12.4')
  const fin = await inicio()
  comprobar(r, 'módulo terminado: recomienda el que sigue', fin === 'modulo|14.1| Terminaste Producción 1', fin)
  await foto('inicio-termino')
  await page.locator('[data-sigue-aqui]').click()
  await espera(700)
  comprobar(r, 'y al empezarlo, ese es el tuyo', (await inicio()) === 'modulo|14.1|', await inicio())

  comprobar(r, 'sin errores de página', errores.length === 0, errores.join(' | '))
  await browser.close()
}

const partes = { datos, claro: () => pantallas('claro'), oscuro: () => pantallas('oscuro') }
const solo = process.env.SOLO?.split(',') ?? Object.keys(partes)
await Promise.all(solo.map((p) => partes[p]().catch((e) => comprobar((resultados[p] ??= {}), 'llegó al final', false, String(e).slice(0, 300)))))
console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `\n${fallos} FALLA(N)` : '\nTodo bien')
process.exit(fallos ? 1 : 0)
