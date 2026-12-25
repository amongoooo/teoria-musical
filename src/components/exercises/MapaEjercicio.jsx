import { useEffect, useState } from 'react'
import { NADA, ORDEN_MAPA, avisoMapa, enZonaMapa, fallaMapa } from '../../theory/buses.js'
import Mapa, { Fader } from '../Mapa.jsx'
import { useMapa } from '../useMezcla.js'
import CasillasZona from './CasillasZona.jsx'
import { ANTES_AHORA, Controles, marcar, sinNegritas } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useOidas } from './useZonas.js'

const OIR_ZONA = 1100
/** Lo que el eco manda a la reverb al conectarlo. */
const ECO_AL_CUARTO = 0.7
/** Lo que un sonido manda a la reverb en «Tu mapa». */
const COPIA = 0.5

/**
 * Paso `mapa` (S46 «El mapa», P4.2): por dónde viaja cada sonido hasta el Máster. Al conectar, el cable SE MUDA.
 *  - objetivo { tipo: 'explorar', instruccion, mapa, zonas: [{ nombre, bateria: [de, a], musica: [de, a], alCuarto }], tituloBien, mensaje }: los
 *    faders (tocar un bus lo apaga) y, si hay eco, su cable a la reverb. No puntúa.
 *  - { tipo: 'arreglar', rondas: [{ idea, desde, meta: { sale, cuarto, faders }, textos, bien, explicacion }] }: «Antes · Ahora». PUNTÚA
 *    (theory/buses.js → `fallaMapa`).
 *  - { tipo: 'libre', instruccion, mapa, tituloBien, mensaje }: a tu gusto; lo que falla, en oro, sin detenerte.
 */
export default function MapaEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const conBus = (m, id, db) => ({ ...m, buses: { ...m.buses, [id]: db } })
/** Muda un cable. A la reverb (o del eco a la reverb) no se muda: se manda una copia, y otra vez la quita. */
function conectar(m, id, a) {
  if (id === 'cuarto') return { ...m, cuarto: a }
  if (id === 'eco') return { ...m, eco: { ...m.eco, alCuarto: m.eco.alCuarto ? 0 : ECO_AL_CUARTO } }
  if (a === 'cuarto') return { ...m, manda: { ...m.manda, [id]: m.manda?.[id] ? 0 : COPIA } }
  return { ...m, sale: { ...m.sale, [id]: [a] } }
}
const Faders = ({ mapa, onFader, marcas = {}, disabled }) => (
  <div className="flex flex-col">
    {['bateria', 'musica'].map((id) => (
      <Fader key={id} id={id} valor={mapa.buses[id]} marca={marcas[id]} disabled={disabled} onCambio={(db) => onFader(id, db)} />
    ))}
  </div>
)

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [mapa, setMapa] = useState(objetivo.mapa)
  const [oidas, contar] = useOidas(zonas.length, OIR_ZONA)
  const { sonando, alternar, empezar, donde } = useMapa(mapa, (dt) => contar(dt, (i) => enZonaMapa(mapa, zonas[i])))
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Escucha cada uno (${oidas.length}/${zonas.length})` : objetivo.ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  const cambiar = (nuevo) => {
    setMapa(nuevo)
    empezar()
  }
  const conEco = Boolean(mapa.eco)
  return (
    <div className="flex flex-col gap-3" data-mapa-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={zonas.length} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Mapa
        mapa={mapa}
        donde={donde}
        destinos={(id) => (conEco && id === 'eco' ? ['cuarto'] : [])}
        onConectar={(id, a) => cambiar(conectar(mapa, id, a))}
        onTocar={conEco ? undefined : (id) => mapa.buses[id] !== undefined && cambiar(conBus(mapa, id, mapa.buses[id] <= NADA ? 0 : NADA))}
      />
      {!conEco && <Faders mapa={mapa} onFader={(id, db) => cambiar(conBus(mapa, id, db))} />}
    </div>
  )
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [mapa, setMapa] = useState(rondas[0].desde)
  const [ahora, setAhora] = useState(true)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState([])
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Mueve un cable o un fader' : 'Escúchalo primero',
    falla: (x) => {
      const f = fallaMapa(mapa, x)
      setAhora(true)
      setMal(f?.ids ?? [])
      return f && f.texto
    },
    aviso: (texto) => ['Todavía no.', texto],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: ({ desde, meta }) => {
      const buses = Object.fromEntries(Object.entries(desde.buses).map(([b, db]) => [b, meta.faders?.[b] && (db < meta.faders[b][0] || db > meta.faders[b][1]) ? Math.round((meta.faders[b][0] + meta.faders[b][1]) / 2) : db]))
      setMapa({ ...desde, sale: meta.sale, buses, ...(meta.cuarto ? { cuarto: meta.cuarto } : {}) })
    },
    pasar: ({ desde }) => {
      setMapa(desde)
      setMal([])
      setAhora(true)
      setMovido(false)
    },
  })
  const vista = ahora ? mapa : ronda.desde
  const { sonando, alternar, empezar, donde } = useMapa(vista, () => oido || setOido(true))
  const libre = !resultado && ahora
  const marcas = !ahora ? {} : resultado === 'bien' ? marcar(ronda.quien, 'bien') : marcar(mal, resultado ? 'mal' : aviso ? 'oro' : null)
  const cambiar = (nuevo) => {
    setMapa(nuevo)
    setMovido(true)
    setMal([])
    limpiar()
    empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-mapa-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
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
      <Mapa
        mapa={vista}
        donde={donde}
        marcas={marcas}
        destinos={(id) => (!libre ? [] : id === 'cuarto' ? ['bateria', 'musica', 'master'] : vista.sale[id] ? ['bateria', 'musica', 'master'] : [])}
        onConectar={(id, a) => cambiar(conectar(mapa, id, a))}
      />
      <Faders mapa={vista} marcas={marcas} disabled={!libre} onFader={(id, db) => cambiar(conBus(mapa, id, db))} />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [mapa, setMapa] = useState(objetivo.mapa)
  const { sonando, alternar, empezar, donde } = useMapa(mapa)
  const usa = (b) => ORDEN_MAPA.some((id) => mapa.sale[id].includes(b))
  const manda = ORDEN_MAPA.some((id) => mapa.manda?.[id])
  const faltan = !usa('bateria') ? 'Junta la batería en su bus' : !usa('musica') ? 'Junta la música en su bus' : !manda ? 'Mándale una copia a la reverb' : null
  const mal = faltan ? null : avisoMapa(mapa)
  const ayuda = faltan ?? (mal && sinNegritas(mal.texto))
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(faltan),
      ayuda,
      feedback: ayuda ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [faltan, ayuda, objetivo, setAccion, siguiente])
  const cambiar = (nuevo) => {
    setMapa(nuevo)
    empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-mapa-paso="libre">
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Mapa
        mapa={mapa}
        donde={donde}
        marcas={marcar(mal?.ids, 'oro')}
        destinos={(id) => (id === 'cuarto' ? ['bateria', 'musica', 'master'] : mapa.sale[id] ? ['cuarto', 'bateria', 'musica', 'master'] : [])}
        onConectar={(id, a) => cambiar(conectar(mapa, id, a))}
      />
      <Faders mapa={mapa} marcas={marcar(mal?.ids, 'oro')} onFader={(id, db) => cambiar(conBus(mapa, id, db))} />
    </div>
  )
}
