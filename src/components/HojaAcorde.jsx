import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Note } from 'tonal'
import { acordesDeTonalidad, mostrarCifrado, normalizarCifrado, notaEspera, puedeEsperar, romanoEn } from '../theory/progresion.js'
import { esEmpujonDe } from '../theory/empujonCirculo.js'
import { esElMismo, mediantesDe, triadaDe } from '../theory/medianteCirculo.js'
import { esPrestado, prestados } from '../theory/prestadosCirculo.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import Hoja from '../ui/Hoja.jsx'
import { Bombilla } from '../ui/Iconos.jsx'
import { RESORTE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { Romano } from './BarraAcordes.jsx'
import { es } from './CirculoQuintas.jsx'

/** Los tipos de acorde de un toque: [lo que se añade a la nota (normalizado), cómo se ve]. */
const TIPOS = [
  ['', 'mayor'],
  ['m', 'm'],
  ['dim', '°'],
  ['aug', '+'],
  ['7', '7'],
  ['maj7', 'maj7'],
  ['m7', 'm7'],
  ['m7b5', 'ø7'],
  ['dim7', '°7'],
  ['sus2', 'sus2'],
  ['sus4', 'sus4'],
  ['add9', 'add9'],
]
/** Cómo empieza el compás antes de llegar a su acorde (A3.3). */
const ESPERAS = [undefined, 'sus4', 'sus2']
const SOSTENIDOS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const BEMOLES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const NEUTRAS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

/** Cómo se escribe cada una de las 12 notas en esta tonalidad: como en su escala; las de fuera, con ♯ o ♭ según la armadura. */
function deletreo(t) {
  const fuera = t.armadura.signo === '♯' ? SOSTENIDOS : t.armadura.signo === '♭' ? BEMOLES : NEUTRAS
  return fuera.map((n, c) => t.notas.find((x) => Note.chroma(x) === c) ?? n)
}

/** 'F#m7/A' → ['F#', 'm7'] (la nota y el tipo, sin el bajo). */
const partes = (norm) => {
  const m = /^([A-G][#b]*)([^/]*)/.exec(norm ?? '')
  return m ? [m[1], m[2] === 'M' ? '' : m[2]] : [null, null]
}

/**
 * Hoja para escribir un acorde: los 7 de la tonalidad (un toque), nota + tipo, o escribirlo («F#07», «Bb7», «C/E»).
 * Cada cambio va directo a quien la abrió y suena.
 *  - En la barra de acordes: `indice` (el compás, o null = cerrada), `n` y `onIr` (‹ › pasan al compás de al lado).
 *  - Suelta (Piano libre): `abierta` y sin `onIr` (sin flechas ni «Compás N»).
 *  - `espera` y `onEspera(undefined | 'sus4' | 'sus2')` (con la A3.3): el compás empieza suspendido y a la mitad llega. Solo si el acorde tiene tercera.
 *  - `sigue` (con la A5.1): el acorde del compás siguiente; si este, de fuera, es su V7, lo dice.
 *  - `cadena` = { hacia, acorde, cuantas, caben, desde } y `onCadena(compás, n)` (con la A5.2): cuántas fichas de ii–V llevan a él; en un compás de la cadena, la misma.
 *  - `conPrestados` (con la A4.3): en una tonalidad mayor, también los de la menor de su misma casa, en oro.
 *  - `antes` (con la A5.4): el acorde del compás anterior; salen sus cuatro mediantes y `onTercera(norm)` pone una.
 */
export default function HojaAcorde({ abierta: abiertaProp, indice = null, n, acorde, t, color, espera, onEspera, cadena, onCadena, conPrestados, sigue, antes, onTercera, onCambiar, onIr, onCerrar }) {
  const abierta = abiertaProp ?? indice != null
  const tonalidad = t // también un modo (theory/vaivenCirculo.js)
  const [texto, setTexto] = useState(acorde)
  const [malo, setMalo] = useState(false)
  // Al abrir la hoja o pasar a otro compás, el campo muestra su acorde.
  useEffect(() => {
    setTexto(acorde)
    setMalo(false)
  }, [indice, abierta]) // eslint-disable-line react-hooks/exhaustive-deps

  const elegir = (norm) => {
    setTexto(norm)
    setMalo(false)
    onCambiar(norm)
  }
  const [raiz, tipo] = partes(acorde)
  const notas = deletreo(t)
  const diatonicos = acordesDeTonalidad(tonalidad)

  // Una nota sin acorde todavía: el acorde de la tonalidad sobre ella (si es suya); si ya hay acorde, conserva su tipo.
  const conRaiz = (nota) => {
    if (tipo != null) return elegir(normalizarCifrado(`${nota}${tipo}`) ?? nota)
    const propio = diatonicos.find((d) => Note.chroma(partes(d)[0]) === Note.chroma(nota))
    elegir(propio ?? nota)
  }
  const conTipo = (suf) => elegir(normalizarCifrado(`${raiz ?? t.tonica}${suf}`) ?? acorde)
  const escribir = (v) => {
    setTexto(v)
    const norm = normalizarCifrado(v)
    if (norm == null) return setMalo(true)
    setMalo(false)
    if (norm !== acorde) onCambiar(norm)
  }

  const numero = romanoEn(acorde, tonalidad)
  const fuera = numero && !numero.dentro
  const deMenor = conPrestados ? prestados(t) : []
  const terceras = mediantesDe(antes)
  const suTriada = terceras.length ? triadaDe(antes) : null
  const menor = `De ${es(t.tonica)} menor`

  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta={indice != null ? `Compás ${indice + 1}` : 'Acorde'}>
      <div className={`flex items-center gap-2 ${onIr ? 'justify-between' : 'justify-center'}`} data-hoja-acorde>
        {onIr && (
          <Pulsable onClick={() => onIr(-1)} aria-label="Compás anterior" className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700">
            ‹
          </Pulsable>
        )}
        <div className="flex min-w-0 flex-col items-center">
          {onIr && <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Compás {indice != null ? indice + 1 : ''} de {n}</span>}
          <motion.span
            key={acorde || 'silencio'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={RESORTE.suave}
            className={`flex min-h-[4.5rem] flex-col items-center justify-center ${fuera ? 'text-fijate-tinta' : ''}`}
            data-acorde-hoja={acorde || ''}
          >
            {acorde ? (
              <>
                <span className="font-titulo text-4xl font-extrabold leading-tight" style={fuera ? undefined : { color: tinta(color) }}>
                  {mostrarCifrado(acorde)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Romano numero={numero} className="text-lg" />
                  {fuera ? <Bombilla className="size-4" aria-label="Fuera de la tonalidad" /> : <span className="text-sm font-bold text-zinc-500">{numero?.funcion}</span>}
                  {fuera && sigue && esEmpujonDe(acorde, sigue) && (
                    <span className="text-sm font-bold" data-es-empujon>
                      El V7 de {mostrarCifrado(sigue)}
                    </span>
                  )}
                  {conPrestados && esPrestado(acorde, t) && (
                    <span className="text-sm font-bold" data-de-menor>
                      {menor}
                    </span>
                  )}
                </span>
              </>
            ) : (
              <span className="font-titulo text-2xl font-bold text-zinc-500">{onIr ? 'Silencio' : 'Sin acorde'}</span>
            )}
          </motion.span>
        </div>
        {onIr && (
          <Pulsable onClick={() => onIr(1)} aria-label="Compás siguiente" className="grid size-11 shrink-0 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700">
            ›
          </Pulsable>
        )}
      </div>

      <Grupo titulo={`De ${t.nombre}`}>
        <div className="grid grid-cols-4 gap-1.5" data-diatonicos>
          {diatonicos.map((d) => {
            const activo = d === acorde
            return (
              <Pulsable
                key={d}
                onClick={() => elegir(d)}
                aria-pressed={activo}
                data-diatonico={d}
                className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 px-1"
                style={activo ? { background: oscuro(color), borderColor: oscuro(color) } : { background: claro(color), borderColor: 'transparent' }}
              >
                <span className={`font-dato text-lg font-medium leading-tight ${activo ? 'text-blanco' : ''}`} style={activo ? undefined : { color: tinta(color) }}>
                  {mostrarCifrado(d)}
                </span>
                <Romano numero={romanoEn(d, tonalidad)} className={`text-sm ${activo ? 'text-blanco' : 'text-zinc-600'}`} />
              </Pulsable>
            )
          })}
        </div>
      </Grupo>

      {deMenor.length > 0 && (
        <Grupo titulo={menor}>
          <div className="grid grid-cols-5 gap-1.5" data-prestados>
            {deMenor.map((d) => {
              const activo = d === acorde
              return (
                <Pulsable
                  key={d}
                  onClick={() => elegir(d)}
                  aria-pressed={activo}
                  data-prestado={d}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 px-0.5 text-fijate-tinta ${activo ? 'border-fijate-tinta bg-fijate-suave' : 'border-transparent bg-fijate-suave'}`}
                >
                  <span className={`font-dato font-medium leading-tight ${mostrarCifrado(d).length > 4 ? 'text-sm tracking-tighter' : 'text-lg'}`}>{mostrarCifrado(d)}</span>
                  <Romano numero={romanoEn(d, tonalidad)} className="text-sm" />
                </Pulsable>
              )
            })}
          </div>
        </Grupo>
      )}

      {suTriada && (
        <Grupo titulo={<>A una tercera de <span className="normal-case">{mostrarCifrado(suTriada.raiz + suTriada.tipo)}</span></>}>
          <div className="grid grid-cols-4 gap-1.5" data-terceras={suTriada.raiz + suTriada.tipo}>
            {terceras.map(({ acorde: d, queda }) => {
              const activo = esElMismo(d, acorde)
              const dentro = romanoEn(d, tonalidad)?.dentro
              return (
                <Pulsable
                  key={d}
                  onClick={() => {
                    setTexto(d)
                    setMalo(false)
                    onTercera(d)
                  }}
                  aria-pressed={activo}
                  data-tercera={d}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 px-0.5 ${dentro ? 'bg-armonia-suave text-armonia-tinta' : 'bg-fijate-suave text-fijate-tinta'} ${!activo ? 'border-transparent' : dentro ? 'border-armonia-tinta' : 'border-fijate-tinta'}`}
                >
                  <span className="font-dato text-lg font-medium leading-tight">{mostrarCifrado(d)}</span>
                  <span className="text-[13px] font-semibold leading-tight">queda {queda}</span>
                </Pulsable>
              )
            })}
          </div>
        </Grupo>
      )}

      {onEspera && puedeEsperar(acorde) && (
        <Grupo titulo="Espera">
          <div className="grid grid-cols-3 gap-1.5" data-esperas>
            {ESPERAS.map((x) => {
              const activo = espera === x
              const suya = x && notaEspera(acorde, x, tonalidad)
              return (
                <Pulsable
                  key={x ?? 'no'}
                  onClick={() => onEspera(x)}
                  aria-pressed={activo}
                  data-espera-opcion={x ?? 'no'}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 ${activo ? 'text-blanco' : 'bg-zinc-100 text-zinc-800'}`}
                  style={activo ? { background: oscuro(color) } : undefined}
                >
                  <span className="font-dato text-base font-medium leading-tight">{x ?? 'No'}</span>
                  {suya && (
                    <span className={`flex items-center gap-1 text-sm font-semibold ${activo ? '' : suya.dentro ? 'text-zinc-600' : 'text-fijate-tinta'}`}>
                      {!suya.dentro && <Bombilla className="size-3.5" aria-label="Fuera de la tonalidad" />}
                      {es(suya.nota)} → {es(suya.llega)}
                    </span>
                  )}
                </Pulsable>
              )
            })}
          </div>
        </Grupo>
      )}

      {cadena && (
        <Grupo titulo={<>Cadena hacia <span className="normal-case">{mostrarCifrado(cadena.acorde)}</span></>}>
          <div className="grid grid-cols-4 gap-1.5" data-cadenas={cadena.hacia + 1}>
            {[0, 1, 2, 3].map((k) => {
              const activo = cadena.cuantas === k
              const cabe = k <= cadena.caben
              return (
                <Pulsable
                  key={k}
                  onClick={() => onCadena(cadena.hacia, k)}
                  disabled={!cabe}
                  aria-pressed={activo}
                  aria-label={k ? `${k} ${k > 1 ? 'fichas' : 'ficha'}${cabe ? `, desde ${mostrarCifrado(cadena.desde(k))}` : ', no cabe'}` : 'Sin cadena'}
                  data-cadena-opcion={k}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 ${activo ? 'text-blanco' : 'bg-zinc-100 text-zinc-800'} ${cabe ? '' : 'opacity-40'}`}
                  style={activo ? { background: oscuro(color) } : undefined}
                >
                  <span className="font-dato text-base font-medium leading-tight">{k || 'No'}</span>
                  {k > 0 && cabe && <span className={`font-dato text-[13px] font-medium leading-tight tracking-tighter ${activo ? '' : 'text-zinc-600'}`}>{mostrarCifrado(cadena.desde(k))} →</span>}
                </Pulsable>
              )
            })}
          </div>
        </Grupo>
      )}

      <Grupo titulo="Nota">
        <div className="grid grid-cols-6 gap-1.5" data-raices>
          {notas.map((nota, c) => {
            const activa = raiz != null && Note.chroma(raiz) === c
            const propia = t.notas.some((x) => Note.chroma(x) === c)
            return (
              <Pulsable
                key={c}
                onClick={() => conRaiz(nota)}
                aria-pressed={activa}
                data-raiz={nota}
                className={`min-h-11 rounded-xl px-0.5 text-[15px] font-semibold ${activa ? 'text-blanco' : propia ? '' : 'bg-zinc-100 text-zinc-600'}`}
                style={activa ? { background: oscuro(color) } : propia ? { background: claro(color), color: tinta(color) } : undefined}
              >
                {es(nota)}
              </Pulsable>
            )
          })}
        </div>
      </Grupo>

      <Grupo titulo="Tipo">
        <div className="flex flex-wrap gap-1.5" data-tipos>
          {TIPOS.map(([suf, ver]) => {
            const activo = acorde && tipo === suf
            return (
              <Pulsable
                key={ver}
                onClick={() => conTipo(suf)}
                aria-pressed={Boolean(activo)}
                data-tipo={ver}
                className={`min-h-11 min-w-12 rounded-full border-2 px-3 font-dato text-base font-medium ${activo ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-800'}`}
              >
                {ver}
              </Pulsable>
            )
          })}
        </div>
      </Grupo>

      <Grupo titulo="Escríbelo">
        <input
          type="text"
          value={texto}
          onChange={(e) => escribir(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onCerrar()}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-label="Acorde escrito"
          aria-invalid={malo}
          data-escribir
          className={`min-h-12 w-full rounded-2xl border-2 bg-white px-4 font-dato text-base font-medium text-zinc-900 outline-none transition-colors ${malo ? 'border-fijate' : 'border-zinc-200 focus:border-zinc-500'}`}
        />
        {malo && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-fijate-tinta" data-no-entiendo>
            <Bombilla className="size-4 shrink-0" /> Así: C, Am, G7, F#07, Bbmaj7, C/E
          </p>
        )}
      </Grupo>

      <div className="grid grid-cols-2 gap-2">
        <Pulsable onClick={() => elegir('')} data-vaciar className="min-h-14 rounded-2xl bg-zinc-100 text-base font-bold text-zinc-700">
          Vaciar
        </Pulsable>
        <Pulsable onClick={onCerrar} data-listo className="min-h-14 rounded-2xl bg-zinc-900 text-base font-bold text-white">
          Listo
        </Pulsable>
      </div>
    </Hoja>
  )
}

function Grupo({ titulo, children }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{titulo}</span>
      {children}
    </div>
  )
}
