import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { FALLAS_MUEVE, bombo, loopBombo } from '../../theory/mueve.js'
import DibujoCaida from '../DibujoCaida.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const OIR_ZONA = 900
const UNA_RONDA = [{}]

/**
 * Paso `caida` (S24 «La caída», P3.5): un seno grave cuya altura cae hasta su nota, con un solo punto: arriba y abajo, desde qué tan
 * agudo; de lado, cuánto tarda.
 *  - objetivo { tipo: 'explorar', instruccion, caida: { semis, t }, zonas: [{ nombre, semis: [de, a], t: [de, a] }], tituloBien,
 *    mensaje }: el golpe solo. No puntúa.
 *  - { tipo: 'arreglar', instruccion, falla: 'bombo', caida, solucion, avisos, tituloBien, tituloMal, explicacion }: dentro de un
 *    beat. PUNTÚA.
 */
export default function CaidaEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const dentro = (caida, zona) => ['semis', 't'].every((k) => !zona[k] || (caida[k] >= zona[k][0] && caida[k] <= zona[k][1]))
const Caja = ({ children }) => <div className="rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [caida, setCaida] = useState(objetivo.caida)
  const [oidas, setOidas] = useState([])
  const tiempo = useRef(zonas.map(() => 0))
  const { sonando, alternar, empezar, vivo } = useBucleOnda((onda) => loopBombo(onda), bombo(caida), (dt) =>
    zonas.forEach((z, i) => {
      if (!dentro(caida, z)) return
      tiempo.current[i] += dt
      if (tiempo.current[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    }),
  )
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
    <div className="flex flex-col gap-4" data-caida-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Caja>
        <DibujoCaida
          caida={caida}
          color={acentoLeccion(leccionId)}
          vivo={vivo}
          onCaida={(n) => {
            setCaida(n)
            empezar(bombo(n))
          }}
        />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [caida, setCaida] = useState(objetivo.caida)
  const [suya, setSuya] = useState(null) // la del usuario, detrás de la respuesta en rojo
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalo',
    falla: () => FALLAS_MUEVE[objetivo.falla](caida),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setSuya(caida)
      setCaida(objetivo.solucion)
    },
  })
  const { sonando, alternar, empezar, vivo } = useBucleOnda((onda) => loopBombo(onda, { beat: true }), bombo(caida), (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1500) setOido(true)
  })
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <Caja>
        <DibujoCaida
          caida={caida}
          otra={suya}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          vivo={vivo}
          onCaida={
            resultado
              ? undefined
              : (n) => {
                  setCaida(n)
                  limpiar()
                  empezar(bombo(n))
                }
          }
        />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
