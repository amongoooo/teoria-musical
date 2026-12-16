// Prueba el modo «Toca el acorde» del entrenador de oído (#/oido/tocar), en claro y oscuro, a 1280 px y 375 px:
//  - node: los 32 tipos se escriben bien (Cmaj7 = C E G B, A♯m = A♯ C♯ E♯ (= F)), 13 niveles, el bajo de C/E;
//  - el arranque (Normal y Contrarreloj de 10 s por acorde, rueda «Raíces»);
//  - una pregunta: el acorde escrito en grande y sus casillas; tocar sus notas con el TECLADO del computador (Z…M,
//    Q…U) las llena en verde y, con todas, «¡Correcto!» y la bocina para oírlo otra vez;
//  - una tecla que no está en el acorde = fallo en oro («… no está en …») y la respuesta en verde;
//  - a 375 px se ven las dos octavas enteras (14 blancas, sin barra de octavas);
//  - Entrenar › Oído trae el ejercicio con su vista previa.
// Uso: npm run dev -- --port 5199   y   node docs/pruebas/tocar-acorde.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module'
import { MODOS_OIDO } from '../../src/theory/oido.js'
import { NIVELES_TOCAR, TIPOS_EN_ORDEN, acordeTocar, modoTocar, notaVista } from '../../src/theory/tocarAcordes.js'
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

// ——— node ———
{
  const r = (resultados.node = {})
  comprobar(r, 'en MODOS_OIDO', MODOS_OIDO.some((m) => m.id === 'tocar'))
  comprobar(r, '13 niveles', NIVELES_TOCAR.length === 13 && modoTocar.niveles === 13)
  comprobar(r, '32 tipos', TIPOS_EN_ORDEN.length === 32, TIPOS_EN_ORDEN.length)
  const notas = (raiz, tipo) => acordeTocar(raiz, tipo).notas.map((n) => n.nota).join(' ')
  comprobar(r, 'Cmaj7', notas('C', 'maj7') === 'C E G B', notas('C', 'maj7'))
  comprobar(r, 'A♯m', notas('A#', 'menor') === 'A# C# E#' && acordeTocar('A#', 'menor').simbolo === 'A♯m')
  comprobar(r, 'E♯ (= F)', notaVista('E#') === 'E♯ (= F)', notaVista('E#'))
  comprobar(r, 'G13', notas('G', 'trece') === 'G B D F A E', notas('G', 'trece'))
  comprobar(r, 'B♭m7♭5', acordeTocar('Bb', 'semidis').simbolo === 'B♭m7♭5' && notas('Bb', 'semidis') === 'Bb Db Fb Ab')
  comprobar(r, 'C/E', acordeTocar('C', 'mayor', 'E').simbolo === 'C/E')
  // Todo nivel y dificultad genera preguntas válidas; con dificultad 4, a veces con bajo (y su título de fallo).
  let conBajo = null
  let ok = true
  for (let nivel = 1; nivel <= 13; nivel++) {
    for (let d = 1; d <= 5; d++) {
      for (let i = 0; i < 30; i++) {
        const p = modoTocar.generar(nivel, { dificultad: d }, null, {})
        if (!p.acorde || p.notas.length < p.acorde.notas.length || !p.explicacion.includes(p.acorde.simbolo)) ok = false
        if (d < 4 && p.acorde.bajo) ok = false
        if (d === 1 && /[♯♭]/.test(p.acorde.simbolo.split(/[^A-G♯♭]/)[0])) ok = false
        if (p.acorde.bajo) conBajo = p
      }
    }
  }
  comprobar(r, 'genera en todos los niveles', ok)
  comprobar(r, 'con bajo en la dificultad 4–5', Boolean(conBajo))
  if (conBajo) {
    const otra = conBajo.acorde.notas.find((n) => n.nota !== conBajo.acorde.bajo)
    comprobar(r, 'fallo: empieza por el bajo', conBajo.tituloFallo(`nota:${otra.nota}4`).startsWith('Empieza por el bajo'))
  }
}

