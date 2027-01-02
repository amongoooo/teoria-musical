import { useState } from 'react'
import { chocanArriba, fraseEmpujon, melodiaSube } from '../../theory/dominantes.js'
import { chocan, comparaMelodia, frasePrestamo, melodiaCon } from '../../theory/prestamo.js'
import { useMotivo } from '../Motivo.jsx'
import TambienBaja from '../TambienBaja.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `tambienBaja` (R23, A4.3): el loop ya trae un acorde prestado y la melodía no se ha enterado. PUNTÚA.
 *  - objetivo { rondas: [{ idea, acordes, prestado: compás, mel: [nota] × 8, bien, explicacion }] }
 *  - con `sube: true` (A5.1): { acordes: ['C', ['Am', 'A7'], 'Dm', 'G'], mel, … }; las que chocan suben medio tono.
 * Se bajan solo las que chocan: las que ese acorde trae medio tono abajo (`chocan`).
 */
const avisos = (sube) => ({
  falta: ['Todavía choca.', `Las de oro: su acorde trae esa nota **más ${sube ? 'arriba' : 'abajo'}**.`],
  sobra: [`${sube ? 'Subiste' : 'Bajaste'} de más.`, 'Las de oro no chocaban. **Regrésalas**.'],
  ambas: ['Casi.', 'Revisa las de oro: **una sobra y otra falta**.'],
})
const NADA = Array(8).fill(false)

export default function TambienBajaEjercicio({ paso, ...visor }) {
  const { rondas, sube = false } = paso.objetivo
  const lasQueChocan = sube ? chocanArriba : chocan
  const [i, setI] = useState(0)
  const [abajo, setAbajo] = useState(NADA)
  const [oro, setOro] = useState([])
  const [va, setVa] = useState(null)
  const { idea, acordes, prestado, mel } = rondas[i]
  const frase = (x) => (sube ? fraseEmpujon({ acordes, mel: melodiaSube(mel, x) }) : frasePrestamo({ acordes, mel: melodiaCon(mel, x) }))
  const suena = useMotivo(frase(abajo), (_ms, _c, x) => setVa(Math.floor(x * 2)))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: abajo.some(Boolean),
    ayuda: `Toca una nota para ${sube ? 'subirla' : 'bajarla'}`,
    falla: (z) => {
      const f = comparaMelodia(lasQueChocan(z), abajo)
      setOro(f?.en ?? [])
      return f
    },
    aviso: (f) => [...avisos(sube)[f.que], true],
    respuesta: (res, z) => [res === 'bien' ? z.bien : lasQueChocan(z).filter(Boolean).length > 1 ? 'Eran estas.' : 'Era esta.', z.explicacion, true],
    resolver: (z) => {
      setOro([])
      setAbajo(lasQueChocan(z))
    },
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setAbajo(NADA)
      setOro([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-baja-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={idea} />
      <TambienBaja
        acordes={acordes}
        prestado={prestado}
        sube={sube}
        mel={mel}
        abajo={abajo}
        va={suena.sonando ? va : null}
        oro={oro}
        estado={resultado}
        onTocar={(k) => {
          const x = abajo.map((v, n) => (n === k ? !v : v))
          setAbajo(x)
          setOro((l) => l.filter((n) => n !== k))
          limpiar()
          if (!suena.sonando) suena.tocar(Math.floor(k / 2), false, frase(x))
        }}
      />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    </div>
  )
}
