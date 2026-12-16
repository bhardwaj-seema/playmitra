import { useEffect, useRef, useState } from 'react'
import { getAdConfig, loadAdSense } from '../ads'

const initializedSlots = new WeakSet()

export default function AdSlot({ placement }) {
  const config = getAdConfig(import.meta.env, placement)
  const slotRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (config.mode === 'invalid') {
      console.warn(`Advertisement "${placement}" is disabled: configure a valid publisher ID and slot ID.`)
      return
    }
    if (config.mode !== 'live') return

    let active = true
    const element = slotRef.current
    loadAdSense(config.publisher).then(() => {
      if (!active || !element || initializedSlots.has(element)) return
      initializedSlots.add(element)
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    }).catch((error) => {
      if (active) {
        console.warn(`Advertisement "${placement}" could not be loaded:`, error)
        setFailed(true)
      }
    })
    return () => { active = false }
  }, [config.mode, config.publisher, placement])

  if (import.meta.env.SSR || config.mode === 'disabled' || config.mode === 'invalid' || failed) return null
  if (config.mode === 'placeholder') {
    return <aside className="ad-slot" aria-label="Advertisement placeholder">
      <span>Advertisement</span><small>Development placeholder</small>
    </aside>
  }
  return <aside className="ad-slot ad-slot-live" aria-label="Advertisement">
    <span>Advertisement</span>
    <ins ref={slotRef} className="adsbygoogle" style={{ display: 'block', width: '100%' }}
      data-ad-client={config.publisher} data-ad-slot={config.slot}
      data-ad-format="horizontal" data-full-width-responsive="true"/>
  </aside>
}
