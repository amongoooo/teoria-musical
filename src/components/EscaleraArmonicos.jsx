import { useEffect, useMemo, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { reproducir } from '../audio/sonido.js'
import { NOTAS_ARMONICO, SEMITONOS_ARMONICO, altoArmonico, armonicos, color as efectoColor, tonos } from '../theory/color.js'
import { recetaDe } from '../theory/ondas.js'
import { esNegra } from '../theory/pianoRespuesta.js'
import { claro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import Perilla from './Perilla.jsx'

/**
 * LA ESCALERA DE ARMÓNICOS (L18, P2.9; paso `texto` con `armonicos: true`): un Do puro y las notas que le agrega la
 * saturación según el Drive. Cada barra es un botón que suena SOLO, con su nota escrita y su tecla en el teclado.
 * Con `receta: 'sierra'` (P3.1, `armonicos: 'sierra'`), sin Drive: los armónicos de esa onda, uno por uno o todos juntos.
 */
const DO = 261.63 // Do4
const DESDE = 60
const HASTA = 96
/** Debajo de esta altura el armónico no se oye: la barra queda en su puntito. */
const SE_OYE = 0.04

export default function EscaleraArmonicos({ color, receta = null }) {
  const [drive, setDrive] = useState(0.55)
  const [sonando, setSonando] = useState(null) // número de armónico | 'limpio' | 'saturado'
  const niveles = useMemo(() => (receta ? recetaDe({ forma: receta }).slice(0, 8) : armonicos(efectoColor({ forma: 'tubo', cantidad: drive }))), [drive, receta])
  useEffect(() => () => pararProgramado(), [])

  const tocar = (id) => {
    if (sonando === id) return pararProgramado()
    const parciales = id === 'saturado' ? niveles.map((nivel, i) => ({ n: i + 1, nivel })) : [{ n: id === 'limpio' ? 1 : id, nivel: 1 }]
    // Primero el sonido (al empezar avisa al de antes que paró) y luego la luz de este.
    reproducir(tonos(DO, parciales), { alParar: () => setSonando((s) => (s === id ? null : s)) })
    setSonando(id)
  }
  const luz = (n) => sonando === n || sonando === 'saturado' || (sonando === 'limpio' && n === 1)

  return (
    <section className="flex flex-col gap-3" data-escalera-armonicos>
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
        {!receta && (
          <div className="flex justify-center">
            <Perilla id="cantidad" etiqueta="Drive" valor={drive} texto={`${Math.round(drive * 100)} %`} paso={0.05} onCambio={setDrive} color={color} />
          </div>
        )}
        <div className="grid grid-cols-8 gap-1">
          {niveles.map((a, i) => {
            const n = i + 1
            const alto = altoArmonico(a)
            const suena = alto > SE_OYE
            return (
              <Pulsable
                key={n}
                onClick={() => suena && tocar(n)}
                disabled={!suena}
                data-armonico={n}
                data-alto={alto.toFixed(2)}
                aria-label={`Armónico ${n}: ${NOTAS_ARMONICO[i]}`}
                aria-pressed={sonando === n}
                className={`flex h-44 flex-col items-center justify-end gap-1 rounded-xl pb-1.5 transition-colors duration-150 ${luz(n) && suena ? 'bg-sky-50 ring-2 ring-sky-300' : 'bg-zinc-50'}`}
              >
                <span
                  className="w-3/5 rounded-md"
                  style={{
                    height: `${Math.max(3, alto * 104)}px`,
                    background: !suena ? 'var(--color-zinc-300)' : n === 1 ? 'var(--color-zinc-900)' : luz(n) ? tinta(color) : color,
                    transition: 'height 150ms, background-color 150ms',
                  }}
                />
                <span className={`text-sm font-bold ${suena ? 'text-zinc-900' : 'text-zinc-500'}`}>{NOTAS_ARMONICO[i]}</span>
                <span className="font-dato text-xs text-zinc-500">{n}</span>
              </Pulsable>
            )
          })}
        </div>
        <Teclado encendidas={niveles.flatMap((a, i) => (altoArmonico(a) > SE_OYE ? [DESDE + SEMITONOS_ARMONICO[i]] : []))} luz={(m) => SEMITONOS_ARMONICO.some((s, i) => DESDE + s === m && luz(i + 1))} color={color} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          ['limpio', receta ? 'Solo la nota' : 'Limpio'],
          ['saturado', receta ? 'Todos juntos' : 'Saturado'],
        ].map(([id, nombre]) => (
          <Pulsable
            key={id}
            onClick={() => tocar(id)}
            data-tocar-tono={id}
            aria-pressed={sonando === id}
            className={`flex min-h-12 items-center gap-2 rounded-2xl border px-2 text-base font-semibold transition-colors duration-200 ${
              sonando === id ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
            }`}
          >
            <IconoPlay sonando={sonando === id} />
            {nombre}
          </Pulsable>
        ))}
      </div>
    </section>
  )
}

/** Tres octavas de teclado: qué tecla es cada armónico (siempre en claro, como el mini piano de la respuesta). */
function Teclado({ encendidas, luz, color }) {
  const B = 14
  const blancas = []
  for (let m = DESDE; m <= HASTA; m++) if (!esNegra(m)) blancas.push(m)
  const tecla = (m) => {
    const negra = esNegra(m)
    const x = negra ? blancas.indexOf(m - 1) * B + B - 4 : blancas.indexOf(m) * B
    const on = encendidas.includes(m)
    const fill = on ? (luz(m) ? 'var(--color-sky-500)' : m === DESDE ? 'var(--color-zinc-900)' : color) : negra ? 'var(--color-zinc-700)' : 'var(--color-blanco)'
    return <rect key={m} x={x + (negra ? 0 : 0.5)} y="0" width={negra ? 8 : B - 1} height={negra ? 22 : 36} rx="2" style={{ fill, stroke: negra ? 'none' : 'var(--color-zinc-300)', strokeWidth: 1, transition: 'fill 150ms' }} />
  }
  const negras = []
  for (let m = DESDE; m <= HASTA; m++) if (esNegra(m)) negras.push(m)
  return (
    <div className="tema-claro overflow-hidden rounded-xl border border-zinc-300" style={{ background: claro(color) }} aria-hidden>
      <svg viewBox={`0 0 ${blancas.length * B} 36`} className="block h-auto w-full">
        {blancas.map(tecla)}
        {negras.map(tecla)}
      </svg>
    </div>
  )
}
