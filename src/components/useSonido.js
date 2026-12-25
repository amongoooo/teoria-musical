import { useEffect, useRef } from 'react'
import { ajustarOndas } from '../audio/ondas.js'
import { efectosDe } from '../theory/macro.js'
import { TIEMPO_PRESET, frasePreset, pareja } from '../theory/preset.js'
import { useBucleOnda } from './useBucleOnda.js'

/** Un sonido del Sintetizador en bucle, con su reverb y su eco (P3.13): cambia mientras suena. Lo mismo que `useBucleOnda`. */
export function useSonido(sonido, frase, alCuadro) {
  const puesto = useRef(sonido)
  puesto.current = sonido
  const efectos = () => efectosDe(puesto.current.espacio, TIEMPO_PRESET)
  const bucle = useBucleOnda((onda) => frasePreset(frase, onda), pareja(sonido), alCuadro, efectos)
  const clave = JSON.stringify([sonido.filtro, sonido.toque, sonido.espacio, sonido.lfo])
  useEffect(() => {
    ajustarOndas(pareja(puesto.current), 'melodia')
    efectos().forEach(({ mezcla }, i) => bucle.cadena.current?.poner(i, { mezcla }))
  }, [clave])
  return bucle
}
