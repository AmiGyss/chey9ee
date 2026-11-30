import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { Title, NoData, Loading, Tooltip } from 'animal-island-ui'
import 'animal-island-ui/style'
import OpeningPage from './OpeningPage'
import { copywritingData } from './data/copywritingData'
import { commonCommands, teamCommands, practiceCommands } from './data/tableData'
import { keyboardKeys, mouseKeys } from './data/keyboardData'
import avatarImg from './assets/茄子头像.png'
import lightSubtitleImg from './assets/浅色水印.png'
import darkSubtitleImg from './assets/深色水印.png'
import { MoonIcon, SunIcon, MoreHorizontalIcon } from 'naive-icons'
import juziImg from './assets/材质/皮肤/Juzi.png'
import juziNinjaImg from './assets/材质/皮肤/Juzi_x_ninja.png'
import mangguoImg from './assets/材质/皮肤/Mangguo.png'
import qiezImg from './assets/材质/皮肤/Qiez.png'
import qiezi53Img from './assets/材质/皮肤/Qiezi5.3.png'
import qieziGlowImg from './assets/材质/皮肤/Qiezi_glow.png'
import qieziNinjaImg from './assets/材质/皮肤/Qiezi_x_ninja.png'
import taoziImg from './assets/材质/皮肤/Taozi.png'
import yiupPigImg from './assets/材质/皮肤/yiup_pig.png'
import yiupig2Img from './assets/材质/皮肤/yiupig2.png'
import focus4kImg from './assets/材质/武器/Focus+.4K.png'
import fishgameKinmnImg from './assets/材质/武器/fishgame_kinmn.png'
import coloarImg from './assets/材质/表情/coloar.png'
import guiCursorImg from './assets/材质/光标/gui_cursor.png'
import purpleImg from './assets/材质/光标/purple.png'
import trianglecursorImg from './assets/材质/光标/trianglecursor.png'
import homemadeArrowImg from './assets/材质/箭头/自制.png'
import arrow4Img from './assets/材质/箭头/箭头4.png'
import bluePinkStarsPreviewImg from './assets/材质/背景/蓝粉星星预览.png'
import harmonyHudImg from './assets/材质/其它/Harmony-hud-08.png'
import gazeExtrasImg from './assets/材质/其它/Gaze-extras-04.png'
import heartOtherImg from './assets/材质/其它/爱心.png'
import strongWeakImg from './assets/材质/其它/strong_weak.png'
import hudImg from './assets/材质/其它/hud.png'
import flash3Img from './assets/材质/其它/闪3.png'
import starOtherImg from './assets/材质/其它/星.png'
import './App.css'

