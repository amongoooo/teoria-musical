// Explorador del círculo de quintas (#/circulo): solo recuerda la última tonalidad vista (en este dispositivo)
// y, con «Modos» prendido (A4.1), su casa (0 jónico … 6 locrio).
const CLAVE = 'teoria-musical:circulo:v1'

/** Id de la última tonalidad vista ('C', 'Em'…); Do mayor si no hay. */
export function ultimaTonalidad() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE))?.tonalidad || 'C'
  } catch {
    return 'C'
  }
}

/** La casa que quedó elegida en «Modos», o null (apagado). */
export function ultimoModo() {
  try {
    const m = JSON.parse(localStorage.getItem(CLAVE))?.modo
    return Number.isInteger(m) && m >= 0 && m < 7 ? m : null
  } catch {
    return null
  }
}

export function guardarTonalidad(tonalidad, modo = null) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(modo === null ? { tonalidad } : { tonalidad, modo }))
  } catch {
    // Sin almacenamiento (modo privado): no pasa nada, empieza en Do mayor.
  }
}
