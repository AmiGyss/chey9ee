import { useState, useEffect, useMemo } from 'react'
import './OpeningPage.css'
import {
  AppleIcon, AvocadoIcon, BananaIcon, BellPepperIcon,
  BroccoliIcon, CarrotIcon, CherryIcon, CornIcon,
  EggplantIcon, GrapeIcon, LemonIcon, MangoIcon,
  MushroomIcon, OrangeIcon, PeachIcon, PearIcon,
  PopcornIcon, PotatoIcon, PumpkinIcon, RaspberryIcon,
  SeedlingIcon, StrawberryIcon, TomatoIcon,
  AcornIcon, FlowerIcon, LeafIcon, SunflowerIcon,
  CatIcon, DogIcon, BirdIcon, FishIcon, FrogIcon,
  BearIcon, RabbitIcon, FoxIcon, LionIcon, MonkeyIcon,
  ChickenIcon, OwlIcon, BeeIcon, ButterflyIcon, TurtleIcon,
  CrabIcon, WhaleIcon, PenguinIcon, KoalaIcon, MouseIcon,
  SnailIcon, LadybugIcon, OctopusIcon, JellyfishIcon,
  ElephantIcon, BatIcon, StarfishIcon
} from 'naive-icons'

const FRUIT_ICONS = [
  AppleIcon, AvocadoIcon, BananaIcon, BellPepperIcon,
  BroccoliIcon, CarrotIcon, CherryIcon, CornIcon,
  EggplantIcon, GrapeIcon, LemonIcon, MangoIcon,
  MushroomIcon, OrangeIcon, PeachIcon, PearIcon,
  PopcornIcon, PotatoIcon, PumpkinIcon, RaspberryIcon,
  SeedlingIcon, StrawberryIcon, TomatoIcon,
  AcornIcon, FlowerIcon, LeafIcon, SunflowerIcon,
  CatIcon, DogIcon, BirdIcon, FishIcon, FrogIcon,
  BearIcon, RabbitIcon, FoxIcon, LionIcon, MonkeyIcon,
  ChickenIcon, OwlIcon, BeeIcon, ButterflyIcon, TurtleIcon,
  CrabIcon, WhaleIcon, PenguinIcon, KoalaIcon, MouseIcon,
  SnailIcon, LadybugIcon, OctopusIcon, JellyfishIcon,
  ElephantIcon, BatIcon, StarfishIcon
]

const FRUIT_COLORS = [
  '#FFD1DC', '#FFE4B5', '#DDA0DD', '#98FB98',
  '#87CEEB', '#FFB6C1', '#F0E68C', '#DDA0DD',
  '#B0E0E6', '#FFEFD5', '#FFC0CB', '#E0FFE0',
  '#FFE4E1', '#E6E6FA', '#F0FFF0', '#FFF0F5'
]

const TITLE_TEXT = '欢迎来到茄之宇宙'
const TITLE_EMOJI = '(◍ゝω╹◍)✧'
const SUBTITLE = '持续建设中……'

export default function OpeningPage({ onStartLoading }) {
  const [subtitleDisplayed, setSubtitleDisplayed] = useState('')
  const [typingDone, setTypingDone] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const fruits = useMemo(() => {
    const LAYOUT = [
      { top: '-15%', left: '-15%',  rotate: -15 },
      { top: '-20%', right: '-10%', rotate: 20 },
      { bottom: '-15%', left: '-10%', rotate: 10 },
      { bottom: '-20%', right: '-15%', rotate: -20 },
      { top: '-25%', left: '40%',   rotate: 5 },
      { bottom: '-18%', left: '42%', rotate: -5 },
    ]

    const result = []
    const used = new Set()
    for (let i = 0; i < LAYOUT.length; i++) {
      const pos = LAYOUT[i]
      let idx
      let attempts = 0
      do {
        idx = Math.floor(Math.random() * FRUIT_ICONS.length)
        attempts++
      } while (used.has(idx) && attempts < 50)
      used.add(idx)
      const IconComp = FRUIT_ICONS[idx]
      const color = FRUIT_COLORS[Math.floor(Math.random() * FRUIT_COLORS.length)]
      result.push({
        id: i,
        Icon: IconComp,
        color,
        anchor: { top: pos.top, left: pos.left, right: pos.right, bottom: pos.bottom },
        rotate: pos.rotate,
        delay: (Math.random() * 2).toFixed(2),
        duration: (4 + Math.random() * 4).toFixed(2),
      })
    }
    return result
  }, [])

  useEffect(() => {
    let i = 0
    const step = () => {
      i++
      setSubtitleDisplayed(SUBTITLE.slice(0, i))
      if (i >= SUBTITLE.length) {
        setTypingDone(true)
        return
      }
      const isTail = i >= SUBTITLE.length - 3
      setTimeout(step, isTail ? 400 : 220)
    }
    const t = setTimeout(step, 220)
    return () => clearTimeout(t)
  }, [])

  const handleStart = () => {
    if (leaving) return
    setLeaving(true)
    onStartLoading?.()
  }

  return (
    <div
      className={`opening-page ${leaving ? 'opening-leave' : ''}`}
    >
      <div className="opening-bg-fruits">
        {fruits.map((f) => (
          <div
            key={f.id}
            className="opening-fruit"
            style={{
              ...f.anchor,
              color: f.color,
              ['--fruit-rotate']: `${f.rotate}deg`,
              ['--fruit-duration']: `${f.duration}s`,
              ['--fruit-delay']: `${f.delay}s`,
            }}
          >
            <f.Icon size={550} />
          </div>
        ))}
      </div>

      <div className="opening-content">
        <h1 className="opening-title">
          <span className="opening-title-text">{TITLE_TEXT}</span>
          <span className="opening-title-emoji">{TITLE_EMOJI}</span>
        </h1>
        <p className="opening-subtitle">
          {subtitleDisplayed}
          {!typingDone && <span className="opening-cursor">|</span>}
        </p>

        <button
          className="opening-btn"
          onClick={handleStart}
        >
          开始探索
        </button>
      </div>
    </div>
  )
}
