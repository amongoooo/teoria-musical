import { motion } from 'motion/react'
import { useState } from 'react'
import RuedaAcordes from '../components/RuedaAcordes.jsx'
import { guardarRueda, ultimaRueda } from '../progress/rueda.js'
import { itemLista, lista } from '../ui/movimiento.js'
import { BotonInicio } from '../ui/Volver.jsx'

/**
 * Rueda de acordes (#/rueda; pedido del usuario: «para aprender y de uso rápido, como uno de papel, sin tanta
 * información o botones que salten»): solo el disco. En el celular se sale un poco por los lados, a propósito, para
 * que las letras quepan grandes: lo que se corta son hoyos y disminuidos de fuera de la ventana.
 */
export default function Rueda() {
  const [inicio] = useState(ultimaRueda)
  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-5 pt-4 pb-10 sm:pt-8">
      <motion.header variants={itemLista} className="flex items-center gap-3">
        <BotonInicio />
        <h1 className="font-titulo text-3xl font-bold tracking-tight">Rueda de acordes</h1>
      </motion.header>
      <motion.div variants={itemLista} className="-mx-5 flex flex-1 items-center justify-center overflow-x-clip">
        <div className="aspect-square shrink-0" style={{ width: 'max(18rem, min(113vw, 32rem, 100dvh - 7rem))' }}>
          <RuedaAcordes color="var(--color-armonia)" inicio={inicio} onCambio={guardarRueda} />
        </div>
      </motion.div>
    </motion.main>
  )
}