// Teclas del computador desde Do4 (fila de abajo) y Do5 (fila de arriba), como en FL Studio.
const ABAJO = ['z', 's', 'x', 'd', 'c', 'v', 'g', 'b', 'h', 'n', 'j', 'm']
const ARRIBA = ['q', '2', 'w', '3', 'e', 'r', '5', 't', '6', 'y', '7', 'u']
const NOMBRES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const tecla = (nota) => {
  const [, n, o] = nota.match(/^([A-G]#?)(\d)$/)
  return (o === '4' ? ABAJO : ARRIBA)[NOMBRES.indexOf(n)]
}

for (const ancho of [1280, 375]) {
  for (const tema of ['claro', 'oscuro']) {
    const r = (resultados[`${ancho}-${tema}`] = {})
    const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
    const page = await browser.newPage({ viewport: { width: ancho, height: ancho > 400 ? 860 : 740 }, deviceScaleFactor: 1, hasTouch: ancho < 400 })
    const foto = (n) => carpeta && page.screenshot({ path: `${carpeta}/${n}-${ancho}-${tema}.png` })
    const errores = []
    page.on('pageerror', (e) => errores.push(String(e)))

    await page.goto(BASE)
    await page.evaluate((tema) => {
      localStorage.clear()
      // Modo administrador: las notas del acorde salen en oro (así la prueba sabe cuáles tocar).
      localStorage.setItem('teoria-musical:opciones:v1', JSON.stringify({ tema, admin: true }))
    }, tema)
    await page.reload()

    // Entrenar › Oído: el ejercicio con su vista previa.
    await page.goto(`${BASE}#/entrenar`)
    await espera(900)
    comprobar(r, 'en Entrenar', (await page.locator('[data-modo-practica="tocar"] [data-vista-previa="tocar"]').count()) === 1)
    await page.locator('[data-modo-practica="tocar"]').scrollIntoViewIfNeeded()
    await espera(1500)
    await foto('entrenar')

    await page.goto(`${BASE}#/oido/tocar`)
    await espera(900)
    comprobar(r, 'arranque', (await page.getByRole('heading', { name: 'Toca el acorde' }).count()) === 1)
    await page.locator('[data-configurar]').getByRole('button').first().click()
    await espera(500)
    comprobar(r, 'Normal y Contrarreloj', (await page.locator('[data-juego]').count()) === 2)
    await page.locator('[data-juego="contrarreloj"]').click()
    await espera(500)
    comprobar(r, '10 segundos por acorde', (await page.locator('[data-juego-texto]').innerText()).includes('10 segundos por acorde'))
    await foto('arranque')
    await page.locator('[data-juego="normal"]').click()
    await espera(300)

    await page.getByRole('button', { name: 'Empezar' }).click()
    await espera(700)
    const simbolo = await page.locator('[data-acorde]').getAttribute('data-acorde')
    const marcadas = await page.locator('[data-marcada]').evaluateAll((els) => els.map((e) => e.dataset.note))
    const casillas = await page.locator('[data-casilla]').count()
    comprobar(r, 'acorde escrito y casillas', Boolean(simbolo) && casillas === marcadas.length && casillas >= 3, `${simbolo} ${casillas} ${marcadas}`)
    comprobar(r, 'sin bocina antes de responder', (await page.getByRole('button', { name: /escuchar/i }).count()) === 0)
    if (ancho < 400) {
      const blancas = await page.locator('[data-note]:not([data-note*="#"])').evaluateAll((els) =>
        els.filter((e) => {
          const b = e.getBoundingClientRect()
          return b.left >= 0 && b.right <= innerWidth + 1
        }).length,
      )
      comprobar(r, '14 blancas a la vista', blancas === 14, blancas)
    }
    await foto('pregunta')

    // Con el teclado del computador: cada nota llena su casilla; con todas, ¡Correcto!
    for (const [i, nota] of marcadas.entries()) {
      await page.keyboard.down(tecla(nota))
      await espera(120)
      await page.keyboard.up(tecla(nota))
      if (i === 0) comprobar(r, 'primera casilla en verde', (await page.locator('[data-hallada]').count()) === 1)
    }
    await espera(600)
    comprobar(r, '¡Correcto!', (await page.getByText('¡Correcto!').count()) > 0)
    comprobar(r, 'todas las casillas', (await page.locator('[data-hallada]').count()) === casillas)
    comprobar(r, 'bocina al responder', (await page.getByRole('button', { name: /escuchar/i }).count()) > 0)
    comprobar(r, '¿Por qué? también al acertar', (await page.locator('[data-boton-feedback]').count()) === 1)
    await foto('bien')

    // Siguiente: una tecla que no está en el acorde.
    await page.keyboard.press('Enter')
    await espera(800)
    const marcadas2 = await page.locator('[data-marcada]').evaluateAll((els) => els.map((e) => e.dataset.note.replace(/\d/, '')))
    const fuera = NOMBRES.find((n) => !marcadas2.includes(n))
    await page.keyboard.press(tecla(`${fuera}4`))
    await espera(600)
    const texto = await page.locator('body').innerText()
    comprobar(r, 'fallo: no está', texto.includes('no está en'), texto.slice(0, 200))
    comprobar(r, 'tecla en oro', (await page.locator('[data-estado="fijate"]').count()) === 1)
    comprobar(r, 'respuesta en verde', (await page.locator('[data-estado="bien"]').count()) === marcadas2.length)
    await foto('mal')

    // «¿Por qué?»: la hoja con la receta, la tecla en oro, escuchar y «Repasar en la A1.1» (el ✕ vuelve aquí).
    await page.locator('[data-boton-feedback]').click()
    await espera(700)
    const simbolo2 = await page.locator('[data-acorde]').getAttribute('data-acorde')
    comprobar(r, 'hoja ¿Por qué?', (await page.locator(`[data-explicacion="${simbolo2}"]`).count()) === 1)
    comprobar(r, 'receta con saltos', (await page.locator('[data-salto]').count()) === marcadas2.length - 1)
    comprobar(r, 'la tecla en oro, explicada', (await page.locator('[data-error-acorde]').innerText()).includes('no va en'))
    comprobar(r, 'escuchar los dos', (await page.locator('[data-escuchar-acorde]').count()) === 1 && (await page.locator('[data-escuchar-armado]').count()) === 1)
    await page.locator('[data-escuchar-armado]').click()
    await foto('porque')
    comprobar(r, 'Repasar en la A1.1', (await page.locator('[data-repasar="4.1"]').innerText()).includes('A1.1'))
    await page.locator('[data-repasar="4.1"]').click()
    await espera(900)
    comprobar(r, 'abre la lección', page.url().endsWith('#/leccion/4.1'), page.url())
    await page.getByRole('button', { name: 'Salir de la lección' }).first().click()
    await espera(900)
    comprobar(r, '✕ vuelve al entrenador', page.url().endsWith('#/oido/tocar'), page.url())

    comprobar(r, 'sin errores', errores.length === 0, errores.join(' | '))
    await browser.close()
  }
}

console.log(JSON.stringify(resultados, null, 2))
console.log(fallos ? `${fallos} FALLOS` : 'Todo bien')
process.exit(fallos ? 1 : 0)
