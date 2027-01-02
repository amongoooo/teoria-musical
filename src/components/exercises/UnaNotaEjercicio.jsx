import { useEffect, useRef, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { CASI, cifraNota, conNota, laNota, suenaNota } from '../../theory/dominantes.js'
import { nombre } from '../../theory/notas.js'
import Riel from '../Riel.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const CASILLAS = [1, 0, -1]

/**
 * Paso `unaNota` (P15 «Una nota basta», A5.1): un acorde de séptima y el que sigue; se mueve una sola nota medio tono para que lo empuje. PUNTÚA.
 *  - objetivo { rondas: [{ acorde: 'Am7', a: 'Dm', pista, bien, explicacion }] }. La respuesta sale sola (`laNota`).
 * Mover otra regresa la de antes. Al soltar suenan los dos acordes.
 */
export default function UnaNotaEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [mueve, setMueve] = useState(null)
  const [oro, setOro] = useState(false)
  const suena = usePareja()
  const { acorde, a } = rondas[i]
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: Boolean(mueve?.d),
    ayuda: 'Sube o baja una nota',
    falla: (y) => {
      const es = laNota(y.acorde, y.a)
      if (mueve.cual === es.cual && mueve.d === es.d) return null
      setOro(true)
      return 'otra'
    },
    aviso: (_f, y) => ['Todavía no empuja.', y.pista, true],
    respuesta: (_res, y) => [y.bien, y.explicacion, true],
    resolver: (y) => {
      setOro(false)
      setMueve(laNota(y.acorde, y.a))
      suena.tocar(suenaNota(y.acorde, laNota(y.acorde, y.a), y.a))
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setMueve(null)
      setOro(false)
    },
  })
  const notas = conNota(acorde, mueve)
  const cifra = cifraNota(acorde, mueve)
  const vale = (k) => (mueve?.cual === k ? mueve.d : 0)
  const pinta = (k) => (!vale(k) ? 'fija' : resultado === 'rojo' ? 'mal' : resultado ? 'bien' : oro ? 'oro' : 'normal')
  return (
    <div className="flex flex-col gap-3" data-una-nota={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={`Mueve una nota para que empuje a **${a}**`} />
      <div className="grid grid-cols-[minmax(0,1fr)_1.75rem_4.75rem] items-center gap-x-2 gap-y-1.5">
        <p className={`min-h-9 text-center font-dato font-medium leading-9 text-zinc-900 ${cifra?.length > 6 ? 'text-2xl' : 'text-3xl'}`} aria-live="polite" data-cifra>
          {cifra ?? '· · ·'}
        </p>
        <span />
        <p className="text-center text-sm font-semibold text-zinc-600">Sigue</p>
        <div className="grid grid-cols-4 gap-1.5">
          {CASI[acorde].map((_, k) => (
            <Riel
              key={k}
              id={k}
              nombre={`Nota ${k + 1}`}
              casillas={CASILLAS}
              valor={vale(k)}
              texto={() => nombre(notas[k], { octava: false })}
              dice={(x) => nombre(conNota(acorde, { cual: k, d: x })[k], { octava: false })}
              eje={(x) => (x ? (x > 0 ? '↑' : '↓') : '')}
              pinta={pinta(k)}
              onPoner={
                resultado
                  ? undefined
                  : (d) => {
                      // Tocar una quieta no regresa la que ya se movió.
                      if (!d && mueve?.cual !== k) return
                      setMueve({ cual: k, d })
                      setOro(false)
                      limpiar()
                    }
              }
              onSoltar={() => suena.tocar(suenaNota(acorde, mueve, a))}
            />
          ))}
        </div>
        <svg viewBox="0 0 28 22" className={resultado ? 'text-fijate' : 'text-zinc-400'} aria-hidden>
          <path d="M2 11h23M17 3l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="grid h-full place-items-center rounded-2xl border-2 border-zinc-200 bg-white font-dato text-2xl font-medium text-zinc-900">{a}</span>
      </div>
      <BotonBucle sonando={suena.sonando} onClick={() => (suena.sonando ? suena.parar() : suena.tocar(suenaNota(acorde, mueve, a)))} />
    </div>
  )
}

/** Suenan los dos acordes, una vez. */
function usePareja() {
  const [sonando, setSonando] = useState(false)
  const turno = useRef(0)
  useEffect(() => () => void (turno.current && pararProgramado()), [])
  const tocar = (sonido) => {
    const yo = ++turno.current
    reproducir(sonido, { alParar: () => turno.current === yo && setSonando(false) })
    setSonando(true)
  }
  return { sonando, tocar, parar: pararProgramado }
}
