import { useEffect, useRef, useState } from 'react'
import { ponerMezcla, soloCanales } from '../audio/canales.js'
import { quitarCadenas } from '../audio/efectos.js'
import { latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { ponerMixer } from '../audio/mixer.js'
import { bucleSonido } from '../audio/sonido.js'
import { aMixer, loopMapa, mapa as unMapa } from '../theory/buses.js'
import { KIT, loopKit } from '../theory/kit.js'
import { aCanales, enSitio, loopMezcla } from '../theory/mezcla.js'

/**
 * El beat del escenario en bucle (P4.1), con la mezcla de cada momento: moverla se oye en el instante.
 * `alCuadro(ms)` = en cada cuadro mientras suena. Devuelve { sonando, empezar, parar, alternar, donde }; `donde()` = la vuelta que va
 * sonando (0 … 1), o null.
 */
export const useMezcla = (mezcla, alCuadro) => useBeat(mezcla, { poner: (m) => ponerMezcla(aCanales(m)), aSonar: aCanales, loop: () => loopMezcla() }, alCuadro)

/** Lo mismo con un mapa (P4.2, theory/buses.js): los buses y los envíos. `cual` = solo estos sonidos. */
export const useMapa = (mapa, alCuadro, cual) => {
  const aSonar = (m) => aMixer(m, cual ? { mezcla: enSitio({}, cual) } : undefined)
  return useBeat(mapa, { poner: (m) => ponerMixer(aSonar(m)), aSonar, loop: () => loopMapa(mapa, { cual }) }, alCuadro)
}

const EN_SU_SITIO = unMapa()
/**
 * El beat con una batería que se moldea (P4.3, theory/kit.js): cada golpe suena con la forma que tenga el kit en ese momento.
 * `bpm` y `cual` (solo estos sonidos) se leen al empezar; `mapa`, siempre.
 */
export function useKit(kit, { bpm, cual, mapa = EN_SU_SITIO } = {}, alCuadro) {
  const vivo = useRef(kit)
  vivo.current = kit
  const aSonar = (m) => aMixer(m, cual ? { mezcla: enSitio({}, cual) } : undefined)
  const formas = Object.fromEntries(KIT.map((id) => [id, () => vivo.current[id]]))
  return useBeat(mapa, { poner: (m) => ponerMixer(aSonar(m)), aSonar, loop: () => loopKit(formas, { bpm, cual }) }, alCuadro)
}

function useBeat(dato, { poner, aSonar, loop }, alCuadro) {
  const [sonando, setSonando] = useState(false)
  const bucle = useRef(null)
  const cuadro = useRef(alCuadro)
  cuadro.current = alCuadro
  useEffect(() => bucle.current?.puesta.mover(aSonar(dato)), [dato]) // eslint-disable-line react-hooks/exhaustive-deps
  const parar = () => bucle.current?.parar()
  useEffect(() => parar, [])

  const empezar = () => {
    if (bucle.current) return
    quitarCadenas()
    soloCanales(null)
    const puesta = poner(dato)
    let reloj = 0
    const b = bucleSonido(loop(), {
      alParar: () => {
        bucle.current = null
        cancelAnimationFrame(reloj)
        setTimeout(puesta.quitar, 300)
        setSonando(false)
      },
    })
    bucle.current = { ...b, puesta }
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
  const donde = () => {
    const b = bucle.current
    const t = b ? tiempoAudio() - latenciaAudio() - b.inicio : -1
    return t < 0 ? null : (t % b.compas) / b.compas
  }
  return { sonando, empezar, parar, donde, alternar: () => (bucle.current ? parar() : empezar()) }
}
