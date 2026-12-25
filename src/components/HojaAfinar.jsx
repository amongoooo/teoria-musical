import { useState } from 'react'
import { CORRE, conSigno } from '../theory/afinar.js'
import { NOTA_PAD, PADS, afinar, ondasPad, ponerPad, quitarCopia, repetirPad, suyoDe, tempoDe } from '../theory/cortadora.js'
import { tinta } from '../ui/color.js'
import Hoja from '../ui/Hoja.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import MapaAfinar from './MapaAfinar.jsx'
import { PadsPedazos } from './Pedazos.jsx'
import { Lectura, MODOS } from './exercises/AfinarEjercicio.jsx'
import { BotonVoltear, Fila, Onda } from './exercises/EncimarEjercicio.jsx'
import { Segmentado } from './exercises/PuntoFiltro.jsx'
import { BotonBucle } from './exercises/SubidaEjercicio.jsx'

const GOLPES = [
  [null, 'Nada', 'nada'],
  ['bombo', 'Bombo', 'bombo'],
  ['caja', 'Caja', 'caja'],
  ['hat', 'Hat', 'hat'],
]
/** Lo que se ve de las ondas (ms). */
const VENTANA = [-12, 38]
const BOTON = 'min-h-12 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-zinc-800 disabled:opacity-40'

/**
 * AFINAR en la Cortadora (se abre con la P3.12): «Todo» = el mapa de nota y tempo para la grabación entera; «Pads» = la nota de cada pad y un
 * golpe de la app encima, con su lugar y su «Voltear».
 *  - c: el corte · pad: el que se cambia · prendido: el que suena · onTodo(corte) · onPad(corte, i): cambió un pad · onToca(i): tocarlo
 */
export default function HojaAfinar({ abierta, onCerrar, c, sonando, alternar, onTodo, color, ...pads }) {
  const [deCada, setDeCada] = useState(false)
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Afinar">
      {abierta && (
        <div className="flex flex-col gap-3 pt-3" data-hoja-afinar={deCada ? 'pads' : 'todo'}>
          <div className="flex items-center gap-2">
            <BotonBucle sonando={sonando} onClick={alternar} />
            <div className="min-w-0 flex-1">
              <Segmentado
                nombre="Qué afinas"
                opciones={[
                  [false, 'Todo', 'todo'],
                  [true, 'Pads', 'pads'],
                ]}
                elegido={deCada}
                onElegir={setDeCada}
              />
            </div>
          </div>
          {deCada ? <CadaPad c={c} color={color} {...pads} /> : <Todo c={c} color={color} onTodo={onTodo} />}
        </div>
      )}
    </Hoja>
  )
}

function Todo({ c, color, onTodo }) {
  const punto = { semis: c.semis, bpm: tempoDe(c) }
  return (
    <>
      <Segmentado nombre="Cómo se cambia" opciones={MODOS} elegido={c.como} onElegir={(como) => onTodo(afinar(c, { como }))} />
      <Lectura {...punto} />
      <MapaAfinar {...punto} modo={c.como} suyo={suyoDe(c)} color={color} onMover={(n) => onTodo(afinar(c, n))} />
      <Pulsable data-como-estaba disabled={!c.semis && c.tempo === null} onClick={() => onTodo(afinar(c, { semis: 0, bpm: suyoDe(c) }))} className={BOTON}>
        Como estaba
      </Pulsable>
    </>
  )
}

function CadaPad({ c, pad: i, prendido, color, onPad, onToca }) {
  const { semis, golpe } = c.pads[i]
  const poner = (n) => onPad(ponerPad(c, i, n), i)
  const copia = i >= c.cortes.length
  return (
    <>
      <PadsPedazos id={c.fuente} cortes={c.cortes} copias={c.copias} pads={c.pads} prendido={prendido} elegido={i} color={color} onPad={onToca} />
      <div className="flex items-center justify-between gap-2" role="group" aria-label={`Nota del pad ${i + 1}`}>
        <span className="text-base font-semibold text-zinc-600">Nota</span>
        <div className="flex items-center gap-1">
          <Redondo etiqueta="Más grave" disabled={semis <= -NOTA_PAD} onClick={() => poner({ semis: semis - 1 })}>
            −
          </Redondo>
          <span className="min-w-14 text-center font-dato text-xl font-medium" data-nota-elegida={semis}>
            {conSigno(semis)}
          </span>
          <Redondo etiqueta="Más agudo" disabled={semis >= NOTA_PAD} onClick={() => poner({ semis: semis + 1 })}>
            +
          </Redondo>
        </div>
      </div>
      <Fila nombre="Encima">
        <Segmentado nombre="Encima" columnas={4} opciones={GOLPES} elegido={golpe?.que ?? null} onElegir={(que) => poner({ golpe: que && { ms: 0, voltea: false, ...golpe, que } })} />
      </Fila>
      {golpe && <Encimados c={c} i={i} golpe={golpe} color={color} onGolpe={(n) => poner({ golpe: { ...golpe, ...n } })} />}
      <div className={`grid gap-2 ${copia ? 'grid-cols-2' : ''}`}>
        <Pulsable data-repetir disabled={c.pads.length >= PADS} onClick={() => onPad(repetirPad(c, i), c.pads.length)} className={BOTON}>
          Repetir en otro pad
        </Pulsable>
        {copia && (
          <Pulsable data-quitar-pad onClick={() => onPad(quitarCopia(c, i), i - 1)} className={BOTON}>
            Quitar
          </Pulsable>
        )}
      </div>
    </>
  )
}

function Encimados({ c, i, golpe, color, onGolpe }) {
  const ondas = ondasPad(c, i)
  const clave = JSON.stringify([c.fuente, c.cortes, c.semis, c.tempo, i, c.pads[i]])
  const nombre = GOLPES.find(([que]) => que === golpe.que)[1]
  return (
    <>
      <Fila nombre={`${nombre} · ${String(golpe.ms).replace('.', ',')} milésimas`} boton={<BotonVoltear volteada={golpe.voltea} onClick={() => onGolpe({ voltea: !golpe.voltea })} />}>
        <Onda valor={ondas.golpe} clave={clave} ventana={VENTANA} alto={44} color="var(--color-zinc-900)" nombre={nombre} ms={golpe.ms} limites={[-CORRE, CORRE]} onMover={(ms) => onGolpe({ ms })} data-golpe-onda />
      </Fila>
      <Fila nombre="Juntos">
        <Onda valor={(t) => ondas.pedazo(t) + ondas.golpe(t)} clave={clave} ventana={VENTANA} alto={60} color={tinta(color)} nombre="La suma" />
      </Fila>
    </>
  )
}

function Redondo({ etiqueta, children, ...resto }) {
  return (
    <Pulsable aria-label={etiqueta} className="grid size-12 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700 disabled:text-zinc-400" {...resto}>
      {children}
    </Pulsable>
  )
}
