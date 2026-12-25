import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { quitarCadenas } from '../audio/efectos.js'
import { latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { callarOndas } from '../audio/ondas.js'
import { bucleSonido } from '../audio/sonido.js'

/**
 * Una frase en bucle con una onda que se mueve mientras suena (P3.4): cada nota sale con la onda de ese momento.
 *  - sonidoDe(onda): el sonido (theory/envolvente.js → `loopEnv`) · onda: la de ahora · alCuadro(ms): en cada cuadro mientras suena
 * Las notas con `fondo` (otro sonido que acompaña, P3.10) suenan pero no cuentan para `vivo`.
 * Devuelve { sonando, empezar(onda), alternar, vivo, donde }; `donde()` = los segundos desde que empezó, lo que dura una vuelta y cuándo empezó ({ t, vuelta, inicio }), o null; `vivo()` = la nota que se oye: { x, dura (segundos), nota, i (cuál del loop), desde (tiempo de audio en que empezó) }, o null.
 */
export function useBucleOnda(sonidoDe, onda, alCuadro) {
  const [sonando, setSonando] = useState(false)
  // La onda que llevan los eventos: se cambia por dentro y la siguiente nota ya la trae.
  const viva = useRef({ ...onda })
  Object.assign(viva.current, onda)
  const bucle = useRef(null)
  const cuadro = useRef(alCuadro)
  cuadro.current = alCuadro
  useEffect(() => () => bucle.current?.parar(), [])

  const donde = () => {
    const b = bucle.current
    const t = b ? tiempoAudio() - latenciaAudio() - b.inicio : -1
    return t < 0 ? null : { t, vuelta: b.compas, inicio: b.inicio }
  }
  const vivo = () => {
    const b = bucle.current
    const pasado = donde()?.t
    if (pasado === undefined) return null
    const pos = pasado % b.compas
    const e = b.notas.findLast((n) => n.t <= pos)
    return e ? { x: pos - e.t, dura: e.dura, nota: e.liga.findLast(([, dt]) => dt <= pos - e.t)?.[0] ?? e.nota, i: b.notas.indexOf(e), desde: b.inicio + pasado - pos + e.t } : null
  }

  const empezar = (primera) => {
    if (primera) Object.assign(viva.current, primera)
    if (bucle.current) return
    quitarCadenas()
    soloCanales(null)
    const sonido = sonidoDe(viva.current)
    let reloj = 0
    const b = bucleSonido(sonido, {
      alParar: () => {
        if (bucle.current?.b === b) bucle.current = null
        cancelAnimationFrame(reloj)
        callarOndas() // que no se quede la cola de un release largo
        setSonando(false)
      },
    })
    const paso = 60 / sonido.bpm / sonido.porTiempo
    const notas = sonido.groove.filter((e) => e.inst === 'onda' && !e.fondo).map((e) => ({ t: e.inicio * paso, dura: Math.max(0.1, e.duracion * paso * 0.95), nota: e.nota, liga: e.liga ?? [] }))
    bucle.current = { b, inicio: b.inicio, compas: b.compas, notas, parar: b.parar }
    setSonando(true)
    let antes = performance.now()
    const tic = () => {
      const ahora = performance.now()
      cuadro.current?.(Math.min(100, ahora - antes))
      antes = ahora
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
  }
  return { sonando, empezar, vivo, donde, alternar: () => (bucle.current ? bucle.current.parar() : empezar()) }
}
