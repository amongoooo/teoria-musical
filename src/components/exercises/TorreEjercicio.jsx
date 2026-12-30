import { useEffect, useRef, useState } from 'react'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { CINCO, distintas, nombreTorre, suenaTorre } from '../../theory/septimas.js'
import Rich from '../Rich.jsx'
import Torre from '../Torre.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `torre` (P11 «La torre», A3.1): un acorde de Do al que se le mueven la séptima, la quinta y la tercera.
 *  - objetivo { tipo: 'explorar', instruccion, desde: { ter, qui, sep }, tituloBien, mensaje }: acaba al encontrar los cinco acordes de séptima. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, desde, es, bien, explicacion }] }: suena uno y se mueve el tuyo hasta que sea igual. PUNTÚA.
 */
export default function TorreEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'oido' ? DeOido : Explorar
  return <Modo {...props} />
}

/** Toca una torre: una por una y luego junta. `va` = la nota que suena (4 = todas). */
function useTorre() {
  const [sonando, setSonando] = useState(false)
  const [va, setVa] = useState(null)
  const turno = useRef(0)
  const parar = pararProgramado
  useEffect(() => () => void (turno.current && pararProgramado()), [])
  const tocar = (v) => {
    const yo = ++turno.current
    const mio = (f) => (x, i) => turno.current === yo && f(x, i)
    reproducir(suenaTorre(v), {
      alSonar: mio((_, i) => setVa(i)),
      alParar: mio(() => {
        setVa(null)
        setSonando(false)
      }),
    })
    setSonando(true)
  }
  return { sonando, va, tocar, parar }
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [v, setV] = useState(objetivo.desde)
  const [hallados, setHallados] = useState([])
  const suena = useTorre()
  const nombre = nombreTorre(v)
  const listo = hallados.length === Object.keys(CINCO).length
  const dice = CINCO[nombre] ?? (v.sep === 12 ? 'Sin séptima todavía.' : v.ter === 4 && v.qui === 6 ? 'Existe, pero es raro. Mueve la quinta.' : 'También existe, pero no es de los cinco.')
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : hallados.length ? `Llevas ${hallados.length} de 5` : 'Baja la nota de arriba',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, hallados.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-torre-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <Torre
        v={v}
        onPoner={(id, x) => setV((y) => ({ ...y, [id]: x }))}
        onSoltar={() => {
          if (CINCO[nombre]) setHallados((l) => (l.includes(nombre) ? l : [...l, nombre]))
          suena.tocar(v)
        }}
        suena={suena.va}
        hallados={hallados}
      >
        <p className="text-base leading-snug text-zinc-700" aria-live="polite" data-dice-torre>
          {dice}
        </p>
        <BotonBucle sonando={suena.sonando} onClick={() => (suena.sonando ? suena.parar() : suena.tocar(v))} />
      </Torre>
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [v, setV] = useState(rondas[0].desde)
  const [original, setOriginal] = useState(true)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const suena = useTorre()
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: 'Oye el original y mueve las tuyas',
    falla: ({ es }) => {
      const l = distintas(v, es)
      setOro(l)
      return l.length ? l : null
    },
    aviso: (l) => [l.length > 1 ? `${l.length} van en otro lugar.` : 'Solo te falta una.', 'Mueve **lo que está en oro** y compara otra vez.', true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : `Era ${nombreTorre(y.es)}.`, y.explicacion, true],
    resolver: ({ es }) => {
      setCorregidos(distintas(v, es))
      setOro([])
      setV(es)
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI((k) => k + 1)
      setV(desde)
      setOriginal(true)
      setCambio(false)
      setOro([])
      setCorregidos([])
    },
  })
  const { idea, es } = rondas[i]
  return (
    <div className="flex flex-col gap-3" data-torre-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <Torre
        v={v}
        onPoner={(id, x) => {
          setV((y) => ({ ...y, [id]: x }))
          setCambio(true)
          setOriginal(false)
          setOro((l) => l.filter((o) => o !== id))
          limpiar()
        }}
        onSoltar={() => {
          setOriginal(false)
          suena.tocar(v)
        }}
        suena={original ? null : suena.va}
        oculto={!resultado}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
      >
        {resultado && CINCO[nombreTorre(v)] && (
          <p className="text-base leading-snug text-zinc-700">
            <Rich>{CINCO[nombreTorre(v)]}</Rich>
          </p>
        )}
        <Segmentado
          nombre="Qué suena"
          columnas={1}
          opciones={[
            [true, 'Original', 'original'],
            [false, 'El tuyo', 'tuyo'],
          ]}
          elegido={original}
          onElegir={(x) => {
            setOriginal(x)
            suena.tocar(x ? es : v)
          }}
        />
        <BotonBucle sonando={suena.sonando} onClick={() => (suena.sonando ? suena.parar() : suena.tocar(original ? es : v))} />
      </Torre>
    </div>
  )
}
