import { useEffect, useState } from 'react'
import { melodiaAhora } from '../../audio/engine.js'
import { guardarFrase, leerFrase, leerMotivo } from '../../progress/melodia.js'
import { MAXIMA, MINIMA, PREGUNTA, RESPUESTA, conMotivo, fallaFrases, termina } from '../../theory/frases.js'
import { enTono } from '../../theory/sobreAcorde.js'
import Pulsable from '../../ui/Pulsable.jsx'
import DosFrases, { useFrases } from '../Frases.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada final (ms). */
const OIR = 800

/**
 * Paso `contesta` (R9 «Contéstale», M3.4): dos frases, una sobre otra; se mueven sus notas y, a veces, su último acorde.
 *  - objetivo { tipo: 'explorar', instruccion, desde, tituloBien, mensaje }: una sola frase y su última nota; acaba al oír los tres finales. No puntúa.
 *  - { tipo: 'arreglar', rondas: [{ idea, pide: ['cierra' | 'abre' | 'retoma'], mueve, acorde?, desde, sol, bien, explicacion }] }: PUNTÚA; vale cualquiera que cumpla (`fallaFrases`).
 *  - { tipo: 'libre', instruccion, tituloBien }: la tuya, desde tu motivo (progress/melodia.js). No puntúa.
 * `desde` y `sol` = { frases: [pregunta, respuesta], ac: ['G', 'C'] }; `mueve` = [[frase, nota]].
 */
export default function ContestaEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** Lo que comparten: qué nota está elegida y cómo se cambia. Al arrastrar suena la nota; al soltarla, su frase. */
function useCambios(x, setX, suena, alCambiar, primera) {
  const [elegida, setElegida] = useState(primera)
  const [f, i] = elegida
  const pon = (nuevo) => {
    setX(nuevo)
    alCambiar?.()
  }
  const mover = (f, i, e, arrastra) => {
    if (e < MINIMA || e > MAXIMA) return
    const nuevo = { ...x, frases: x.frases.map((l, k) => (k === f ? l.map((z, j) => (j === i ? [z[0], z[1], e] : z)) : l)) }
    setElegida([f, i])
    pon(nuevo)
    if (!arrastra) return suena.oir(f, nuevo)
    if (suena.enBucle()) return
    suena.parar()
    melodiaAhora(enTono('C4', e), 0.3)
  }
  return {
    elegida,
    setElegida,
    puede: (n) => x.frases[f][i][2] + n >= MINIMA && x.frases[f][i][2] + n <= MAXIMA,
    paso: (n) => mover(f, i, x.frases[f][i][2] + n),
    dibujo: {
      ...x,
      elegida,
      onElegir: setElegida,
      onMover: mover,
      alSoltar: (k) => suena.oir(k, x),
      onAcorde: (k) => {
        const nuevo = { ...x, ac: x.ac.map((a, j) => (j === k ? (a === 'C' ? 'G' : 'C') : a)) }
        pon(nuevo)
        suena.oir(k, nuevo)
      },
      lineas: suena.lineas,
    },
  }
}

const Mandos = ({ suena, m }) => (
  <div className="flex items-center gap-2">
    <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    {m && (
      <div className="ml-auto flex gap-2">
        {[['Subir', 1], ['Bajar', -1]].map(([nombre, n]) => (
          <Pulsable key={n} disabled={!m.puede(n)} onClick={() => m.paso(n)} className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800 disabled:opacity-40">
            {nombre}
          </Pulsable>
        ))}
      </div>
    )}
  </div>
)

const FINALES = [['Abierta', 'abierta'], ['A medias', 'medias'], ['Cerrada', 'cerrada']]

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [x, setX] = useState(objetivo.desde)
  const [oidas, contar] = useOidas(FINALES.length, OIR)
  const fin = termina(x.frases[1], x.ac[1])
  // La última nota empieza a la mitad del segundo compás.
  const suena = useFrases(x, { sola: true, alOir: (dt, c) => c >= 1.5 && contar(dt, (i) => FINALES[i][1] === fin) })
  const ultima = [1, x.frases[1].length - 1]
  const m = useCambios(x, setX, suena, null, ultima)
  const listo = useListo({ oidas, total: FINALES.length, primero: 'Mueve la última nota y óyela', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-contesta-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <Mandos suena={suena} m={m} />
      <DosFrases {...m.dibujo} mueve={[ultima]} sola ver />
      <CasillasZona zonas={FINALES.map(([nombre]) => ({ nombre }))} oidas={oidas} />
    </div>
  )
}

