import { useRef, useState } from 'react'
import { ajustarOndas } from '../../audio/ondas.js'
import { acentoLeccion } from '../../content/index.js'
import { FALLAS_FM, cantEn, conFm, loopFm, ondaCampana } from '../../theory/fm.js'
import DibujoFm from '../DibujoFm.jsx'
import { useBucleOnda } from '../useBucleOnda.js'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, colorDe } from './PuntoFiltro.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

const UNA_RONDA = [{}]
const Caja = ({ children }) => <div className="rounded-3xl border border-zinc-200 bg-white p-3">{children}</div>

/**
 * Paso `fm` (S31 «El punto de la FM», P3.8): sobre la onda de una pareja, un punto: de lado la proporción, hacia arriba la cantidad.
 *  - objetivo { tipo: 'explorar', instruccion, mover: ['cant'] | ['r'], punto: { r, cant }, zonas: [{ nombre, cant: [de, a] | r }], tituloBien,
 *    mensaje }. No puntúa.
 *  - { tipo: 'arreglar', instruccion, falla: 'campana', punto, solucion, avisos, tituloBien, tituloMal, explicacion }: la campana que parece
 *    órgano; la cantidad se apaga con cada nota. PUNTÚA.
 */
export default function FmEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** El punto y su loop: lo que ya está sonando se mueve con él. */
function useFm(inicial, ondaDe, frase, alCuadro) {
  const [punto, setPunto] = useState(inicial)
  const onda = ondaDe(punto)
  const bucle = useBucleOnda((o) => loopFm(frase, o), onda, alCuadro)
  const poner = (n, { tocar = true } = {}) => {
    const nuevo = { ...punto, ...n }
    setPunto(nuevo)
    ajustarOndas(ondaDe(nuevo))
    if (tocar) bucle.empezar(ondaDe(nuevo))
  }
  const vivo = () => {
    const nota = bucle.vivo()
    return nota ? cantEn(onda.fm, onda.fm.parejas[0], nota.x, nota.dura) : null
  }
  return { punto, poner, vivo, sonando: bucle.sonando, alternar: bucle.alternar }
}

const enZona = (z, { r, cant }) => (z.r ? r === z.r : cant >= z.cant[0] && cant <= z.cant[1])

function Explorar({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas, mover } = objetivo
  const [oidas, contar] = useOidas(zonas.length, 900)
  const { punto, poner, sonando, alternar } = useFm(objetivo.punto, (x) => conFm(x.r, x.cant), 'nota', (dt) => contar(dt, (i) => enZona(zonas[i], punto)))
  const listo = useListo({ oidas, total: zonas.length, primero: mover[0] === 'r' ? 'Arrastra el punto de lado' : 'Arrastra el punto hacia arriba', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-4" data-fm-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Caja>
        <DibujoFm {...punto} mover={mover} onPunto={poner} color={acentoLeccion(leccionId)} />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}

function Arreglar({ paso, leccionId, ...visor }) {
  const { objetivo } = paso
  const [suyo, setSuyo] = useState(null) // lo del usuario, detrás de la respuesta en rojo
  const [oido, setOido] = useState(false)
  const tiempo = useRef(0)
  const { punto, poner, vivo, sonando, alternar } = useFm(objetivo.punto, ondaCampana, 'campana', (dt) => {
    tiempo.current += dt
    if (tiempo.current > 1500) setOido(true)
  })
  const { resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas: UNA_RONDA,
    listo: oido,
    ayuda: 'Dale a Reproducir y escúchalo',
    falla: () => FALLAS_FM[objetivo.falla](punto),
    aviso: (f) => objetivo.avisos[f],
    respuesta: (res) => [res === 'bien' ? objetivo.tituloBien : objetivo.tituloMal, objetivo.explicacion],
    resolver: () => {
      setSuyo(punto)
      poner(objetivo.solucion, { tocar: false })
    },
  })
  return (
    <div className="flex flex-col gap-4" data-arreglar={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')}>
      <Instruccion texto={objetivo.instruccion} />
      <Caja>
        <DibujoFm
          {...punto}
          vivo={vivo}
          otra={suyo}
          color={colorDe(resultado, acentoLeccion(leccionId))}
          onPunto={
            resultado
              ? undefined
              : (n) => {
                  poner(n)
                  limpiar()
                }
          }
        />
      </Caja>
      <BotonBucle sonando={sonando} onClick={alternar} />
    </div>
  )
}