const navGroups = [
  {
    title: 'DDNet',
    items: [
      {
        label: '皮肤材质',
        tabs: ['皮肤', '武器', '表情', '光标', '箭头', '背景', '其它'],
        cardsByTab: {
          皮肤: [
            { label: 'Juzi', img: juziImg, file: '/downloads/材质/皮肤/Juzi.png' },
            { label: 'Juzi_x_ninja', img: juziNinjaImg, file: '/downloads/材质/皮肤/Juzi_x_ninja.png' },
            { label: 'Mangguo', img: mangguoImg, file: '/downloads/材质/皮肤/Mangguo.png' },
            { label: 'Qiez', img: qiezImg, file: '/downloads/材质/皮肤/Qiez.png' },
            { label: 'Qiezi5.3', img: qiezi53Img, file: '/downloads/材质/皮肤/Qiezi5.3.png' },
            { label: 'Qiezi_glow', img: qieziGlowImg, file: '/downloads/材质/皮肤/Qiezi_glow.png' },
            { label: 'Qiezi_x_ninja', img: qieziNinjaImg, file: '/downloads/材质/皮肤/Qiezi_x_ninja.png' },
            { label: 'Taozi', img: taoziImg, file: '/downloads/材质/皮肤/Taozi.png' },
            { label: 'yiup_pig', img: yiupPigImg, file: '/downloads/材质/皮肤/yiup_pig.png' },
            { label: 'yiupig2', img: yiupig2Img, file: '/downloads/材质/皮肤/yiupig2.png' },
          ],
          武器: [
            { label: 'Focus+.4K', img: focus4kImg, file: '/downloads/材质/武器/Focus+.4K.png' },
            { label: 'fishgame_kinmn', img: fishgameKinmnImg, file: '/downloads/材质/武器/fishgame_kinmn.png' },
          ],
          表情: [
            { label: 'coloar', img: coloarImg, file: '/downloads/材质/表情/coloar.png' },
          ],
          光标: [
            { label: 'gui_cursor', img: guiCursorImg, file: '/downloads/材质/光标/gui_cursor.png' },
            { label: 'purple', img: purpleImg, file: '/downloads/材质/光标/purple.png' },
            { label: 'trianglecursor', img: trianglecursorImg, file: '/downloads/材质/光标/trianglecursor.png' },
          ],
          箭头: [
            { label: '自制', img: homemadeArrowImg, file: '/downloads/材质/箭头/自制.png' },
            { label: '箭头4', img: arrow4Img, file: '/downloads/材质/箭头/箭头4.png' },
          ],
          背景: [
            { label: '蓝粉星星', img: bluePinkStarsPreviewImg, file: '/downloads/材质/背景/蓝粉星星.map' },
          ],
          其它: [
            { label: 'Harmony-hud-08', img: harmonyHudImg, file: '/downloads/材质/其它/Harmony-hud-08.png' },
            { label: 'Gaze-extras-04', img: gazeExtrasImg, file: '/downloads/材质/其它/Gaze-extras-04.png' },
            { label: '爱心', img: heartOtherImg, file: '/downloads/材质/其它/爱心.png' },
            { label: 'strong_weak', img: strongWeakImg, file: '/downloads/材质/其它/strong_weak.png' },
            { label: 'hud', img: hudImg, file: '/downloads/材质/其它/hud.png' },
            { label: '闪3', img: flash3Img, file: '/downloads/材质/其它/闪3.png' },
            { label: '星', img: starOtherImg, file: '/downloads/材质/其它/星.png' },
          ],
        },
      },
      {
        label: '绑键命令',
        type: 'code',
        tabs: ['控制台', '聊天框'],
        codeByTab: {
          控制台: [
            { label: '社区皮肤下载', code: 'cl_download_community_skins 1; cl_skin_community_download_url "https://skins.ddstats.tw/"' },
          ],
          聊天框: [
            { label: '聊天', code: '按下 T 键打开聊天框', group: '基本操作' },
            { label: '队伍', code: '按下 U 键打开队伍聊天', group: '基本操作' },
            { label: '全局', code: '按下 Y 键打开全局聊天', group: '基本操作' },
            { label: '私聊', code: '按下 F 键打开私聊', group: '高级功能' },
            { label: '好友', code: '按下 O 键打开好友列表', group: '高级功能' },
            { label: '设置', code: '按下 ESC 键打开设置', group: '高级功能' },
          ],
        },
      },
      {
        label: '复制文案',
        type: 'code',
        tabs: ['经典', '求救', '夸赞', '负面', '嘴硬', '乱回', '引用'],
      },
    ],
  },
  {
    title: 'Minecraft',
    items: [],
  },
]

const INTRO_NAV = '__intro__'

