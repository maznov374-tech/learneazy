/* LearnEazy — ядро базы уроков */

var GRADES = [
  { n: 1, tagline: 'Первые шаги' },
  { n: 2, tagline: 'Уверенный счёт' },
  { n: 3, tagline: 'Новые знания' },
  { n: 4, tagline: 'Сложные задачи' },
  { n: 5, tagline: 'Средняя школа' },
];

var SUBJECTS = [];

function ch(q, options, answer, explain) {
  return { type: 'choice', q: q, options: options, answer: answer, explain: explain };
}

function inp(q, answers, explain, hint) {
  return { type: 'input', q: q, answers: answers, explain: explain, hint: hint };
}
