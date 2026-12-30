import { useEffect, useState } from 'react'
import { guardarEspera, leerEspera } from '../../progress/armonia.js'
import { LOOPS } from '../../theory/septimas.js'
import { A_TIEMPO, MITADES, SIN_NUEVES, cifraMitad, fallaEspera, fraseEspera, media, nom, novena, nueveSeSale, seSale, tonalidadDe } from '../../theory/suspendidos.js'
import Pulsable from '../../ui/Pulsable.jsx'
import Espera from '../Espera.jsx'
import { useMotivo } from '../Motivo.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `espera` (R15 «La espera», A3.3): cuatro acordes girando, cada uno en dos mitades; la nota de en medio va en la 4.ª, la 3.ª o la 2.ª.
 *  - objetivo { tipo: 'oido', rondas: [{ idea, loop, desde, es, pista, bien, explicacion }] }: PUNTÚA
 *  - { tipo: 'arreglar', rondas: [{ idea, loop, desde, sol, bien, explicacion }] }: PUNTÚA; vale cualquiera que cumpla (`fallaEspera`)
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: la tuya, con la 9.ª de cada acorde; se guarda (progress/armonia.js). No puntúa.
 */
export default function EsperaEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Rondar
  return <Modo {...props} />
}

const AVISOS = {
  oido: (en, y) => [en.length > 1 ? `${en.length} no suenan como el original.` : 'Solo te falta una.', y.pista],
  fuera: ([i], y, l) => [`${nom(media(y.loop, i, l[i]))} no está en ${tonalidadDe(y.loop)} mayor.`, 'Búscale **otra salida** a la de oro.'],
  llega: () => ['Ahí la tercera tenía que llegar.', 'Que **termine** en la 3.ª.'],
  pocos: () => ['Ya casi nada espera.', 'Deja al menos **dos** acordes suspendidos.'],
}

/** El bucle, con la mitad que suena. */
function useEspera(x) {
  const [mitad, setMitad] = useState(null)
  const suena = useMotivo(fraseEspera(x), (_, __, c) => setMitad(Math.floor(2 * c) % 8))
  return { ...suena, mitad: suena.sonando ? mitad : null }
}

function Rondar({ paso, ...visor }) {
  const { rondas, tipo } = paso.objetivo
  const deOido = tipo === 'oido'
  const [i, setI] = useState(0)
  const [mitades, setMitades] = useState(rondas[0].desde)
  const [original, setOriginal] = useState(deOido)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidas, setCorregidas] = useState([])
  const { loop, es, idea } = rondas[i]
  const suena = useEspera({ loop, mitades: original ? es : mitades })
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: deOido ? 'Oye el original y mueve el tuyo' : 'Mueve la nota de en medio',
    falla: (y) => {
      const f = fallaEspera(y, mitades)
      setOro(f?.en ?? [])
      return f
    },
    aviso: ({ que, en }, y) => [...AVISOS[que](en, y, mitades), true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : deOido ? 'Era así:' : 'Una salida: óyela.', y.explicacion, true],
    resolver: (y) => {
      const asi = y.es ?? y.sol
      setCorregidas(MITADES.filter((k) => asi[k] !== mitades[k]))
      setOro([])
      setMitades(asi)
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI((k) => k + 1)
      setMitades(desde)
      setOriginal(deOido)
      setCambio(false)
      setOro([])
      setCorregidas([])
    },
  })
  return (
    <div className="flex flex-col gap-4" data-espera-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        {deOido && (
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
                suena.empezar()
              }}
            />
          </div>
        )}
      </div>
      <Espera
        loop={loop}
        mitades={mitades}
        onPoner={(k, x) => {
          setMitades((l) => l.map((y, j) => (j === k ? x : y)))
          setOriginal(false)
          setCambio(true)
          setOro((l) => l.filter((y) => y !== k))
          limpiar()
          suena.empezar()
        }}
        va={suena.mitad}
        oro={oro}
        estado={resultado}
        corregidas={corregidas}
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerEspera)
  const [x, setX] = useState(previo ?? { loop: 'do', mitades: A_TIEMPO, nueves: SIN_NUEVES })
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const suena = useEspera(x)
  const pon = (f) => {
    setX((antes) => ({ ...antes, ...f(antes) }))
    setTuyo(true)
    suena.empezar()
  }
  useEffect(() => {
    if (tuyo) guardarEspera(x)
  }, [tuyo, x])
  // La 9.ª solo cuenta donde suena: con la tercera puesta en alguna mitad.
  const suenaNueve = (c) => x.nueves[c] && (x.mitades[2 * c] === 3 || x.mitades[2 * c + 1] === 3)
  const listo = tuyo && (x.mitades.some((a) => a !== 3) || [0, 1, 2, 3].some(suenaNueve))
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Haz esperar a uno, o súmale su 9.ª',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, objetivo, setAccion, siguiente])
  const ids = Object.keys(LOOPS)
  const otro = ids[(ids.indexOf(x.loop) + 1) % ids.length]
  const seSalen = [...new Set([...MITADES.filter((i) => seSale(x.loop, i, x.mitades[i])).map((i) => cifraMitad(x.loop, i, x.mitades[i]).join('')), ...[0, 1, 2, 3].filter((c) => suenaNueve(c) && nueveSeSale(x.loop, c)).map((c) => cifraMitad(x.loop, 2 * c, 3, true).join(''))])]
  const muda = [0, 1, 2, 3].find((c) => x.nueves[c] && !suenaNueve(c))
  return (
    <div className="flex flex-col gap-4" data-espera-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Pulsable onClick={() => pon(() => ({ loop: otro }))} data-otro-loop className="min-h-12 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900">
          Otro loop
        </Pulsable>
      </div>
      <Espera
        {...x}
        onPoner={(k, a) => pon(({ mitades }) => ({ mitades: mitades.map((y, j) => (j === k ? a : y)) }))}
        onNueve={(c) => pon(({ nueves }) => ({ nueves: nueves.map((y, j) => (j === c ? !y : y)) }))}
        va={suena.mitad}
      />
      <p className="text-base leading-snug text-zinc-600" aria-live="polite" data-se-salen>
        {seSalen.length > 0
          ? `${seSalen.join(' y ')} ${seSalen.length > 1 ? 'se salen' : 'se sale'} de la escala. Si te gusta, se queda.`
          : muda !== undefined && `El ${nom(novena(x.loop, muda))} de arriba suena cuando está la tercera.`}
      </p>
    </div>
  )
}
