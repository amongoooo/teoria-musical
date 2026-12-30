import { useRef, useState } from 'react'
import { DURA, aTempo, fraseEscena, modoDe, segundosCompas, ultimoCompas } from '../theory/cine.js'
import { PERSONA } from './ElMundo.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'
import { useMotivo } from './Motivo.jsx'

// «La escena» (R27, A4.5): alguien camina hacia una puerta que se abre en un segundo exacto, y los compases van debajo, a la misma escala.
const ANCHO = 343
const equis = (s) => (s / DURA) * ANCHO

/** Suena la escena una vez; `seg` = en qué segundo va. */
export function useEscena(escena, alAcabar) {
  const [seg, setSeg] = useState(0)
  const compas = segundosCompas(escena.bpm)
  const suena = useMotivo(fraseEscena(escena), (_ms, _c, donde) => setSeg(Math.min(DURA, donde * compas)), alAcabar)
  const tocar = (nueva) => suena.tocar(0, DURA / segundosCompas((nueva ?? escena).bpm), nueva && fraseEscena(nueva))
  return { ...suena, seg: suena.sonando ? seg : 0, tocar, alternar: () => (suena.sonando ? suena.parar() : tocar()) }
}

const DETRAS = {
  jardin: (
    <>
      <path fill="var(--color-celeste)" d="M272 50h46v72h-46Z" />
      <circle cx="304" cy="66" r="7" fill="var(--color-dia)" />
      <path fill="var(--color-turquesa)" d="M272 100q12-12 24-3t22-5v30h-46Z" />
      <circle cx="284" cy="106" r="3" fill="var(--color-rosa)" />
      <circle cx="305" cy="110" r="3" fill="var(--color-blanco)" />
    </>
  ),
  ojos: (
    <>
      <path fill="black" d="M272 50h46v72h-46Z" />
      <path fill="var(--color-rojo)" d="M281 78l12 4-10 4ZM309 78l-12 4 10 4Z" />
    </>
  ),
  salida: (
    <>
      <path fill="var(--color-dia)" d="M272 50h46v72h-46Z" />
      <path fill="var(--color-naranja)" d="M272 106h46v16h-46Z" />
      <circle cx="295" cy="105" r="12" fill="var(--color-blanco)" />
    </>
  ),
}

/** El pasillo. `t`: cuándo se abre la puerta; con `cerrada`, la persona ya llegó y no se abre. */
export function Pasillo({ seg = 0, t = 1, hay = 'jardin', camina = false, cerrada = false }) {
  const f = cerrada ? 1 : Math.min(1, seg / t)
  const abre = cerrada ? 0 : Math.max(0, Math.min(1, (seg - t) / 0.35))
  const salto = camina && f < 1 ? Math.abs(Math.sin(seg * 7)) * 3 : 0
  return (
    <svg viewBox={`0 0 ${ANCHO} 150`} className="block h-auto w-full rounded-3xl" role="img" aria-label={cerrada ? 'Alguien frente a una puerta cerrada' : abre ? 'La puerta se abrió' : 'Alguien camina hacia una puerta'} data-pasillo={abre ? 'abierta' : 'cerrada'}>
      <rect width={ANCHO} height="150" fill="var(--color-negro)" />
      <rect width={ANCHO} height="122" fill="var(--color-pizarra)" opacity="0.45" />
      <path d="M71 26 104 122H38ZM171 26l33 96H138Z" fill="var(--color-dia)" opacity="0.14" />
      <path d="M70 0h2v26h-2ZM170 0h2v26h-2Z" fill="var(--color-negro)" />
      <g style={{ opacity: abre }}>{DETRAS[hay]}</g>
      <rect x="272" y="50" width={46 * (1 - 0.86 * abre)} height="72" fill="var(--color-tierra)" />
      <path d="M270 122V48h50v74" fill="none" stroke="var(--color-fijate)" strokeWidth="4" />
      <g transform={`translate(${24 + 224 * f} ${122 - salto})`} fill="var(--color-blanco)">
        {PERSONA}
      </g>
    </svg>
  )
}

/**
 * Los compases sobre los segundos. Arrastrar los estira (la raya que agarras sigue al dedo) y tocar uno pone ahí el cambio.
 * `estado`: null | 'oro' | 'bien' | 'rojo' (el compás del cambio) · sin `onTempo`, solo se ve.
 */
