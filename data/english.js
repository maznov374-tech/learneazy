SUBJECTS.push({
  id: 'english',
  title: 'Английский язык',
  emoji: '🇬🇧',
  color: '#3b9dff',
  grad: 'linear-gradient(135deg,#3b9dff,#68c3ff)',
  desc: 'Алфавит, первые слова, животные, еда и простая грамматика',
  topics: [
    {
      id: 'e0', grade: 1, title: 'Алфавит и первые слова',
      tasks: [
        ch('С какой буквы начинается английский алфавит?', ['A', 'B', 'C', 'Z'], 0, 'Английский алфавит начинается с буквы A.'),
        ch('Какая буква идёт после B?', ['A', 'C', 'D', 'E'], 1, 'Порядок букв: A, B, C...'),
        ch('Что означает слово «apple»?', ['Яблоко', 'Банан', 'Апельсин', 'Груша'], 0, 'Apple — яблоко.'),
        inp('Напиши по-английски «кот».', ['cat'], 'Кот — cat.'),
        ch('Сколько букв в английском алфавите?', ['26', '33', '24', '30'], 0, 'В английском алфавите 26 букв.'),
      ],
    },
    {
      id: 'e1', grade: 2, title: 'Greetings & Colours',
      tasks: [
        ch('Как по-английски «Привет»?', ['Goodbye', 'Hello', 'Thanks', 'Please'], 1, 'Hello! — Привет!'),
        ch('Как переводится слово «red»?', ['Синий', 'Красный', 'Зелёный', 'Жёлтый'], 1, 'Red — красный.'),
        inp('Напиши по-английски «синий».', ['blue'], 'Синий — blue.'),
        ch('Что означает «Good morning»?', ['Добрый вечер', 'Доброе утро', 'Спокойной ночи', 'До свидания'], 1, 'Good morning — доброе утро.'),
        inp('Напиши по-английски «спасибо».', ['thank you', 'thanks'], 'Спасибо — thank you (или thanks).'),
      ],
    },
    {
      id: 'e2', grade: 2, title: 'Animals',
      tasks: [
        ch('Что означает слово «cat»?', ['Собака', 'Кошка', 'Корова', 'Лошадь'], 1, 'Cat — кошка.'),
        inp('Напиши по-английски «собака».', ['dog'], 'Собака — dog.'),
        ch('Как по-английски «слон»?', ['Elephant', 'Tiger', 'Monkey', 'Bear'], 0, 'Слон — elephant.'),
        inp('Переведи на русский слово «fox».', ['лиса', 'лисица'], 'Fox — лиса.'),
        ch('Какое животное по-английски называется «rabbit»?', ['Кролик', 'Крыса', 'Белка', 'Овца'], 0, 'Rabbit — кролик.'),
      ],
    },
    {
      id: 'e3', grade: 3, title: 'Numbers & Days',
      tasks: [
        ch('Сколько будет «seven»?', ['6', '7', '8', '9'], 1, 'Seven — семь.'),
        inp('Напиши по-английски число 12.', ['twelve'], 'Двенадцать — twelve.'),
        ch('Что означает «Sunday»?', ['Понедельник', 'Суббота', 'Воскресенье', 'Пятница'], 2, 'Sunday — воскресенье.'),
        inp('Переведи на русский слово «five».', ['пять', '5'], 'Five — пять.'),
        ch('Какое слово означает «время»?', ['Time', 'Day', 'Week', 'Year'], 0, 'Time — время.'),
      ],
    },
    {
      id: 'e4', grade: 3, title: 'Family & to be',
      tasks: [
        ch('Выбери пропущенное слово: I ___ a student.', ['am', 'is', 'are', 'be'], 0, 'С местоимением I используется am: I am a student.'),
        ch('Выбери пропущенное слово: She ___ my sister.', ['am', 'is', 'are', 'be'], 1, 'С he, she, it используется is: She is my sister.'),
        inp('Вставь пропущенное слово: They ___ my friends. (am / is / are)', ['are'], 'С they используется are: They are my friends.'),
        ch('Что означает слово «mother»?', ['Отец', 'Мать', 'Брат', 'Сестра'], 1, 'Mother — мать.'),
        inp('Напиши по-английски «брат».', ['brother'], 'Брат — brother.'),
      ],
    },
    {
      id: 'e5', grade: 4, title: 'Food & Drinks',
      tasks: [
        ch('Что означает слово «milk»?', ['Хлеб', 'Молоко', 'Сыр', 'Сок'], 1, 'Milk — молоко.'),
        inp('Напиши по-английски «хлеб».', ['bread'], 'Хлеб — bread.'),
        ch('Как по-английски «вода»?', ['Water', 'Juice', 'Tea', 'Coffee'], 0, 'Вода — water.'),
        inp('Переведи на русский слово «cheese».', ['сыр'], 'Cheese — сыр.'),
        ch('Какое слово НЕ является напитком?', ['tea', 'juice', 'milk', 'cake'], 3, 'Cake — торт (еда), а tea, juice, milk — напитки.'),
      ],
    },
    {
      id: 'e6', grade: 4, title: 'Present Simple',
      tasks: [
        ch('Выбери правильный вариант: I ___ every day.', ['play', 'plays', 'playing', 'to play'], 0, 'С местоимением I глагол употребляется без окончания -s: I play.'),
        ch('Выбери правильный вариант: She ___ in the park.', ['walk', 'walks', 'walking', 'to walk'], 1, 'С he, she, it к глаголу добавляется -s: She walks.'),
        ch('Выбери правильный вариант: They ___ football.', ['likes', 'like', 'liking', 'to like'], 1, 'С they глагол употребляется без -s: They like football.'),
        inp('Вставь пропущенное слово: He ___ (like) ice cream.', ['likes'], 'С he добавляем -s: He likes ice cream.'),
        ch('Какое предложение составлено верно?', ['My brother play football.', 'My brother plays football.', 'My brother playing football.', 'My brother to play football.'], 1, 'My brother = he, поэтому plays.'),
      ],
    },
    {
      id: 'e7', grade: 5, title: 'Plurals & There is / There are',
      tasks: [
        ch('Выбери множественное число слова «cat»:', ['cats', 'cates', 'caties', 'cat'], 0, 'К большинству существительных добавляется -s: cats.'),
        ch('Выбери множественное число слова «box»:', ['boxs', 'boxes', 'boxies', 'box'], 1, 'После x, s, sh, ch добавляется -es: boxes.'),
        ch('Выбери правильный вариант: There ___ a book on the table.', ['is', 'are', 'am', 'be'], 0, 'С одним предметом используем There is.'),
        ch('Выбери правильный вариант: There ___ two cats in the room.', ['is', 'are', 'am', 'be'], 1, 'Со множественным числом используем There are.'),
        inp('Напиши множественное число слова «child».', ['children'], 'Child — исключение, множественное число: children.'),
      ],
    },
    {
      id: 'e8', grade: 5, title: 'Prepositions of Place',
      tasks: [
        ch('Что означает предлог «under»?', ['Над', 'Под', 'В', 'На'], 1, 'Under — под.'),
        ch('Что означает предлог «behind»?', ['Перед', 'За', 'Около', 'Между'], 1, 'Behind — за, позади.'),
        ch('Выбери пропущенный предлог: The cat is ___ the box. (кот внутри коробки)', ['on', 'in', 'under', 'near'], 1, 'Кот внутри коробки — in.'),
        ch('Выбери пропущенный предлог: The book is ___ the table. (книга лежит на столе)', ['on', 'in', 'under', 'behind'], 0, 'На поверхности — on.'),
        inp('Переведи предлог «between» на русский.', ['между'], 'Between — между.'),
      ],
    },
    {
      id: 'e9', grade: 2, title: 'Parts of the Body',
      tasks: [
        ch('Что означает слово «head»?', ['Рука', 'Голова', 'Нога', 'Глаз'], 1, 'Head — голова.'),
        ch('Как по-английски «рука»?', ['hand', 'leg', 'foot', 'eye'], 0, 'Рука — hand.'),
        inp('Переведи на русский слово «eye».', ['глаз'], 'Eye — глаз.'),
        ch('Что означает слово «leg»?', ['Рука', 'Нога', 'Ухо', 'Нос'], 1, 'Leg — нога.'),
        inp('Напиши по-английски «нос».', ['nose'], 'Нос — nose.'),
      ],
    },
    {
      id: 'e10', grade: 3, title: 'School Things',
      tasks: [
        ch('Что означает слово «book»?', ['Ручка', 'Книга', 'Парта', 'Сумка'], 1, 'Book — книга.'),
        inp('Напиши по-английски «ручка».', ['pen'], 'Ручка — pen.'),
        ch('Как по-английски «карандаш»?', ['pencil', 'table', 'chair', 'bag'], 0, 'Карандаш — pencil.'),
        inp('Переведи на русский слово «bag».', ['сумка', 'портфель', 'рюкзак'], 'Bag — сумка, портфель.'),
        ch('Что означает слово «desk»?', ['Стул', 'Парта', 'Доска', 'Окно'], 1, 'Desk — письменный стол, парта. Chair — стул.'),
      ],
    },
    {
      id: 'e11', grade: 4, title: 'Can & Action Verbs',
      tasks: [
        ch('Что означает слово «can»?', ['Хочу', 'Умею, могу', 'Должен', 'Не люблю'], 1, 'Can — умею, могу.'),
        ch('Выбери правильный перевод: «I can swim».', ['Я умею плавать.', 'Я не умею плавать.', 'Я хочу плавать.', 'Я люблю плавать.'], 0, 'I can swim — я умею плавать.'),
        ch('Выбери правильный вариант: She ___ sing well.', ['can', 'cans', 'to can', 'can to'], 0, 'После can глагол употребляется без изменений: She can sing.'),
        inp('Переведи на английский «прыгать».', ['jump'], 'Прыгать — jump.'),
        ch('Какое предложение означает «Я не умею летать»?', ['I can fly.', 'I cannot fly.', 'I can swim.', 'I fly can not.'], 1, 'Отрицание: cannot (can not) + глагол: I cannot fly.'),
      ],
    },
    {
      id: 'e12', grade: 5, title: 'Past Simple: was / were',
      tasks: [
        ch('Выбери правильный вариант: I ___ at home yesterday.', ['am', 'is', 'was', 'were'], 2, 'С местоимением I в прошедшем времени используем was: I was at home.'),
        ch('Выбери правильный вариант: They ___ in the park yesterday.', ['was', 'were', 'are', 'is'], 1, 'С they, we, you используем were: They were in the park.'),
        ch('Выбери правильный вариант: She ___ happy yesterday.', ['was', 'were', 'is', 'are'], 0, 'С he, she, it используем was: She was happy.'),
        inp('Вставь пропущенное слово: We ___ at school yesterday. (was / were)', ['were'], 'С we используем were: We were at school.'),
        ch('Что означает слово «yesterday»?', ['Сегодня', 'Вчера', 'Завтра', 'Сейчас'], 1, 'Yesterday — вчера.'),
      ],
    },
  ],
});
