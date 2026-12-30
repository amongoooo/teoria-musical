import { useRef, useState } from 'react'
import { FILAS_MAPA, HUECOS, LLENA, SUYAS, callaEn, conFuerza, cualDe, hechas, patronDe } from '../theory/cancionCaja.js'
import { caeEn } from '../theory/cancionesCaja.js'
import { NOMBRE, antesDe } from '../theory/forma.js'
import Pulsable from '../ui/Pulsable.jsx'
import LasCapas from './LasCapas.jsx'
import NotasCaja from './NotasCaja.jsx'
import EscaleraMapa, { ControlesMapa } from './EscaleraMapa.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'

/** LAS PARTES de tu canción (P5.1), arriba de los pasos: tocar una la enseña; una con «+» empieza como copia de la que se ve. */
export function FilaPartes({ partes, onVer, onNueva }) {
  const hay = hechas(partes)
  const cual = cualDe(partes)
  return (
    <div className="grid grid-cols-4 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Partes" data-partes={hay.join('')}>
      {SUYAS.map((p) => {
        const esta = hay.includes(p)
        return (
          <Pulsable
            key={p}
            data-parte={p}
            aria-pressed={esta ? p === cual : undefined}
            aria-label={esta ? undefined : `Agregar ${NOMBRE[p].toLowerCase()}`}
            onClick={() => (esta ? onVer(p) : onNueva(p))}
            className={`min-h-11 rounded-xl text-base font-semibold transition-colors duration-200 ${p === cual ? 'bg-white text-zinc-900 shadow-sm' : esta ? 'text-zinc-700' : 'text-zinc-500'}`}
          >
            {esta ? '' : '+'}
            {NOMBRE[p]}
          </Pulsable>
        )
      })}
    </div>
  )
}

const OPCIONES_HUECO = HUECOS.map((h) => [h, ['Sin hueco', '1 tiempo', '2 tiempos'][h], `hueco-${h}`])

/** LA FUERZA de cada bloque (P5.2) sobre el mapa: pasar el dedo la dibuja, como el arco de la lección. En su orilla, el hueco. */
function TiraFuerza({ mapa, ancho, onPoner }) {
  const jala = useRef(false)
  const pc = (x) => `${(100 * x) / ancho}%`
  const dedo = (e) => {
    const c = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - c.left) / c.width) * ancho
    const i = mapa.findIndex(([, n], j) => x < antesDe(mapa, j) + n)
    const alto = Math.max(1, Math.min(LLENA, Math.ceil(((c.bottom - e.clientY) / c.height) * LLENA)))
    if (i >= 0 && x >= 0 && (mapa[i][2] ?? LLENA) !== alto) onPoner(i, alto)
  }
  const suelta = () => (jala.current = false)
  return (
    <div
      className="relative h-20 cursor-pointer touch-none select-none rounded-md bg-zinc-100"
      data-fuerza={mapa.map((x) => x[2] ?? LLENA).join('')}
      onPointerDown={(e) => {
        jala.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        dedo(e)
      }}
      onPointerMove={(e) => jala.current && dedo(e)}
      onPointerUp={suelta}
      onPointerCancel={suelta}
    >
      {mapa.map(([p, n, alto = LLENA, hueco = 0], i) => (
        <span
          key={i}
          role="slider"
          tabIndex={0}
          aria-label={`Fuerza: ${NOMBRE[p].toLowerCase()}, ${i + 1} de ${mapa.length}`}
          aria-valuemin={1}
          aria-valuemax={LLENA}
          aria-valuenow={alto}
          onKeyDown={(e) => {
            const va = alto + ({ ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key] ?? 0)
            if (va === alto) return
            e.preventDefault()
            if (va >= 1 && va <= LLENA) onPoner(i, va)
          }}
          className="absolute bottom-0 ml-px rounded-t-[3px] border-t-4 border-produccion transition-[height,width] duration-150"
          style={{ left: pc(antesDe(mapa, i)), width: `calc(${pc(n)} - ${2 + hueco * 4}px)`, height: pcAlto(alto), background: 'color-mix(in srgb, var(--color-produccion) 22%, transparent)' }}
        />
      ))}
    </div>
  )
}
const pcAlto = (alto) => `${(100 * alto) / LLENA}%`

