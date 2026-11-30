import { useNavigate } from 'react-router-dom'
import './IntroductionPage.css'

export default function IntroductionPage() {
  const navigate = useNavigate()

  return (
    <div className="intro-page">
      <div className="intro-card">
        <h1 className="intro-title">✿ 关于茄之宇宙 ✿</h1>

        <div className="intro-body">
          <p>
            欢迎来到 茄之宇宙 ～ 这里是一个充满温柔色彩的小角落 🍆
          </p>
          <p>
            在这里你可以找到各种皮肤材质、实用的绑键命令，以及一些有趣的复制文案。
            希望这片小小的宇宙能给你带来一点点治愈和快乐 (◍•ᴗ•◍)
          </p>
          <p>
            页面还在慢慢搭建中，更多精彩内容即将上线，敬请期待 ✨
          </p>
        </div>

        <button
          className="back-btn"
          onClick={() => navigate('/')}
        >
          ← 返回首页
        </button>
      </div>
    </div>
  )
}