export function Cinta({ escena, t, seg = 0, sonando = false, estado = null, onTempo, onCompas }) {
  const { bpm, en, va, viene } = escena
  const largo = segundosCompas(bpm)
  const mano = useRef(null)
  const caja = Array.from({ length: Math.ceil(DURA / largo - 0.004) }, (_, c) => c)
  const relleno = { oro: 'var(--color-fijate)', bien: 'var(--color-bien-relleno)', rojo: 'var(--color-mal-relleno)' }[estado] ?? 'var(--color-armonia-relleno)'
  const px = equis(t)
  return (
    <svg
      viewBox={`0 0 ${ANCHO} 92`}
      className={`block h-auto w-full touch-pan-y select-none ${onTempo ? 'cursor-ew-resize' : ''}`}
      aria-hidden="true"
      data-cinta={`${bpm}/${en}`}
      data-estado={estado ?? ''}
      onPointerDown={(e) => {
        if (!onTempo) return
        const b = e.currentTarget.getBoundingClientRect()
        mano.current = { x: e.clientX, s: Math.max(0.6, ((e.clientX - b.left) / b.width) * DURA), k: DURA / b.width, bpm, si: false }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const m = mano.current
        if (!m) return
        const d = e.clientX - m.x
        if (Math.abs(d) > 5) m.si = true
        if (m.si) onTempo(aTempo((m.bpm * m.s) / Math.max(0.4, m.s + d * m.k)))
      }}
      onPointerUp={() => {
        const m = mano.current
        mano.current = null
        if (!m || m.si) return
        const c = Math.floor(m.s / largo)
        if (c >= 1 && c <= ultimoCompas(bpm)) onCompas(c)
      }}
      onPointerCancel={() => {
        mano.current = null
      }}
    >
      {caja.map((c) => {
        const x0 = equis(c * largo)
        const w = Math.min(ANCHO, equis((c + 1) * largo)) - x0
        const nuevo = c >= en
        const este = c === en
        return (
          <g key={c}>
            <rect x={x0 + 1.5} y="30" width={Math.max(0, w - 3)} height="40" rx="9" fill={este ? relleno : nuevo ? 'var(--color-armonia-relleno)' : 'var(--color-zinc-200)'} />
            {w > 24 && (
              <text x={x0 + w / 2} y="55" textAnchor="middle" className="font-dato text-[15px] font-medium" fill={este && estado === 'oro' ? 'var(--color-negro)' : nuevo ? 'var(--color-blanco)' : 'var(--color-zinc-900)'}>
                {c + 1}
              </text>
            )}
          </g>
        )
      })}
      <path d={`M${px} 24V76`} stroke="var(--color-zinc-900)" strokeWidth="2.5" />
      <rect x={px - 32} y="2" width="64" height="22" rx="11" fill="var(--color-zinc-900)" />
      <text x={px} y="17.5" textAnchor="middle" className="text-[13px] font-semibold" fill="var(--color-white)">
        se abre
      </text>
      <text x="4" y="88" className="text-[13px]" fill="var(--color-zinc-600)">
        {modoDe(va).nombre}
      </text>
      <text x={ANCHO - 4} y="88" textAnchor="end" className="text-[13px] font-semibold" fill="var(--color-armonia-tinta)">
        {modoDe(viene).nombre}
      </text>
      {sonando && <rect x={equis(seg) - 1.5} y="26" width="3" height="48" rx="1.5" fill="var(--color-sky-500)" />}
    </svg>
  )
}

/** En un paso `texto` con `escena: { t, hay, va, viene, bpm, versiones: [[nombre, compás]] }`: la misma escena con el cambio en otro lugar. */
export function EscenaSuena({ t, hay, va, viene, bpm, versiones }) {
  const [k, setK] = useState(0)
  const de = (i) => ({ bpm, va, viene, en: versiones[i][1] })
  const suena = useEscena(de(k))
  return (
    <div className="flex flex-col gap-3" data-escena-suena={versiones[k][0]}>
      <Pasillo seg={suena.seg} t={t} hay={hay} camina={suena.sonando} />
      <Cinta escena={de(k)} t={t} seg={suena.seg} sonando={suena.sonando} />
      <Segmentado
        nombre="Cuándo cambia"
        columnas={versiones.length}
        opciones={versiones.map(([nombre], i) => [i, nombre, `v${i}`])}
        elegido={k}
        onElegir={(i) => {
          setK(i)
          suena.tocar(de(i))
        }}
      />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    </div>
  )
}
