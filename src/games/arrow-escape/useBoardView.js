import { useCallback, useEffect, useRef, useState } from 'react'

const INITIAL_VIEW = { scale: 1, x: 0, y: 0 }
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const midpoint = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
const distance = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y)

export default function useBoardView(size, seed, enabled) {
  const extent = size * 40
  const boardRef = useRef(null)
  const [view, setView] = useState(INITIAL_VIEW)
  const viewRef = useRef(INITIAL_VIEW)
  const gesture = useRef({ points: new Map(), suppressClick: false })

  const update = useCallback((next) => {
    const scale = clamp(next.scale, 1, 3)
    const limit = extent - extent / scale
    const bounded = { scale, x: clamp(next.x, 0, limit), y: clamp(next.y, 0, limit) }
    viewRef.current = bounded
    setView(bounded)
  }, [extent])

  useEffect(() => {
    gesture.current.points.clear()
    gesture.current.suppressClick = false
    update(INITIAL_VIEW)
  }, [seed, update])

  const zoomAt = useCallback((scale, clientX, clientY) => {
    const rect = boardRef.current.getBoundingClientRect()
    const current = viewRef.current
    const nextScale = clamp(scale, 1, 3)
    const x = clamp((clientX - rect.left) / rect.width, 0, 1)
    const y = clamp((clientY - rect.top) / rect.height, 0, 1)
    const difference = extent / current.scale - extent / nextScale
    update({ scale: nextScale, x: current.x + x * difference, y: current.y + y * difference })
  }, [extent, update])

  useEffect(() => {
    const board = boardRef.current
    const onWheel = (event) => {
      if (!enabled) return
      event.preventDefault()
      zoomAt(viewRef.current.scale * Math.exp(-event.deltaY * 0.0015), event.clientX, event.clientY)
    }
    board.addEventListener('wheel', onWheel, { passive: false })
    return () => board.removeEventListener('wheel', onWheel)
  }, [enabled, zoomAt])

  const zoom = (factor) => {
    const rect = boardRef.current.getBoundingClientRect()
    zoomAt(viewRef.current.scale * factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
  }

  const pointerDown = (event) => {
    if (!enabled || (event.pointerType === 'mouse' && event.button !== 0)) return
    const state = gesture.current
    if (!state.points.size) state.suppressClick = false
    state.points.set(event.pointerId, { x: event.clientX, y: event.clientY })
    state.startView = viewRef.current
    state.startPoints = [...state.points.values()]
    if (state.startPoints.length === 2) {
      state.suppressClick = true
      for (const id of state.points.keys()) event.currentTarget.setPointerCapture(id)
    }
  }

  const pointerMove = (event) => {
    const state = gesture.current
    if (!state.points.has(event.pointerId)) return
    state.points.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const points = [...state.points.values()]
    const rect = event.currentTarget.getBoundingClientRect()
    if (points.length >= 2 && state.startPoints.length >= 2) {
      const start = midpoint(state.startPoints), current = midpoint(points)
      const startDistance = distance(state.startPoints)
      if (!startDistance) return
      const scale = clamp(state.startView.scale * distance(points) / startDistance, 1, 3)
      const anchorX = state.startView.x + (start.x - rect.left) / rect.width * extent / state.startView.scale
      const anchorY = state.startView.y + (start.y - rect.top) / rect.height * extent / state.startView.scale
      update({ scale, x: anchorX - (current.x - rect.left) / rect.width * extent / scale,
        y: anchorY - (current.y - rect.top) / rect.height * extent / scale })
    } else if (points.length === 1) {
      const dx = points[0].x - state.startPoints[0].x
      const dy = points[0].y - state.startPoints[0].y
      if (Math.hypot(dx, dy) < 6 && !state.suppressClick) return
      state.suppressClick = true
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId)
      update({ ...state.startView, x: state.startView.x - dx / rect.width * extent / state.startView.scale,
        y: state.startView.y - dy / rect.height * extent / state.startView.scale })
    }
  }

  const pointerEnd = (event) => {
    const state = gesture.current
    if (!state.points.has(event.pointerId)) return
    state.points.delete(event.pointerId)
    if (event.type === 'pointercancel') state.suppressClick = true
    state.startView = viewRef.current
    state.startPoints = [...state.points.values()]
  }

  const reveal = (index) => {
    const current = viewRef.current
    const width = extent / current.scale
    const x = ((index % size) + 0.5) * 40
    const y = (Math.floor(index / size) + 0.5) * 40
    if (x < current.x || x > current.x + width || y < current.y || y > current.y + width) {
      update({ ...current, x: x - width / 2, y: y - width / 2 })
    }
  }

  return {
    boardRef, view, zoom, reset: () => update(INITIAL_VIEW), reveal,
    suppressClick: () => gesture.current.suppressClick,
    pointerHandlers: { onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: pointerEnd, onPointerCancel: pointerEnd },
  }
}
