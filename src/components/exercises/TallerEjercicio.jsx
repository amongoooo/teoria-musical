import { useEffect, useRef, useState } from 'react'
import { CANALES, soloCanales } from '../../audio/canales.js'
import { ponerCadena } from '../../audio/efectos.js'
import { acentoLeccion } from '../../content/index.js'
import { CORTE_CELULAR, celular } from '../../theory/color.js'
import { textoEnv } from '../../theory/envolvente.js'
import { FALLAS_808, PIEZAS, SIGUIENTE, SIN, con808, fallaIgualar808, loop808 } from '../../theory/ocho.js'
import { tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import Dibujo808 from '../Dibujo808.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
const SIN_BOMBO = CANALES.filter((c) => c !== 'bombo')
/** El filtro del celular «quitado»: tan abajo que no toca nada. */
const SIN_CORTE = 10

/**
 * Paso `taller` (S33 «El taller del 808», P3.9): la onda de una nota con tres puntos —golpe, cola y suciedad—, sonando en un beat.
 *  - objetivo { tipo: 'explorar', instruccion, sonido: { semis, t, cola, sucio }, frase, mover: ['golpe', 'cola', 'sucio'],
 *    zonas: [{ nombre, semis: [de, a], t, cola, sucio, bombo, sin }], tituloBien, mensaje }. Con `piezas`, en vez de puntos cada pieza
 *    se apaga (`zona.sin`); con `bombo`, el control «Con bombo · Sin bombo» (`zona.bombo`); con `bocina`, «Audífonos · Celular».
 *    No puntúa.
 *  - { tipo: 'arreglar', instruccion, falla: 'alcanza' | 'tapa', sonido, solucion, mover, frase, marca, avisos, tituloBien,
 *    tituloMal, explicacion }. PUNTÚA.
 *  - { tipo: 'igualar', instruccion, frase, rondas: [{ sonido, inicial, explicacion }] } (S7). PUNTÚA.
 */
export default function TallerEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar, igualar: Igualar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** El beat en bucle con su 808. `salida` = { bombo, enCelular }: se cambia sin parar. */
function useBeat(frase, ocho, alCuadro, salida = {}) {
  const bucle = useBucleOnda((onda) => loop808(frase, onda), con808(ocho), alCuadro)
  const cadena = useRef(null)
  const { bombo = true, enCelular = false } = salida
  const quitar = () => {
    cadena.current?.quitar()
    cadena.current = null
  }
  const poner = () => {
    soloCanales(bombo ? null : SIN_BOMBO)
    cadena.current?.poner(0, { frecuencia: enCelular ? CORTE_CELULAR : SIN_CORTE })
  }
  const { sonando } = bucle
  // Al empezar, el bucle limpia cadenas y solos: los de este paso se ponen después.
  useEffect(() => {
    if (!sonando) return
    if (salida.enCelular !== undefined) cadena.current = ponerCadena([{ ...celular(), frecuencia: SIN_CORTE }])
    poner()
    return () => {
      quitar()
      soloCanales(null)
    }
  }, [sonando]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (sonando) poner()
  }, [bombo, enCelular]) // eslint-disable-line react-hooks/exhaustive-deps
  return bucle
}

