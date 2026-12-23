# Plaza Mayor

Interactive Spanish course from A1 to C2, set in Spanish cities.

- 90 lessons with rules, examples, a short story text, a city postcard, extra explanations and seven to ten exercises each
- 60 stories and 60 articles (ten of each for every level) with highlighted grammar, a meaning for every word, gap filling and five or six kinds of comprehension exercise
- Translation from English: 1,451 sentences, by topic or by grammar lesson, plus numbers, times, dates and prices, and 44 longer texts. Pass a sentence, save it for later, or repeat your mistakes
- About 1,450 flashcards with automatic pronunciation
- My saved words and My saved sentences: lists on the Vocabulary and Translate pages where you can add, edit, erase and practise your own. Words can also be saved while reading a story
- Palabra del día on the home page: a new word every day, level B1 or higher, with its meaning and an example
- My mistakes under Practice: everything missed in the lessons, mixed practice and the games
- Study lists of 60 proverbs and 84 verbs with their preposition, inside their two games
- Cities can also be lit by hand, at the bottom of each lesson
- Seven games, a daily challenge of ten questions on what you studied in the last three days, a streak, and a map that lights up city by city
- A small study timer in the header: start, pause and reset. It keeps counting from page to page
- Download, upload or reset your progress from the bottom of any page, to back it up or move it to another device
- Endless number practice (under Practice), verb tables with a drill, mixed practice and a level test

## Put it online with GitHub Pages

1. On GitHub, create a new **public** repository, for example `plaza-mayor`.
2. Choose **Add file**, then **Upload files**. Drag in **all the files from this folder** (the files, not the folder itself) and choose **Commit changes**.
3. Open **Settings**, then **Pages**. Under **Branch** choose `main` and `/ (root)`, then **Save**.
4. After a minute or two the site is at `https://YOUR-NAME.github.io/plaza-mayor/`.

## Update the site later

1. Open your repository on GitHub and choose **Add file**, then **Upload files**.
2. Unzip the new version and drag in **all the files from the folder**. Files with the same name are replaced, new ones are added.
3. Choose **Commit changes**. The site updates by itself after one or two minutes.
4. If you still see the old version, reload with Ctrl+F5 (Mac: Cmd+Shift+R). Your progress is stored in your browser and stays.

You can also open `index.html` on your computer by double-clicking it. Nothing needs to be installed.

## Change the look

All colours are at the top of `style.css`. Each level has its own city palette (`.p-a1` Sevilla, `.p-a2` Valencia, `.p-b1` Barcelona, `.p-b2` Granada, `.p-c1` Madrid, `.p-c2` Consuegra), and `--a1` to `--b2`, `--lc1` and `--lc2` set the level colours.

## Change the content

- Lesson texts: `a1.html`, `a2.html`, `b1.html`, `b2.html`, `c1.html`, `c2.html`
- Exercises: `exercises.js` and `exercises-more.js`
- Stories and articles: `read-a1.js` to `read-c2.js`, their list in `read-list.js`, word meanings in `glossary.js` (how they work: `read.js`)
- Games, proverbs and verbs with prepositions: `games.js`
- Words for Palabra del día: `palabra.js`
- Translation sentences: `translations.js` and `translations-grammar.js` (how they work: `translate.js`)
- Flashcards: `vocabulary-data.js` (how they work: `cards.js`)
- Numbers: `numbers.js` and `numcore.js`
- Verbs: `verbs.js`

## Credits

All lessons, exercises, sentences, stories, articles and drawings were made for this site. No song lyrics, book passages, photos or characters from other works are used. Real people, places and works are mentioned only as facts. Map outline: Natural Earth (public domain). Fonts: Alegreya Sans and Ibarra Real Nova, SIL Open Font License (see `font-licenses.txt`; keep that file with the fonts).