/**
 * TU CANCIÓN bajo los pasos: el orden de las partes, lo que dura cada una y play para toda.
 *  - partes · bpm · linea: ref de lo que suena · sonando (la canción) · onTocar(bloque, compás) · onParar · onVer(p) · onMapa(mapa)
 *  - notas: null, o { lista, donde(): el compás que suena, onCambio(notas) } (P5.5)
 *  - fuerza: con la fuerza y el hueco de cada bloque (P5.2)
 */
export function MapaCaja({ partes, bpm, linea, sonando, onTocar, onParar, onVer, onMapa, fuerza = false, notas = null }) {
  const { mapa } = partes
  const [elegida, setCual] = useState(0)
  const cual = Math.min(elegida, mapa.length - 1)
  const antes = (i) => mapa.slice(0, i).reduce((s, [, n]) => s + n, 0)
  const filas = FILAS_MAPA.filter((p) => hechas(partes).includes(p))
  return (
    <section className="flex flex-col gap-2" aria-label="Tu canción" data-cancion-caja={sonando ? 'sonando' : 'quieta'}>
      <EscaleraMapa
        mapa={mapa}
        cual={cual}
        filas={filas}
        bpm={bpm}
        linea={linea}
        notas={notas?.lista?.map((n) => ({ x: caeEn(n, partes) / 4, lista: n.lista }))}
        arriba={
          fuerza
            ? {
                nombre: 'Fuerza',
                pinta: (ancho) => (
                  <TiraFuerza
                    mapa={mapa}
                    ancho={ancho}
                    onPoner={(i, alto) => {
                      setCual(i)
                      onMapa(conFuerza(mapa, i, { alto }))
                    }}
                  />
                ),
              }
            : null
        }
        onElegir={(i) => {
          setCual(i)
          if (sonando) onTocar(antes(i))
          else onVer(mapa[i][0])
        }}
      />
      <ControlesMapa
        mapa={mapa}
        cual={cual}
        filas={filas}
        junto={notas && <NotasCaja {...notas} partes={partes} bpm={bpm} sonando={sonando} onTocar={onTocar} />}
        sonando={sonando}
        onPlay={() => (sonando ? onParar() : onTocar(antes(cual)))}
        onCambio={(m, i) => {
          setCual(i)
          onMapa(m)
        }}
      />
      {fuerza && <Segmentado nombre="Se calla al final" opciones={OPCIONES_HUECO} columnas={3} elegido={mapa[cual][3] ?? 0} onElegir={(hueco) => onMapa(conFuerza(mapa, cual, { hueco }))} />}
    </section>
  )
}

/**
 * QUIÉN TOCA (P5.3), bajo el mapa: tus sonidos, tu voz y tu hook en cada parte. Callar a uno no borra sus pasos.
 *  - datos: { patron, partes } de la Caja · filas: [{ id, nombre }] · va: la parte que suena, o null · onCambio(p, id) · onParte(p)
 */
export function QuienToca({ datos, filas, va, onCambio, onParte }) {
  const { partes } = datos
  const hay = hechas(partes)
  const tiene = (p, id) => id === 'voz' || id === 'hook' || patronDe(datos, p)[id]?.length > 0
  const suyas = filas.filter(({ id }) => hay.some((p) => tiene(p, id)))
  if (!suyas.length) return null
  return (
    <section className="flex flex-col gap-2" aria-label="Quién toca" data-quien-toca>
      <h2 className="font-titulo text-xl font-bold text-zinc-900">Quién toca</h2>
      <LasCapas
        partes={hay}
        filas={suyas}
        quien={hay.map((p) => suyas.map((f) => f.id).filter((id) => tiene(p, id) && !callaEn(partes, p, id)))}
        nada={(c, id) => !tiene(hay[c], id)}
        va={va === null ? null : hay.indexOf(va)}
        onParte={(c) => onParte(hay[c])}
        onCasilla={(c, id) => onCambio(hay[c], id)}
      />
    </section>
  )
}
