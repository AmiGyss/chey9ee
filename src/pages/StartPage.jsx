import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './StartPage.css'

const TITLE = '欢迎来到茄之宇宙 (◍ゝω╹◍)✧'

function useTypewriter(text, speed = 110) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDisplayed('')
    setDone(false)
    let i = 0
    const timer = setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) {
        setDone(true)
        clearInterval(timer)
      }
    }, speed)
    return () => clearInterval(timer)
  }, [text, speed])

  return { displayed, done }
}

const FRUITS = [
  { emoji: '🍎', top: '8%',   left: '6%',  size: 72, delay: '0s',   dur: '4.2s' },
  { emoji: '🍊', top: '14%',  right: '8%', size: 64, delay: '0.6s', dur: '4.8s' },
  { emoji: '🍒', top: '38%',  left: '4%',  size: 56, delay: '1.1s', dur: '3.9s' },
  { emoji: '🍓', top: '55%',  right: '5%', size: 60, delay: '0.3s', dur: '4.5s' },
  { emoji: '🍇', bottom: '12%', left: '10%', size: 68, delay: '1.5s', dur: '5s' },
  { emoji: '🍑', bottom: '18%', right: '7%', size: 70, delay: '0.8s', dur: '4.3s' },
  { emoji: '🥝', top: '72%',  left: '15%', size: 52, delay: '1.8s', dur: '4.6s' },
  { emoji: '🍋', top: '25%',  right: '18%', size: 50, delay: '2.1s', dur: '3.7s' },
]

export default function StartPage() {
  const navigate = useNavigate()
  const { displayed, done } = useTypewriter(TITLE, 100)

  return (
    <div className="start-page">
      {FRUITS.map((f, idx) => (
        <span
          key={idx}
          className="fruit"
          style={{
            top: f.top,
            left: f.left,
            right: f.right,
            bottom: f.bottom,
            fontSize: f.size,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
        >
          {f.emoji}
        </span>
      ))}

      <div className="start-content">
        <h1 className="start-title">
          {displayed}
          <span className={`caret${done ? ' blink' : ''}`}>▍</span>
        </h1>

        <button
          className="start-btn"
          onClick={() => navigate('/introduction')}
        >
          开始探索 ✿
        </button>
      </div>
    </div>
  )
}
