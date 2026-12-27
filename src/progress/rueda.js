// Rueda de acordes (#/rueda): recuerda cómo la dejaste (solo en este dispositivo).
const CLAVE = 'teoria-musical:rueda:v1'

/** { k, menor }: la tonalidad que quedó en la ventana (k = pasos del círculo de quintas); Do mayor si no hay. */
export function ultimaRueda() {
  try {
    const { k, menor } = JSON.parse(localStorage.getItem(CLAVE)) ?? {}
    return { k: Number.isInteger(k) && k >= 0 && k < 12 ? k : 0, menor: menor === true }
  } catch {
    return { k: 0, menor: false }
  }
}

export function guardarRueda({ k, menor }) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ k, menor }))
  } catch {
    // Sin almacenamiento (modo privado): empieza en Do mayor.
  }
}
