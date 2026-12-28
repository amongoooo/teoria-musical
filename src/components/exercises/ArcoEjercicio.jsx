import { useEffect, useRef, useState } from 'react'
import { FINALES, NIVELES_ALTURA, MITAD, alturas, fallaCima, faltaTuyo, noVan, pedazoArco, poner } from '../../theory/arco.js'
import { parteDe } from '../../theory/partes.js'
import { guardarArco, leerArco, leerMapa } from '../../progress/forma.js'
import ElArco from '../ElArco.jsx'
import { ponerLinea } from '../Silueta.jsx'
import { usePartes } from '../usePartes.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada extremo (ms). */
const OIR = 1200
/** La canción de base: `es` si el paso no trae otra. */
const ES = [...'VRCVRCPC']

/**
 * Paso `arco` (S62 «El arco», P5.2): la energía de cada parte es la altura de su punto y la línea se dibuja con el dedo mientras suena
 * (theory/arco.js). Lo que se mueve se oye al siguiente compás.
 *  - objetivo { tipo: 'explorar', instruccion, desde: '33333333', tituloBien, mensaje }: acaba al oír lo más alto y lo más bajo. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, altos: '23524515', bien, explicacion }] }: «Original · El tuyo». PUNTÚA; vale a un escalón, si sube y baja donde debe.
 *  - { tipo: 'arreglar', rondas: [{ idea, desde, sol, bien, explicacion }] }: que el último coro sea la cima. PUNTÚA; vale cualquier línea que lo logre.
 *  - { tipo: 'libre', instruccion, desde: mapa, tituloBien, mensaje }: sobre el mapa de la P5.1; se guarda en el dispositivo. No puntúa.
 */
export default function ArcoEjercicio(props) {
  const Modo = { explorar: Explorar, oido: DeOido, arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** La canción de unas alturas (siempre las del último dibujo). */
function useArco(es, altos, alOir) {
  const linea = useRef(null)
  usePreparar([...new Set(es)].flatMap((id) => Array.from({ length: NIVELES_ALTURA }, (_, a) => () => parteDe({ id, alto: a + 1 }))))
  // La altura con la que se mandó cada compás: lo que ya suena no cambia aunque su punto se mueva.
  const mandado = useRef([])
  const suena = usePartes(
    (i) => {
      const x = pedazoArco(es, altos, i)
      mandado.current[i] = x?.alto
      return x
    },
    (i, x, dt) => {
      ponerLinea(linea, i === null ? null : (i + x) / (es.length * MITAD))
      if (i !== null) alOir?.(mandado.current[i], dt)
    },
  )
  return { ...suena, linea, va: suena.va === null ? null : Math.floor(suena.va / MITAD), desdeParte: (c) => suena.tocar(c * MITAD) }
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [altos, setAltos] = useState(() => alturas(objetivo.desde))
  const [oidas, contar] = useOidas(2, OIR)
  const arco = useArco(ES, altos, (alto, dt) => contar(dt, (i) => alto === [NIVELES_ALTURA, 1][i]))
  const listo = useListo({ oidas, total: 2, primero: 'Pasa el dedo por la línea', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-arco-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={arco.sonando} onClick={arco.alternar} />
      <ElArco
        es={ES}
        altos={altos}
        va={arco.va}
        linea={arco.linea}
        onNombre={arco.desdeParte}
        onPoner={(c, v) => {
          setAltos((l) => poner(l, c, v))
          // Lo que se mueve se oye: si no suena, empieza ahí.
          if (!arco.sonando) arco.desdeParte(c)
        }}
      />
      <CasillasZona zonas={[{ nombre: 'Lo más alto' }, { nombre: 'Lo más bajo' }]} oidas={oidas} columnas={2} />
    </div>
  )
}

const PLANO = ES.map(() => 3)

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [altos, setAltos] = useState(PLANO)
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState([])
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Dibuja su línea' : 'Oye la original',
    falla: (x) => {
      const cols = noVan(altos, alturas(x.altos))
      setMal(cols)
      return cols.length ? cols : null
    },
    aviso: (cols) => [`${ES.length - cols.length} de ${ES.length} bien.`, 'En oro, donde tu línea no va como la original. **¿Ahí se llena o se vacía?**'],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era la línea punteada.', x.explicacion],
    resolver: () => {},
    pasar: () => {
      arco.parar()
      setAltos(PLANO)
      setOriginal(true)
      setOido(false)
      setMovido(false)
      setMal([])
    },
  })
  const suya = alturas(ronda.altos)
  const oidos = useRef(0)
  const arco = useArco(ES, original ? suya : altos, (_, dt) => {
    if (!original || oido) return
    oidos.current += dt
    if (oidos.current > OIR) setOido(true)
  })
  useEffect(() => {
    oidos.current = 0
  }, [r])
  const escuchar = (deQuien) => {
    setOriginal(deQuien)
    arco.tocar(arco.va === null ? 0 : arco.va * MITAD)
  }
  return (
    <div className="flex flex-col gap-3" data-arco-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={arco.sonando} onClick={arco.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'El tuyo', 'tuyo'],
            ]}
            elegido={original}
            onElegir={escuchar}
          />
        </div>
      </div>
      <ElArco
        es={ES}
        altos={altos}
        va={arco.va}
        linea={arco.linea}
        estado={resultado}
        buena={resultado === 'rojo' ? suya : undefined}
        marcas={aviso || resultado === 'rojo' ? mal : []}
        onNombre={arco.desdeParte}
        onPoner={
          resultado
            ? undefined
            : (c, v) => {
                setAltos((l) => poner(l, c, v))
                setMovido(true)
                setMal((l) => l.filter((x) => x !== c))
                if (mal.length < 2) limpiar()
              }
        }
      />
    </div>
  )
}

