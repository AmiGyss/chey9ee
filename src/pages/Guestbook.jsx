import { useState, useEffect, useCallback, useRef } from 'react'
import { Modal, Button, Tooltip, Tag } from 'animal-island-ui'
import { LockIcon, SpinnerIcon, ArrowJumpIcon } from 'naive-icons'
import { supabase } from '../supabase'

const API_BASE = import.meta.env.DEV ? 'http://localhost:8787' : 'https://api.chey9ee.top'

const AVATAR_COLORS = ['#FFB3C1', '#A0C4FF', '#CAFFBF', '#FDFFB6', '#BDB2FF', '#FFC6FF', '#FFADAD', '#9BF6FF']

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  const pad = (n) => String(n).padStart(2, '0')
  const now = new Date()
  if (d.getFullYear() === now.getFullYear()) {
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function nameToAvatarColor(name) {
  const hash = (name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

function renderAvatar(name, url, size = 'md') {
  if (url) {
    return <img className={`gb-avatar gb-avatar-${size}`} src={url} alt={name} />
  }
  const letter = (name || '?').trim().charAt(0).toUpperCase() || '?'
  const bg = nameToAvatarColor(name)
  return (
    <span
      className={`gb-avatar gb-avatar-${size} gb-avatar-letter`}
      style={{ background: bg, color: '#6a4c93' }}
    >
      {letter}
    </span>
  )
}

export default function Guestbook({ session, user, username, avatarUrl, openDrawer, handleLogout, showToast }) {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [togglingTopId, setTogglingTopId] = useState(null)

  const [replyingId, setReplyingId] = useState(null)
  const [replyContent, setReplyContent] = useState('')
  const [replySubmitting, setReplySubmitting] = useState(false)
  const [replyError, setReplyError] = useState('')

  const textareaRef = useRef(null)
  const autoResize = (el) => {
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }

  const fetchComments = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/comments`)
      if (res.ok) {
        const data = await res.json()
        setComments(Array.isArray(data) ? data : [])
      }
    } catch {
      setError('')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchComments()
  }, [fetchComments])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!content.trim()) { setError(''); showToast?.('内容不能为空', 'warning'); return }

    const { data: { session: realSession }, error: sessionError } = await supabase.auth.getSession()
    console.log('[GB][POST] realSession =', realSession ? `token len: ${realSession.access_token?.length || 0}` : 'NULL')
    if (!realSession || !realSession.access_token) {
      setError('登录已过期，请重新登录后再留言')
      showToast?.('登录已过期，请重新登录', 'warning')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${API_BASE}/api/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${realSession.access_token}`,
        },
        body: JSON.stringify({
          content: content.trim(),
          name: username,
          avatar_url: avatarUrl || null,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || '发布失败')
      }
      setContent('')
      if (textareaRef.current) autoResize(textareaRef.current)
      await fetchComments()
    } catch (err) {
      setError(err.message || '发布失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReplyToggle = (id) => {
    if (replyingId === id) {
      setReplyingId(null)
      setReplyContent('')
      setReplyError('')
    } else {
      setReplyingId(id)
      setReplyContent('')
      setReplyError('')
    }
  }

  const handleReplySubmit = async (parentId) => {
    setReplyError('')
    if (!replyContent.trim()) { setReplyError(''); showToast?.('回复不能为空', 'warning'); return }

    const { data: { session: realSession } } = await supabase.auth.getSession()
    if (!realSession || !realSession.access_token) {
      setReplyError('登录已过期，请重新登录')
      showToast?.('登录已过期，请重新登录', 'warning')
      return
    }

    setReplySubmitting(true)
    try {
      const response = await fetch(`${API_BASE}/api/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${realSession.access_token}`,
        },
        body: JSON.stringify({
          content: replyContent.trim(),
          name: username,
          avatar_url: avatarUrl || null,
          parent_id: parentId,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || '回复失败')
      }
      setReplyingId(null)
      setReplyContent('')
      await fetchComments()
    } catch (err) {
      setReplyError(err.message || '回复失败')
    } finally {
      setReplySubmitting(false)
    }
  }

  const confirmDelete = async () => {
    const id = confirmDeleteId
    if (!id) return
    setConfirmDeleteId(null)

    const { data: { session: realSession } } = await supabase.auth.getSession()
    if (!realSession || !realSession.access_token) {
      showToast?.('登录已过期，请重新登录', 'warning')
      return
    }

    setDeletingId(id)
    try {
      const response = await fetch(`${API_BASE}/api/comments/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${realSession.access_token}`,
        },
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || '删除失败')
      }
      await fetchComments()
    } catch (err) {
      alert(err.message || '删除失败')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleTop = async (id, currentIsTop) => {
    const { data: { session: realSession } } = await supabase.auth.getSession()
    if (!realSession || !realSession.access_token) {
      showToast?.('登录已过期，请重新登录', 'warning')
      return
    }
    setTogglingTopId(id)
    try {
      const response = await fetch(`${API_BASE}/api/comments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${realSession.access_token}`,
        },
        body: JSON.stringify({ is_top: !currentIsTop }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || '操作失败')
      await fetchComments()
    } catch (err) {
      showToast?.(err.message || '置顶失败', 'error')
    } finally {
      setTogglingTopId(null)
    }
  }

  const ADMIN_IDS = ['e1ea979b-9744-48d3-93b5-03583bec6604']
  const isAdmin = user && ADMIN_IDS.includes(user.id)
  const canDelete = (c) => user && (c.user_id === user.id || isAdmin)

  const renderMainComment = (c) => (
    <div className="gb-main-row">
      {renderAvatar(c.name, c.avatar_url, 'md')}
      <div className="gb-main-body">
        <div className="gb-main-head">
          <span className="gb-main-name">{c.name || '匿名'}</span>
          {c.is_top && <Tag variant="soft" color="purple" size="small" style={{ marginLeft: 6 }}>置顶</Tag>}
          <div className="gb-main-head-right">
            {isAdmin && (
              <Tooltip title={c.is_top ? '取消置顶' : '置顶'}>
                <button
                  className="gb-del-btn"
                  onClick={() => handleToggleTop(c.id, c.is_top)}
                  disabled={togglingTopId === c.id}
                  style={{ color: c.is_top ? '#7c5cff' : undefined }}
                >
                  <ArrowJumpIcon size={15} />
                </button>
              </Tooltip>
            )}
            {canDelete(c) && (
              <Tooltip title="删除">
                <button
                  className="gb-del-btn"
                  onClick={() => setConfirmDeleteId(c.id)}
                  disabled={deletingId === c.id}
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                  </svg>
                </button>
              </Tooltip>
            )}
            <span className="gb-main-date">{formatDate(c.created_at)}</span>
          </div>
        </div>
        <div className="gb-main-content-row">
          <p className="gb-main-content">{c.content}</p>
          {session && (
            <div className="gb-reply-side">
              <Button
                size="small"
                type="text"
                className="hover-purple-btn"
                onClick={() => handleReplyToggle(c.id)}
              >
                {replyingId === c.id ? '取消回复' : '回复'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderReplyRow = (r) => (
    <div key={r.id} className="gb-reply-row">
      <span className="gb-reply-name">{r.name || '匿名'}</span>
      <span className="gb-reply-content">{r.content}</span>
      {canDelete(r) && (
        <Tooltip title="删除">
          <button
            className="gb-del-btn gb-del-btn-sm"
            onClick={() => setConfirmDeleteId(r.id)}
            disabled={deletingId === r.id}
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
          </button>
        </Tooltip>
      )}
      <span className="gb-reply-date">{formatDate(r.created_at)}</span>
    </div>
  )

  return (
    <div className="guestbook">
      {session ? (
        <form className="guestbook-form" onSubmit={handleSubmit}>
          {error && <div className="guestbook-error">{error}</div>}
          <textarea
            ref={textareaRef}
            className="guestbook-textarea"
            placeholder="写点什么吧..."
            value={content}
            onChange={(e) => { setContent(e.target.value); autoResize(e.target) }}
            onInput={(e) => autoResize(e.target)}
            maxLength={500}
          />
          <div className="guestbook-form-foot">
            <span className="guestbook-counter">{content.length}/500</span>
            <Button size="middle" disabled={submitting} onClick={handleSubmit} className="send-btn-custom">
              {submitting ? '发送中...' : '发送'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="guestbook-form guestbook-form-locked">
          <p className="guestbook-locked-hint">
                  <LockIcon size={18} /> 登录以留言
                </p>
        </div>
      )}

      <div className="guestbook-list">
        {loading ? (
          <div className="guestbook-empty"><SpinnerIcon className="gb-spinner" size={18} /> 加载中...</div>
        ) : comments.length === 0 ? (
          <div className="guestbook-empty">还没有留言，你来发第一条吧~</div>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="gb-thread-card">
              {renderMainComment(c)}

              {(c.replies && c.replies.length > 0) && (
                <>
                  <hr className="gb-thread-divider" />
                  <div className="gb-replies-list">
                    {c.replies.map((r) => renderReplyRow(r))}
                  </div>
                </>
              )}

              {replyingId === c.id && session && (
                <div className="gb-reply-form">
                  <textarea
                    className="guestbook-textarea gb-textarea-sm"
                    placeholder="写回复..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    maxLength={300}
                    rows={3}
                    autoFocus
                  />
                  <div className="guestbook-form-foot">
                    {replyError && <span className="guestbook-error">{replyError}</span>}
                    <Button
                      size="small"
                      type="text"
                      className="hover-purple-btn"
                      disabled={replySubmitting}
                      onClick={() => handleReplySubmit(c.id)}
                    >
                      {replySubmitting ? '发送中...' : '回复'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Modal
        open={confirmDeleteId !== null}
        variant="game"
        title="删除确认"
        typewriter={false}
        maskClosable
        onClose={() => setConfirmDeleteId(null)}
        onOk={confirmDelete}
      >
        确定要删除这条留言吗？
      </Modal>
    </div>
  )
}
