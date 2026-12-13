import { Flame, Target, Layers } from 'lucide-react'

// accuracy and streak are per session, the box bar is the real progress (how many verbs left box 1)
// every segment grows by how many verbs are in that box, so the bar is a little histogram
export default function Stats({ streak, accuracy, boxCounts }) {
  return (
    <div className="stats">
      <div className="statbox statbox--big">
        <Target className="statbox__ico" aria-hidden="true" />
        <div className="statbox__value">{accuracy}%</div>
        <div className="statbox__label">Accuracy</div>
      </div>
      <div className="statbox statbox--big">
        <Flame className="statbox__ico statbox__ico--flame" aria-hidden="true" />
        <div className="statbox__value">{streak}</div>
        <div className="statbox__label">Streak</div>
      </div>
      <div className="statbox statbox--wide">
        <div className="statbox__head">
          <Layers className="statbox__ico" aria-hidden="true" />
          <span className="statbox__label">Leitner boxes</span>
        </div>
        <div className="boxbar" title="Box 1 (drilled often) through box 5 (mastered)">
          {boxCounts.map((count, i) => (
            <div className="boxbar__seg" key={i} style={{ flexGrow: count }}>
              <span className="boxbar__count">{count}</span>
              <span className="boxbar__num">{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