const Caja = ({ children }) => <div className="relative rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>
const marcaDe = ({ marca, frase }) => (marca ? { t: SIGUIENTE[frase], nombre: marca } : undefined)
const dentro = (ocho, zona) => ['semis', 't', 'cola', 'sucio'].every((k) => !zona[k] || (ocho[k] >= zona[k][0] && ocho[k] <= zona[k][1]))

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, piezas = false, mover = [] } = objetivo
  const color = acentoLeccion(leccionId)
  const [mio, setMio] = useState(objetivo.sonido)
  const [fuera, setFuera] = useState([]) // las piezas apagadas
  const [bombo, setBombo] = useState(true)
  const [enCelular, setEnCelular] = useState(false)
  const [oidas, contar] = useOidas(zonas.length, 1500)
  const sin = (lista) => lista.reduce((o, k) => ({ ...o, ...SIN[k] }), mio)
  const ocho = sin(fuera)
  const { sonando, alternar, empezar, vivo } = useBeat(
    objetivo.frase,
    ocho,
    (dt) => contar(dt, (i) => dentro(ocho, zonas[i]) && (zonas[i].bombo ?? bombo) === bombo && (!zonas[i].sin || fuera.join() === zonas[i].sin)),
    { bombo, ...(objetivo.bocina ? { enCelular } : {}) },
  )
  const listo = useListo({ oidas, total: zonas.length, primero: piezas ? 'Dale a Reproducir' : 'Dale a Reproducir y arrastra el punto', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-taller={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={zonas.length === 2 ? 2 : 3} />
      {objetivo.bombo && (
        <Segmentado
          nombre="El bombo del beat"
          opciones={[
            [true, 'Con bombo', 'con-bombo'],
            [false, 'Sin bombo', 'sin-bombo'],
          ]}
          elegido={bombo}
          onElegir={(si) => {
            setBombo(si)
            empezar()
          }}
        />
      )}
      {objetivo.bocina && (
        <Segmentado
          nombre="Dónde suena"
          opciones={[
            [false, 'Audífonos', 'audifonos'],
            [true, 'Celular', 'celular'],
          ]}
          elegido={enCelular}
          onElegir={(si) => {
            setEnCelular(si)
            empezar()
          }}
        />
      )}
      {piezas && (
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Las piezas">
          {Object.entries(PIEZAS).map(([k, nombre]) => {
            const si = !fuera.includes(k)
            return (
              <Pulsable
                key={k}
                data-pieza={k}
                aria-pressed={si}
                onClick={() => {
                  const lista = si ? [...fuera, k] : fuera.filter((x) => x !== k)
                  setFuera(lista)
                  empezar(con808(sin(lista)))
                }}
                className={`flex min-h-19 flex-col items-center justify-center gap-2 rounded-2xl border-2 bg-white px-1 text-base font-bold transition-colors duration-200 ${si ? 'text-zinc-900' : 'text-zinc-600'}`}
                style={{ borderColor: si ? tinta(color) : 'var(--color-zinc-200)' }}
              >
                {nombre}
                <span className="relative h-7 w-12 rounded-full transition-colors duration-200" style={{ background: si ? color : 'var(--color-zinc-300)' }} aria-hidden>
                  <span className="absolute top-1 size-5 rounded-full bg-blanco transition-[left] duration-200" style={{ left: si ? 24 : 4 }} />
                </span>
              </Pulsable>
            )
          })}
        </div>
      )}
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <Dibujo808
          ocho={ocho}
          color={color}
          mover={mover}
          vivo={vivo}
          onOcho={
            piezas
              ? undefined
              : (n) => {
                  const nuevo = { ...mio, ...n }
                  setMio(nuevo)
                  empezar(con808(nuevo))
                }
          }
        />
      </Caja>
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [mio, setMio] = useState(objetivo.sonido)
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalo',
    falla: () => FALLAS_808[objetivo.falla](mio),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => setMio({ ...mio, ...objetivo.solucion }),
  })
  const { sonando, alternar, empezar, vivo } = useBeat(objetivo.frase, mio, (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1700) setOido(true)
  })
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <Caja>
        <Dibujo808
          ocho={mio}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          mover={objetivo.mover}
          marca={marcaDe(objetivo)}
          vivo={vivo}
          onOcho={
            resultado
              ? undefined
              : (n) => {
                  const nuevo = { ...mio, ...n }
                  setMio(nuevo)
                  limpiar()
                  empezar(con808(nuevo))
                }
          }
        />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const COMO_ES = {
  golpeMas: ['El original pega menos.', 'Baja el punto del **golpe**.'],
  golpeMenos: ['El original pega más.', 'Sube el punto del **golpe**.'],
  tardaMas: ['El golpe del original es más seco.', 'El punto del **golpe**, a la izquierda.'],
  tardaMenos: ['El golpe del original tarda más en caer.', 'El punto del **golpe**, a la derecha.'],
  colaMas: ['El original dura menos.', 'La **cola**, a la izquierda.'],
  colaMenos: ['El original dura más.', 'La **cola**, a la derecha.'],
  sucioMas: ['El original está más limpio.', 'Baja la **suciedad**.'],
  sucioMenos: ['El original está más sucio.', 'Sube la **suciedad**.'],
}
const TODOS = ['golpe', 'cola', 'sucio']

function Igualar({ paso, leccionId, ...visor }) {
  const { rondas, instruccion, frase } = paso.objetivo
  const [tuyo, setTuyo] = useState(rondas[0].inicial)
  const [original, setOriginal] = useState(true)
  const [oidos, setOidos] = useState({ original: false, tuyo: false })
  const tiempo = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oidos.original && oidos.tuyo,
    ayuda: oidos.original ? 'Ahora escucha el tuyo' : 'Escucha el original',
    falla: (x) => fallaIgualar808(tuyo, x.sonido),
    aviso: (f) => COMO_ES[f],
    respuesta: (res, { sonido, explicacion }) => [`${res === 'bien' ? '¡Igual! ' : ''}Era +${sonido.semis}, ${textoEnv('d', sonido.cola)} y ${Math.round(sonido.sucio * 100)} %.`, explicacion],
    resolver: (x) => setTuyo(x.sonido),
    pasar: (x) => {
      setTuyo(x.inicial)
      setOriginal(true)
      setOidos({ original: false, tuyo: false })
      tiempo.current = 0
    },
  })
  const suenaOriginal = original && !resultado
  const { sonando, alternar, empezar, vivo } = useBeat(frase, suenaOriginal ? ronda.sonido : tuyo, (dt) => {
    tiempo.current += dt
    if (tiempo.current < 1200) return
    const cual = suenaOriginal ? 'original' : 'tuyo'
    setOidos((o) => (o[cual] ? o : { ...o, [cual]: true }))
  })
  return (
    <div className="flex flex-col gap-4" data-igualar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <Segmentado
        nombre="Qué suena"
        disabled={Boolean(resultado)}
        opciones={[
          [true, 'Original', 'original'],
          [false, 'El tuyo', 'tuyo'],
        ]}
        elegido={suenaOriginal}
        onElegir={(si) => {
          tiempo.current = 0
          setOriginal(si)
          empezar(con808(si ? ronda.sonido : tuyo))
        }}
      />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <Dibujo808
          ocho={tuyo}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          mover={TODOS}
          vivo={suenaOriginal ? undefined : vivo}
          onOcho={
            resultado || suenaOriginal
              ? undefined
              : (n) => {
                  setTuyo({ ...tuyo, ...n })
                  limpiar()
                }
          }
        />
        {suenaOriginal && <span className="pointer-events-none absolute inset-2 grid place-items-center rounded-2xl bg-white text-xl font-bold text-zinc-600">Escucha el original</span>}
      </Caja>
    </div>
  )
}
