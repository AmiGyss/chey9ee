import { useState, useRef, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'
import React from 'react'

const GAP = 10

function computeViewportPos(rect, tooltipRect, placement) {
  let top = 0
  let left = 0

  switch (placement) {
    case 'top':
      top = rect.top - tooltipRect.height - GAP
      left = rect.left + rect.width / 2 - tooltipRect.width / 2
      break
    case 'bottom':
      top = rect.bottom + GAP
      left = rect.left + rect.width / 2 - tooltipRect.width / 2
      break
    case 'left':
      top = rect.top + rect.height / 2 - tooltipRect.height / 2
      left = rect.left - tooltipRect.width - GAP
      break
    case 'right':
      top = rect.top + rect.height / 2 - tooltipRect.height / 2
      left = rect.right + GAP
      break
    default:
      top = rect.top - tooltipRect.height - GAP
      left = rect.left + rect.width / 2 - tooltipRect.width / 2
  }

  const vw = window.innerWidth
  const vh = window.innerHeight

  if (left + tooltipRect.width > vw - 8) left = vw - tooltipRect.width - 8
  if (left < 8) left = 8
  if (top + tooltipRect.height > vh - 8) top = vh - tooltipRect.height - 8
  if (top < 8) top = 8

  return { top, left }
}

function mergeRefs(...refs) {
  return (node) => {
    refs.forEach((r) => {
      if (!r) return
      if (typeof r === 'function') r(node)
      else if (r) r.current = node
    })
  }
}

export default function PortalTooltip({ title, placement = 'top', children }) {
  const [visible, setVisible] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const triggerRef = useRef(null)
  const tooltipRef = useRef(null)
  const hideTimer = useRef(null)

  const show = useCallback(() => {
    clearTimeout(hideTimer.current)
    const el = triggerRef.current
    if (!el) return
    setVisible(true)
    requestAnimationFrame(() => {
      if (!tooltipRef.current) return
      const rect = el.getBoundingClientRect()
      const tooltipRect = tooltipRef.current.getBoundingClientRect()
      setPos(computeViewportPos(rect, tooltipRect, placement))
    })
  }, [placement])

  const hide = useCallback(() => {
    hideTimer.current = setTimeout(() => setVisible(false), 100)
  }, [])

  useEffect(() => () => clearTimeout(hideTimer.current), [])

  useEffect(() => {
    if (!visible) return
    const update = () => {
      const el = triggerRef.current
      const tip = tooltipRef.current
      if (!el || !tip) return
      const rect = el.getBoundingClientRect()
      const tooltipRect = tip.getBoundingClientRect()
      setPos(computeViewportPos(rect, tooltipRect, placement))
    }
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [visible, placement])

  const child = React.Children.only(children)
  const originalProps = child.props

  const trigger = React.cloneElement(child, {
    ref: mergeRefs(triggerRef, child.ref),
    onMouseEnter: (e) => {
      show()
      originalProps.onMouseEnter?.(e)
    },
    onMouseLeave: (e) => {
      hide()
      originalProps.onMouseLeave?.(e)
    },
    onFocus: (e) => {
      show()
      originalProps.onFocus?.(e)
    },
    onBlur: (e) => {
      hide()
      originalProps.onBlur?.(e)
    },
  })

  return (
    <>
      {trigger}
      {visible && createPortal(
        <div
          ref={tooltipRef}
          className={`portal-tooltip portal-tooltip-${placement}`}
          style={{ top: pos.top, left: pos.left }}
          role="tooltip"
          onMouseEnter={show}
          onMouseLeave={hide}
        >
          {title}
          <span className="portal-tooltip-tail" />
        </div>,
        document.body
      )}
    </>
  )
}
