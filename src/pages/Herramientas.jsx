import { motion } from 'motion/react'
import { TarjetaCaja, TarjetaCirculo, TarjetaCortadora, TarjetaFlow, TarjetaGigantes, TarjetaHistoria, TarjetaPiano, TarjetaRueda, TarjetaSinte } from '../components/Tarjetas.jsx'
import { herramientaAbierta } from '../content/rutas.js'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import { itemLista, lista } from '../ui/movimiento.js'

/**
 * Pestaña HERRAMIENTAS (fase 3 del rediseño; maqueta aprobada: https://claude.ai/artifact/6EWwNQ4puh3mtiT1T8Pfne): el
 * Piano libre (abierto desde el principio), el Círculo de quintas (se abre con la 3.5), la Rueda de acordes (siempre abierta), el Flow (con la 2.4) y la Caja de
 * ritmos (con la P1.1), el Sintetizador (con la P3.4), la Cortadora (con la P3.11), el Laboratorio de Gigantes (siempre abierto: canciones analizadas, content/gigantes.js) y la
 * Historia de la música (siempre abierta: el árbol de los géneros, content/historia.js). Cada
 * herramienta nueva entra aquí, con el color de su área; las que usan algo que enseña una lección van punteadas con
 * candado hasta hacerla.
 */
export default function Herramientas() {
  const progreso = useProgreso()
  const { admin } = useOpciones()
  return (
    <motion.main
      variants={lista}
      initial="oculta"
      animate="visible"
      className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-5 pt-6 pb-36 sm:pt-8"
    >
      <motion.h1 variants={itemLista} className="mb-1 font-titulo text-4xl font-extrabold tracking-tight">
        Herramientas
      </motion.h1>
      <motion.div variants={itemLista}>
        <TarjetaPiano />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaCirculo abierta={herramientaAbierta('circulo', progreso, admin)} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaRueda />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaFlow abierta={herramientaAbierta('flow', progreso, admin)} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaCaja abierta={herramientaAbierta('caja', progreso, admin)} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaSinte abierta={herramientaAbierta('sinte', progreso, admin)} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaCortadora abierta={herramientaAbierta('cortadora', progreso, admin)} />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaGigantes />
      </motion.div>
      <motion.div variants={itemLista}>
        <TarjetaHistoria />
      </motion.div>
    </motion.main>
  )
}