const AVISOS = {
  medias: (n) => ['Ya descansa, pero cierra a medias.', `En **${n}** todavía se puede seguir. Hay una que cierra del todo.`],
  pide: (n) => [`${n} todavía pide seguir.`, 'Busca la nota donde **ya no espera nada**.'],
  casa: () => ['La frase ya descansa.', 'Prueba con **el otro acorde** debajo de la última nota.'],
  cerro: (n) => [`En ${n} ya descansa.`, 'Busca una nota que **deje la duda**.'],
  ajena: (n) => ['El acorde ya deja la duda.', `Pero **${n}** no es de G. Busca una nota que sí lo sea.`],
  otra: () => ['Todavía dibuja otra cosa.', 'Compárala con la de arriba: **dónde sube y cuánto**.'],
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [x, setX] = useState(rondas[0].desde)
  const [movido, setMovido] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const suena = useFrases(x)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Óyelas y cámbiale algo',
    falla: (y) => {
      const f = fallaFrases(y, x)
      setOro(f?.en ?? [])
      return f
    },
    aviso: ({ que, nota }) => [...AVISOS[que](nota), true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Una salida: óyela.', y.explicacion, true],
    resolver: ({ sol, mueve }) => {
      setCorregidos([...mueve.filter(([f, i]) => sol.frases[f][i][2] !== x.frases[f][i][2]).map((k) => k.join('')), ...[0, 1].filter((f) => sol.ac[f] !== x.ac[f]).map((f) => `ac${f}`)])
      setOro([])
      setX(sol)
    },
    pasar: (y) => {
      suena.parar()
      setX(y.desde)
      setMovido(false)
      setOro([])
      setCorregidos([])
      m.setElegida(y.mueve[0])
    },
  })
  const m = useCambios(x, setX, suena, () => {
    setMovido(true)
    setOro([])
    limpiar()
  }, rondas[0].mueve[0])
  return (
    <div className="flex flex-col gap-2" data-contesta-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Mandos suena={suena} m={resultado ? null : m} />
      <DosFrases {...m.dibujo} mueve={ronda.mueve} acorde={ronda.acorde} oro={oro} estado={resultado} corregidos={corregidos} ver={Boolean(resultado)} />
    </div>
  )
}

/** Lo que se dice de la tuya, según cómo terminan las dos. */
function comoQuedo([a, b]) {
  if (b === 'cerrada') return a === 'cerrada' ? 'Las dos cierran: suenan a **dos afirmaciones**. También se vale.' : 'Una **deja la duda** y la otra la contesta.'
  return b === 'medias' ? 'La respuesta cierra **a medias**: deja ganas de otra vuelta.' : 'La respuesta también queda abierta. Sirve si lo que sigue es **el coro**.'
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previa] = useState(leerFrase)
  const [x, setX] = useState(() => previa ?? (leerMotivo() ? conMotivo(leerMotivo().idea) : { frases: [PREGUNTA, RESPUESTA], ac: ['G', 'C'] }))
  const [tuya, setTuya] = useState(Boolean(previa))
  const suena = useFrases(x)
  const m = useCambios(x, setX, suena, () => setTuya(true), [0, 0])
  useEffect(() => {
    if (tuya) guardarFrase(x)
  }, [tuya, x])
  const texto = comoQuedo(x.frases.map((l, f) => termina(l, x.ac[f])))
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuya,
      ayuda: tuya ? null : 'Muévele algo',
      feedback: tuya ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: `${texto} Se guarda en tu dispositivo.`, plegable: true } : null,
      onClick: siguiente,
    })
  }, [tuya, texto, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-2" data-contesta-paso={tuya ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <Mandos suena={suena} m={m} />
      <DosFrases {...m.dibujo} mueve={x.frases.flatMap((l, f) => l.map((_, i) => [f, i]))} acorde={[0, 1]} ver />
    </div>
  )
}
