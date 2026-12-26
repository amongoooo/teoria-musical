import { useEffect, useState } from 'react'
import { LARGO, PREPARAR, avisoZonas, fallaZonas } from '../../theory/ancho.js'
import { SR } from '../../theory/cortes.js'
import Franjas from '../Franjas.jsx'
import { Bocinas, useBocinas, useLasDos } from './BocinasEjercicio.jsx'
import { sinNegritas } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'

const ajustar = (partes, q, z, v) => partes.map((p, k) => (k === q ? { ...p, [z]: v } : p))

/**
 * Paso `zonas` (S53 «El ancho por zonas», P4.5): la mezcla entera partida en agudos, medios y graves; cada franja se estira desde el centro
 * (theory/ancho.js). Con dos partes, un compás de verso y uno de coro.
 *  - objetivo { tipo: 'arreglar', rondas: [{ idea, desde: [parte], pide: { abierta, contraste }, sol: [parte], quien: '0-graves', bien, explicacion }] }:
 *    PUNTÚA; vale todo lo que cumpla `fallaZonas`.
 *  - { tipo: 'libre', instruccion, partes, tituloBien, mensaje }: a tu gusto; lo que se pierde en una bocina, en oro, sin detenerte.
 */
export default function ZonasEjercicio(props) {
  return props.paso.objetivo.tipo === 'libre' ? <Libre {...props} /> : <Arreglar {...props} />
}

/** Lo que suena y qué parte va. */
function useZonas(partes, una, oir) {
  const [suena, setSuena] = useState(null)
  usePreparar(PREPARAR.zonas())
  const bucle = useBocinas({ id: 'zonas', partes }, una, (dt, cual, s) => {
    oir(dt, cual)
    if (partes.length > 1) setSuena(s < LARGO / SR / 2 ? 0 : 1)
  })
  return { ...bucle, suena: bucle.sonando ? suena : null }
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [partes, setPartes] = useState(rondas[0].desde)
  const [una, setUna] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState(null)
  const [lasDos, oir, reinicia] = useLasDos()
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: lasDos && movido,
    ayuda: lasDos ? 'Estira o encoge una franja' : 'Óyela con dos bocinas y con una',
    falla: ({ pide }) => {
      const f = fallaZonas(partes, pide)
      setUna(false)
      setMal(f && `${f.q}-${f.z}`)
      return f && avisoZonas(f)
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: (x) => setPartes(x.sol),
    pasar: (x) => {
      setPartes(x.desde)
      setUna(false)
      setMovido(false)
      setMal(null)
      reinicia()
    },
  })
  const { sonando, alternar, empezar, suena } = useZonas(partes, una, oir)
  return (
    <div className="flex flex-col gap-4" data-zonas={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      {rondas.length > 1 && <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />}
      <Instruccion texto={ronda.idea} />
      <Bocinas {...{ sonando, alternar, empezar, una, setUna }} />
      <Franjas
        partes={partes}
        una={una}
        suena={suena}
        marcas={una ? {} : resultado ? { [ronda.quien]: resultado === 'bien' ? 'bien' : 'mal' } : aviso ? { [mal]: 'oro' } : {}}
        onMover={
          resultado
            ? undefined
            : (q, z, v) => {
                setPartes((l) => ajustar(l, q, z, v))
                setUna(false)
                setMovido(true)
                limpiar()
                empezar()
              }
        }
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [partes, setPartes] = useState(objetivo.partes)
  const [una, setUna] = useState(false)
  const [movido, setMovido] = useState(false)
  const [lasDos, oir] = useLasDos()
  const { sonando, alternar, empezar, suena } = useZonas(partes, una, oir)
  const listo = lasDos && movido
  const mal = fallaZonas(partes)
  const ayuda = mal && sinNegritas(avisoZonas(mal))
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? ayuda : movido ? 'Óyela con dos bocinas y con una' : 'Estira las franjas a tu gusto',
      feedback: listo && !ayuda ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, movido, ayuda, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-4" data-zonas="libre">
      <Instruccion texto={objetivo.instruccion} />
      <Bocinas {...{ sonando, alternar, empezar, una, setUna }} />
      <Franjas
        partes={partes}
        una={una}
        suena={suena}
        marcas={mal && movido && !una ? { [`${mal.q}-${mal.z}`]: 'oro' } : {}}
        onMover={(q, z, v) => {
          setPartes((l) => ajustar(l, q, z, v))
          setUna(false)
          setMovido(true)
          empezar()
        }}
      />
    </div>
  )
}
