// CARÁCTER (P5.4, 2.ª entrega; propuesta aprobada: https://claude.ai/artifact/JSgekVk5isu5rQ3DzjPptN): el punto de «El clima» sobre la Caja de ritmos.
// No suena por su cuenta: mueve perillas que ya existen —golpe, cola y tono de cada fila (P4.3), Cuarto y Suciedad (P4.2)— desde donde estaban.
// Nunca toca los pasos ni el tempo. Un carácter es { pos: [x, y], antes: { golpes, bus } }.
import { BUS_CAJA, limpiarBus } from './buses.js'
import { COLAS_CAJA, GOLPES_CAJA, SEMIS_MAX, limpiarGolpes } from './kit.js'

const entre = (v, a, b) => Math.max(a, Math.min(b, v))
/** El punto, dentro del plano y con imán en medio (donde nada cambia). */
export function ponerPunto([x, y]) {
  const [a, b] = [x, y].map((v) => Math.round(entre(v, -1, 1) * 100) / 100)
  return Math.hypot(a, b) < 0.12 ? [0, 0] : [a, b]
}
/** Lo que se va al cuarto cuando se aquieta (el bombo, no: se embarra). */
const AL_CUARTO = { caja: 0.45, perc: 0.45, hats: 0.25 }

/** Cuánto sube el golpe. El del clap se queda corto: su chasquido es tan fuerte que taparía a los demás (medido). */
const SUBE = { clap: 0.12 }

/** Los golpes y el bus de `antes`, con el punto en `pos`: arriba (y) se agita, a la derecha (x) se aclara. */
export function conCaracter([x, y], antes) {
  const golpes = Object.fromEntries(
    Object.entries(GOLPES_CAJA).map(([f, d]) => {
      const de = antes.golpes?.[f] ?? d
      return [
        f,
        {
          golpe: Math.round(entre(de.golpe + (y > 0 ? (SUBE[f] ?? 0.4) : 0.4) * y, 0, 1) * 100) / 100,
          cola: Math.round(entre(de.cola * 2 ** (-0.8 * y), ...COLAS_CAJA[f]) * 1000) / 1000,
          semis: entre(de.semis + Math.round(4 * x), -SEMIS_MAX, SEMIS_MAX),
        },
      ]
    }),
  )
  const bus = antes.bus ?? BUS_CAJA
  const quieta = Math.max(0, -y)
  return {
    golpes: limpiarGolpes(golpes),
    bus: limpiarBus({
      ...bus,
      cuarto: { ...bus.cuarto, ...Object.fromEntries(Object.entries(AL_CUARTO).map(([c, v]) => [c, Math.min(1, (bus.cuarto[c] ?? 0) + v * quieta)])) },
      // Se ensucia lo agitado, y más si es oscuro.
      suciedad: Math.min(1, bus.suciedad + Math.max(0, y) * (0.35 - 0.3 * x)),
    }),
  }
}

/** Los datos de la Caja con el punto en `pos`; en medio, como estaban. */
export function moverCaracter(datos, pos) {
  const antes = datos.caracter?.antes ?? { golpes: datos.golpes, bus: datos.bus }
  const p = ponerPunto(pos)
  if (!p[0] && !p[1]) return { ...datos, ...antes, caracter: null }
  return { ...datos, ...conCaracter(p, antes), caracter: { pos: p, antes } }
}
export const regresar = (datos) => ({ ...datos, ...datos.caracter.antes, caracter: null })

/** Lo guardado, revisado; null si no hay o está roto. */
export function limpiarCaracter(c) {
  const bien = Array.isArray(c?.pos) && c.pos.length === 2 && c.pos.every((v) => Number.isFinite(v) && Math.abs(v) <= 1) && (c.pos[0] || c.pos[1])
  return bien ? { pos: [...c.pos], antes: { golpes: limpiarGolpes(c.antes?.golpes), bus: limpiarBus(c.antes?.bus) } } : null
}
