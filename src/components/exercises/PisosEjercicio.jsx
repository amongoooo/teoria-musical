import { useEffect, useRef, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { PISOS, nombrePisos, suenaPisos } from '../../theory/extensiones.js'
import Pisos from '../Pisos.jsx'
import Rich from '../Rich.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `pisos` (P12 «Los pisos», A3.2): un acorde de séptima y tres pisos encima: 9, 11 y 13.
 *  - objetivo { tipo: 'explorar', acordes: [{ acorde: 'C', idea, cada: { 9, 11, 13 } }], tituloBien, mensaje }: uno a la vez; con los tres oídos, sigue. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, acorde, es: [pisos], explicacion }] }: suena uno y se prenden los del tuyo. PUNTÚA.
 */
export default function PisosEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'oido' ? DeOido : Explorar
  return <Modo {...props} />
}

/** Toca un acorde con sus pisos. `va` = las notas que suenan. */
function usePisos() {
  const [sonando, setSonando] = useState(false)
  const [va, setVa] = useState([])
  const turno = useRef(0)
  useEffect(() => () => void (turno.current && pararProgramado()), [])
  const tocar = (acorde, pisos) => {
    const yo = ++turno.current
    const sonido = suenaPisos(acorde, pisos)
    const mio = (f) => (x, i) => turno.current === yo && f(x, i)
    reproducir(sonido, {
      alSonar: mio((_, i) => setVa([sonido.notas[i] ?? []].flat())),
      alParar: mio(() => {
        setVa([])
        setSonando(false)
      }),
    })
    setSonando(true)
  }
  return { sonando, va, tocar, parar: pararProgramado }
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [i, setI] = useState(0)
  const [piso, setPiso] = useState(null)
  const [oidos, setOidos] = useState([])
  const suena = usePisos()
  const { acorde, idea, cada } = objetivo.acordes[i]
  const ultimo = i === objetivo.acordes.length - 1
  const listo = oidos.length === PISOS.length
  const pisos = piso ? [piso] : []
  const { parar } = suena
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: ultimo,
      disabled: !listo,
      ayuda: listo ? null : `Prende los tres, uno por uno (${oidos.length}/3)`,
      feedback: listo && ultimo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: () => {
        if (ultimo) return siguiente()
        parar()
        setI(i + 1)
        setPiso(null)
        setOidos([])
      },
    })
  }, [listo, ultimo, i, oidos.length, objetivo, setAccion, siguiente, parar])
  return (
    <div className="flex flex-col gap-3" data-pisos-paso={listo ? 'listo' : 'explorar'}>
      <Rondas total={objetivo.acordes.length} actual={i} hecha={listo} />
      <Instruccion texto={idea} />
      <Pisos
        acorde={acorde}
        pisos={pisos}
        onPoner={(p) => {
          const va = p === piso ? null : p
          setPiso(va)
          if (va) setOidos((l) => (l.includes(va) ? l : [...l, va]))
          suena.tocar(acorde, va ? [va] : [])
        }}
        suena={suena.va}
      >
        <BotonBucle sonando={suena.sonando} onClick={() => (suena.sonando ? suena.parar() : suena.tocar(acorde, pisos))} />
      </Pisos>
      <p className="min-h-11 text-base leading-snug text-zinc-700" aria-live="polite" data-dice-pisos>
        {piso && <Rich>{cada[piso]}</Rich>}
      </p>
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [pisos, setPisos] = useState([])
  const [original, setOriginal] = useState(true)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const suena = usePisos()
  const { acorde, es, idea } = rondas[i]
  const otros = (y) => PISOS.filter((p) => pisos.includes(p) !== y.es.includes(p))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: pisos.length > 0,
    ayuda: 'Oye el original y prende los tuyos',
    falla: (y) => {
      const l = otros(y)
      setOro(l)
      return l.length ? l : null
    },
    aviso: (l) => [l.length > 1 ? `Revisa ${l.length} pisos.` : 'Solo te falta un piso.', 'Cambia **lo que está en oro** y compara otra vez.', true],
    respuesta: (res, y) => [res === 'bien' ? `¡${nombrePisos(y.acorde, y.es)}!` : `Era ${nombrePisos(y.acorde, y.es)}.`, y.explicacion, true],
    resolver: (y) => {
      setCorregidos(otros(y))
      setOro([])
      setPisos(y.es)
      setOriginal(false)
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setPisos([])
      setOriginal(true)
      setOro([])
      setCorregidos([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-pisos-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={() => (suena.sonando ? suena.parar() : suena.tocar(acorde, original ? es : pisos))} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'El tuyo', 'tuyo'],
            ]}
            elegido={original}
            onElegir={(x) => {
              setOriginal(x)
              suena.tocar(acorde, x ? es : pisos)
            }}
          />
        </div>
      </div>
      <Pisos
        acorde={acorde}
        pisos={pisos}
        onPoner={(p) => {
          const nuevos = pisos.includes(p) ? pisos.filter((x) => x !== p) : [...pisos, p]
          setPisos(nuevos)
          setOriginal(false)
          setOro((l) => l.filter((x) => x !== p))
          limpiar()
          suena.tocar(acorde, nuevos)
        }}
        // Lo que suena solo se señala en el tuyo: en el original sería la respuesta.
        suena={original ? [] : suena.va}
        oculto={!resultado}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
      />
    </div>
  )
}
