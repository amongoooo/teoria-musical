// Pruebas del código de tu camino: node src/progress/codigoCamino.test.mjs
// Que ninguna lección hecha, meta o reto de ruta falte en las listas; que vaya y vuelva igual; que avise de una letra
// mal o de dos cambiadas; y que los códigos de la versión 0 sigan leyéndose igual.
import { MODULOS } from '../content/modulos.js'
import { leccionDisponible } from '../content/index.js'
import { RUTAS, claveMeta } from '../content/rutas.js'
import { BLOQUES } from '../content/curso.js'
import { ORDEN, VERSIONES, crearCodigoCamino, leerCodigoCamino, limpiarCodigoCamino } from './codigoCamino.js'

const LECCIONES = ORDEN.filter((k) => !k.includes(':'))
const METAS = ORDEN.filter((k) => k.startsWith('meta:')).map((k) => k.slice(5))
const RETOS = ORDEN.filter((k) => k.startsWith('reto:')).map((k) => k.slice(5))

let fallos = 0
const igual = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
const ok = (nombre, cond, detalle = '') => {
  if (!cond) fallos++
  console.log(`${cond ? 'ok   ' : 'FALLA'} ${nombre}${cond ? '' : ' ' + detalle}`)
}

// Las listas tienen todo lo que hoy existe (y nada repetido); la última versión dice sus largos.
const lecciones = MODULOS.flatMap((m) => m.lecciones.map((l) => l.id)).filter(leccionDisponible)
const faltan = lecciones.filter((id) => !LECCIONES.includes(id))
ok('todas las lecciones hechas están en LECCIONES', !faltan.length, faltan.join(' '))
const paradas = [...Object.values(RUTAS).flatMap((r) => r.paradas), ...BLOQUES.flatMap((b) => b.paradas)]
const metas = [...new Set(paradas.filter((p) => p.tipo === 'meta').map(claveMeta))]
ok('todas las metas están en METAS', metas.every((k) => METAS.includes(k)), metas.filter((k) => !METAS.includes(k)).join(' '))
const retos = [...new Set(paradas.filter((p) => p.tipo === 'reto').map((p) => p.id))]
ok('todos los retos de ruta están en RETOS', retos.every((k) => RETOS.includes(k)), retos.filter((k) => !RETOS.includes(k)).join(' '))
ok('ORDEN sin repetidos', new Set(ORDEN).size === ORDEN.length)
ok('la última versión tiene el largo de hoy', VERSIONES[VERSIONES.length - 1] === ORDEN.length, `${VERSIONES.at(-1)} ≠ ${ORDEN.length}`)
ok('las versiones solo crecen', VERSIONES.every((n, i) => !i || n >= VERSIONES[i - 1]))
// La versión 0 no cambia nunca: estas 82 cosas, en este orden (sus primeras y últimas).
ok('versión 0 intacta', VERSIONES[0] === 82 && ORDEN[0] === '1.1' && ORDEN[4] === 'meta:seguir:2:1' && ORDEN[81] === '14.2')
// Códigos escritos con la app de antes (versión en 5 bits): deben abrir lo mismo.
for (const [codigo, lecciones, metas, retos] of [
  ['YG1', ['1.1'], [], []],
  ['YG90-0010-0000-0000-0G00-0008-6', ['1.1', '2.2', '14.1', '15.8'], ['eco:3:1'], ['ruta-ritmo']],
]) {
  const r = leerCodigoCamino(codigo)
  ok(`código de antes ${codigo}`, igual(r.lecciones, lecciones) && igual(r.metas, metas) && igual(r.retos, retos), JSON.stringify(r))
}

// Ida y vuelta.
const nada = crearCodigoCamino({})
ok('nada hecho: código de 3 caracteres', nada.replace(/-/g, '').length === 3, nada)
const todo = { lecciones: LECCIONES, metas: METAS, retos: RETOS }
const cTodo = crearCodigoCamino(todo)
console.log('      todo hecho →', cTodo, `(${cTodo.replace(/-/g, '').length} caracteres)`)
// Crece un carácter cada ~5 lecciones, metas o retos nuevos (86 elementos = 20 caracteres; 91 = 21).
// Crece un carácter cada cinco lecciones: con las 97 del curso serán 31 o 32.
ok('todo hecho: ≤ 32 caracteres', cTodo.replace(/-/g, '').length <= 32, cTodo)
let vueltas = true
for (let k = 0; k < 500; k++) {
  const azar = (l) => l.filter(() => Math.random() < 0.5)
  const h = { lecciones: azar(LECCIONES), metas: azar(METAS), retos: azar(RETOS) }
  const r = leerCodigoCamino(crearCodigoCamino(h))
  if (!igual(r.lecciones, h.lecciones) || !igual(r.metas, h.metas) || !igual(r.retos, h.retos)) vueltas = false
}
ok('500 al azar van y vuelven igual', vueltas)
const quienEmpieza = crearCodigoCamino({ lecciones: ['1.1', '1.2', '2.1', 'L1'], metas: ['seguir:2:1'] })
console.log('      quien empieza →', quienEmpieza)
ok('quien empieza: código corto', quienEmpieza.replace(/-/g, '').length <= 4, quienEmpieza)

// Escrito como sea.
const c = crearCodigoCamino({ lecciones: ['1.1', '3.4', '5.2'], metas: ['eco:3:1'], retos: ['ruta-ritmo'] })
ok('minúsculas y espacios', igual(leerCodigoCamino(c.toLowerCase().replace(/-/g, ' ')).lecciones, ['1.1', '3.4', '5.2']))
ok('el link entero', leerCodigoCamino(`https://x/teoria-musical/#/camino/${c}`).retos[0] === 'ruta-ritmo')
ok('O por 0 e I por 1', limpiarCodigoCamino('o1') === limpiarCodigoCamino('0I'))

// Errores al escribirlo: una letra mal o dos cambiadas casi siempre se detectan.
const err = (t) => {
  try {
    leerCodigoCamino(t)
    return null
  } catch (e) {
    return e.message
  }
}
const plano = cTodo.replace(/-/g, '')
let malas = 0
let detectadas = 0
for (let i = 0; i < plano.length; i++) {
  for (const x of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') {
    if (x === plano[i]) continue
    malas++
    if (err(plano.slice(0, i) + x + plano.slice(i + 1))) detectadas++
  }
}
ok('una letra mal: siempre se detecta', detectadas === malas, `${detectadas}/${malas}`)
let cambiadas = 0
let vistas = 0
for (let i = 0; i < plano.length - 1; i++) {
  if (plano[i] === plano[i + 1]) continue
  cambiadas++
  if (err(plano.slice(0, i) + plano[i + 1] + plano[i] + plano.slice(i + 2))) vistas++
}
ok('dos cambiadas de lugar: casi siempre', vistas >= cambiadas * 0.9, `${vistas}/${cambiadas}`)
ok('no es un código', err('hola!') === 'formato' && err('') === 'formato')
ok('versión de una app más nueva', err(conVersion('ZZ5')) === 'version' && err(conVersion('Z')) === 'version')

function conVersion(datos) {
  // Solo los bits de una versión que aún no existe, con su control.
  return [...'0123456789ABCDEFGHJKMNPQRSTVWXYZ'].map((ch) => datos + ch).find((t) => err(t) !== 'revisa')
}

console.log(fallos ? `${fallos} FALLAS` : 'TODO BIEN')
process.exit(fallos ? 1 : 0)
