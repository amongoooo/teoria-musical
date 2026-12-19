// Historia de la música (#/historia): solo recuerda tu año de nacimiento (para las generaciones), en este dispositivo.
const CLAVE = 'teoria-musical:historia:v1'

export function leerNacimiento() {
  try {
    const n = JSON.parse(localStorage.getItem(CLAVE))?.nacimiento
    return n >= 1940 && n <= 2020 ? n : 2003
  } catch {
    return 2003
  }
}

export function guardarNacimiento(nacimiento) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ nacimiento }))
  } catch {
    // Sin almacenamiento (modo privado): se queda en 2003.
  }
}
