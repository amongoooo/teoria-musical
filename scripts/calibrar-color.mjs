// Calibra el efecto COLOR (P2.9, audio/color.js): suena cada fuente de theory/color.js (FUENTES_COLOR) con Tone.Offline y
// guarda su PERFIL: su pico y cuánto tiempo pasa en cada altura (con eso theory/color.js calcula la ganancia que iguala el
// volumen de cualquier ajuste). También mide cuánto del 808 se oye en el CELULAR según el Drive (S13).
// Escribe src/theory/colorCalibrado.js. Correrlo solo si cambian los loops, las voces o las curvas.
// Uso: node scripts/calibrar-color.mjs   (arranca solo un servidor de Vite en el puerto 5198)
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { renderColor } from '../docs/pruebas/render-color.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const DEV = 'http://localhost:5198/teoria-musical/'
const vite = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5198', '--strictPort'], { stdio: 'ignore' })
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(DEV)).ok) break
  } catch {
    // todavía no
  }
  await new Promise((r) => setTimeout(r, 500))
}
const { FUENTES_COLOR, color, celular } = await import('../src/theory/color.js')
const browser = await chromium.launch()
const page = await browser.newPage()

const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length)
const db = (x) => 20 * Math.log10(x)
const redondo = (x, c = 4) => Number(x.toPrecision(c))

const perfiles = {}
for (const fuente of Object.keys(FUENTES_COLOR)) {
  const { datos } = await renderColor(page, DEV, { fuente })
  const pico = datos.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  // Cajas de 1 dB (con signo), de 0 a −50 dB del pico: el valor cuadrático medio de cada una y su peso.
  const cajas = new Map()
  for (const x of datos) {
    const k = Math.min(50, Math.floor(-db(Math.max(Math.abs(x), 1e-9) / pico)))
    const c = `${x < 0 ? '-' : '+'}${k}`
    const v = cajas.get(c) ?? [0, 0]
    v[0] += x * x
    v[1] += 1
    cajas.set(c, v)
  }
  const h = [...cajas].map(([c, [e, n]]) => [redondo((c[0] === '-' ? -1 : 1) * Math.sqrt(e / n)), redondo(n / datos.length, 3)])
  perfiles[fuente] = { pico: redondo(pico), h }
  console.log(fuente, 'pico', db(pico).toFixed(1), 'dB · rms', db(rms(datos)).toFixed(1), 'dB')
}
const archivo = new URL('../src/theory/colorCalibrado.js', import.meta.url)
const escribir = (tabla) =>
  writeFileSync(
    archivo,
    `// GENERADO por scripts/calibrar-color.mjs: no editar a mano. PERFILES: el pico de cada fuente y cuánto tiempo pasa en cada
// altura ([valor, peso]). CELULAR: cuánto del 808 se oye en el celular (dB contra el 808 entero) con el Drive de 0 a 100 %.
export const PERFILES = {
${Object.entries(perfiles).map(([k, p]) => `  '${k}': { pico: ${p.pico}, h: ${JSON.stringify(p.h)} },`).join('\n')}
}
export const CELULAR = ${JSON.stringify(tabla)}
`,
  )
escribir([])
// Ya con los perfiles (la página los lee del servidor): el 808 por el tubo y por la bocina del celular.
const seco = rms((await renderColor(page, DEV, { fuente: '808' })).datos)
const tabla = []
for (let d = 0; d <= 10; d++) {
  const r = await renderColor(page, DEV, { fuente: '808', efectos: [color({ forma: 'tubo', cantidad: d / 10, perfil: '808' }), celular()] })
  tabla.push(Math.round((db(rms(r.datos)) - db(seco)) * 10) / 10)
}
console.log('celular', tabla.join(' '))
escribir(tabla)
await browser.close()
vite.kill()
