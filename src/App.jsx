import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { Title, NoData, Loading, Tooltip, Drawer, Button, Input, Tabs, Collapse, Upload, notificationOpen, Card, Cursor, Divider, Typewriter, Modal } from 'animal-island-ui'
import 'animal-island-ui/style'
import { supabase } from './supabase'
import OpeningPage from './OpeningPage'
import Guestbook from './pages/Guestbook'
import siteData, {
  navGroups as siteNavGroups,
  copywritingData as siteCopywritingData,
  commonCommands as siteCommonCommands,
  teamCommands as siteTeamCommands,
  practiceCommands as sitePracticeCommands,
  keyboardKeys as siteKeyboardKeys,
  mouseKeys as siteMouseKeys,
  EMOTE_CODES,
} from './data/siteData'
import avatarImg from './assets/茄子头像.png'
import lightSubtitleImg from './assets/浅色水印.png'
import darkSubtitleImg from './assets/深色水印.png'
import {
  MoonIcon, SunIcon, MoreHorizontalIcon,
  CatIcon, DogIcon, RabbitIcon, BearIcon, FoxIcon, FishIcon, BirdIcon,
  ButterflyIcon, BeeIcon, LadybugIcon, WhaleIcon, FrogIcon,
  LeafIcon, FlowerIcon, SunflowerIcon, TreeIcon, CactusIcon, PineTreeIcon, SeedlingIcon,
  AppleIcon, BananaIcon, CherryIcon, StrawberryIcon, WatermelonIcon, PeachIcon,
  PearIcon, LemonIcon, MangoIcon, OrangeIcon, GrapeIcon, EggplantIcon,
  CarrotIcon, CornIcon, CookieIcon, DonutIcon, CakeIcon, IcecreamIcon,
  CoffeeIcon, BeerIcon, WineIcon,
  HomeIcon, ChevronDownIcon,
} from 'naive-icons'
import { APP_VERSION, UPDATE_NOTES } from './data/updateInfo'
import './App.css'

const GUEST_ICONS = [
  CatIcon, DogIcon, RabbitIcon, BearIcon, FoxIcon, FishIcon, BirdIcon,
  ButterflyIcon, BeeIcon, LadybugIcon, WhaleIcon, FrogIcon,
  LeafIcon, FlowerIcon, SunflowerIcon, TreeIcon, CactusIcon, PineTreeIcon, SeedlingIcon,
  AppleIcon, BananaIcon, CherryIcon, StrawberryIcon, WatermelonIcon, PeachIcon,
  PearIcon, LemonIcon, MangoIcon, OrangeIcon, GrapeIcon, EggplantIcon,
  CarrotIcon, CornIcon, CookieIcon, DonutIcon, CakeIcon, IcecreamIcon,
  CoffeeIcon, BeerIcon, WineIcon,
]
const GuestAvatarIcon = GUEST_ICONS[Math.floor(Math.random() * GUEST_ICONS.length)]

const INTRO_NAV = '__intro__'

