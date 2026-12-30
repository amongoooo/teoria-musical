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
  '7.2': [
    {
      pregunta: '¿Cuál es la **9** de Am?',
      opciones: ['Si', 'Sol', 'Do', 'Re'],
      correcta: 0,
      piano: { acorde: 'A3', tipo: 'm9' },
      explicacion: 'La 9 es la 2.ª, una octava arriba: La, **Si**.',
    },
    {
      pregunta: '¿Qué nota **roza** arriba de Cmaj7?',
      opciones: ['Fa', 'Re', 'La', 'Sol'],
      correcta: 0,
      piano: { notas: ['C4', 'E4', 'G4', 'B4', 'F5'], raiz: 'C4' },
      explicacion: '**Fa** queda medio tono arriba de Mi, su tercera. Re y La son su 9 y su 13.',
    },
    {
      pregunta: 'Tocas **Em7** y el bajo toca **Do**. ¿Qué suena?',
      opciones: ['Cmaj9', 'C9', 'Em9', 'Am9'],
      correcta: 0,
      piano: { acorde: 'C4', tipo: 'maj9' },
      explicacion: 'Do · Mi · Sol · Si · Re: **Cmaj9**.',
    },
  ],
}
