const placements = {
  home: { enabled: 'VITE_ADS_HOME_ENABLED', slot: 'VITE_ADS_HOME_SLOT', defaultEnabled: true },
  game: { enabled: 'VITE_ADS_GAME_ENABLED', slot: 'VITE_ADS_GAME_SLOT', defaultEnabled: true },
  directory: { enabled: 'VITE_ADS_DIRECTORY_ENABLED', slot: 'VITE_ADS_DIRECTORY_SLOT', defaultEnabled: false },
}

export function getAdConfig(env, placement) {
  const settings = placements[placement]
  if (!settings) throw new Error(`Unknown advertisement placement: ${placement}`)
  const enabled = env.VITE_ADS_ENABLED === 'true' &&
    (env[settings.enabled] === undefined ? settings.defaultEnabled : env[settings.enabled] === 'true')
  if (!enabled) return { mode: 'disabled' }
  if (env.DEV) return { mode: 'placeholder' }

  const publisher = env.VITE_ADS_PUBLISHER_ID || ''
  const slot = env[settings.slot] || ''
  if (!/^ca-pub-\d{16}$/.test(publisher) || !/^\d{10}$/.test(slot)) {
    return { mode: 'invalid' }
  }
  return { mode: 'live', publisher, slot }
}

let scriptPromise
let scriptPublisher

export function loadAdSense(publisher) {
  if (scriptPromise) {
    if (scriptPublisher !== publisher) return Promise.reject(new Error('AdSense publisher changed after initialization'))
    return scriptPromise
  }
  scriptPublisher = publisher
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisher)}`
    script.onload = resolve
    script.onerror = () => reject(new Error('Unable to load the AdSense script'))
    document.head.appendChild(script)
  })
  return scriptPromise
}