function App() {
  const [showOpening, setShowOpening] = useState(true)
  const [loadingActive, setLoadingActive] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark')

  const toggleTheme = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }
  const [activeNav, setActiveNav] = useState(INTRO_NAV)
  const [activeTab, setActiveTab] = useState('皮肤')
  const [activeSubTab, setActiveSubTab] = useState(0)
  const [subTabMap, setSubTabMap] = useState({})
  const [savedTabs, setSavedTabs] = useState({})
  const [toast, setToast] = useState(null)
  const [toastLeaving, setToastLeaving] = useState(false)
  const [selectedCard, setSelectedCard] = useState(null)
  const [showAnnouncement, setShowAnnouncement] = useState(false)

  const [expandedGroups, setExpandedGroups] = useState(() =>
    Object.fromEntries(siteNavGroups.map(g => [g.title, g.defaultExpanded ?? true]))
  )

  const toggleGroup = (title) => {
    setExpandedGroups(prev => ({ ...prev, [title]: !prev[title] }))
  }

  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('')
  const [drawerMode, setDrawerMode] = useState(null)
  const [authUsername, setAuthUsername] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authCode, setAuthCode] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authAvatarFile, setAuthAvatarFile] = useState(null)
  const [authAvatarPreview, setAuthAvatarPreview] = useState('')
  const [authUploadingAvatar, setAuthUploadingAvatar] = useState(false)
  const [avatarPopoverOpen, setAvatarPopoverOpen] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [popoverPos, setPopoverPos] = useState({ top: 0, right: 0 })

  const avatarTriggerRef = useRef(null)
  const popoverRef = useRef(null)

  const scrollRef = useRef(null)
  const scrollPositions = useRef({})

  useEffect(() => {
    if (!avatarPopoverOpen) return
    const updatePos = () => {
      const el = avatarTriggerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      setPopoverPos({
        top: rect.bottom + 12,
        right: window.innerWidth - rect.right,
      })
    }
    updatePos()
    window.addEventListener('scroll', updatePos, true)
    window.addEventListener('resize', updatePos)
    const onDocClick = (e) => {
      const isTrigger = avatarTriggerRef.current && avatarTriggerRef.current.contains(e.target)
      const isPopover = popoverRef.current && popoverRef.current.contains(e.target)
      if (!isTrigger && !isPopover) setAvatarPopoverOpen(false)
    }
    const onEsc = (e) => { if (e.key === 'Escape') setAvatarPopoverOpen(false) }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onEsc)
    return () => {
      window.removeEventListener('scroll', updatePos, true)
      window.removeEventListener('resize', updatePos)
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onEsc)
    }
  }, [avatarPopoverOpen])

  const handleAvatarUpload = async (file) => {
    if (!file) return false
    if (file.size > 2 * 1024 * 1024) {
      notificationOpen({ message: '图片不能超过 2MB', type: 'warning', position: 'topRight' })
      return false
    }
    setAvatarUploading(true)
    try {
      const uid = user?.id || 'anon'
      const ext = file.name.split('.').pop() || 'png'
      const filePath = `${uid}/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })
      if (upErr) throw upErr
      const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath)
      const newUrl = pubData?.publicUrl || ''
      const { error: updErr } = await supabase.auth.updateUser({ data: { avatar_url: newUrl } })
      if (updErr) throw updErr
      notificationOpen({ message: '头像已更新~', type: 'success', position: 'topRight' })
      setAvatarPopoverOpen(false)
    } catch (e) {
      notificationOpen({ message: e.message || '头像更新失败', type: 'warning', position: 'topRight' })
    } finally {
      setAvatarUploading(false)
    }
    return false
  }

  const scrollKey = (nav, tab) => `${nav}::${tab}`
  const isIntro = activeNav === INTRO_NAV
  const avatarUrl = user?.user_metadata?.avatar_url || ''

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
      if (e.key === 'Escape') {
        setSelectedCard(null)
        closeDrawer()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setUser(data.session?.user ?? null)
      setUsername(data.session?.user?.user_metadata?.name ?? '')
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      setUser(s?.user ?? null)
      setUsername(s?.user?.user_metadata?.name ?? '')
    })
    return () => sub?.subscription.unsubscribe?.()
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('site_version')
    if (saved !== APP_VERSION) {
      setShowAnnouncement(true)
    }
  }, [])

  const dismissAnnouncement = () => {
    localStorage.setItem('site_version', APP_VERSION)
    setShowAnnouncement(false)
  }

  const openDrawer = (mode) => {
    setDrawerMode(mode)
    setAuthUsername('')
    setAuthPassword('')
    setAuthCode('')
    setAuthAvatarFile(null)
    setAuthAvatarPreview('')
    setAuthUploadingAvatar(false)
  }

  const handleAuthKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (drawerMode === 'register') handleRegister()
      else handleLogin()
    }
  }

  const closeDrawer = () => {
    setDrawerMode(null)
    setAuthAvatarFile(null)
    setAuthAvatarPreview('')
    setAuthUploadingAvatar(false)
  }

  const handleAvatarPick = (file) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      notificationOpen({ message: '图片不能超过 2MB', type: 'warning', position: 'bottomRight' })
      return false
    }
    const url = URL.createObjectURL(file)
    setAuthAvatarFile(file)
    setAuthAvatarPreview(url)
    return false
  }

  const handleRemoveAvatar = () => {
    setAuthAvatarFile(null)
    if (authAvatarPreview) URL.revokeObjectURL(authAvatarPreview)
    setAuthAvatarPreview('')
  }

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

  const currentItem = isIntro ? null : siteNavGroups
    .flatMap((g) => g.items)
    .find((i) => i.label === activeNav)
  const currentLayoutType = currentItem?.layoutType
  const currentTabObjs = currentItem?.tabs ?? []
  const currentTabLabels = currentTabObjs.map((t) => t.label)
  const activeTabObj = currentTabObjs.find((t) => t.label === activeTab) ?? null
  const currentData = activeTabObj?.items ?? []
  const currentRenderType = activeTabObj?.renderType ?? null
  const isGuestbook = currentLayoutType === 'guestbook'
  const isCopywriting = currentLayoutType === 'copywriting'
  const isBindPage = currentLayoutType === 'bind'
  const isSkinCards = currentLayoutType === 'skin-cards'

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

  const handleLogin = async () => {
    if (!authUsername.trim() || !authPassword) {
      notificationOpen({ message: '请填写用户名和密码', type: 'warning', position: 'bottomRight' })
      return
    }
    setAuthLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: `${authUsername.trim()}@guest.local`,
        password: authPassword,
      })
      if (error) throw error
      closeDrawer()
    } catch (e) {
      notificationOpen({ message: e.message || '登录失败', type: 'warning', position: 'bottomRight' })
    } finally {
      setAuthLoading(false)
    }
  }

  const handleRegister = async () => {
    const USERNAME_RE = /^[a-zA-Z0-9_.*-]+$/
    if (!authUsername.trim()) {
      notificationOpen({ message: '请填写用户名', type: 'warning', position: 'bottomRight' })
      return
    }
    if (!USERNAME_RE.test(authUsername.trim())) {
      notificationOpen({ message: '用户名格式错误', type: 'warning', position: 'bottomRight' })
      return
    }
    if (!authPassword) {
      notificationOpen({ message: '请填写密码', type: 'warning', position: 'bottomRight' })
      return
    }
    if (authPassword.length < 6) {
      notificationOpen({ message: '密码至少 6 位', type: 'warning', position: 'bottomRight' })
      return
    }
    if (!authCode.trim()) {
      notificationOpen({ message: '请填写邀请码', type: 'warning', position: 'bottomRight' })
      return
    }
    setAuthLoading(true)
    try {
      const code = authCode.trim()
      const expectedUrl = `https://kihqlvhgbtfmsyzpnceq.supabase.co/rest/v1/registration_codes?code=eq.${encodeURIComponent(code)}&select=code`
      console.log('[注册调试] 邀请码:', code)
      console.log('[注册调试] 完整请求 URL:', expectedUrl)
      const { data: codeRow, error: codeErr } = await supabase
        .from('registration_codes')
        .select('code')
        .eq('code', code)
        .maybeSingle()
      console.log('[注册调试] data:', codeRow, '| error:', codeErr)
      if (codeErr) throw codeErr
      if (!codeRow) throw new Error('邀请码错误')

      const signUpPayload = {
        email: `${authUsername.trim()}@guest.local`,
        password: authPassword,
        options: { data: { name: authUsername.trim() } },
      }

      const { data, error } = await supabase.auth.signUp(signUpPayload)
      if (error) throw error
      if (!data.user) throw new Error('注册失败，请重试')

      let finalAvatarUrl = ''
      if (authAvatarFile) {
        setAuthUploadingAvatar(true)
        const fileExt = authAvatarFile.name.split('.').pop() || 'png'
        const filePath = `${data.user.id}-${Date.now()}.${fileExt}`
        const { error: upErr } = await supabase.storage
          .from('avatars')
          .upload(filePath, authAvatarFile, { upsert: true })
        if (upErr) throw upErr
        const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath)
        finalAvatarUrl = pubData?.publicUrl || ''
      }

      const { error: updErr } = await supabase.auth.updateUser({
        data: { name: authUsername.trim(), avatar_url: finalAvatarUrl },
      })
      if (updErr) throw updErr

      if (!data.session) {
        notificationOpen({ message: '注册成功，请检查邮箱完成验证后再登录（或你的 Supabase 关闭了邮箱验证）', type: 'warning', position: 'bottomRight' })
        return
      }
      closeDrawer()
    } catch (e) {
      const msg = (e.message || '').toLowerCase()
      let text = e.message || '注册失败'
      if (msg.includes('invalid path') || msg.includes('邀请码无效') || msg.includes('邀请码错误')) {
        text = '邀请码错误'
      }
      notificationOpen({ message: text, type: 'warning', position: 'bottomRight' })
    } finally {
      setAuthLoading(false)
      setAuthUploadingAvatar(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const renderEmoteTable = () => {
    const rows = []
    for (let i = 0; i < EMOTE_CODES.length; i += 2) {
      const left = EMOTE_CODES[i]
      const right = EMOTE_CODES[i + 1] || null
      rows.push(
        <tr key={i}>
          <td className="table-label">{left.zh}<br />{left.en}</td>
          <td className="table-code">emote {left.code}</td>
          <td><Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(`bind x emote ${left.code}`)}>复制</Button></td>
          {right ? (
            <>
              <td className="table-label">{right.zh}<br />{right.en}</td>
              <td className="table-code">emote {right.code}</td>
              <td><Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(`bind x emote ${right.code}`)}>复制</Button></td>
            </>
          ) : (
            <><td></td><td></td><td></td></>
          )}
        </tr>
      )
    }
    return rows
  }

  return (
    <Cursor type="default">
    <div className="layout">
      {showOpening && <OpeningPage onStartLoading={handleStartLoading} />}
      {loadingActive && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: darkMode ? '#2a1f4a' : '#B8A5E8',
            zIndex: 9999,
          }}
        />
      )}
      <Loading active={loadingActive} type="circle" showBoat={false} fadeDuration={0.5} zIndex={10000} />
      {toast && (
        <div key={toast.id} className={`toast toast-${toast.type || 'success'} ${toastLeaving ? 'toast-leave' : ''}`}>
          {toast.type === 'warning' ? (
            <svg className="toast-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          ) : (
            <svg className="toast-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          )}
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
          {siteNavGroups.map((group) => {
            const expanded = expandedGroups[group.title] ?? true
            return (
              <div className="nav-group" key={group.title}>
                <button
                  className={`nav-group-title ${expanded ? 'is-expanded' : 'is-collapsed'}`}
                  onClick={() => toggleGroup(group.title)}
                >
                  <span className="nav-group-title-text">{group.title}</span>
                  <svg className="nav-group-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div className={`nav-group-items ${expanded ? 'is-open' : ''}`}>
                  {group.items.map((item) => (
                    <button
                      key={item.label}
                      className={`nav-item ${activeNav === item.label ? 'active' : ''}`}
                      onClick={() => handleNavClick(item.label, item.tabs?.[0]?.label ?? item.defaultTab ?? null)}
                    >
                      <span className="nav-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            className="nav-item"
            onClick={toggleTheme}
          >
            {darkMode ? <SunIcon /> : <MoonIcon />}
            <span className="nav-label">{darkMode ? '浅色模式' : '深色模式'}</span>
          </button>
        </div>

        <div className="sidebar-sand">
          <svg viewBox="0 0 500 100" preserveAspectRatio="none">
            <path className="sand-back" d="M0,50 C150,100 350,0 500,50 L500,100 L0,100 Z" />
          </svg>
          <svg viewBox="0 0 500 100" preserveAspectRatio="none">
            <path className="sand-front" d="M0,70 C150,20 350,100 500,60 L500,100 L0,100 Z" />
          </svg>
        </div>
      </aside>

      <div className="right-col">
        {!showOpening && (
        <div className="header-row">
          <div className="section-title-wrap">
              <Title variant="layer" color="purple" size="large">{isGuestbook ? '交流建议' : isIntro ? '茄之宇宙' : activeNav === '也可以这里找我:D' ? '其它茄子' : activeNav}</Title>
            </div>
          <div className="top-row">
            {session ? (
              <div className="auth-buttons">
                <div className="auth-user-chip">
                  <span className="auth-welcome">欢迎, {username} 🌸</span>
                  <div
                    ref={avatarTriggerRef}
                    className="auth-user-avatar avatar-trigger"
                    onClick={() => setAvatarPopoverOpen(prev => !prev)}
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="me" />
                    ) : (
                      <img src={avatarImg} alt="me" />
                    )}
                  </div>
                </div>
                <Button type="text" onClick={handleLogout}>退出登录</Button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Button type="text" onClick={() => openDrawer('login')}>登录</Button>
                <Button type="text" onClick={() => openDrawer('register')}>注册</Button>
                <div className="auth-user-avatar auth-guest-avatar">
                  <GuestAvatarIcon />
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        <main className={`main ${darkMode ? 'dark' : ''}`}>
          {!showOpening && (isIntro ? (
            <div className="content">
              <div className="content-inner">
                <div className="intro-hero-card" style={{ width: '100%', height: '100%', minHeight: 480 }}>
                  <div className="intro-hero-head">
                    <h1 className="intro-hero-title">hi，这里是茄子</h1>
                    <Divider icon={<FlowerIcon size={24} />} />
                    <h2 className="intro-hero-subtitle">
                      所有功能都可以直接使用{'\n'}有任何意见和建议可以在
                      <Tooltip title="找我领取邀请码注册" placement="top">
                        <Button
                          type="link"
                          size="small"
                          className="intro-link-btn"
                          onClick={() => handleNavClick('交流建议', null)}
                        >
                          [交流建议]
                        </Button>
                      </Tooltip>
                      留言{'\n'}也欢迎提供材质和文案！
                    </h2>
                  </div>
                  <p className="intro-hero-text">
                    界面和功能代码由AI生成
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {!isGuestbook && currentTabLabels.length > 1 && (
                <div className="tab-btn-bar">
                  <div className="tab-btn-group">
                    {currentTabLabels.map((tab) => (
                      <Button
                        key={tab}
                        size="large"
                        className={`custom-tab-btn ${activeTab === tab ? 'tab-btn-active' : ''}`}
                        onClick={() => handleTabClick(tab)}
                      >
                        {tab}
                      </Button>
                    ))}
                  </div>
                  {(isSkinCards || isCopywriting) && (
                    <p className="disclaimer">
                      {isSkinCards ? '部分资源来自网络，侵删' : '直接点击复制原文，控制台版bind后按键需修改'}
                    </p>
                  )}
                </div>
              )}

              <div className="content">
                <div ref={scrollRef} className="content-inner">
                  {isGuestbook ? (
                    <div className="guestbook-wrap">
                      <Guestbook
                        session={session}
                        user={user}
                        username={username}
                        avatarUrl={avatarUrl}
                        openDrawer={openDrawer}
                        handleLogout={handleLogout}
                        showToast={(msg, type = 'success') => setToast({ msg, type, id: Date.now() })}
                      />
                    </div>
                  ) : isCopywriting ? (
                    <div className="copy-wrap">
                      {currentRenderType === 'copy-subgroup' ? (
                        <Tabs
                          className="copy-subgroup-tabs"
                          defaultActiveKey={[...new Set(currentData.map(i => i.subGroup))][0]}
                          items={[...new Set(currentData.map(i => i.subGroup))].map((g) => {
                            const groupItems = currentData.filter(i => i.subGroup === g)
                            return {
                              key: g,
                              label: g,
                              children: (
                                <div className="copy-text-list">
                                  {groupItems.map((item, i) => (
                                    <Card key={i} type="dashed" hoverable className="copy-text-item copy-plain" onClick={() => handleCopy(item.code)}>
                                      <span className="copy-text-content">{item.code}</span>
                                      <div className="copy-action-bar" onClick={(e) => e.stopPropagation()}>
                                        <Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy('bind x say ' + item.code)}>控制台</Button>
                                        <Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy('say ' + item.code)}>轮盘</Button>
                                      </div>
                                    </Card>
                                  ))}
                                </div>
                              ),
                            }
                          })}
                        />
                      ) : (
                        <div className="copy-text-list">
                          {currentData.map((item, idx) => (
                            <Card key={idx} type="dashed" hoverable className="copy-text-item copy-plain" onClick={() => handleCopy(item.code)}>
                              <span className="copy-text-content">{item.code}</span>
                              <div className="copy-action-bar" onClick={(e) => e.stopPropagation()}>
                                <Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy('bind x say ' + item.code)}>控制台</Button>
                                <Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy('say ' + item.code)}>轮盘</Button>
                              </div>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : currentRenderType === 'bind-chatbox' ? (
                    <div className="table-wrap-group console-tables" style={{ marginTop: '28px' }}>
                      {[
                        { title: '常用指令', rows: siteCommonCommands, paired: false },
                        { title: '队伍常用', rows: siteTeamCommands, paired: false },
                        { title: '练习模式', rows: sitePracticeCommands, paired: true },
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
                                        <td><Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(left.copyText)}>复制</Button></td>
                                        <td>{left.note}</td>
                                        {right ? (
                                          <>
                                            <td className="table-label">{right.cmd}</td>
                                            <td className="table-code">{right.desc}</td>
                                            <td><Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(right.copyText)}>复制</Button></td>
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
                                        <Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(item.copyText)}>复制</Button>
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
                  ) : isBindPage ? (
                    <div className="code-wrap">
                      {currentRenderType !== 'bind-console' && currentData.length > 1 && (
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
                      {currentRenderType === 'bind-console' ? (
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
                              <div className="table-hint">&quot;bind&quot;后的按键需修改</div>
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
                                    {renderEmoteTable()}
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
                                      const maxRows = Math.max(siteKeyboardKeys.length, siteMouseKeys.length)
                                      return Array.from({ length: maxRows }, (_, idx) => {
                                        const left = siteKeyboardKeys[idx] || null
                                        const right = siteMouseKeys[idx] || null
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
                                                <td><Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(left.cmdName)}>复制</Button></td>
                                              </>
                                            ) : (
                                              <><td></td><td></td><td></td></>
                                            )}
                                            {right ? (
                                              <>
                                                <td className="table-label">{splitKeyName(right.keyName)}</td>
                                                <td className="table-code">{right.cmdName}</td>
                                                <td><Button type="dashed" size="small" className="custom-action-btn" onClick={() => handleCopy(right.cmdName)}>复制</Button></td>
                                              </>
                                            ) : (
                                              <><td></td><td></td><td></td></>
                                            )}
                                          </tr>
                                        )
                                      })
                                    })()}
                                    <tr className="keyboard-foot-row"><td colSpan="6">其它特殊指令名说明：1.左右都有的按键在按键名前加上左（l）或右（r）；2.小键盘按键在按键名前加&quot;kp_&quot;。</td></tr>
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
                  ) : currentData.length === 0 ? (
                    <NoData
                      variant="default"
                      size="large"
                      title="暂无数据"
                      description="这里还什么都没有"
                      bordered
                      style={{ width: '100%', height: '100%', minHeight: 480 }}
                    />
                  ) : (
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
                  )}
                </div>
              </div>
            </>
          ))}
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

      {avatarPopoverOpen && createPortal(
        <div
          ref={popoverRef}
          className="avatar-popover"
          style={{ top: popoverPos.top, right: popoverPos.right }}
        >
          <div className="avatar-popover-title">更换头像</div>
          <Upload
            drag
            accept="image/*"
            maxCount={1}
            showUploadList={false}
            disabled={avatarUploading}
            beforeUpload={handleAvatarUpload}
            tip=""
          />
          {avatarUploading && <span className="gb-avatar-uploading">上传中...</span>}
        </div>,
        document.body
      )}

      <Modal
        open={showAnnouncement}
        title="更新"
        onClose={dismissAnnouncement}
        typewriter={false}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
            <Button type="primary" onClick={dismissAnnouncement}>
              我知道了
            </Button>
          </div>
        }
        maskStyle={{ background: 'rgba(0, 0, 0, 0.4)' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {UPDATE_NOTES.map((note, i) => (
            <p key={i} style={{ margin: 0 }}>{note}</p>
          ))}
        </div>
      </Modal>

      <Drawer
        open={!!drawerMode}
        onClose={closeDrawer}
        width={400}
        pushBackground
        title={drawerMode === 'register' ? '注册' : '登录'}
        maskStyle={{
          background: 'rgba(30, 18, 60, 0.35)',
        }}
      >
        <div className="auth-segmented">
          <div
            className="auth-seg-pill"
            style={{ transform: drawerMode === 'register' ? 'translateX(100%)' : 'translateX(0)' }}
          />
          <button
            type="button"
            className={`auth-seg-btn${drawerMode !== 'register' ? ' is-active' : ''}`}
            onClick={() => setDrawerMode('login')}
          >登录</button>
          <button
            type="button"
            className={`auth-seg-btn${drawerMode === 'register' ? ' is-active' : ''}`}
            onClick={() => setDrawerMode('register')}
          >注册</button>
        </div>
        <div className="gb-form">
          <div className="gb-field">
            <label className="gb-label">用户名</label>
            <Input
              size="large"
              allowClear={!authLoading}
              type="text"
              placeholder="支持英文、数字及部分符号"
              value={authUsername}
              onChange={(e) => setAuthUsername(e.target.value)}
              disabled={authLoading}
              onKeyDown={handleAuthKeyDown}
            />
          </div>
          <div className="gb-field">
            <label className="gb-label">密码</label>
            <Input
              size="large"
              allowClear={!authLoading}
              type="password"
              placeholder="至少 6 位"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              disabled={authLoading}
              onKeyDown={handleAuthKeyDown}
            />
          </div>
          {drawerMode === 'register' && (
            <>
              <div className="gb-field">
                <label className="gb-label">邀请码</label>
                <Input
                  size="large"
                  allowClear={!authLoading}
                  type="text"
                  placeholder="注册需要找我领取邀请码~"
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  disabled={authLoading}
                  onKeyDown={handleAuthKeyDown}
                />
              </div>
              <div className="gb-field">
                <label className="gb-label">
                  头像
                  <span className="gb-label-hint">（选填，不上传将使用默认头像）</span>
                </label>
                {authAvatarPreview ? (
                  <div className="gb-avatar-row">
                    <div className="gb-avatar-preview">
                      <img src={authAvatarPreview} alt="avatar preview" />
                    </div>
                    <Button
                      size="small"
                      onClick={handleRemoveAvatar}
                      disabled={authLoading || authUploadingAvatar}
                    >移除</Button>
                  </div>
                ) : (
                  <Upload
                    drag
                    accept="image/*"
                    maxCount={1}
                    showUploadList={false}
                    disabled={authLoading || authUploadingAvatar}
                    beforeUpload={handleAvatarPick}
                    tip=""
                  />
                )}
                {authUploadingAvatar && <span className="gb-avatar-uploading">上传中...</span>}
              </div>
            </>
          )}
          <Button
            type="primary"
            size="large"
            block
            disabled={authLoading}
            onClick={drawerMode === 'register' ? handleRegister : handleLogin}
          >
            {drawerMode === 'register' ? '注册' : '登录'}
          </Button>
        </div>
      </Drawer>
    </div>
    </Cursor>
  )
}

export default App
