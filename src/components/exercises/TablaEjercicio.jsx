import { useEffect, useRef, useState } from 'react'
import { ajustarOndas } from '../../audio/ondas.js'
import { acentoLeccion } from '../../content/index.js'
import { hzDePerilla, hzEnPerilla, textoHzLfo } from '../../theory/lfo.js'
import { FALLAS_VIAJE, conTabla, conVaiven, conViaje, loopTabla, posEn, tardaDePerilla, tardaEnPerilla, volDe } from '../../theory/tabla.js'
import { textoEnv } from '../../theory/envolvente.js'
import DibujoTabla from '../DibujoTabla.jsx'
import Perilla from '../Perilla.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const UNA_RONDA = [{}]
const Caja = ({ children }) => <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>

/**
 * Paso `tabla` (P3.7): una wavetable que suena en bucle.
 *  - objetivo { tipo: 'hojear', instruccion, hojas, pos, frase, zonas: [{ nombre, pos: [de, a] }], tituloBien, mensaje } (L27 «La tabla»): se
 *    arrastra la posición; debajo, sus armónicos. No puntúa.
 *  - { tipo: 'saltos', … hojas, frase, onda } (L27): el mismo recorrido a saltos y suave. No puntúa.
 *  - { tipo: 'explorar', … viaje: { de, a, t }, zonas: [{ nombre, sube: [de, a] }] } (S28 «El viaje»): dónde empieza y a dónde llega; `sube` =
 *    cuánto avanza (negativo = regresa). No puntúa.
 *  - { tipo: 'arreglar', … falla: 'pluck' | 'pad', viaje: { de, a, t } o { de, a, hz }, solucion, avisos, tituloBien, tituloMal, explicacion }
 *    (S28). PUNTÚA. `hz` = va y viene (un LFO); `t` = una vez por nota (una envolvente).
 */
export default function TablaEjercicio(props) {
  const Modo = { hojear: Hojear, saltos: Saltos, explorar: Explorar, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** Un modelo (`inicial`) y su loop: lo que ya está sonando se mueve con él. */
function useTabla(inicial, ondaDe, frase, alCuadro) {
  const [m, setM] = useState(inicial)
  const onda = ondaDe(m)
  const bucle = useBucleOnda((o) => loopTabla(frase, o), onda, alCuadro)
  const poner = (n, { tocar = true } = {}) => {
    const nuevo = { ...m, ...n }
    setM(nuevo)
    ajustarOndas(ondaDe(nuevo))
    if (tocar) bucle.empezar(ondaDe(nuevo))
  }
  const enVivo = () => {
    const nota = bucle.vivo()
    return nota ? posEn(onda, nota.x, nota.dura) : null
  }
  return { m, poner, onda, enVivo, sonando: bucle.sonando, alternar: bucle.alternar }
}

/** El botón de un paso que no puntúa: listo al encontrar todo. */
function useListo({ oidas, total, primero, objetivo, setAccion, siguiente }) {
  const listo = oidas.length === total
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length ? `Busca cada sonido (${oidas.length}/${total})` : primero,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, total, primero, objetivo, setAccion, siguiente])
  return listo
}
/** Las zonas ya oídas: `contar(dt, cual)` suma tiempo a las que cumplen. */
function useOidas(cuantas, hace) {
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(Array(cuantas).fill(0))
  const contar = (dt, cual) =>
    tiempo.current.forEach((_, i) => {
      if (!cual(i)) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= hace) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    })
  return [oidas, contar]
}

