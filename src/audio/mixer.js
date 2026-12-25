// EL MIXER COMPLETO (P4.2 «Buses y envíos»; propuesta aprobada: https://claude.ai/artifact/2SQ9ecR3eNy8i99o3E9D4o): los canales con su volumen y
// su lado, los buses, y una reverb y un eco por envío. Lo describe theory/buses.js (`aMixer`).
import { ponerMezcla } from './canales.js'
import { crearEnvio } from './efectos.js'

let puesto = null

/**
 * Pone un Mixer: { canales: { id: { db, lado, a } }, buses: { bateria: dB }, cuarto?: { efecto, envios, antes, a }, eco?: { efecto,
 * envios, a, alCuarto } }. Quita el que hubiera. Devuelve { mover(mixer, en), quitar() }; al mover, la reverb y el eco son los
 * mismos: solo cambia cuánto reciben y a dónde van. `quitar` no toca una mezcla que otro sonido haya puesto después.
 */
export function ponerMixer(m) {
  puesto?.quitar()
  const mezcla = ponerMezcla(m.canales, m.buses)
  const cuarto = m.cuarto && crearEnvio(m.cuarto)
  const eco = m.eco && crearEnvio(m.eco)
  const caminosEco = (x) => [x.a, ...(cuarto && x.alCuarto ? [[cuarto.entrada, x.alCuarto]] : [])]
  if (eco) eco.mandarA(caminosEco(m.eco))
  const enviar = (envio, { envios }) => Object.entries(envios).forEach(([id, nivel]) => envio.enviar(id, nivel))
  const yo = {
    mover(x, en = 0) {
      if (puesto !== yo) return
      mezcla.mover(x.canales, en, x.buses)
      if (cuarto) {
        cuarto.mandarA([x.cuarto.a], en)
        enviar(cuarto, x.cuarto)
      }
      if (eco) {
        eco.mandarA(caminosEco(x.eco), en)
        enviar(eco, x.eco)
      }
    },
    quitar() {
      if (puesto !== yo) return
      puesto = null
      mezcla.quitar()
      eco?.quitar()
      cuarto?.quitar()
    },
  }
  puesto = yo
  return yo
}

/** Quita el Mixer puesto, si hay. */
export const quitarMixer = () => puesto?.quitar()
