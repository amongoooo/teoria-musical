// LA FICHA de una canción (P4.8): título, quién hizo qué, cuánto le toca a cada quien y qué día sale. Las cuentas, sin navegador.

const PERSONAS_MAX = 6
export const fichaNueva = () => ({ titulo: '', personas: [{ nombre: '', hizo: '', parte: 100 }], fecha: '' })
const texto = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '')
const parteDe = (x) => Math.max(0, Math.min(100, Math.round(Number(x)) || 0))
export function limpiarFicha(f) {
  if (!f || !Array.isArray(f.personas) || !f.personas.length) return fichaNueva()
  return {
    titulo: texto(f.titulo, 60),
    personas: f.personas.slice(0, PERSONAS_MAX).map((p) => ({ nombre: texto(p?.nombre, 40), hizo: texto(p?.hizo, 40), parte: parteDe(p?.parte) })),
    fecha: /^\d{4}-\d\d-\d\d$/.test(f.fecha) ? f.fecha : '',
  }
}

export const suma = ({ personas }) => personas.reduce((s, p) => s + p.parte, 0)
export const cabeOtra = ({ personas }) => personas.length < PERSONAS_MAX
/** Partes iguales que suman 100: si no se puede exacto, lo que sobra va a los primeros. */
const parejo = (personas) => personas.map((p, i) => ({ ...p, parte: Math.floor(100 / personas.length) + (i < 100 % personas.length ? 1 : 0) }))
export const conOtra = (f) => ({ ...f, personas: parejo([...f.personas, { nombre: '', hizo: '', parte: 0 }]) })
export const sinEsa = (f, i) => ({ ...f, personas: parejo(f.personas.filter((_, j) => j !== i)) })
export const cambiarPersona = (f, i, cambio) => ({ ...f, personas: f.personas.map((p, j) => (j === i ? { ...p, ...cambio, ...('parte' in cambio ? { parte: parteDe(cambio.parte) } : {}) } : p)) })

/** Días antes de que salga: subirla (colchón de cuatro semanas) y proponerla (Spotify pide al menos 7). */
export const ANTES = { subir: 28, proponer: 7 }
/** Una fecha 'AAAA-MM-DD' movida `dias`. */
export function mover(fecha, dias) {
  const d = new Date(`${fecha}T12:00:00`)
  d.setDate(d.getDate() + dias)
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}
export const hoy = () => mover(new Date().toLocaleDateString('sv-SE'), 0)
/** «vie 6 feb 2027». */
export const decirFecha = (fecha) => new Date(`${fecha}T12:00:00`).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replaceAll('.', '').replaceAll(',', '').replaceAll(' de ', ' ')
/** Lo que hay que hacer y para cuándo. `tarde`: si ya se pasó el día. */
export const calendario = (fecha, ahora = hoy()) =>
  [
    ['Súbela', mover(fecha, -ANTES.subir)],
    ['Proponla', mover(fecha, -ANTES.proponer)],
    ['Sale', fecha],
  ].map(([que, dia]) => ({ que, dia, tarde: dia < ahora }))

/** Lo que le falta para estar lista, o null. */
export function faltaFicha(f) {
  if (!f.titulo.trim()) return 'Ponle título'
  if (f.personas.some((p) => !p.nombre.trim())) return '¿Quién la hizo?'
  if (suma(f) !== 100) return `Suman ${suma(f)} %: deben sumar 100`
  return f.fecha ? null : '¿Qué día sale?'
}
/** Para copiarla y pegarla donde haga falta. */
export const textoFicha = (f) =>
  [
    f.titulo.trim(),
    ...f.personas.map((p) => `${p.nombre.trim()}${p.hizo.trim() ? `, ${p.hizo.trim()}` : ''}: ${p.parte} %`),
    ...(f.fecha ? calendario(f.fecha).map(({ que, dia }) => `${que}: ${decirFecha(dia)}`) : []),
  ].join('\n')
