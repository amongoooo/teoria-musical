import { useEffect, useState } from 'react'
import { guardarCadena, leerCadena, leerToque } from '../../progress/armonia.js'
import { CASAS, avisaFila, fallaFila, fraseCadena, manoDe, pega } from '../../theory/cadenas.js'
import { TOQUES, conMano } from '../../theory/toques.js'
import ElDomino from '../ElDomino.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useMitades } from './useMitades.js'

/**
 * Paso `domino` (R29 «El dominó», A5.2): cada ficha es un ii–V; se ponen en fila hasta llegar a la casa.
 *  - objetivo { tipo: 'armar', rondas: [{ idea, fila: [null, null, 'Cmaj7'], mano: ['Em7 A7', …], sol: [fichas], bien, explicacion }] }: PUNTÚA. Vale cualquier fila en la que todas peguen.
 *  - { tipo: 'libre', mensaje }: tu cadena: una casa y de una a tres fichas; suena con tu toque de la A3.5 y se guarda (progress/armonia.js). No puntúa.
 */
export default function DominoEjercicio(props) {
  const Modo = props.paso.objetivo.tipo === 'libre' ? Libre : Armar
  return <Modo {...props} />
}

/** La fila con una ficha puesta en `en` (o de vuelta a la mano): si venía de otro lugar, cambian de sitio. */
function pon(fila, ficha, en) {
  const de = fila.indexOf(ficha)
  const nueva = [...fila]
  if (de >= 0) nueva[de] = en === null ? null : fila[en]
  if (en !== null) nueva[en] = ficha
  return nueva
}
const noNulos = (fila) => fila.flatMap((f, i) => (f ? [i] : []))

function Armar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const { idea, mano } = rondas[i]
  const [fila, setFila] = useState(rondas[0].fila)
  const [oro, setOro] = useState(null)
  const [corregidos, setCorregidos] = useState([])
  const suena = useMitades(fraseCadena(fila))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: !fila.includes(null),
    ayuda: 'Toca una ficha para ponerla',
    falla: () => {
      const f = fallaFila(fila)
      setOro(f?.en ?? null)
      return f
    },
    aviso: (f) => avisaFila(f, fila),
    respuesta: (_res, y) => [y.bien, y.explicacion, true],
    resolver: (y) => {
      const sol = [...y.sol]
      const buena = y.fila.map((f) => f ?? sol.shift())
      setCorregidos(buena.flatMap((f, k) => (f === fila[k] ? [] : [k])))
      setOro(null)
      setFila(buena)
    },
    pasar: (y) => {
      suena.parar()
      setI((k) => k + 1)
      setFila(y.fila)
      setOro(null)
      setCorregidos([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-domino-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <ElDomino
        fila={fila}
        fijos={noNulos(rondas[i].fila)}
        mano={mano}
        va={suena.mitad}
        oro={oro}
        estado={resultado}
        corregidos={corregidos}
        onPoner={(f, en) => {
          const nueva = pon(fila, f, en)
          setFila(nueva)
          setOro(null)
          limpiar()
          // Si no suena nada, se oye esa ficha sola.
          if (en !== null && !suena.sonando) suena.tocar(en, true, fraseCadena(nueva))
        }}
      />
    </div>
  )
}

const CUANTAS = [1, 2, 3].map((n) => [n, String(n), `n${n}`])
const LAS_CASAS = CASAS.map((c) => [c, c.replace('maj7', ''), c])
const hueca = (n, casa) => [...Array(n).fill(null), casa]

function Libre({ paso, setAccion, siguiente }) {
  const { mensaje } = paso.objetivo
  const [fila, setFila] = useState(() => {
    const x = leerCadena()
    return x ? [...x.fichas, x.casa] : hueca(2, CASAS[0])
  })
  const [toca, setToca] = useState(false)
  const [toque] = useState(() => {
    const x = leerToque()
    return x && conMano(TOQUES[x.genero], x)
  })
  const casa = fila.at(-1)
  const n = fila.length - 1
  const frase = (f) => fraseCadena(f, { toque })
  const suena = useMitades(frase(fila))
  const lista = !fila.includes(null)
  const titulo = lista && fila.slice(1).every((_, i) => pega(fila[i], fila[i + 1])) ? 'Todas pegan.' : 'Hay un brinco: también vale.'
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !lista,
      ayuda: lista ? null : 'Llena todos los lugares',
      feedback: lista && toca ? { tipo: 'bien', titulo, texto: mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [lista, toca, titulo, mensaje, setAccion, siguiente])
  const empezar = (f) => {
    suena.parar()
    setFila(f)
  }
  return (
    <div className="flex flex-col gap-3" data-domino-paso={lista ? 'listo' : 'jugando'}>
      <Segmentado nombre="Tu casa" columnas={5} opciones={LAS_CASAS} elegido={casa} onElegir={(c) => c !== casa && empezar(hueca(n, c))} />
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <Segmentado nombre="Cuántas fichas" columnas={3} opciones={CUANTAS} elegido={n} onElegir={(k) => k !== n && empezar([...Array(k).fill(null).map((_, j) => fila[n - k + j] ?? null), casa])} />
        </div>
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      </div>
      <ElDomino
        fila={fila}
        fijos={[n]}
        mano={manoDe(casa)}
        va={suena.mitad}
        une
        onPoner={(f, en) => {
          const nueva = pon(fila, f, en)
          const llena = !nueva.includes(null)
          setFila(nueva)
          setToca(true)
          if (llena) guardarCadena({ casa, fichas: nueva.slice(0, -1) })
          if (!suena.sonando && en !== null) llena ? suena.tocar(0, false, frase(nueva)) : suena.tocar(en, true, frase(nueva))
        }}
      />
    </div>
  )
}