function Hojear({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { hojas, zonas, frase = 'quieta' } = objetivo
  const [oidas, contar] = useOidas(zonas.length, 700)
  const { m, poner, onda, sonando, alternar } = useTabla({ pos: objetivo.pos ?? 0 }, (x) => conTabla(hojas, x.pos), frase, (dt) => contar(dt, (i) => m.pos >= zonas[i].pos[0] && m.pos <= zonas[i].pos[1]))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y arrastra', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-tabla-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} columnas={zonas.length > 3 ? zonas.length : 3} />
      <Caja>
        <DibujoTabla tabla={onda.tabla} pos={m.pos} onPos={(pos) => poner({ pos })} receta color={acentoLeccion(leccionId)} />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const MODOS = [
  [true, 'A saltos', 'saltos'],
  [false, 'Suave', 'suave'],
]
function Saltos({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { hojas, frase } = objetivo
  const [oidas, contar] = useOidas(2, 3000)
  const { m, poner, onda, enVivo, sonando, alternar } = useTabla({ saltos: true }, (x) => conTabla(hojas, 0, { saltos: x.saltos, l: { forma: 'triangulo', hz: 0.25, tabla: 1 } }), frase, (dt) => contar(dt, (i) => MODOS[i][0] === m.saltos))
  const listo = useListo({ oidas, total: 2, primero: 'Dale a Reproducir', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-tabla-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <Segmentado
        nombre="Entre hoja y hoja"
        opciones={MODOS}
        elegido={m.saltos}
        onElegir={(saltos) => {
          // Otras curvas: la nota que suena se vuelve a empezar.
          if (sonando) alternar()
          poner({ saltos })
        }}
      />
      <Caja>
        <DibujoTabla tabla={onda.tabla} vivo={enVivo} color={acentoLeccion(leccionId)} receta />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

const ondaViaje = ({ hojas, frase }) => (x) => (x.hz ? conVaiven : conViaje)(hojas, x, volDe(frase))
/** «Empieza» y «Llega», con el color de su punto. */
const Leyenda = ({ color, vaiven }) => (
  <p className="flex justify-between gap-2 text-base font-semibold text-zinc-600">
    {[[vaiven ? 'Sale' : 'Empieza', color], [vaiven ? 'Llega y vuelve' : 'Llega', 'var(--color-fijate)']].map(([texto, c]) => (
      <span key={texto} className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-full border-[3px] bg-white" style={{ borderColor: c }} />
        {texto}
      </span>
    ))}
  </p>
)
function PerillaViaje({ m, color, onCambio }) {
  if (m.hz) return <Perilla id="hz" etiqueta="Velocidad" color={color} paso={0.01} valor={hzEnPerilla(m.hz)} texto={textoHzLfo(m.hz)} onCambio={onCambio && ((p) => onCambio({ hz: hzDePerilla(p) }))} />
  return <Perilla id="tarda" etiqueta="Tarda" color={color} paso={0.01} valor={tardaEnPerilla(m.t)} texto={textoEnv('d', m.t)} onCambio={onCambio && ((p) => onCambio({ t: tardaDePerilla(p) }))} />
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, frase = 'notas' } = objetivo
  const [oidas, contar] = useOidas(zonas.length, 1600)
  const { m, poner, onda, enVivo, sonando, alternar } = useTabla(objetivo.viaje, ondaViaje({ ...objetivo, frase }), frase, (dt) => contar(dt, (i) => m.a - m.de >= zonas[i].sube[0] && m.a - m.de <= zonas[i].sube[1]))
  const listo = useListo({ oidas, total: zonas.length, primero: 'Dale a Reproducir y mueve los puntos', objetivo, setAccion, siguiente })
  const color = acentoLeccion(leccionId)
  return (
    <div className="flex flex-col gap-4" data-tabla-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Caja>
        <Leyenda color={color} />
        <DibujoTabla tabla={onda.tabla} viaje={m} onViaje={poner} vivo={enVivo} color={color} />
        <PerillaViaje m={m} color={color} onCambio={poner} />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const { frase } = objetivo
  const [suyo, setSuyo] = useState(null) // lo del usuario, detrás de la respuesta en rojo
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { m, poner, onda, enVivo, sonando, alternar } = useTabla(objetivo.viaje, ondaViaje(objetivo), frase, (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1500) setOido(true)
  })
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalo',
    falla: () => FALLAS_VIAJE[objetivo.falla](m),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setSuyo(m)
      poner(objetivo.solucion, { tocar: false })
    },
  })
  const color = colorDe(resultado, acentoLeccion(leccionId))
  const cambiar = resultado
    ? undefined
    : (n) => {
        poner(n)
        limpiar()
      }
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <Caja>
        <Leyenda color={color} vaiven={Boolean(m.hz)} />
        <DibujoTabla tabla={onda.tabla} viaje={m} onViaje={cambiar} vivo={enVivo} otra={suyo} color={color} />
        <PerillaViaje m={m} color={color} onCambio={cambiar} />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
