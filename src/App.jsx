import { useRef, useState } from 'react'
import { Check, ArrowRight } from 'lucide-react'
import { VERBS, PERFEKT_VERBS, PRONOUNS, expectedFor, isCorrect } from './verbs'
import { cardId, loadBoxes, boxOf, moveCard, pickVerb, countBoxes } from './leitner'
import { charDiff } from './diff'
import Stats from './components/Stats'

const GROUPS = [
  { id: 'all', de: 'Alle Verben', en: 'All verbs' },
  { id: 'irregular', de: 'Unregelmäßige', en: 'Irregular' },
  { id: 'modal', de: 'Modalverben', en: 'Modal' },
  { id: 'regular', de: 'Regelmäßig', en: 'Regular' },
  { id: 'separable', de: 'Trennbare Verben', en: 'Separable' },
]

const TENSES = [
  { id: 'praesens', de: 'Präsens', en: 'Present' },
  { id: 'perfekt', de: 'Perfekt (haben/sein)', en: 'Perfect (haben/sein)' },
]

function loadSetting(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null //storage blocked, use the default
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    //storage blocked, it just won't survive a reload
  }
}

function getPool(tense, group) {
  if (tense === 'perfekt') return PERFEKT_VERBS //Perfekt has its own list, groups don't apply there
  if (group === 'all') return VERBS
  return VERBS.filter((verb) => verb.group === group)
}

function newCard(tense, group, boxes) {
  const verb = pickVerb(boxes, tense, getPool(tense, group))
  const idx = Math.floor(Math.random() * 6) //random pronoun, Leitner doesn't care which one
  return { tense, verb, idx, id: cardId(tense, verb.inf) }
}

function wantsLessMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}

// confetti only on every 5th in a row or when a verb moves up a box, so it means something
function confetti() {
  if (wantsLessMotion()) return
  const colors = ['#6b4bd6', '#3d2e5c', '#1c6b45', '#b02a4f', '#b35c00', '#d3cfe0']
  const x = innerWidth / 2
  const y = innerHeight * 0.42
  for (let i = 0; i < 26; i++) {
    const piece = document.createElement('div')
    piece.className = 'dt-confetti'
    piece.style.background = colors[i % colors.length]
    document.body.appendChild(piece)

    const angle = Math.random() * Math.PI * 2 //random direction
    const dist = 120 + Math.random() * 220
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist - 60 + 280 //+280 so it falls down at the end
    const spin = Math.round(Math.random() * 720 - 360)
    const anim = piece.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x + dx}px, ${y + dy}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(0.2,0.7,0.2,1)' },
    )
    anim.onfinish = () => piece.remove() //otherwise the divs pile up in the DOM
  }
}

