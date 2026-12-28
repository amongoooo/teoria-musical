import { useRef } from 'react'
import { AGUDO, BAJO, ESTORBOS, GRAVE, PASOS, QUIETAS, VOZ, cabe, choca, notasDe } from '../theory/hueco.js'
import Pulsable from '../ui/Pulsable.jsx'

const ALTO = 240
const y = (m) => ((AGUDO - m) / (AGUDO - GRAVE)) * 100

/**
 * EL HUECO (S65, P5.3): todas las notas en un dibujo, agudas arriba y graves abajo. Lo que estorba (coral) se arrastra de octava o de lugar; lo que
 * se encima, en oro. x = { que, oct, mov } · onMover(x) (sin él, no se mueve) · soloLado: sin cambiar de octava · estado: 'bien' | 'rojo'
 */
export default function ElHueco({ x, onMover, soloLado = false, estado = null, linea }) {
  const jala = useRef(null)
  const mias = notasDe(x)
  const gira = Boolean(ESTORBOS[x.que].gira)
  const con = (cambio) => {
    const nuevo = { ...x, ...cambio }
    return (nuevo.oct !== x.oct && !cabe(nuevo)) || (nuevo.oct === x.oct && nuevo.mov === x.mov) ? null : nuevo
  }
  const nota = ([p, d, m], i, clase) => (
    <span
      key={`${clase}${i}`}
      className={`pointer-events-none absolute h-2.5 rounded-full ${clase}`}
      style={{ left: `calc(${(100 * p) / PASOS}% + 1px)`, width: `calc(${(100 * d) / PASOS}% - 2px)`, top: `calc(${y(m)}% - 5px)` }}
    />
  )
  const color = estado === 'bien' ? 'bg-bien-relleno' : estado === 'rojo' ? 'bg-mal-relleno' : 'bg-produccion-relleno'
  const botones = [
    ...(soloLado ? [] : [['Más grave', { oct: x.oct - 1 }], ['Más agudo', { oct: x.oct + 1 }]]),
    ...(gira ? [['Antes', { mov: x.mov - 1 }], ['Después', { mov: x.mov + 1 }]] : []),
  ]
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2" data-el-hueco={`${x.oct}:${((x.mov % 16) + 16) % 16}`}>
      <div
        className={`relative overflow-hidden rounded-3xl border border-zinc-200 bg-white select-none ${onMover ? 'cursor-grab' : ''}`}
        style={{ height: ALTO, touchAction: onMover ? 'none' : undefined }}
        data-aire
        onPointerDown={(e) => {
          if (!onMover) return
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = { x: e.clientX, y: e.clientY, oct: x.oct, mov: x.mov }
        }}
        onPointerMove={(e) => {
          const j = jala.current
          if (!j || !onMover) return
          const nuevo = con({
            oct: soloLado ? x.oct : j.oct + Math.round((j.y - e.clientY) / ((12 * ALTO) / (AGUDO - GRAVE))),
            mov: gira ? j.mov + Math.round((e.clientX - j.x) / (e.currentTarget.clientWidth / PASOS)) : x.mov,
          })
          if (nuevo) onMover(nuevo)
        }}
        onPointerUp={() => (jala.current = null)}
        onPointerCancel={() => (jala.current = null)}
      >
        <span className="absolute inset-y-0 left-1/2 border-l border-zinc-200" />
        {[['Voz', 80], ['Bajo', 39]].map(([t, m]) => (
          <span key={t} className="pointer-events-none absolute left-2 text-sm font-semibold text-zinc-600" style={{ top: `calc(${y(m)}% - 10px)` }}>
            {t}
          </span>
        ))}
        {[...VOZ, ...BAJO].map((n, i) => nota(n, i, choca(n, mias) ? 'bg-fijate' : 'bg-zinc-400'))}
        {mias.map((n, i) => nota(n, i, choca(n, QUIETAS) ? 'bg-fijate ring-2 ring-produccion' : color))}
        <span ref={linea} className="pointer-events-none absolute inset-y-0 w-0.5 rounded-full bg-sky-500 opacity-0" />
      </div>
      {onMover && (
        <div className="grid grid-cols-2 gap-2">
          {botones.map(([texto, cambio]) => {
            const nuevo = con(cambio)
            return (
              <Pulsable
                key={texto}
                disabled={!nuevo}
                onClick={() => onMover(nuevo)}
                className="min-h-11 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800 disabled:opacity-40"
              >
                {texto}
              </Pulsable>
            )
          })}
        </div>
      )}
    </div>
  )
}
