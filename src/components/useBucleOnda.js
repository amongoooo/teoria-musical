import { useEffect, useRef, useState } from 'react'
import { soloCanales } from '../audio/canales.js'
import { cadenaActual, ponerCadena, quitarCadenas } from '../audio/efectos.js'
import { latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { callarOndas, notaOndaEn } from '../audio/ondas.js'
import { bucleSonido } from '../audio/sonido.js'

/**
 * Una frase en bucle con una onda que se mueve mientras suena (P3.4): cada nota sale con la onda de ese momento.
 *  - sonidoDe(onda): el sonido (theory/envolvente.js → `loopEnv`) · onda: la de ahora · alCuadro(ms): en cada cuadro mientras suena
 * Las notas con `fondo` (otro sonido que acompaña, P3.10) suenan pero no cuentan para `vivo`.
 * `efectos()` (P3.13) = los efectos del canal de la melodía ([{ tipo, … }], o null); `cadena.current` es la que está puesta.
 * `relevar(onda)` (P3.13): la nota que suena sigue con otra onda, sin esperar a la siguiente; si no sonaba nada, empieza.
 * `ponerEfectos()` los deja puestos sin tocar la frase (para el teclado).
 * Devuelve { sonando, empezar(onda), alternar, relevar, cadena, ponerEfectos, vivo, donde }; `donde()` = los segundos desde que empezó, lo que dura una vuelta y cuándo empezó ({ t, vuelta, inicio }), o null; `vivo()` = la nota que se oye: { x, dura (segundos), nota, i (cuál del loop), desde (tiempo de audio en que empezó) }, o null.
 */
export function useBucleOnda(sonidoDe, onda, alCuadro, efectos) {
  const [sonando, setSonando] = useState(false)
  // La onda que llevan los eventos: se cambia por dentro y la siguiente nota ya la trae.
  const viva = useRef({ ...onda })
  Object.assign(viva.current, onda)
  const bucle = useRef(null)
  const cadena = useRef(null)
  const cuadro = useRef(alCuadro)
  cuadro.current = alCuadro
  useEffect(
    () => () => {
      bucle.current?.parar()
      cadena.current?.quitar()
    },
    [],
  )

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

  /** Deja puestos los efectos de la melodía: los que ya están siguen (con su cola), y sin ellos no queda ninguno. */
  const ponerEfectos = () => {
    const lista = efectos?.()
    if (lista && cadena.current && cadenaActual('melodia') === cadena.current) return
    quitarCadenas()
    cadena.current = lista ? ponerCadena(lista, { canal: 'melodia' }) : null
  }

  const empezar = (primera) => {
    if (primera) Object.assign(viva.current, primera)
    if (bucle.current) return
    ponerEfectos()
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
    const notas = sonido.groove.filter((e) => e.inst === 'onda' && !e.fondo).map((e) => ({ t: e.inicio * paso, dura: Math.max(0.1, e.duracion * paso * 0.95), nota: e.nota, fuerza: e.velocity ?? 0.8, liga: e.liga ?? [] }))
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
  const relevar = (otra) => {
    const b = bucle.current
    if (!b) return empezar(otra)
    Object.assign(viva.current, otra)
    const ya = tiempoAudio()
    const pos = (((ya - b.inicio) % b.compas) + b.compas) % b.compas
    const venia = callarOndas()
    const i = b.notas.findLastIndex((n) => n.t <= pos)
    const e = b.notas[i]
    const queda = e ? e.t + e.dura - pos : 0
    if (ya > b.inicio && queda > 0.12) notaOndaEn(e.nota, ya + 0.02, queda - 0.02, e.fuerza, { ...viva.current })
    // La que ya estaba programada se calló con las demás: vuelve a salir, con la onda nueva.
    if (venia) {
      const s = b.notas[(i + 1) % b.notas.length]
      notaOndaEn(s.nota, ya + ((s.t - pos + b.compas) % b.compas), s.dura, s.fuerza, { ...viva.current })
    }
  }
  return { sonando, empezar, relevar, cadena, ponerEfectos, vivo, donde, alternar: () => (bucle.current ? bucle.current.parar() : empezar()) }
}
