import { useEffect, useRef, useState } from 'react'
import { ajustarOndas } from '../../audio/ondas.js'
import { acentoLeccion } from '../../content/index.js'
import { CANTIDAD, FALLAS_LFO, FORMAS_LFO, RANGO_HZ, aTempo, conLfo, entraDePerilla, entraEnPerilla, lfo as crear, loopLfo, perillaHz, textoEntra, textoHzLfo, tiempoDe } from '../../theory/lfo.js'
import { NOMBRES_ONDA } from '../../theory/ondas.js'
import { claro, tinta } from '../../ui/color.js'
import { Check } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import DibujoFiltro from '../DibujoFiltro.jsx'
import DibujoLfo, { FormaLfo, destinoDe } from '../DibujoLfo.jsx'
import Perilla from '../Perilla.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const OIR_ZONA = 1500
const UNA_RONDA = [{}]
const entre = (x, [a, b]) => Math.max(a, Math.min(b, x))

/**
 * Paso `lfo` (S25 «La onda del LFO», P3.6): se arrastra la cresta: de lado, la velocidad; hacia afuera, la cantidad.
 *  - objetivo { tipo: 'formas', instruccion, lfo, tituloBien, mensaje } (L26 «Una vuelta del LFO»): cuatro formas; el filtro se mueve
 *    con ellas. Listo al oír las cuatro. No puntúa.
 *  - { tipo: 'explorar', instruccion, lfo, zonas: [{ nombre, hz: [de, a], cant: [de, a] }], tituloBien, mensaje }. No puntúa. Con
 *    `lento: { hz: [de, a], tiempos, iman: [hz, de, a] }` (P3.10) el LFO va por su cuenta, la velocidad se lee en segundos por vuelta y
 *    entre `de` y `a` cae justo en `hz`.
 *  - { tipo: 'arreglar', instruccion, falla: 'pelea' | 'sirena', lfo, mover, perillas: ['hz' | 'cant' | 'entra'], tempo (botón «A
 *    tempo»), solucion, avisos, tituloBien, tituloMal, explicacion }. PUNTÚA.
 * `frase` = una de FRASES_LFO (theory/lfo.js) · `sonido` = lo que no se mueve (`conLfo`).
 */
export default function LfoEjercicio(props) {
  const Modo = { formas: Formas, explorar: Explorar, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const Caja = ({ children }) => <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>

/** El LFO de un paso y su loop: lo que ya está sonando se mueve con él. */
function useLfo({ frase, sonido, lfo: inicial }, alCuadro) {
  const [l, setL] = useState(() => crear(inicial))
  const ondaDe = (x) => conLfo(x, sonido)
  const bucle = useBucleOnda((onda) => loopLfo(frase, onda), ondaDe(l), alCuadro)
  const poner = (n, { tocar = true } = {}) => {
    const nuevo = { ...l, ...n }
    setL(nuevo)
    ajustarOndas(ondaDe(nuevo))
    if (tocar) bucle.empezar(ondaDe(nuevo))
  }
  return { l, poner, onda: ondaDe(l), ...bucle }
}

function Formas({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef({})
  const { l, poner, onda, sonando, alternar, vivo } = useLfo({ frase: 'quieta', ...objetivo }, (dt) => {
    const t = (tiempo.current[l.forma] = (tiempo.current[l.forma] ?? 0) + dt)
    // Una vuelta entera de cada una.
    if (t >= 1000 / l.hz) setOidas((o) => (o.includes(l.forma) ? o : [...o, l.forma]))
  })
  const listo = oidas.length === FORMAS_LFO.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Escucha las cuatro (${oidas.length}/4)` : 'Dale a Reproducir y cambia la forma',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-lfo-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Forma del LFO">
        {FORMAS_LFO.map((f) => (
          <Pulsable
            key={f}
            data-forma-lfo={f}
            data-oida={oidas.includes(f) || undefined}
            aria-pressed={l.forma === f}
            onClick={() => poner({ forma: f })}
            className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-1 text-sm font-semibold ${l.forma === f ? '' : 'border-zinc-200 bg-white text-zinc-600'}`}
            style={l.forma === f ? { borderColor: tinta(color), background: claro(color), color: tinta(color) } : undefined}
          >
            <FormaLfo forma={f} className="w-11" />
            <span className="flex items-center gap-0.5">
              {NOMBRES_ONDA[f]}
              {oidas.includes(f) && <Check className="size-3.5 shrink-0 text-bien-tinta" />}
            </span>
          </Pulsable>
        ))}
      </div>
      <BotonBucle sonando={sonando} onClick={alternar} />
      <Caja>
        <DibujoFiltro valores={onda} lfo={l} vivo={vivo} hz={110} color={color} baja />
        <DibujoLfo lfo={l} corte={onda.filtro.corte} tiempo={tiempoDe('quieta')} color={color} vivo={vivo} />
      </Caja>
    </div>
  )
}

