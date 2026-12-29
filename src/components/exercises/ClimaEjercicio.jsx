import { useEffect, useState } from 'react'
import { ESQUINAS, deXY, esquinaDe, fallaClima } from '../../theory/clima.js'
import { guardarEmocion, leerEmocion } from '../../progress/forma.js'
import Pulsable from '../../ui/Pulsable.jsx'
import BotonSonido from '../BotonSonido.jsx'
import ElClima, { LasSeis } from '../ElClima.jsx'
import { useClima } from '../useClima.js'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Lo que hay que quedarse en una esquina, y lo que hay que oír de la original (ms). */
const OIR_ESQUINA = 900
const OIR_ORIGINAL = 2500
/** Donde empieza el punto. */
const CENTRO = [0.15, 0]

/**
 * Paso `clima` (S66 «El clima», P5.4): un punto en un plano que cambia seis cosas a la vez mientras la frase suena (theory/clima.js).
 *  - objetivo { tipo: 'explorar', instruccion, dice: [una frase por esquina], tituloBien, mensaje }: acaba al oír las cuatro esquinas. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, es: [x, y], bien, explicacion }] }: «Original · El tuyo». PUNTÚA.
 *  - { tipo: 'palabra', instruccion, sonido, opciones, tituloBien, mensaje }: dos palabras, lo que suena y lo que sientes. No puntúa; se guarda en el
 *    dispositivo.
 */
export default function ClimaEjercicio(props) {
  const Modo = { explorar: Explorar, oido: DeOido, palabra: Palabra }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [pos, setPos] = useState(CENTRO)
  const [vistas, contar] = useOidas(ESQUINAS.length, OIR_ESQUINA)
  const esquina = esquinaDe(pos)
  const clima = useClima(deXY(pos), (dt) => contar(dt, (i) => i === esquina))
  const listo = useListo({ oidas: vistas, total: ESQUINAS.length, primero: 'Arrastra el punto a las cuatro esquinas', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-clima-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex min-h-12 items-center gap-3">
        <BotonBucle sonando={clima.sonando} onClick={clima.alternar} />
        <p className="min-w-0 flex-1 text-base leading-snug text-zinc-600" aria-live="polite" data-dice>
          {objetivo.dice[esquina]}
        </p>
      </div>
      <ElClima
        pos={pos}
        vistas={vistas}
        latido={clima.punto}
        onMover={(p) => {
          setPos(p)
          clima.tocar()
        }}
      />
      <LasSeis pos={pos} />
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [pos, setPos] = useState(CENTRO)
  const [movido, setMovido] = useState(false)
  const [original, setOriginal] = useState(true)
  const [oidas, contar, reinicia] = useOidas(1, OIR_ORIGINAL)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oidas.length > 0 && movido,
    ayuda: oidas.length ? 'Pon el punto donde crees que está' : 'Oye la original',
    falla: ({ es }) => fallaClima(pos, es),
    aviso: (hacia) => ['Casi.', `La original es **${hacia}**.`],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Estaba aquí.', x.explicacion],
    // El tuyo se queda donde lo dejaste: la respuesta sale en su lugar, en rojo.
    resolver: () => setOriginal(true),
    pasar: () => {
      clima.parar()
      setPos(CENTRO)
      setMovido(false)
      setOriginal(true)
      reinicia()
    },
  })
  const clima = useClima(deXY(original ? ronda.es : pos), (dt) => contar(dt, () => original))
  return (
    <div className="flex flex-col gap-3" data-clima-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={clima.sonando} onClick={clima.alternar} />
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
              clima.tocar()
            }}
          />
        </div>
      </div>
      <ElClima
        pos={pos}
        estado={resultado ?? (aviso ? 'oro' : undefined)}
        respuesta={resultado === 'rojo' ? ronda.es : null}
        latido={clima.punto}
        onMover={
          resultado
            ? undefined
            : (p) => {
                setPos(p)
                setMovido(true)
                setOriginal(false)
                limpiar()
                clima.tocar()
              }
        }
      />
      <LasSeis pos={pos} />
    </div>
  )
}

function Fichitas({ titulo, opciones, elegida, onElegir, id }) {
  return (
    <section className="flex flex-col gap-2" role="group" aria-label={titulo}>
      <p className="text-base font-semibold text-zinc-600">{titulo}</p>
      <div className="grid grid-cols-3 gap-2">
        {opciones.map((o) => (
          <Pulsable
            key={o}
            onClick={() => onElegir(o)}
            aria-pressed={elegida === o}
            data-palabra={`${id}:${o}`}
            className={`min-h-12 rounded-2xl border-2 px-1 text-base font-semibold ${elegida === o ? 'border-produccion-relleno bg-produccion-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-800'}`}
          >
            {o}
          </Pulsable>
        ))}
      </div>
    </section>
  )
}

function Palabra({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [suena, setSuena] = useState(null)
  const [siento, setSiento] = useState(() => leerEmocion()?.siento || null)
  const listo = Boolean(suena && siento)
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : suena || siento ? 'Falta una palabra' : 'Óyela y elige dos palabras',
      feedback: listo ? { tipo: 'bien', titulo: suena === siento ? 'Esta vez coinciden.' : 'No tienen que coincidir.', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, suena, siento, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-5" data-clima-paso={listo ? 'listo' : 'palabra'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonSonido sonido={objetivo.sonido} />
      <Fichitas id="suena" titulo="La canción suena…" opciones={objetivo.opciones} elegida={suena} onElegir={setSuena} />
      <Fichitas
        id="siento"
        titulo="Y a mí me hace sentir…"
        opciones={objetivo.opciones}
        elegida={siento}
        onElegir={(p) => {
          setSiento(p)
          guardarEmocion({ siento: p })
        }}
      />
    </div>
  )
}
