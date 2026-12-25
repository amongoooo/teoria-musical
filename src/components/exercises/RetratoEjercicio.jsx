import { useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { CARTAS, PARTES_CARTA, distintas, frasePreset, ondaDe } from '../../theory/preset.js'
import CartasRetrato from '../CartasRetrato.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo } from './useZonas.js'

const melodia = (onda) => frasePreset('melodia', onda)
const marcar = (lista, marca) => Object.fromEntries(lista.map((que) => [que, marca]))
/** Lo que hay que oír el original antes de comprobar (ms). */
const OIR = 2000

/**
 * Paso `retrato` (S43 «Retrato hablado», P3.13): un sonido como cuatro cartas —onda, forma, brillo y movimiento— que cambian al tocarlas.
 *  - objetivo { tipo: 'explorar', instruccion, cartas, tituloBien, mensaje }: cambiar cada una y oírla. No puntúa.
 *  - { tipo: 'armar', instruccion, rondas: [{ idea, meta, empieza, explicacion }], una }: de oído, con «Original · El tuyo». Con `una`,
 *    solo se puede cambiar una carta: tocar otra regresa la de antes. PUNTÚA: el primer error pone en oro las que no son.
 */
export default function RetratoEjercicio(props) {
  return props.paso.objetivo.tipo === 'explorar' ? <Explorar {...props} /> : <Armar {...props} />
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const [cartas, setCartas] = useState(objetivo.cartas)
  const [oidas, setOidas] = useState([])
  const { sonando, alternar, relevar } = useBucleOnda(melodia, ondaDe(cartas))
  useListo({ oidas, total: PARTES_CARTA.length, primero: 'Toca una carta', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-retrato="explorar">
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona columnas={4} zonas={[{ nombre: 'Onda' }, { nombre: 'Forma' }, { nombre: 'Brillo' }, { nombre: 'Mueve' }]} oidas={oidas} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <CartasRetrato
        cartas={cartas}
        color={acentoLeccion(leccionId)}
        onCarta={(que, valor) => {
          const nuevas = { ...cartas, [que]: valor }
          setCartas(nuevas)
          relevar(ondaDe(nuevas))
          const i = PARTES_CARTA.indexOf(que)
          setOidas((o) => (o.includes(i) ? o : [...o, i]))
        }}
      />
    </div>
  )
}

function Armar({ paso, leccionId, ...visor }) {
  const { rondas, instruccion, una } = paso.objetivo
  const [tuyo, setTuyo] = useState(rondas[0].empieza)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [mal, setMal] = useState([])
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido,
    ayuda: 'Escucha el Original',
    falla: ({ meta }) => {
      const no = distintas(tuyo, meta)
      setMal(no)
      return no.length ? no.join() : null
    },
    aviso: (f) => {
      const lista = f.split(',')
      return [una ? 'Todavía no es.' : lista.length === 1 ? 'Falta una.' : `Faltan ${lista.length}.`, CARTAS[lista[0]].pista]
    },
    respuesta: (res, x) => [res === 'bien' ? '¡Es ese!' : 'Era así.', x.explicacion],
    resolver: ({ meta }) => {
      setTuyo(meta)
      setOriginal(false)
      if (sonando) relevar(ondaDe(meta))
    },
    pasar: ({ empieza, meta }) => {
      setTuyo(empieza)
      setMal([])
      setOriginal(true)
      setOido(false)
      tiempo.current = 0
      if (sonando) relevar(ondaDe(meta))
    },
  })
  const suena = original ? ronda.meta : tuyo
  const { sonando, alternar, relevar } = useBucleOnda(melodia, ondaDe(suena), (dt) => {
    if (original && (tiempo.current += dt) > OIR) setOido(true)
  })
  const marcas = resultado === 'rojo' ? { ...marcar(PARTES_CARTA, 'bien'), ...marcar(mal, 'mal') } : resultado ? marcar(PARTES_CARTA, 'bien') : aviso ? marcar(mal, 'oro') : {}
  return (
    <div className="flex flex-col gap-4" data-retrato={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <p className="font-titulo text-2xl font-bold leading-tight tracking-tight">«{ronda.idea}»</p>
      <div className="flex items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'El tuyo', 'tuyo'],
            ]}
            elegido={original}
            onElegir={(si) => {
              setOriginal(si)
              relevar(ondaDe(si ? ronda.meta : tuyo))
            }}
          />
        </div>
      </div>
      <CartasRetrato
        cartas={tuyo}
        marcas={marcas}
        color={colorDe(resultado, acentoLeccion(leccionId))}
        onCarta={
          resultado
            ? undefined
            : (que, valor) => {
                const nuevas = { ...(una ? ronda.empieza : tuyo), [que]: valor }
                setTuyo(nuevas)
                setOriginal(false)
                setMal([])
                limpiar()
                relevar(ondaDe(nuevas))
              }
        }
      />
    </div>
  )
}