const dentro = (l, z) => (!z.hz || (l.hz >= z.hz[0] && l.hz <= z.hz[1])) && (!z.cant || (l.filtro >= z.cant[0] && l.filtro <= z.cant[1]))
/** La velocidad y la cantidad, escritas. */
const Lectura = ({ l, destino, lento }) => (
  <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
    <span>
      {lento ? 'Una vuelta' : 'Velocidad'} <span className="font-dato font-medium text-zinc-900" data-valor="hz">{lento ? `${(1 / l.hz).toFixed(1)} s` : textoHzLfo(l.hz)}</span>
    </span>
    <span>
      Cantidad <span className="font-dato font-medium text-zinc-900" data-valor="cant">{CANTIDAD[destino].texto(l[destino])}</span>
    </span>
  </p>
)

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, frase = 'larga', lento } = objetivo
  const rango = lento?.hz ?? RANGO_HZ
  const conIman = (hz) => (lento && hz >= lento.iman[1] && hz <= lento.iman[2] ? lento.iman[0] : hz)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const { l, poner, onda, sonando, alternar, vivo, donde } = useLfo({ frase, ...objetivo }, (dt) =>
    zonas.forEach((z, i) => {
      if (!dentro(l, z)) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= (lento ? 1000 / l.hz : OIR_ZONA)) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }),
  )
  // El que va por su cuenta no vuelve a empezar con cada acorde.
  const suelto = () => {
    const d = donde()
    return d && { x: d.t, dura: Infinity, desde: d.inicio }
  }
  const listo = oidas.length === zonas.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${zonas.length})` : 'Dale a Reproducir y arrastra el punto',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-4" data-lfo-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Caja>
        <Lectura l={l} destino="filtro" lento={lento} />
        <DibujoLfo
          lfo={l}
          destino="filtro"
          corte={onda.filtro.corte}
          tiempo={tiempoDe(frase)}
          tiempos={lento?.tiempos}
          color={acentoLeccion(leccionId)}
          vivo={lento ? suelto : vivo}
          onCresta={({ hz, cant }) => poner({ hz: conIman(entre(hz, rango)), filtro: cant })}
        />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const { frase, mover, perillas, tempo = false } = objetivo
  const T = tiempoDe(frase)
  const [suyo, setSuyo] = useState(null) // lo del usuario, detrás de la respuesta en rojo
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { l, poner, onda, sonando, alternar, vivo } = useLfo(objetivo, (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1500) setOido(true)
  })
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalo',
    falla: () => FALLAS_LFO[objetivo.falla](l, T),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setSuyo(l)
      poner(objetivo.solucion, { tocar: false })
    },
  })
  const destino = destinoDe(crear(objetivo.lfo))
  const color = colorDe(resultado, acentoLeccion(leccionId))
  const cambiar = resultado
    ? undefined
    : ({ hz, cant, ...n }) => {
        const nuevo = { ...n }
        const suelto = !(n.aTempo ?? l.aTempo)
        if (hz !== undefined) nuevo.hz = suelto ? entre(hz, RANGO_HZ) : aTempo(hz, T)
        if (n.aTempo) nuevo.hz = aTempo(l.hz, T)
        if (cant !== undefined) nuevo[destino] = cant
        poner(nuevo)
        limpiar()
      }
  const velocidad = perillaHz(l, T)
  const PERILLAS = {
    hz: () => <Perilla key="hz" id="hz" etiqueta="Velocidad" color={color} {...velocidad} onCambio={cambiar && ((p) => cambiar({ hz: velocidad.de(p) }))} />,
    cant: () => <Perilla key="cant" id="cant" etiqueta="Cantidad" color={color} paso={0.01} valor={CANTIDAD[destino].en(l[destino])} texto={CANTIDAD[destino].texto(l[destino])} onCambio={cambiar && ((p) => cambiar({ cant: CANTIDAD[destino].de(p) }))} />,
    entra: () => <Perilla key="entra" id="entra" etiqueta="Entrada" color={color} paso={0.01} valor={entraEnPerilla(l.entra)} texto={textoEntra(l.entra)} onCambio={cambiar && ((p) => cambiar({ entra: entraDePerilla(p) }))} />,
  }
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <Caja>
        <DibujoLfo lfo={l} destino={destino} corte={onda.filtro.corte} tiempo={T} color={color} otra={suyo} vivo={vivo} mover={mover} onCresta={cambiar} />
        <div className="grid grid-cols-2 gap-2">
          {perillas.map((k) => PERILLAS[k]())}
          {tempo && <BotonTempo puesto={Boolean(l.aTempo)} onClick={cambiar && (() => cambiar({ aTempo: !l.aTempo }))} />}
        </div>
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

/** «A tempo» (o cualquier interruptor del LFO). */
export function BotonTempo({ puesto, onClick, id = 'aTempo', children = 'A tempo' }) {
  return (
    <Pulsable data-modo-lfo={id} aria-pressed={puesto} disabled={!onClick} onClick={onClick} className={`min-h-12 rounded-xl border-2 px-1 text-base leading-tight font-semibold ${puesto ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : 'border-zinc-200 bg-white text-zinc-600'}`}>
      {children}
    </Pulsable>
  )
}
