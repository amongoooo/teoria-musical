import { useState } from 'react'
import { FALLA_SILABAS, tauDe, tomaSilabas } from '../../theory/voz.js'
import Silabas from '../Silabas.jsx'
import { useVoz } from '../useMezcla.js'
import CasillasZona from './CasillasZona.jsx'
import { ANTES_AHORA, Controles, marcar } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const OIR_ZONA = 1600

/**
 * Paso `silabas` (S51 «Sílaba por sílaba», P4.4): una frase cantada, antes de cualquier efecto (theory/voz.js).
 *  - objetivo { tipo: 'volumen' | 'nota', rondas: [{ idea, desde: [12], sol: [12], quien: [sílabas], bien, explicacion }] }: «Antes · Ahora» con
 *    el beat. PUNTÚA (`fallaVolumen`, `fallaNota`): vale todo lo que quede parejo, o en la escala sin cambiar la melodía.
 *  - { tipo: 'velocidad', instruccion, zonas: [{ nombre, de, a }], tituloBien, mensaje }: qué tan rápido corrige el afinador. No puntúa.
 */
export default function SilabasEjercicio(props) {
  return props.paso.objetivo.tipo === 'velocidad' ? <Velocidad {...props} /> : <Arreglar {...props} />
}

function Arreglar({ paso, ...visor }) {
  const { rondas, tipo } = paso.objetivo
  const [v, setV] = useState(rondas[0].desde)
  const [ahora, setAhora] = useState(true)
  const [elegida, setElegida] = useState(null)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState([])
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Arrastra una sílaba hacia arriba o hacia abajo' : 'Escúchala primero',
    falla: () => {
      const f = FALLA_SILABAS[tipo](v)
      setAhora(true)
      setElegida(null)
      setMal(f?.ids ?? [])
      return f && f.texto
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: (x) => setV(x.sol),
    pasar: (x) => {
      parar()
      setV(x.desde)
      setAhora(true)
      setElegida(null)
      setOido(false)
      setMovido(false)
      setMal([])
    },
  })
  const vista = ahora ? v : ronda.desde
  const { sonando, alternar, empezar, parar, donde } = useVoz(tomaSilabas[tipo](vista), {}, () => oido || setOido(true))
  const marcas = !ahora ? {} : resultado ? marcar(ronda.quien, resultado === 'bien' ? 'bien' : 'mal') : aviso ? marcar(mal, 'oro') : {}
  return (
    <div className="flex flex-col gap-3" data-silabas-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={ANTES_AHORA}
        elegido={ahora}
        onElegir={(si) => {
          setAhora(si)
          empezar()
        }}
      />
      <Silabas
        que={tipo}
        valores={vista}
        donde={donde}
        elegida={elegida}
        onElegir={resultado || !ahora ? undefined : setElegida}
        marcas={marcas}
        onMover={
          resultado || !ahora
            ? undefined
            : (k, valor) => {
                setV((l) => l.map((x, i) => (i === k ? valor : x)))
                setMovido(true)
                setMal([])
                limpiar()
                empezar()
              }
        }
      />
    </div>
  )
}

function Velocidad({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [x, setX] = useState(0)
  const [ahora, setAhora] = useState(true)
  const [oidas, contar] = useOidas(zonas.length, OIR_ZONA)
  const { sonando, alternar, empezar, donde } = useVoz(tomaSilabas.velocidad(ahora ? tauDe(x) : null), { beat: false }, (dt) => ahora && contar(dt, (i) => x >= zonas[i].de && x <= zonas[i].a))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Escucha y mueve la velocidad', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-silabas-paso={listo ? 'listo' : 'velocidad'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={ANTES_AHORA}
        elegido={ahora}
        onElegir={(si) => {
          setAhora(si)
          empezar()
        }}
      />
      <Silabas que="velocidad" tau={ahora ? tauDe(x) : null} donde={donde} />
      <label className="flex min-h-12 items-center gap-3 text-base font-semibold text-zinc-700">
        Lenta
        <input
          type="range"
          min="0"
          max="100"
          value={x}
          onChange={(e) => {
            setX(Number(e.target.value))
            setAhora(true)
            empezar()
          }}
          aria-label="Qué tan rápido corrige"
          aria-valuetext={zonas.find((z) => x >= z.de && x <= z.a)?.nombre}
          data-velocidad
          className="h-11 min-w-0 flex-1"
          style={{ accentColor: 'var(--color-produccion)' }}
        />
        Al instante
      </label>
    </div>
  )
}
