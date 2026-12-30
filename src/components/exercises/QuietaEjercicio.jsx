import { useEffect, useState } from 'react'
import { guardarColor, leerColor, leerSeptimas } from '../../progress/armonia.js'
import { cifra, deSeptimas, fallaQuieta, fraseQuieta, lasTres, nomFila, roza, todas } from '../../theory/extensiones.js'
import { LOOPS } from '../../theory/septimas.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { useMotivo } from '../Motivo.jsx'
import NotaQuieta from '../NotaQuieta.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `quieta` (R14 «La nota quieta», A3.2): cuatro acordes girando y una nota arriba. Las notas se dicen por su fila: 0 = la tónica … 6 = la 7.ª de la escala.
 *  - objetivo { tipo: 'explorar', instruccion, loop, desde, tituloBien, mensaje }: acaba al hallar la que es 9, 11 y 13 en la misma vuelta. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, loop, desde, es, bien, explicacion }] }: PUNTÚA
 *  - { tipo: 'arreglar', rondas: [{ idea, loop, desde, sol, bien, explicacion }] }: PUNTÚA; vale cualquiera que no roce
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: la tuya, sobre tu loop de la A3.1; se guarda (progress/armonia.js). No puntúa.
 */
export default function QuietaEjercicio(props) {
  const Modo = { explorar: Explorar, libre: Libre }[props.paso.objetivo.tipo] ?? Rondar
  return <Modo {...props} />
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [g, setG] = useState(objetivo.desde)
  const suena = useMotivo(fraseQuieta({ loop: objetivo.loop, notas: todas(g) }))
  // Una vez hallada, se puede seguir probando.
  const [listo, setListo] = useState(false)
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Mueve la línea y mira los números',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-quieta-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <NotaQuieta
        x={objetivo}
        notas={todas(g)}
        va={suena.va}
        onPoner={(_, f) => {
          setG(f)
          if (lasTres(objetivo, f)) setListo(true)
          suena.empezar()
        }}
      />
    </div>
  )
}

function Rondar({ paso, ...visor }) {
  const { rondas, tipo } = paso.objetivo
  const deOido = tipo === 'oido'
  const [i, setI] = useState(0)
  const [g, setG] = useState(rondas[0].desde)
  const [original, setOriginal] = useState(deOido)
  const [oro, setOro] = useState([])
  const y = rondas[i]
  const suena = useMotivo(fraseQuieta({ loop: y.loop, notas: todas(original ? y.es : g) }))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: g !== y.desde || oro.length > 0,
    ayuda: deOido ? 'Oye el original y mueve la tuya' : 'Mueve la línea',
    falla: (z) => {
      const f = fallaQuieta(z, todas(g))
      setOro(f?.en ?? [])
      return f
    },
    aviso: ({ que, en }) =>
      que === 'roza'
        ? [`Roza con ${en.length > 1 ? `${en.length} acordes` : 'uno'}.`, 'En los de oro queda **medio tono arriba** de una nota del acorde.', true]
        : ['Todavía no es esa.', `La del original está más **${que === 'abajo' ? 'arriba' : 'abajo'}**.`, true],
    respuesta: (res, z) => [res === 'bien' ? z.bien : deOido ? `Era ${nomFila(z.loop, z.es)}.` : `${nomFila(z.loop, z.sol)}, por ejemplo.`, z.explicacion, true],
    resolver: (z) => {
      setOro([])
      setG(z.es ?? z.sol)
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI((k) => k + 1)
      setG(desde)
      setOriginal(deOido)
      setOro([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-quieta-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={y.idea} />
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
              onElegir={(o) => {
                setOriginal(o)
                suena.empezar()
              }}
            />
          </div>
        )}
      </div>
      <NotaQuieta
        x={y}
        notas={todas(g)}
        va={suena.va}
        oro={oro}
        estado={resultado}
        onPoner={(_, f) => {
          setG(f)
          setOriginal(false)
          setOro([])
          limpiar()
          suena.empezar()
        }}
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerColor)
  const [x, setX] = useState(() => previo ?? deSeptimas(leerSeptimas()))
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const suena = useMotivo(fraseQuieta(x))
  const pon = (y) => {
    setX((antes) => ({ ...antes, ...y }))
    setTuyo(true)
    suena.empezar()
  }
  useEffect(() => {
    if (tuyo) guardarColor(x)
  }, [tuyo, x])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuyo,
      ayuda: tuyo ? null : 'Mueve la nota de arriba',
      feedback: tuyo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tuyo, objetivo, setAccion, siguiente])
  const ids = Object.keys(LOOPS)
  const rozan = x.notas.flatMap((g, c) => (roza(x, c, g) ? [cifra(x, c, g)] : []))
  return (
    <div className="flex flex-col gap-3" data-quieta-paso={tuyo ? 'listo' : 'jugando'}>
      {/* Lo que roza se dice arriba, donde la tarjeta de abajo no lo tapa. */}
      <div aria-live="polite" data-rozan={rozan.join() || undefined}>
        <Instruccion texto={rozan.length ? `Roza en ${rozan.length > 1 ? `${rozan.slice(0, -1).join(', ')} y ${rozan.at(-1)}` : rozan[0]}. **Si te gusta, se queda.**` : objetivo.instruccion} />
      </div>
      <div className="flex items-center gap-3">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Pulsable onClick={() => pon(deSeptimas({ loop: ids[(ids.indexOf(x.loop) + 1) % ids.length], altos: [12, 12, 12, 12] }))} data-otro-loop className="min-h-12 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-900">
          Otro loop
        </Pulsable>
      </div>
      <Segmentado
        nombre="Cuántas notas"
        opciones={[
          [true, 'Una para todos', 'una'],
          [false, 'Una por acorde', 'varias'],
        ]}
        elegido={x.una}
        onElegir={(una) => pon({ una, notas: una ? todas(x.notas[0]) : x.notas })}
      />
      <NotaQuieta x={x} notas={x.notas} una={x.una} alto={30} va={suena.va} onPoner={(c, g) => pon({ notas: x.una ? todas(g) : x.notas.map((n, k) => (k === c ? g : n)) })} />
    </div>
  )
}
