import { useEffect, useState } from 'react'
import { guardarFicha, leerFicha } from '../../progress/ficha.js'
import { archivo } from '../../theory/archivo.js'
import { cabeOtra, calendario, cambiarPersona, conOtra, decirFecha, faltaFicha, hoy, sinEsa, suma, textoFicha } from '../../theory/ficha.js'
import { copiar } from '../../ui/copiar.js'
import { Bombilla, Cerrar, Check, Mas, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import BotonSonido from '../BotonSonido.jsx'
import Portada from '../Portadas.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'

/** Una ficha sin nada que la frene. */
const BUENA = { archivo: 'noche-en-calma.wav · 24 bits', hizo: 'Tú 50 % · Ana, la letra, 50 %', samples: 'Ninguno', sale: 'En cuatro semanas' }
const CAMPOS = [
  ['archivo', 'Archivo'],
  ['hizo', 'De quién es'],
  ['samples', 'Sonidos de otros'],
  ['sale', 'Sale'],
]

/**
 * Paso `ficha` (S59 «La ficha», P4.8): lo que se llena al subir una canción.
 *  - objetivo { tipo: 'frenar', rondas: [{ es: campo, ficha: { campo: texto }, queda, suena: { kbps }, pista, explicacion }] }: tocar lo que la va
 *    a frenar. PUNTÚA, con dos intentos. `queda` = cómo se arregla; `suena` = lo que suena su archivo (theory/archivo.js).
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: la tuya. Se guarda en el dispositivo (progress/ficha.js) y se copia. No puntúa.
 */
export default function FichaEjercicio(props) {
  const Modo = { frenar: Frenar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function Frenar({ paso, setAccion, siguiente, completar, fallo }) {
  const { rondas } = paso.objetivo
  const [r, setR] = useState(0)
  useAvisarRonda(r)
  const [dijo, setDijo] = useState(null)
  const [resultado, setResultado] = useState(null) // 'bien' | 'rojo'
  const [aciertos, setAciertos] = useState(0)
  const ronda = rondas[r]
  const elegir = (campo) => {
    if (campo === ronda.es) {
      if (!dijo) setAciertos(aciertos + 1)
      setResultado('bien')
    } else if (!dijo) setDijo(campo)
    else {
      fallo?.(r)
      setResultado('rojo')
    }
  }
  useEffect(() => {
    const ultima = r === rondas.length - 1
    setAccion({
      label: 'Continuar',
      disabled: !resultado,
      avanza: Boolean(resultado) && ultima,
      ayuda: resultado || dijo ? null : 'Toca lo que la va a frenar',
      feedback: resultado
        ? { tipo: resultado === 'bien' ? 'bien' : 'error', titulo: resultado === 'bien' ? '¡Eso!' : `Era: ${CAMPOS.find(([id]) => id === ronda.es)[1]}.`, texto: ronda.explicacion }
        : dijo
          ? { tipo: 'mal', titulo: 'Eso está bien.', texto: ronda.pista }
          : null,
      onClick: () => {
        if (ultima) {
          completar?.({ aciertos, total: rondas.length })
          return siguiente()
        }
        setR(r + 1)
        setDijo(null)
        setResultado(null)
      },
    })
  }, [r, rondas, ronda, dijo, resultado, aciertos, setAccion, siguiente, completar])
  const ficha = { ...BUENA, ...ronda.ficha, ...(resultado ? { [ronda.es]: ronda.queda } : {}) }
  return (
    <div className="flex flex-col gap-3" data-ficha-paso={resultado ?? (dijo ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto="**¿Qué la va a frenar?**" />
      <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
        <div className="flex items-center gap-3">
          <Portada que="clara" />
          <p className="flex flex-col font-titulo text-xl font-bold leading-tight">
            Noche en calma
            <span className="font-sans text-base font-medium text-zinc-600">Tu nombre</span>
          </p>
        </div>
        <BotonSonido key={`${r}-${resultado}`} sonido={archivo(resultado ? {} : (ronda.suena ?? {}), 'El archivo')} />
        {CAMPOS.map(([id, nombre]) => {
          const es = resultado && id === ronda.es
          const tachado = dijo === id && !es
          const clase = es ? (resultado === 'bien' ? 'border-bien-relleno bg-bien-suave' : 'border-mal bg-mal-suave') : tachado ? 'border-fijate bg-fijate-suave' : 'border-zinc-200 bg-white'
          return (
            <Pulsable
              key={id}
              tipo="tarjeta"
              data-campo={id}
              disabled={Boolean(resultado) || tachado}
              onClick={() => elegir(id)}
              className={`flex min-h-15 w-full items-center gap-2 rounded-2xl border-2 px-3 py-1.5 text-left transition-colors duration-200 ${clase}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-zinc-600">{nombre}</span>
                <span className="block break-words text-base font-semibold leading-snug text-zinc-900">{ficha[id]}</span>
              </span>
              {es && (resultado === 'bien' ? <Check className="size-5 shrink-0 text-bien-tinta" /> : <Repaso className="size-5 shrink-0 text-mal-tinta" />)}
              {tachado && <Bombilla className="size-5 shrink-0 text-fijate-tinta" />}
            </Pulsable>
          )
        })}
      </div>
    </div>
  )
}

const CAJA = 'min-h-12 min-w-0 rounded-2xl border-2 border-zinc-200 bg-white px-3 text-base font-medium text-zinc-900'

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [ficha, setFicha] = useState(leerFicha)
  const [copiada, setCopiada] = useState(false)
  const cambiar = (nueva) => {
    setFicha(nueva)
    guardarFicha(nueva)
    setCopiada(false)
  }
  const falta = faltaFicha(ficha)
  const total = suma(ficha)
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(falta),
      ayuda: falta,
      feedback: falta ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [falta, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-4" data-ficha-paso={falta ? 'falta' : 'lista'}>
      <Instruccion texto={objetivo.instruccion} />
      <label className="flex flex-col gap-1 text-base font-semibold text-zinc-600">
        Título
        <input value={ficha.titulo} maxLength={60} autoComplete="off" onChange={(e) => cambiar({ ...ficha, titulo: e.target.value })} data-ficha-titulo className={CAJA} />
      </label>
      <section className="flex flex-col gap-2">
        <p className="flex justify-between text-base font-semibold text-zinc-600">
          Quién la hizo
          <span className={`flex items-center gap-1 font-dato font-medium tabular-nums ${total === 100 ? 'text-bien-tinta' : 'text-fijate-tinta'}`} data-ficha-suma>
            {total === 100 ? <Check className="size-4" /> : <Bombilla className="size-4" />}
            {total} %
          </span>
        </p>
        {ficha.personas.map((p, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-2" data-persona={i}>
            <div className="flex gap-2">
              <input value={p.nombre} maxLength={40} placeholder="Nombre" aria-label={`Nombre ${i + 1}`} autoComplete="off" onChange={(e) => cambiar(cambiarPersona(ficha, i, { nombre: e.target.value }))} className={`${CAJA} flex-1`} />
              {ficha.personas.length > 1 && (
                <Pulsable aria-label={`Quitar a ${p.nombre || `la persona ${i + 1}`}`} onClick={() => cambiar(sinEsa(ficha, i))} className="grid size-12 shrink-0 place-items-center rounded-2xl text-zinc-600">
                  <Cerrar className="size-5" />
                </Pulsable>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input value={p.hizo} maxLength={40} placeholder="Letra, beat…" aria-label={`Qué hizo ${i + 1}`} autoComplete="off" onChange={(e) => cambiar(cambiarPersona(ficha, i, { hizo: e.target.value }))} className={`${CAJA} flex-1`} />
              <input value={p.parte || ''} inputMode="numeric" placeholder="0" maxLength={3} aria-label={`Porcentaje ${i + 1}`} onChange={(e) => cambiar(cambiarPersona(ficha, i, { parte: e.target.value.replace(/\D/g, '') }))} className={`${CAJA} w-16 text-right font-dato tabular-nums`} />
              <span className="pr-1 font-dato text-base text-zinc-600">%</span>
            </div>
          </div>
        ))}
        {cabeOtra(ficha) && (
          <Pulsable onClick={() => cambiar(conOtra(ficha))} data-otra-persona className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 text-base font-semibold text-zinc-700">
            <Mas className="size-5" />
            Alguien más
          </Pulsable>
        )}
      </section>
      <label className="flex flex-col gap-1 text-base font-semibold text-zinc-600">
        Sale el
        <input type="date" value={ficha.fecha} min={hoy()} onChange={(e) => cambiar({ ...ficha, fecha: e.target.value })} data-ficha-fecha className={`${CAJA} w-full appearance-none`} />
      </label>
      {ficha.fecha && (
        <ol className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-4" data-calendario>
          {calendario(ficha.fecha).map(({ que, dia, tarde }) => (
            <li key={que} className="flex items-baseline justify-between gap-2 text-base font-semibold text-zinc-800">
              {que}
              <span className={`flex items-center gap-1 font-dato font-medium ${tarde ? 'text-fijate-tinta' : 'text-zinc-900'}`} data-tarde={tarde || undefined}>
                {tarde && <Bombilla className="size-4" />}
                {tarde ? 'ya pasó: muévela' : decirFecha(dia)}
              </span>
            </li>
          ))}
        </ol>
      )}
      <Pulsable
        disabled={Boolean(falta)}
        onClick={async () => setCopiada(await copiar(textoFicha(ficha)))}
        data-copiar-ficha={copiada ? 'si' : 'no'}
        className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-zinc-800 disabled:opacity-40"
      >
        {copiada && <Check className="size-5 text-bien-tinta" />}
        {copiada ? 'Copiada' : 'Copiar la ficha'}
      </Pulsable>
      <p className="text-base text-zinc-500">Se queda en este dispositivo.</p>
    </div>
  )
}
