import { useState } from 'react'
import Hoja from '../ui/Hoja.jsx'
import Pulsable from '../ui/Pulsable.jsx'

/** Guardar con nombre; si ya es tuyo, también cambiarlo, renombrarlo o borrarlo. `que`: 'sonido' (Sintetizador) o 'corte' (Cortadora). */
export default function HojaGuardar({ abierta, onCerrar, ...datos }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta={`Guardar ${datos.que}`}>
      {abierta && <FormaGuardar {...datos} />}
    </Hoja>
  )
}

function FormaGuardar({ que, maximo, actual, mios, onGuardar, onBorrar }) {
  const mio = mios.some((m) => m.id === actual.id)
  const numero = () => {
    let n = 1
    while (mios.some((m) => m.nombre === `Mi ${que} ${n}`)) n++
    return n
  }
  const [nombreNuevo, setNombre] = useState(() => (mio ? actual.nombre : `Mi ${que} ${numero()}`))
  const [seguro, setSeguro] = useState(false)
  const limpio = nombreNuevo.trim()
  const lleno = mios.length >= maximo
  const nuevo = () => onGuardar(`mio-${Date.now().toString(36)}`, limpio)
  return (
    <form
      className="flex flex-col gap-4"
      data-forma-guardar
      onSubmit={(e) => {
        e.preventDefault()
        if (!limpio) return
        if (mio) onGuardar(actual.id, limpio)
        else if (!lleno) nuevo()
      }}
    >
      <h2 className="font-titulo text-2xl font-bold tracking-tight">{mio ? `Tu ${que}` : `Guardar ${que}`}</h2>
      <label className="flex flex-col gap-1.5 text-base font-semibold text-zinc-600">
        Nombre
        <input
          value={nombreNuevo}
          maxLength={20}
          onChange={(e) => setNombre(e.target.value)}
          autoComplete="off"
          data-nombre-sonido
          className="min-h-13 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900"
        />
      </label>
      {lleno && <p className="text-base text-zinc-600">Ya tienes {maximo}. Borra uno para guardar otro.</p>}
      <Pulsable type="submit" disabled={!limpio || (!mio && lleno)} data-guardar-listo className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-40">
        {mio ? 'Guardar cambios' : 'Guardar'}
      </Pulsable>
      {mio && (
        <div className="grid grid-cols-2 gap-2">
          <Pulsable type="button" onClick={nuevo} disabled={!limpio || lleno} data-guardar-nuevo className="min-h-12 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-zinc-800 disabled:opacity-40">
            Guardar aparte
          </Pulsable>
          <Pulsable type="button" onClick={() => (seguro ? onBorrar() : setSeguro(true))} data-borrar={seguro ? 'seguro' : 'pregunta'} className="min-h-12 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-mal-tinta">
            {seguro ? 'Sí, borrar' : 'Borrar'}
          </Pulsable>
        </div>
      )}
      <p className="text-base text-zinc-500">Se queda en este dispositivo.</p>
    </form>
  )
}
