// Banco de la prueba rápida del módulo 7 (se ve como Armonía 3): 3 preguntas por lección. Ver content/pruebas/index.js.
import { arpegioYAcorde, triada } from '../../theory/acordes.js'

export default {
  '7.1': [
    {
      pregunta: 'En **Re mayor**, ¿qué séptima le toca al **V**?',
      opciones: ['A7', 'Amaj7', 'Am7', 'Am7♭5'],
      correcta: 0,
      piano: { acorde: 'A3', tipo: 'dom7' },
      explicacion: 'En la escala mayor, el V es el único con **7** a secas: La · Do♯ · Mi · Sol.',
    },
    {
      pregunta: '¿Qué acorde es?',
      sonidos: [{ notas: arpegioYAcorde(triada('B3', 'semidis')), intervalo: 0.4, duracion: 1.2 }],
      opciones: ['m7♭5', 'm7', 'maj7', '7'],
      correcta: 0,
      piano: { acorde: 'B3', tipo: 'semidis' },
      explicacion: '**Bm7♭5**: un menor séptima con la quinta medio tono abajo.',
    },
    {
      pregunta: 'Tocas **Am** y el bajo toca **Fa**. ¿Qué suena?',
      opciones: ['Fmaj7', 'F7', 'Am7', 'Dm7'],
      correcta: 0,
      piano: { acorde: 'F3', tipo: 'maj7' },
      explicacion: 'Fa · La · Do · Mi: **Fmaj7**. La tríada empieza una tercera arriba del bajo.',
    },
  ],
}
