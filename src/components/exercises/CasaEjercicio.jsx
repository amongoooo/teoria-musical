import { useEffect, useRef, useState } from 'react'
import { guardarCasa, leerCasa } from '../../progress/armonia.js'
import { leerMelodia } from '../../progress/melodia.js'
import { MEL, MODOS, deTuya, escalon, fallaCasa, fraseCasa, nomBlanca } from '../../theory/modos.js'
import LaCasa from '../LaCasa.jsx'
import { useMotivo } from '../Motivo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `casa` (R19 «La casa», A4.1): una melodía en teclas blancas que nunca cambia y la nota del bajo, que se muda.
 *  - objetivo { tipo: 'explorar', tituloBien, mensaje }: oír las siete casas. No puntúa.
 *  - { tipo: 'buscar', rondas: [{ idea, desde, es, nombre?, bien, explicacion }] }: PUNTÚA. De oído («Original · Tuya»); con `nombre`, por su nombre (sin original).
 *  - { tipo: 'libre', tituloBien, mensaje }: la que más te guste, para esta melodía o para la tuya de la M3.1; se guarda (progress/armonia.js). No puntúa.
 */
export default function CasaEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'buscar' ? Buscar : Suelta
  return <Modo {...props} />
}

/** El bucle y la tecla de la melodía que suena. */
function useCasa(x) {
  const [tecla, setTecla] = useState(null)
  const vivo = useRef(null)
  vivo.current = x
  const suena = useMotivo(fraseCasa(x), (_ms, _c, donde) => {
    const p = donde * 16
    const { mel, casa, escala } = vivo.current
    setTecla(escala ? escalon(casa, 2 * Math.floor((p % 32) / 2)) : (mel.find(([de, , d]) => p >= de && p < de + d)?.[1] ?? null))
  })
  return { ...suena, tecla: suena.sonando ? tecla : null }
}

function Buscar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const y = rondas[i]
  const [casa, setCasa] = useState(y.desde)
  const [tuya, setTuya] = useState(Boolean(y.nombre))
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState(false)
  const [fue, setFue] = useState(null)
  const suena = useCasa({ mel: MEL, casa: tuya ? casa : y.es })
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: 'Mueve la casa',
    falla: (z) => {
      const f = fallaCasa(z, casa)
      setTuya(true)
      setOro(Boolean(f))
      return f
    },
    aviso: ({ arriba }, z) => (z.nombre ? [`Ese es ${nomBlanca(casa)} ${MODOS[casa].nombre}.`, z.pista, true] : [`El bajo del original va más ${arriba ? 'arriba' : 'abajo'}.`, 'Cambia entre **Original** y **Tuya** sin parar.', true]),
    respuesta: (res, z) => [res === 'bien' ? z.bien : `Era ${nomBlanca(z.es)} ${MODOS[z.es].nombre}.`, z.explicacion, true],
    resolver: (z) => {
      setFue(casa)
      setOro(false)
      setCasa(z.es)
    },
    pasar: (z) => {
      suena.parar()
      setI((k) => k + 1)
      setCasa(z.desde)
      setTuya(Boolean(z.nombre))
      setCambio(false)
      setOro(false)
      setFue(null)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-casa-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={y.idea} />
      <Cabina
        suena={suena}
        que={
          !y.nombre && [
            [false, 'Original', 'original'],
            [true, 'Tuya', 'tuya'],
          ]
        }
        elegido={tuya}
        onElegir={setTuya}
      />
      <LaCasa
        casa={casa}
        tapada={!tuya && !resultado}
        sabe={Boolean(resultado)}
        suena={suena.tecla}
        oro={oro}
        estado={resultado}
        fue={fue}
        onPoner={(n) => {
          setTuya(true)
          if (n === casa) return false
          setCasa(n)
          setCambio(true)
          setOro(false)
          limpiar()
          return true
        }}
        onSoltar={suena.empezar}
      />
    </div>
  )
}

const Cabina = ({ suena, que, elegido, onElegir }) => (
  <div className="flex items-center gap-2">
    <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    {que && (
      <div className="min-w-0 flex-1">
        <Segmentado nombre="Qué suena" opciones={que} elegido={elegido} onElegir={(x) => (onElegir(x), suena.empezar())} />
      </div>
    )}
  </div>
)

/** Explorar las siete, o quedarse con una. */
function Suelta({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const libre = objetivo.tipo === 'libre'
  const [previa] = useState(() => (libre ? leerCasa() : null))
  const [suya] = useState(() => (libre ? leerMelodia() : null))
  const [conSuya, setConSuya] = useState(() => Boolean(suya && (previa?.tuya ?? true)))
  const [casa, setCasa] = useState(previa?.casa ?? 0)
  const [oidas, setOidas] = useState(() => new Set())
  const [escala, setEscala] = useState(false)
  const [movio, setMovio] = useState(Boolean(previa))
  const suena = useCasa({ ...(conSuya ? deTuya(suya) : { mel: MEL }), casa, escala })
  const listo = libre ? movio : oidas.size === 7
  const ultima = useRef(casa)
  // La primera también cuenta, al reproducirla.
  useEffect(() => {
    if (suena.sonando) setOidas((l) => new Set([...l, ultima.current]))
  }, [suena.sonando])
  useEffect(() => {
    if (libre && movio) guardarCasa({ casa, tuya: conSuya })
  }, [libre, movio, casa, conSuya])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Mueve la casa',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-casa-paso={listo ? 'listo' : 'jugando'}>
      <Cabina
        suena={suena}
        que={
          libre
            ? suya && [
                [true, 'Tu melodía', 'suya'],
                [false, 'La de aquí', 'aqui'],
              ]
            : [
                [false, 'Melodía', 'melodia'],
                [true, 'Escala', 'escala'],
              ]
        }
        elegido={libre ? conSuya : escala}
        onElegir={libre ? setConSuya : setEscala}
      />
      <LaCasa
        casa={casa}
        sabe={libre}
        suena={suena.tecla}
        oidas={libre ? null : oidas}
        onPoner={(n) => {
          if (n === casa) return false
          ultima.current = n
          setCasa(n)
          setMovio(true)
          return true
        }}
        onSoltar={() => {
          setOidas((l) => new Set([...l, ultima.current]))
          suena.empezar()
        }}
      />
    </div>
  )
}
