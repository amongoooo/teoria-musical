import { useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { DESTINOS } from '../../theory/macro.js'
import { rielesMal, sonidoMacro } from '../../theory/preset.js'
import { PerillaGrande, Rieles } from '../PerillaMacro.jsx'
import { useSonido } from '../useSonido.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
const ZONAS = [
  { nombre: '0', hay: (v) => v <= 0.05 },
  { nombre: 'La mitad', hay: (v) => v >= 0.4 && v <= 0.6 },
  { nombre: '100', hay: (v) => v >= 0.95 },
]

/**
 * Paso `macro` (S44 «Tu perilla», P3.13): una perilla que mueve tres rieles a la vez (theory/macro.js), cada uno con su 0 y su 100.
 *  - objetivo { tipo: 'explorar', instruccion, rieles, tituloBien, mensaje }: oírla en 0, a la mitad y en 100. No puntúa.
 *  - { tipo: 'contar', instruccion, rieles, solucion, avisos: { brillo, reverb, sucio }, tituloBien, tituloMal, explicacion }: que vaya de
 *    lejos y oscuro a cerca, claro y sucio. PUNTÚA.
 */
export default function MacroEjercicio(props) {
  return props.paso.objetivo.tipo === 'explorar' ? <Explorar {...props} /> : <Contar {...props} />
}

function Tablero({ bucle, valor, setValor, rieles, color, ...resto }) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
      <PerillaGrande
        valor={valor}
        color={color}
        onValor={(v) => {
          setValor(v)
          bucle.empezar()
        }}
      />
      <Rieles rieles={rieles} valor={valor} color={color} {...resto} />
    </div>
  )
}

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const [valor, setValor] = useState(0.25)
  const [oidas, contar] = useOidas(ZONAS.length, 1000)
  const bucle = useSonido(sonidoMacro(objetivo.rieles, valor), 'pulso', (dt) => contar(dt, (i) => ZONAS[i].hay(valor)))
  const listo = useListo({ oidas, total: ZONAS.length, primero: 'Dale a Reproducir y gira la perilla', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-macro-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={ZONAS} oidas={oidas} />
      <BotonBucle sonando={bucle.sonando} onClick={bucle.alternar} />
      <Tablero bucle={bucle} valor={valor} setValor={setValor} rieles={objetivo.rieles} color={acentoLeccion(leccionId)} />
    </div>
  )
}

function Contar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [rieles, setRieles] = useState(objetivo.rieles)
  const [valor, setValor] = useState(0.5)
  const [mal, setMal] = useState([])
  const [oidas, contar] = useOidas(ZONAS.length, 700)
  const bucle = useSonido(sonidoMacro(rieles, valor), 'pulso', (dt) => contar(dt, (i) => ZONAS[i].hay(valor)))
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oidas.includes(0) && oidas.includes(2),
    ayuda: 'Gírala y óyela en 0 y en 100',
    falla: () => {
      const no = rielesMal(rieles)
      setMal(no)
      return no[0] ?? null
    },
    aviso: (f) => [mal.length === 1 ? 'Falta una línea.' : `Faltan ${mal.length} líneas.`, objetivo.avisos[f]],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => setRieles(objetivo.solucion),
  })
  const marcas = Object.fromEntries(Object.keys(DESTINOS).map((que) => [que, resultado ? (mal.includes(que) ? 'mal' : 'bien') : aviso && mal.includes(que) ? 'oro' : undefined]))
  return (
    <div className="flex flex-col gap-4" data-macro-paso={resultado ?? (aviso ? `aviso-${mal.join('-')}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={bucle.sonando} onClick={bucle.alternar} />
      <Tablero
        bucle={bucle}
        valor={valor}
        setValor={setValor}
        rieles={rieles}
        marcas={marcas}
        color={acentoLeccion(leccionId)}
        onRiel={
          resultado
            ? undefined
            : (que, n) => {
                setRieles((l) => l.map((x) => (x.que === que ? { ...x, ...n } : x)))
                limpiar()
              }
        }
      />
    </div>
  )
}
