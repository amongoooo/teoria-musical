import { useState } from 'react'
import { ACORDES, BPM_VAIVEN, COLORES, VAIVEN, escalaDe, fraseColor, lleva, nombresDe, notaColor } from '../../theory/colorModos.js'
import { midi, nombre } from '../../theory/notas.js'
import { colorDe, Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useMotivo } from '../Motivo.jsx'
import Pulsable from '../../ui/Pulsable.jsx'

/**
 * Paso `vaiven` (R21 «El vaivén», A4.2): la casa puesta, el bajo quieto en Do, y el segundo acorde que se elige. PUNTÚA: vale cualquiera que lleve la nota del color.
 *  - objetivo { rondas: [{ es: 'dorico', opciones: ['Fm', 'E♭', 'F', 'B♭'], explicacion }] }
 * Tras el primer error se ven las notas de cada acorde y un aro de oro en la tecla que falta.
 */
export default function VaivenEjercicio({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i, setI] = useState(0)
  const [otro, setOtro] = useState(null)
  const [malo, setMalo] = useState(null)
  const [va, setVa] = useState(null)
  const y = rondas[i]
  const casa = VAIVEN[y.es][0]
  const suena = useMotivo(fraseColor({ bpm: BPM_VAIVEN, acordes: otro ? [casa, otro] : [casa, casa] }), (_ms, c) => setVa(c))
  const { r, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: Boolean(otro),
    ayuda: 'Elige el segundo acorde',
    falla: (z) => (lleva(otro, z.es) ? null : (setMalo(otro), 'falta')),
    aviso: (_f, z) => [`${otro} no lleva ${notaColor(z.es)}.`, 'Busca la tecla **del aro de oro**.'],
    respuesta: (res, z) => [res === 'bien' ? '¡Se oye el modo!' : `Era ${VAIVEN[z.es][1]}.`, z.explicacion],
    resolver: (z) => setOtro(VAIVEN[z.es][1]),
    pasar: () => {
      suena.parar()
      setI((k) => k + 1)
      setOtro(null)
      setMalo(null)
    },
  })
  const ve = Boolean(resultado || aviso || malo)
  const enCasa = !suena.sonando || !otro ? !otro : va === 0
  const color = COLORES[y.es]
  const lado = (es, suyo) => `flex min-h-16 flex-1 flex-col items-center justify-center rounded-2xl border-2 transition-colors ${suena.sonando && es ? 'bg-sky-100' : 'bg-white'} ${suyo ?? 'border-zinc-200'}`
  return (
    <div className="flex flex-col gap-3" data-vaiven={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={`Haz que suene **${color.nombre.toLowerCase()}**: ${color.base} con **${notaColor(y.es)}**.`} />
      <div className="flex items-center gap-2">
        <div className={lado(enCasa)}>
          <b className="font-dato text-3xl font-medium">{casa}</b>
          <span className="text-sm text-zinc-600">la casa</span>
        </div>
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-zinc-500" aria-hidden>
          <path d="M4 10h21l-5-5M26 20H5l5 5" />
        </svg>
        <div className={lado(!enCasa, resultado === 'bien' ? 'border-bien' : resultado ? 'border-mal' : otro && otro === malo ? 'border-fijate' : otro ? null : 'border-dashed border-zinc-300')} data-otro={otro ?? ''}>
          <b className="font-dato text-3xl font-medium">{otro ?? '?'}</b>
          <span className="text-sm text-zinc-600">{ve && otro ? nombresDe(otro).join(' · ') : '\u00a0'}</span>
        </div>
      </div>
      <Teclas acorde={enCasa || !otro ? casa : otro} color={escalaDe(y.es)[color.g]} aro={ve && !resultado} sabe={ve} />
      <div className="grid grid-cols-4 gap-2" data-aire>
        {y.opciones.map((a) => (
          <Pulsable
            key={a}
            disabled={Boolean(resultado)}
            aria-pressed={otro === a}
            data-acorde-vaiven={a}
            onClick={() => {
              setOtro(a)
              limpiar()
              suena.empezar()
            }}
            className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 px-1 ${otro === a ? '' : 'border-zinc-200 bg-white text-zinc-900'} ${malo === a && otro !== a ? 'line-through opacity-60' : ''}`}
            style={otro === a ? { borderColor: colorDe(resultado, 'var(--color-armonia)'), backgroundColor: 'var(--color-armonia-suave)', color: 'var(--color-armonia-tinta)' } : undefined}
          >
            <span className="font-dato text-xl font-medium">{a}</span>
            {ve && <span className="text-xs font-medium text-zinc-600">{nombresDe(a).join(' ')}</span>}
          </Pulsable>
        ))}
      </div>
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    </div>
  )
}

const TW = 49
const BLANCAS = [0, 2, 4, 5, 7, 9, 11]
const NEGRAS = { 1: 1, 3: 2, 6: 4, 8: 5, 10: 6 }
/** Una octava con lo que suena; la nota del color, en oro. `aro`: dónde está, si el acorde no la lleva. */
function Teclas({ acorde, color, aro, sabe }) {
  const suya = Object.fromEntries(ACORDES[acorde].map((n) => [midi(n) - 60, nombre(n, { octava: false })]))
  const relleno = (s, nada) => (!(s in suya) ? nada : s === color ? 'var(--color-fijate)' : 'var(--color-armonia-relleno)')
  const cx = (s) => (s in NEGRAS ? NEGRAS[s] * TW : BLANCAS.indexOf(s) * TW + TW / 2)
  return (
    <svg viewBox="0 0 343 92" className="tema-claro block w-full rounded-xl" role="img" aria-label={`Suena ${Object.values(suya).join(', ')}`} data-teclas={Object.keys(suya).join()}>
      <rect width={343} height={92} style={{ fill: 'var(--color-zinc-300)' }} />
      {BLANCAS.map((s, k) => (
        <rect key={s} x={k * TW + 1} y={1} width={TW - 2} height={90} rx={6} style={{ fill: relleno(s, 'var(--color-white)'), transition: 'fill .12s' }} />
      ))}
      {Object.keys(NEGRAS).map(Number).map((s) => (
        <rect key={s} x={cx(s) - 16} y={0} width={32} height={55} rx={5} style={{ fill: relleno(s, 'var(--color-zinc-800)'), transition: 'fill .12s' }} />
      ))}
      {aro && !(color in suya) && <rect x={cx(color) - (color in NEGRAS ? 14 : 21)} y={color in NEGRAS ? 3 : 60} width={color in NEGRAS ? 28 : 42} height={color in NEGRAS ? 49 : 28} rx={6} fill="none" strokeWidth={3.5} style={{ stroke: 'var(--color-fijate)' }} data-aro={sabe} />}
      {Object.entries(suya).map(([s, n]) => (
        <text key={s} x={cx(Number(s))} y={s in NEGRAS ? 45 : 82} textAnchor="middle" style={{ fill: Number(s) === color ? 'var(--color-negro)' : 'var(--color-blanco)', fontSize: 14, fontWeight: 700 }}>
          {n}
        </text>
      ))}
    </svg>
  )
}
