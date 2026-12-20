// Historia de la música (#/historia): recuerda tu año de nacimiento (para las generaciones), las regiones prendidas y las filas plegadas,
// solo en este dispositivo: { nacimiento, regiones: ['caribe', 'mexico'], plegadas: ['pop', 'grabar'] }.
const CLAVE = 'teoria-musical:historia:v1'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {}
  } catch {
    return {}
  }
}
function guardar(cambio) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...cambio }))
  } catch {
    // Sin almacenamiento (modo privado): se queda como está mientras la página siga abierta.
  }
}

export function leerNacimiento() {
  const n = leer().nacimiento
  return n >= 1940 && n <= 2020 ? n : 2003
}
export const guardarNacimiento = (nacimiento) => guardar({ nacimiento })

/** Regiones prendidas (botones de ida y vuelta del menú Región); ninguna = se ve todo. */
export function leerRegiones(validas) {
  const r = leer().regiones
  return Array.isArray(r) ? r.filter((id) => validas.includes(id)) : []
}
export const guardarRegiones = (regiones) => guardar({ regiones })

/** Filas plegadas del mapa (familias y carriles de inventos): solo sus puntos sobre una línea. */
export function leerPlegadas(validas) {
  const p = leer().plegadas
  return Array.isArray(p) ? p.filter((id) => validas.includes(id)) : []
}
export const guardarPlegadas = (plegadas) => guardar({ plegadas })