const AVISO = {
  igual: 'Las de oro están **tan arriba como el último coro**, o más.',
  salto: 'Ya es la cima, pero **llega sin salto**. Vacía más lo que va antes.',
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [altos, setAltos] = useState(() => alturas(rondas[0].desde))
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState([])
  const arco = useArco(ES, altos)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Óyela y cambia su línea',
    falla: () => {
      const f = fallaCima(ES, altos)
      setMal(f?.cols ?? [])
      return f && AVISO[f.que]
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Una forma de arreglarla:', x.explicacion],
    resolver: ({ sol }) => {
      arco.parar()
      setMal([])
      setAltos(alturas(sol))
    },
    pasar: ({ desde }) => {
      arco.parar()
      setAltos(alturas(desde))
      setMovido(false)
      setMal([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-arco-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <BotonBucle sonando={arco.sonando} onClick={arco.alternar} />
      <ElArco
        es={ES}
        altos={altos}
        va={arco.va}
        linea={arco.linea}
        estado={resultado}
        buena={resultado === 'rojo' ? altos : undefined}
        marcas={aviso ? mal : []}
        onNombre={arco.desdeParte}
        onPoner={
          resultado
            ? undefined
            : (c, v) => {
                setAltos((l) => poner(l, c, v))
                setMovido(true)
                limpiar()
              }
        }
      />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [mapa] = useState(() => leerMapa() ?? objetivo.desde)
  const es = mapa.map(([p]) => p)
  const [{ altos, final }, setTuyo] = useState(() => leerArco(mapa) ?? { altos: es.map(() => 3), final: null })
  const arco = useArco(es, altos)
  const falta = faltaTuyo(altos, final)
  const cambiar = (x) => {
    const nuevo = { altos, final, ...x }
    guardarArco(mapa, nuevo)
    setTuyo(nuevo)
  }
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(falta),
      ayuda: falta,
      feedback: falta ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [falta, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-arco-paso={falta ? 'falta' : 'listo'}>
      <Instruccion texto={objetivo.instruccion} />
      <Segmentado nombre="Cómo termina" columnas={FINALES.length} opciones={FINALES.map((f) => [f.id, f.nombre, f.id])} elegido={final} onElegir={(id) => cambiar({ final: id })} />
      <BotonBucle sonando={arco.sonando} onClick={arco.alternar} />
      <ElArco es={es} altos={altos} va={arco.va} linea={arco.linea} onNombre={arco.desdeParte} onPoner={(c, v) => cambiar({ altos: poner(altos, c, v) })} />
    </div>
  )
}
