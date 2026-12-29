import { useState } from 'react'
import { compases } from '../theory/cancionCaja.js'
import { LARGO_NOMBRE, MAX_CANCIONES, nombreLibre } from '../theory/cancionesCaja.js'
import { reloj } from '../theory/forma.js'
import { Carpeta, Cerrar, Mas } from '../ui/Iconos.jsx'
import Hoja from '../ui/Hoja.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import Silueta from './Silueta.jsx'

/** TUS CANCIONES en la Caja de ritmos (P5.5): el botón con la de ahora, arriba. */
export function BotonCanciones({ actual, suya, cuantas, onClick }) {
  return (
    <Pulsable onClick={onClick} data-tus-canciones={cuantas} className="flex min-h-12 w-full items-center gap-2.5 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-left text-base font-semibold text-zinc-800">
      <Carpeta className="size-5 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{actual.nombre ?? (suya ? 'Sin guardar' : 'Tus canciones')}</span>
      {cuantas > 0 && (
        <span className="font-dato text-sm font-medium tabular-nums text-zinc-600" aria-label={`${cuantas} de ${MAX_CANCIONES} canciones`}>
          {cuantas}/{MAX_CANCIONES}
        </span>
      )}
    </Pulsable>
  )
}

/**
 * La hoja: ponerle nombre a la de ahora, empezar otra, copiarla, y abrir o borrar cualquiera. Lo guardado se guarda solo.
 *  - actual · suya: ¿ya hiciste algo en ella? · mias: las guardadas, con la de ahora al día
 *  - onNombre(nombre): guarda la de ahora o la renombra · onNueva · onCopia · onAbrir(id) · onBorrar(id)
 */
export default function CancionesCaja({ abierta, onCerrar, ...datos }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tus canciones">
      {abierta && <Lista {...datos} />}
    </Hoja>
  )
}

const BOTON = 'flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-zinc-200 bg-white px-2 text-base font-semibold text-zinc-800 disabled:text-zinc-400'

function Lista({ actual, suya, mias, onNombre, onNueva, onCopia, onAbrir, onBorrar }) {
  const guardada = Boolean(actual.id)
  const llena = mias.length >= MAX_CANCIONES
  const [nombre, setNombre] = useState(actual.nombre ?? nombreLibre(mias))
  const [seguro, setSeguro] = useState(null) // la que pide un segundo toque: un id, o 'nueva'
  // Sin guardar y sin lugar para guardarla sola: dejarla la pierde.
  const sePierde = !guardada && suya && llena
  const dejar = (cual, hacer) => (sePierde && seguro !== cual ? setSeguro(cual) : hacer())
  const limpio = nombre.trim()
  return (
    <div className="flex flex-col gap-4" data-lista-canciones={mias.length}>
      <h2 className="pr-14 font-titulo text-2xl font-bold tracking-tight">Tus canciones</h2>
      {(guardada || suya) && (
        <form
          className="grid grid-cols-[1fr_auto] gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!limpio || (!guardada && llena)) return
            onNombre(limpio)
            document.activeElement?.blur()
          }}
        >
          <input
            value={nombre}
            maxLength={LARGO_NOMBRE}
            onChange={(e) => {
              setNombre(e.target.value)
              if (guardada && e.target.value.trim()) onNombre(e.target.value.trim())
            }}
            aria-label="Nombre de esta canción"
            autoComplete="off"
            data-nombre-cancion
            className={`min-h-13 min-w-0 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900 ${guardada ? 'col-span-2' : ''}`}
          />
          {!guardada && (
            <Pulsable type="submit" disabled={!limpio || llena} data-guardar-cancion className="min-h-13 rounded-2xl bg-zinc-900 px-5 text-lg font-semibold text-white disabled:opacity-40">
              Guardar
            </Pulsable>
          )}
        </form>
      )}
      <div className={`grid gap-2 ${guardada ? 'grid-cols-2' : ''}`}>
        <Pulsable onClick={() => dejar('nueva', onNueva)} data-nueva-cancion={seguro === 'nueva' ? 'seguro' : ''} className={seguro === 'nueva' ? `${BOTON} text-mal-tinta` : BOTON}>
          {seguro !== 'nueva' && <Mas className="size-5" />}
          {seguro === 'nueva' ? '¿Perder la de ahora?' : 'Nueva'}
        </Pulsable>
        {guardada && (
          <Pulsable onClick={onCopia} disabled={llena} data-copiar-cancion className={BOTON}>
            Hacer copia
          </Pulsable>
        )}
      </div>
      {llena && <p className="text-base text-zinc-600">Ya tienes {MAX_CANCIONES}. Borra una para guardar otra.</p>}
      {mias.length > 0 && (
        <ul className="flex flex-col gap-2">
          {mias.map((c) => {
            const esta = c.id === actual.id
            const pide = seguro === c.id
            const borra = seguro === `borrar ${c.id}`
            const pendientes = c.notas?.filter((n) => !n.lista).length
            return (
              <li key={c.id} className={`flex items-center gap-1 rounded-2xl border-2 pr-1 ${esta ? 'border-zinc-900 bg-zinc-100' : 'border-zinc-200 bg-white'}`} data-cancion={c.id}>
                <Pulsable onClick={() => dejar(c.id, () => onAbrir(c.id))} aria-pressed={esta} data-abrir-cancion className="flex min-h-15 min-w-0 flex-1 items-center gap-3 py-1.5 pl-3 text-left">
                  <span className="w-16 shrink-0" aria-hidden>
                    <Silueta mapa={c.partes?.mapa ?? 'V'} alto={32} />
                  </span>
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className={`truncate text-base font-semibold ${pide ? 'text-mal-tinta' : 'text-zinc-900'}`}>{pide ? '¿Perder la de ahora?' : c.nombre}</span>
                    <span className="truncate text-sm text-zinc-600">
                      <span className="font-dato tabular-nums">{c.bpm}</span> BPM
                      {c.partes && <span className="font-dato tabular-nums"> · {reloj((compases(c.partes) * 240) / c.bpm)}</span>}
                      {pendientes > 0 && ` · ${pendientes} ${pendientes === 1 ? 'nota' : 'notas'}`}
                    </span>
                  </span>
                </Pulsable>
                <Pulsable
                  onClick={() => (borra ? onBorrar(c.id) : setSeguro(`borrar ${c.id}`))}
                  onBlur={() => setSeguro(null)}
                  aria-label={borra ? undefined : `Borrar ${c.nombre}`}
                  data-borrar-cancion={borra ? 'seguro' : ''}
                  className={`grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full text-base font-semibold ${borra ? 'bg-mal-suave px-4 text-mal-tinta' : 'text-zinc-600'}`}
                >
                  {borra ? '¿Borrarla?' : <Cerrar className="size-5" />}
                </Pulsable>
              </li>
            )
          })}
        </ul>
      )}
      <p className="text-base text-zinc-500">{guardada ? 'Lo que cambies se guarda solo, en este dispositivo.' : 'Se quedan en este dispositivo.'}</p>
    </div>
  )
}
