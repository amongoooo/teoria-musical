import { useEffect, useState } from 'react'
import { Note } from 'tonal'
import { pararProgramado } from '../../audio/engine.js'
import { reproducir } from '../../audio/sonido.js'
import { acentoLeccion } from '../../content/index.js'
import { MODOS, casillaDe, dondeQueda, es, modoEn, nombreModo, suenaModo } from '../../theory/modos.js'
import CirculoNodos, { CentroModo } from '../CirculoNodos.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `suLugar` (P14 «Su lugar», A4.1): el círculo de quintas con las siete notas de una mayor prendidas; se toca cuál es la casa de un modo, y suena.
 *  - objetivo { tipo: 'encontrar', rondas: [{ mayor: 'Bb', modo: 3, pista }] }. PUNTÚA.
 */
export default function SuLugarEjercicio({ paso, leccionId, ...visor }) {
  const { rondas } = paso.objetivo
  const color = acentoLeccion(leccionId)
  const [i, setI] = useState(0)
  const { mayor, modo } = rondas[i]
  const [toca, setToca] = useState(null)
  const [oro, setOro] = useState(null)
  const [suena, setSuena] = useState([])
  useEffect(() => () => pararProgramado(), [])
  const oir = (n) =>
    reproducir(suenaModo(mayor, modoEn(mayor, n)), {
      alSonar: (e) => e.inst === 'melodia' && setSuena([Note.chroma(e.nota)]),
      alParar: () => setSuena([]),
    })
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: Boolean(toca),
    ayuda: 'Toca una nota prendida',
    falla: (y) => {
      const mal = modoEn(y.mayor, toca) !== y.modo
      setOro(mal ? toca : null)
      return mal
    },
    aviso: (_, y) => [`Ese es ${nombreModo(y.mayor, modoEn(y.mayor, toca))}.`, y.pista, true],
    respuesta: (res, y) => [res === 'bien' ? `¡${nombreModo(y.mayor, y.modo)}!` : `Era ${nombreModo(y.mayor, y.modo)}.`, `El ${MODOS[y.modo].nombre} vive ${dondeQueda(y.modo)}. **Siempre.**`, true],
    resolver: (y) => {
      const buena = casillaDe(y.mayor, y.modo)
      setToca(buena)
      oir(buena)
    },
    pasar: () => {
      pararProgramado()
      setI((k) => k + 1)
      setToca(null)
      setOro(null)
    },
  })
  const marcas = { ...(oro ? { [oro]: 'oro' } : {}), ...(resultado ? { [toca]: resultado } : {}) }
  return (
    <div className="flex flex-col gap-3" data-lugar-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={`${es(mayor)} mayor. ¿Dónde vive el **${MODOS[modo].nombre}**?`} />
      <div className="mx-auto w-full max-w-[19.5rem] sm:max-w-[23rem]" data-aire>
        <CirculoNodos
          color={color}
          seleccion={mayor}
          casa={toca}
          marcas={marcas}
          menores={false}
          armaduras={false}
          sonando={resultado ? [] : suena}
          onElegir={(n) => {
            if (modoEn(mayor, n) === null) return
            oir(n)
            if (resultado) return
            setToca(n)
            setOro(null)
            limpiar()
          }}
          centro={<CentroModo mayor={mayor} modo={resultado ? modo : null} color={color} />}
        />
      </div>
    </div>
  )
}