function App() {
  const [showOpening, setShowOpening] = useState(true)
  const [loadingActive, setLoadingActive] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [activeNav, setActiveNav] = useState(INTRO_NAV)
  const [activeTab, setActiveTab] = useState('皮肤')
  const [activeSubTab, setActiveSubTab] = useState(0)
  const [savedTabs, setSavedTabs] = useState({})
  const [toast, setToast] = useState(null)
  const [toastLeaving, setToastLeaving] = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)

  const scrollRef = useRef(null)
  const scrollPositions = useRef({})

  const scrollKey = (nav, tab) => `${nav}::${tab}`
  const isIntro = activeNav === INTRO_NAV

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
  }, [darkMode])

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const key = scrollKey(activeNav, activeTab)
    const pos = scrollPositions.current[key] ?? 0
    el.scrollTop = pos
  }, [activeNav, activeTab])

  useEffect(() => {
    if (!toast) return
    setToastLeaving(false)
    const t = setTimeout(() => setToastLeaving(true), 3200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!toastLeaving) return
    const t = setTimeout(() => {
      setToast(null)
      setToastLeaving(false)
    }, 250)
    return () => clearTimeout(t)
  }, [toastLeaving])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCard(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleDownload = async (card, e) => {
    e.stopPropagation()
    const targetFile = card.file ?? card.img
    if (!targetFile) return
    try {
      const res = await fetch(targetFile)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const ext = (card.file ?? card.img).split('.').pop().split('?')[0]
      a.download = `${card.label}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setToast({ id: Date.now(), msg: '下载成功！' })
    } catch {
      setToast({ id: Date.now(), msg: '下载失败' })
    }
  }

  const currentItem = isIntro ? null : navGroups
    .flatMap((g) => g.items)
    .find((i) => i.label === activeNav)
  const currentTabs = currentItem?.tabs ?? []
  const isCodeType = currentItem?.type === 'code'
  const isCopyPage = activeNav === '复制文案'
  const isBindPage = activeNav === '绑键命令'
  const currentData = isCopyPage
    ? (copywritingData[activeTab] ?? [])
    : isCodeType
      ? (currentItem?.codeByTab?.[activeTab] ?? [])
      : (currentItem?.cardsByTab?.[activeTab] ?? [])

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setToast({ msg: '复制成功！', id: Date.now() })
    } catch (err) {}
  }

  const handleNavClick = (label, firstTab) => {
    const el = scrollRef.current
    if (el) scrollPositions.current[scrollKey(activeNav, activeTab)] = el.scrollTop
    setSavedTabs(prev => {
      const next = { ...prev, [activeNav]: activeTab }
      const saved = next[label]
      setActiveTab(saved ?? firstTab)
      return next
    })
    setActiveNav(label)
    setActiveSubTab(0)
    setSelectedCard(null)
  }

  const goToIntro = () => {
    const el = scrollRef.current
    if (el) scrollPositions.current[scrollKey(activeNav, activeTab)] = el.scrollTop
    setActiveNav(INTRO_NAV)
    setActiveSubTab(0)
    setSelectedCard(null)
  }

  const handleTabClick = (tab) => {
    const el = scrollRef.current
    if (el) scrollPositions.current[scrollKey(activeNav, activeTab)] = el.scrollTop
    setActiveTab(tab)
    setActiveSubTab(0)
  }

  const handleStartLoading = () => {
    setLoadingActive(true)
    setTimeout(() => {
      setShowOpening(false)
      setTimeout(() => {
        setLoadingActive(false)
      }, 200)
    }, 350)
  }

  return (
    <div className="layout">
      {showOpening && <OpeningPage onStartLoading={handleStartLoading} />}
      <Loading active={loadingActive} type="circle" showBoat={false} fadeDuration={0.5} zIndex={10000} />
      {toast && (
        <div key={toast.id} className={`toast ${toastLeaving ? 'toast-leave' : ''}`}>
          <svg className="toast-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <span>{toast.msg}</span>
          <button className="toast-close" onClick={() => { setToastLeaving(true); setTimeout(() => setToast(null), 250) }}>×</button>
        </div>
      )}
      <aside className={`sidebar ${darkMode ? 'dark' : ''}`}>
        <div className="avatar clickable" onClick={goToIntro}>
          <img src={avatarImg} alt="avatar" />
        </div>
        <img className="sidebar-subtitle-img clickable" src={darkMode ? darkSubtitleImg : lightSubtitleImg} alt="茄之宇宙" onClick={goToIntro} />

        <hr className="sidebar-divider" />

        <nav className="nav">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.title}>
              <div className="nav-group-title">{group.title}</div>
              {group.items.map((item) => (
                <button
                  key={item.label}
                  className={`nav-item ${activeNav === item.label ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.label, item.tabs[0])}
                >
                  <span className="nav-label">{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item">
            <span className="nav-label">也可以在这里找到我:D</span>
          </button>
        </div>

        <svg className="sidebar-waves" viewBox="0 0 220 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,40 C30,20 60,50 90,30 C120,10 150,50 180,30 C200,16 210,22 220,28 L220,60 L0,60 Z" />
          <path className="wave-back" d="M0,45 C25,30 55,55 85,40 C115,25 145,55 175,40 C195,30 210,35 220,38 L220,60 L0,60 Z" />
        </svg>
      </aside>

      <div className="right-col">
        <div className="top-row">
          {isIntro ? (
            <Title variant="layer" color="purple" size="large">茄之宇宙</Title>
          ) : currentTabs.length > 1 ? (
            <div className="tab-bar">
              {currentTabs.map((tab) => (
                <button
                  key={tab}
                  className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => handleTabClick(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          ) : null}

          <label className={`theme-switch ${darkMode ? 'on' : ''}`}>
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => setDarkMode(!darkMode)}
            />
            <span className="switch-track">
              <span className="switch-icon switch-icon-off"><SunIcon /></span>
              <span className="switch-icon switch-icon-on"><MoonIcon /></span>
              <span className="switch-thumb" />
            </span>
          </label>
        </div>

        <main className={`main ${darkMode ? 'dark' : ''}`}>
          {activeNav === '皮肤材质' && (
            <p className="disclaimer">部分资源来自网络，侵删</p>
          )}
          {isCodeType && isCopyPage && (
            <p className="disclaimer">控制台版&quot;bind&quot;后按键需修改，轮盘版需要第三方客户端</p>
          )}
        <div className="content">
          <div ref={scrollRef} className="content-inner">
          {isIntro ? (
            <NoData
              variant="default"
              size="large"
              title="暂无数据"
              description="这里还什么都没有"
              bordered
              style={{ width: '100%', height: '100%', minHeight: 480 }}
            />
          ) : isCodeType && isCopyPage ? (
            <div className="copy-wrap">
              {activeTab === '引用' && (() => {
                const subGroups = [...new Set(currentData.map(i => i.subGroup))]
                const filteredData = currentData.filter(i => i.subGroup === subGroups[activeSubTab])
                return (
                  <>
                    <div className="sub-tab-bar">
                      {subGroups.map((g, idx) => (
                        <button
                          key={g}
                          className={`sub-tab ${activeSubTab === idx ? 'active' : ''}`}
                          onClick={() => setActiveSubTab(idx)}
                        >
                          <span className="sub-tab-dot" />
                          {g}
                        </button>
                      ))}
                    </div>
                    <div className="copy-text-list">
                      {filteredData.map((item, idx) => (
                        <div key={idx} className="copy-text-item copy-plain">
                          <span className="copy-text-content">{item.code}</span>
                          <div className="copy-action-bar">
                            <Tooltip title="复制控制台版" placement="bottom" variant="default"><button className="copy-action-btn" onClick={() => handleCopy('bind x say ' + item.code)}>控制台</button></Tooltip>
                            <Tooltip title="复制绑键轮盘版" placement="bottom" variant="default"><button className="copy-action-btn" onClick={() => handleCopy('say ' + item.code)}>轮盘</button></Tooltip>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )
              })()}
              {activeTab !== '引用' && (
                <div className="copy-text-list">
                  {currentData.map((item, idx) => (
                    <div key={idx} className="copy-text-item copy-plain">
                      <span className="copy-text-content">{item.code}</span>
                      <div className="copy-action-bar">
                        <Tooltip title="复制控制台版" placement="bottom" variant="default"><button className="copy-action-btn" onClick={() => handleCopy('bind x say ' + item.code)}>控制台</button></Tooltip>
                        <Tooltip title="复制绑键轮盘版" placement="bottom" variant="default"><button className="copy-action-btn" onClick={() => handleCopy('say ' + item.code)}>轮盘</button></Tooltip>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : isBindPage && activeTab === '聊天框' ? (
            <div className="table-wrap-group console-tables" style={{ marginTop: '28px' }}>
              {[
                { title: '常用指令', rows: commonCommands, paired: false },
                { title: '队伍常用', rows: teamCommands, paired: false },
                { title: '练习模式', rows: practiceCommands, paired: true },
              ].map(({ title, rows, paired }, gi) => (
                <div key={gi} className="table-block">
                  <div className="table-title">{title}</div>
                  <div className="table-wrap">
                    {paired ? (
                      <table className="bind-table paired-table">
                        <thead>
                          <tr>
                            <th>指令</th>
                            <th>作用</th>
                            <th>快捷复制</th>
                            <th>备注</th>
                            <th>指令</th>
                            <th>作用</th>
                            <th>快捷复制</th>
                            <th>备注</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const pairs = []
                            for (let i = 0; i < rows.length; i += 2) {
                              pairs.push([rows[i], rows[i + 1] || null])
                            }
                            return pairs.map(([left, right], idx) => (
                              <tr key={idx}>
                                <td className="table-label">{left.cmd}</td>
                                <td className="table-code">{left.desc}</td>
                                <td><button className="copy-action-btn" onClick={() => handleCopy(left.copyText)}>复制</button></td>
                                <td>{left.note}</td>
                                {right ? (
                                  <>
                                    <td className="table-label">{right.cmd}</td>
                                    <td className="table-code">{right.desc}</td>
                                    <td><button className="copy-action-btn" onClick={() => handleCopy(right.copyText)}>复制</button></td>
                                    <td>{right.note}</td>
                                  </>
                                ) : (
                                  <>
                                    <td></td><td></td><td></td><td></td>
                                  </>
                                )}
                              </tr>
                            ))
                          })()}
                        </tbody>
                      </table>
                    ) : (
                      <table className="bind-table">
                        <thead>
                          <tr>
                            <th>指令</th>
                            <th>作用</th>
                            <th>快捷复制</th>
                            <th>备注</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((item, idx) => (
                            <tr key={idx}>
                              <td className="table-label">{item.cmd}</td>
                              <td className="table-code">{item.desc}</td>
                              <td>
                                <button className="copy-action-btn" onClick={() => handleCopy(item.copyText)}>复制</button>
                              </td>
                              <td>{item.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : isCodeType ? (
            <div className="code-wrap">
              {!(isBindPage && activeTab === '控制台') && currentData.length > 1 && (
                <div className="sub-tab-bar">
                  {currentData.map((item, idx) => (
                    <button
                      key={idx}
                      className={`sub-tab ${activeSubTab === idx ? 'active' : ''}`}
                      onClick={() => setActiveSubTab(idx)}
                    >
                      <span className="sub-tab-dot" />
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
              {isCopyPage ? (
                <div className="copy-text-list">
                  {currentData.map((item, idx) => (
                    <div key={idx} className="copy-text-item copy-plain" style={{ display: activeSubTab === idx ? 'flex' : 'none' }}>
                      <span className="copy-text-content">{item.code}</span>
                      <div className="copy-action-bar">
                        <Tooltip title="复制控制台版" placement="bottom" variant="default"><button className="copy-action-btn" onClick={() => handleCopy('bind x say ' + item.code)}>控制台</button></Tooltip>
                        <Tooltip title="复制绑键轮盘版" placement="bottom" variant="default"><button className="copy-action-btn" onClick={() => handleCopy('say ' + item.code)}>轮盘</button></Tooltip>
                      </div>
                    </div>
                  ))}
                </div>
              ) : isBindPage && activeTab === '控制台' ? (
                <>
                  <div className="table-block">
                    <div className="table-title">下载(猎奇)社区皮肤</div>
                    <div className="code-list console-code-list">
                      {currentData.map((item, idx) => (
                        <div key={idx} className="code-block" onClick={() => handleCopy(item.code)}>
                          <pre className="code-block-body"><code>{item.code}</code></pre>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="table-wrap-group console-tables">
                    <div className="table-block">
                      <div className="table-title">表情代码</div>
                      <div className="table-hint">"bind"后的按键需修改</div>
                      <div className="table-wrap">
                        <table className="bind-table emote-table">
                          <thead>
                            <tr>
                              <th>名称</th>
                              <th>代码</th>
                              <th>快捷复制</th>
                              <th>名称</th>
                              <th>代码</th>
                              <th>快捷复制</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="table-label">哀哉<br />oop</td>
                              <td className="table-code">emote 0</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 0')}>复制</button></td>
                              <td className="table-label">爆筋<br />sushi</td>
                              <td className="table-code">emote 8</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 8')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">感叹<br />exclamation</td>
                              <td className="table-code">emote 1</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 1')}>复制</button></td>
                              <td className="table-label">炸毛<br />splattee</td>
                              <td className="table-code">emote 9</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 9')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">爱心<br />hearts</td>
                              <td className="table-code">emote 2</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 2')}>复制</button></td>
                              <td className="table-label">魔鬼<br />deviltee</td>
                              <td className="table-code">emote 10</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 10')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">汗滴<br />drop</td>
                              <td className="table-code">emote 3</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 3')}>复制</button></td>
                              <td className="table-label">恶言<br />zomg</td>
                              <td className="table-code">emote 11</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 11')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">缄默<br />dotdot</td>
                              <td className="table-code">emote 4</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 4')}>复制</button></td>
                              <td className="table-label">困觉<br />zzz</td>
                              <td className="table-code">emote 12</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 12')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">闻歌<br />music</td>
                              <td className="table-code">emote 5</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 5')}>复制</button></td>
                              <td className="table-label">惊疑<br />wtf</td>
                              <td className="table-code">emote 13</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 13')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">抱歉<br />sorry</td>
                              <td className="table-code">emote 6</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 6')}>复制</button></td>
                              <td className="table-label">笑眼<br />eyes</td>
                              <td className="table-code">emote 14</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 14')}>复制</button></td>
                            </tr>
                            <tr>
                              <td className="table-label">懵鬼<br />ghost</td>
                              <td className="table-code">emote 7</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 7')}>复制</button></td>
                              <td className="table-label">问号<br />question</td>
                              <td className="table-code">emote 15</td>
                              <td><button className="copy-action-btn" onClick={() => handleCopy('bind x emote 15')}>复制</button></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="table-block">
                      <div className="table-title">特殊按键</div>
                      <div className="table-wrap">
                        <table className="bind-table paired-table paired-table-6">
                          <thead>
                            <tr>
                              <th>按键</th>
                              <th>指令名</th>
                              <th>快捷复制</th>
                              <th>按键</th>
                              <th>指令名</th>
                              <th>快捷复制</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              const maxRows = Math.max(keyboardKeys.length, mouseKeys.length)
                              return Array.from({ length: maxRows }, (_, idx) => {
                                const left = keyboardKeys[idx] || null
                                const right = mouseKeys[idx] || null
                                const splitKeyName = (name) => {
                                  const sp = name.indexOf(' ')
                                  if (sp > 0) {
                                    return <>{name.slice(0, sp)}<br />{name.slice(sp + 1)}</>
                                  }
                                  return name
                                }
                                return (
                                  <tr key={idx}>
                                    {left ? (
                                      <>
                                        <td className="table-label">{splitKeyName(left.keyName)}</td>
                                        <td className="table-code">{left.cmdName}</td>
                                        <td><button className="copy-action-btn" onClick={() => handleCopy(left.cmdName)}>复制</button></td>
                                      </>
                                    ) : (
                                      <><td></td><td></td><td></td></>
                                    )}
                                    {right ? (
                                      <>
                                        <td className="table-label">{splitKeyName(right.keyName)}</td>
                                        <td className="table-code">{right.cmdName}</td>
                                        <td><button className="copy-action-btn" onClick={() => handleCopy(right.cmdName)}>复制</button></td>
                                      </>
                                    ) : (
                                      <><td></td><td></td><td></td></>
                                    )}
                                  </tr>
                                )
                              })
                            })()}
                            <tr className="keyboard-foot-row"><td colSpan="6">其它特殊指令名说明：1.左右都有的按键在按键名前加上左（l）或右（r）；2.小键盘按键在按键名前加"kp_"。</td></tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="code-list">
                  <div className="code-block" onClick={() => handleCopy(currentData[activeSubTab]?.code ?? '')}>
                    <pre className="code-block-body"><code>{currentData[activeSubTab]?.code ?? ''}</code></pre>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="card-grid">
              {currentData.map((card) => (
                <div
                  key={`${activeTab}-${card.label}`}
                  className={`skin-card${activeTab === '背景' ? ' bg-card' : ''}`}
                  onClick={() => setSelectedCard(card)}
                >
                  <div className="card-preview">
                    <img
                      key={card.img}
                      className="card-img"
                      src={card.img}
                      alt={card.label}
                      loading="eager"
                      onLoad={(e) => e.currentTarget.classList.add('card-img-loaded')}
                    />
                  </div>
                  <div className="card-footer">
                    <span className="card-label">{card.label}</span>
                    <button className="card-download" onClick={(e) => handleDownload(card, e)}>下载</button>
                  </div>
                </div>
              ))}
            </div>
            </>
          )}
          </div>
        </div>
      </main>
      </div>

      {selectedCard && (
        <div className="modal-backdrop" onClick={() => setSelectedCard(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedCard(null)}>
              ×
            </button>
            <div className="modal-preview">
              <img className="modal-img" src={selectedCard.img} alt={selectedCard.label} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
