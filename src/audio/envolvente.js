// UNA ENVOLVENTE en un parámetro del navegador (P3.4: el volumen; P3.5: el corte del filtro), con las cuentas de
// theory/envolvente.js. `tope` = el valor de arriba (negativo = hacia abajo).
import { CAIDA, nivelEnv } from '../theory/envolvente.js'

/** Sube por el ataque y baja al sustain (desde `t`). */
export function entrar(G, env, t, tope) {
  G.setValueAtTime(0, t)
  G.linearRampToValueAtTime(tope, t + env.a)
  G.setTargetAtTime(tope * env.s, t + env.a, env.d / CAIDA)
}
/** El release desde `t`, con la tecla `dura` segundos abajo. Devuelve cuándo se puede apagar. */
export function irse(G, env, t, dura, tope) {
  G.setValueAtTime(tope * nivelEnv(env, dura), t)
  G.setTargetAtTime(0, t, env.r / CAIDA)
  return t + env.r * 1.4 + 0.01
}
/** Una nota de principio a fin, `dura` segundos en la tecla. Devuelve cuándo se puede apagar. */
export function recorrer(G, env, t, dura, tope) {
  if (dura > env.a) entrar(G, env, t, tope)
  else {
    // Se suelta antes de llegar arriba.
    G.setValueAtTime(0, t)
    G.linearRampToValueAtTime(tope * nivelEnv(env, dura), t + dura)
  }
  return irse(G, env, t + dura, dura, tope)
}
