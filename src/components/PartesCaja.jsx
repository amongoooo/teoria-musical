import { useState } from 'react'
import { FILAS_MAPA, SUYAS, cualDe, hechas } from '../theory/cancionCaja.js'
import { NOMBRE } from '../theory/forma.js'
import Pulsable from '../ui/Pulsable.jsx'
import EscaleraMapa, { ControlesMapa } from './EscaleraMapa.jsx'

/** LAS PARTES de tu canción (P5.1), arriba de los pasos: tocar una la enseña; una con «+» empieza como copia de la que se ve. */
export function FilaPartes({ partes, onVer, onNueva }) {
  const hay = hechas(partes)
  const cual = cualDe(partes)
  return (
    <div className="grid grid-cols-4 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Partes" data-partes={hay.join('')}>
      {SUYAS.map((p) => {
        const esta = hay.includes(p)
        return (
          <Pulsable
            key={p}
            data-parte={p}
            aria-pressed={esta ? p === cual : undefined}
            aria-label={esta ? undefined : `Agregar ${NOMBRE[p].toLowerCase()}`}
            onClick={() => (esta ? onVer(p) : onNueva(p))}
            className={`min-h-11 rounded-xl text-base font-semibold transition-colors duration-200 ${p === cual ? 'bg-white text-zinc-900 shadow-sm' : esta ? 'text-zinc-700' : 'text-zinc-500'}`}
          >
            {esta ? '' : '+'}
            {NOMBRE[p]}
          </Pulsable>
        )
      })}
    </div>
  )
}

/**
 * TU CANCIÓN bajo los pasos: el orden de las partes, lo que dura cada una y play para toda.
 *  - partes · bpm · linea: ref de lo que suena · sonando (la canción) · onTocar(bloque) · onParar · onVer(p) · onMapa(mapa)
 */
export function MapaCaja({ partes, bpm, linea, sonando, onTocar, onParar, onVer, onMapa }) {
  const { mapa } = partes
  const [elegida, setCual] = useState(0)
  const cual = Math.min(elegida, mapa.length - 1)
  const antes = (i) => mapa.slice(0, i).reduce((s, [, n]) => s + n, 0)
  const filas = FILAS_MAPA.filter((p) => hechas(partes).includes(p))
  return (
    <section className="flex flex-col gap-2" aria-label="Tu canción" data-cancion-caja={sonando ? 'sonando' : 'quieta'}>
      <EscaleraMapa
        mapa={mapa}
        cual={cual}
        filas={filas}
        bpm={bpm}
        linea={linea}
        onElegir={(i) => {
          setCual(i)
          if (sonando) onTocar(antes(i))
          else onVer(mapa[i][0])
        }}
      />
      <ControlesMapa
        mapa={mapa}
        cual={cual}
        filas={filas}
        sonando={sonando}
        onPlay={() => (sonando ? onParar() : onTocar(antes(cual)))}
        onCambio={(m, i) => {
          setCual(i)
          onMapa(m)
        }}
      />
    </section>
  )
}