export default function App() {
  const [tense, setTense] = useState('praesens')
  const [group, setGroup] = useState('all')
  const [boxes, setBoxes] = useState(loadBoxes)
  const [card, setCard] = useState(() => newCard('praesens', 'all', loadBoxes()))
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const [correct, setCorrect] = useState(false)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(() => Number(loadSetting('dt_best_streak')) || 0)
  const [seen, setSeen] = useState(0)
  const [right, setRight] = useState(0)
  const [immersive, setImmersive] = useState(() => loadSetting('dt_immersive') === '1') //"Nur Deutsch" mode
  const cardRef = useRef(null)

  const expected = expectedFor(card)
  const pronoun = PRONOUNS[card.idx]
  const accuracy = seen ? Math.round((right / seen) * 100) : 0
  const boxCounts = countBoxes(boxes, tense, getPool(tense, group))
  let diff = null
  if (checked && !correct) diff = charDiff(answer.trim(), expected)

  //tense and group are passed in because right after setTense/setGroup the state still has the old value
  function showNext(newTense, newGroup) {
    setCard(newCard(newTense, newGroup, boxes))
    setAnswer('')
    setChecked(false)
    setCorrect(false)
  }

  function shakeOrPop(ok) {
    if (wantsLessMotion() || !cardRef.current) return
    let frames = [{ scale: 1 }, { scale: 1.035 }, { scale: 1 }] //small pop when right
    if (!ok) frames = [0, -11, 9, -6, 4, 0].map((x) => ({ translate: x + 'px' })) //"no" head shake when wrong
    cardRef.current.animate(frames, { duration: 450, easing: 'ease-out' })
  }

  function check() {
    if (answer.trim() === '') return
    const ok = isCorrect(answer, expected)
    setChecked(true)
    setCorrect(ok)
    setSeen(seen + 1)
    shakeOrPop(ok)

    const oldBox = boxOf(boxes, card.id)
    const newBoxes = moveCard(boxes, card.id, ok)
    setBoxes(newBoxes)

    if (!ok) {
      setStreak(0)
      return
    }
    const newStreak = streak + 1
    setRight(right + 1)
    setStreak(newStreak)
    if (newStreak % 5 === 0 || boxOf(newBoxes, card.id) > oldBox) confetti() //box 5 can't go higher, so no confetti there
    if (newStreak > best) {
      setBest(newStreak)
      saveSetting('dt_best_streak', String(newStreak))
    }
  }

  function onSubmit(e) {
    e.preventDefault()
    if (checked)
      showNext(tense, group) //same button (and Enter) is "Check" first, then "Next"
    else check()
  }

  function changeTense(newTense) {
    setTense(newTense)
    showNext(newTense, group)
  }

  function changeGroup(newGroup) {
    setGroup(newGroup)
    showNext(tense, newGroup)
  }

  function changeLanguage(onlyGerman) {
    setImmersive(onlyGerman)
    saveSetting('dt_immersive', onlyGerman ? '1' : '0')
  }

  let cardClass = 'card'
  if (checked && correct) cardClass += ' card--ok'
  if (checked && !correct) cardClass += ' card--no'

  return (
    <div className="app">
      <header className="head">
        <div className="head__row">
          <h1 className="title">Konjugationstrainer</h1>
          <div className="lang" role="group" aria-label="Sprache der Hinweise / gloss language">
            <button
              type="button"
              className={`lang__opt ${!immersive ? 'lang__opt--on' : ''}`}
              onClick={() => changeLanguage(false)}
              aria-pressed={!immersive}
              title="Show English glosses alongside the German"
            >
              DE + EN
            </button>
            <button
              type="button"
              className={`lang__opt ${immersive ? 'lang__opt--on' : ''}`}
              onClick={() => changeLanguage(true)}
              aria-pressed={immersive}
              title="Hide English glosses for a harder drill"
            >
              Nur Deutsch
            </button>
          </div>
        </div>
        <p className="sub-de">
          Auf dieser Seite können Sie deutsche Verben üben. Wählen Sie eine Zeitform und eine Verbgruppe, lesen Sie den
          Satz und schreiben Sie die richtige Form des Verbs.
        </p>
        {!immersive && (
          <p className="sub-en">
            On this page you can practise German verbs. Choose a tense and a verb group, read the sentence and write the
            correct form of the verb.
          </p>
        )}
      </header>

      <div className="groups">
        {TENSES.map((t) => (
          <button key={t.id} className={`chip ${tense === t.id ? 'chip--on' : ''}`} onClick={() => changeTense(t.id)}>
            <span className="chip-de">{t.de}</span>
            {!immersive && <span className="chip-en">{t.en}</span>}
          </button>
        ))}
      </div>

      {tense === 'praesens' && (
        <div className="groups">
          {GROUPS.map((g) => (
            <button key={g.id} className={`chip ${group === g.id ? 'chip--on' : ''}`} onClick={() => changeGroup(g.id)}>
              <span className="chip-de">{g.de}</span>
              {!immersive && <span className="chip-en">{g.en}</span>}
            </button>
          ))}
        </div>
      )}

      <main ref={cardRef} className={cardClass}>
        <div className="prompt">
          <span className="prompt__pron">{pronoun}</span>
          <span className="prompt__blank">{'_'.repeat(Math.max(6, expected.length + 2))}</span>
        </div>

        <div className="prompt__verb">
          {tense === 'perfekt' && (
            <>
              <span className="verb-de">{card.verb.partizip}</span>
              <span className="verb-rule" aria-hidden="true" />
            </>
          )}
          <span className="verb-de">{card.verb.inf}</span>
          {!immersive && (
            <>
              <span className="verb-sep">(</span>
              <span className="verb-en">{card.verb.en}</span>
              <span className="verb-sep">)</span>
            </>
          )}
        </div>

        <form onSubmit={onSubmit} className="answer">
          <input
            className="answer__input"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={
              tense === 'perfekt'
                ? 'Schreiben Sie das Hilfsverb hier ... (write haben/sein here)'
                : 'Schreiben Sie das konjugierte Verb hier ... (write the conjugated verb here)'
            }
            autoFocus
            spellCheck={false}
            autoComplete="off"
            disabled={checked}
          />
          <button className="answer__btn" type="submit">
            {checked ? (
              <>
                <ArrowRight className="btn-ico" aria-hidden="true" />
                <span className="btn-de">Weiter</span>
                {!immersive && <span className="btn-en">Next</span>}
              </>
            ) : (
              <>
                <Check className="btn-ico" aria-hidden="true" />
                <span className="btn-de">Prüfen</span>
                {!immersive && <span className="btn-en">Check</span>}
              </>
            )}
          </button>
        </form>

        {checked && (
          <div className={`feedback ${correct ? 'feedback--ok' : 'feedback--no'}`}>
            {correct ? (
              <span>Richtig!{!immersive && ' (Correct!)'}</span>
            ) : (
              <>
                <span>
                  Falsch. Die richtige Antwort ist:{' '}
                  <strong>
                    {pronoun} {expected}
                  </strong>
                  {!immersive && (
                    <>
                      {' '}
                      (Wrong. The correct answer is:{' '}
                      <strong>
                        {pronoun} {expected}
                      </strong>
                      )
                    </>
                  )}
                </span>
                {diff && (diff.typedMiddle || diff.expectedMiddle) && (
                  <div className="diff" aria-label="Character comparison">
                    <div className="diff__row">
                      <span className="diff__tag">You</span>
                      <span className="diff__word">
                        {diff.prefix}
                        <span className="diff__bad">{diff.typedMiddle || '(nichts)'}</span>
                      </span>
                    </div>
                    <div className="diff__row">
                      <span className="diff__tag">Correct</span>
                      <span className="diff__word">
                        {diff.prefix}
                        <span className="diff__good">{diff.expectedMiddle}</span>
                        {diff.suffix}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      <Stats streak={streak} accuracy={accuracy} boxCounts={boxCounts} />
      <p className="best-streak">
        Best streak: <strong>{best}</strong>
      </p>
      <footer className="site-foot">
        © 2026 David Jelen |{' '}
        <a href="https://github.com/jelenProgramming" target="_blank" rel="noopener noreferrer">
          jelenProgramming
        </a>
      </footer>
    </div>
  )
}
