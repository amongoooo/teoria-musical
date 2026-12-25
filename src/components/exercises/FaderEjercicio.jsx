import { useState } from 'react'
import { DIRECTO, mapa } from '../../theory/buses.js'
import { EN_ESCENA } from '../../theory/mezcla.js'
import { Check, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoEnvio from '../DibujoEnvio.jsx'
import { Fader } from '../Mapa.jsx'
import { useMapa } from '../useMezcla.js'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/** El fader ya bajó lo suficiente para oír qué queda (dB), y cuánto hay que oírlo (ms). */
const ABAJO = -24
const OIR = 1500
const OPCIONES = [
  [true, 'Antes'],
  [false, 'Después'],
]

/**
 * Paso `fader` (S47 «¿Antes o después del fader?», P4.2): se baja el fader de un sonido; si su reverb se queda, la copia sale antes.
 * objetivo { rondas: [{ id, antes, manda, explicacion }] }. PUNTÚA, con un solo intento: son dos opciones.
 */
export default function FaderEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [db, setDb] = useState(0)
  const [oido, setOido] = useState(0)
  const [elige, setElige] = useState(null)
  const listo = oido >= OIR
  const { r, ronda, resultado } = useJuicio({
    ...visor,
    rondas,
    unico: true,
    listo: elige !== null,
    ayuda: listo ? '¿La reverb se fue, o se quedó?' : 'Escúchalo y baja el fader',
    falla: (x) => (elige === x.antes ? null : 'otra'),
    aviso: () => [],
    respuesta: (res, x) => [res === 'bien' ? '¡Eso!' : `Sale ${x.antes ? 'antes' : 'después'}.`, x.explicacion],
    resolver: () => {},
    pasar: () => {
      parar()
      setDb(0)
      setOido(0)
      setElige(null)
    },
  })
  const [suena, setSuena] = useState(() => mapaDe(rondas[0], 0))
  const { sonando, alternar, empezar, parar } = useMapa(suena, (dt) => db <= ABAJO && !listo && setOido((x) => x + dt), [ronda.id])
  const mover = (v) => {
    setDb(v)
    setSuena(mapaDe(ronda, v))
    empezar()
  }
  // Ronda nueva: su sonido, con el fader arriba.
  const [vista, setVista] = useState(r)
  if (vista !== r) {
    setVista(r)
    setSuena(mapaDe(ronda, 0))
  }
  return (
    <div className="flex flex-col gap-4" data-fader-paso={resultado ?? 'jugando'} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={`Baja **${EN_ESCENA[ronda.id].el.toLowerCase()}** hasta «Nada». ¿De dónde sale su envío?`} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <DibujoEnvio id={ronda.id} db={db} antes={resultado ? ronda.antes : elige ?? undefined} />
      <Fader id="sonido" nombre="Fader" valor={db} max={0} onCambio={mover} />
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="De dónde sale el envío">
        {OPCIONES.map(([antes, texto]) => {
          const buena = resultado && ronda.antes === antes
          const clase = buena
            ? resultado === 'bien'
              ? 'border-bien-relleno bg-bien-relleno text-blanco'
              : 'border-mal bg-mal-suave text-mal-tinta'
            : elige === antes && !resultado
              ? 'border-zinc-800 bg-zinc-100 text-zinc-900'
              : 'border-zinc-200 bg-white text-zinc-800'
          return (
            <Pulsable
              key={texto}
              data-antes={antes}
              aria-pressed={elige === antes}
              disabled={!listo || Boolean(resultado)}
              onClick={() => setElige(antes)}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 text-lg font-semibold transition-colors duration-200 ${clase} ${!listo || (resultado && !buena) ? 'opacity-50' : ''} ${resultado && !buena && elige === antes ? 'line-through' : ''}`}
            >
              {buena && (resultado === 'bien' ? <Check className="size-5" /> : <Repaso className="size-5" />)}
              {texto}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

const mapaDe = ({ id, antes, manda }, db) => mapa({ sale: DIRECTO, sube: { [id]: db }, manda: { [id]: manda }, antes, cuarto: 'master' })
