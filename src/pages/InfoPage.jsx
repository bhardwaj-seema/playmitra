const copy = {
  about: ['About PlayMitra', 'PlayMitra is a free, instant-play casual gaming portal built for quick breaks and family-friendly fun. No downloads or registration are required. Scores stay private on your device.'],
  contact: ['Contact us', 'Have a question, bug report, or game suggestion? Email hello@playmitra.example. We aim to keep every game accessible and enjoyable.'],
  privacy: ['Privacy policy', 'PlayMitra uses browser LocalStorage to remember favorites, recent games, preferences, and personal best scores. We do not require accounts or collect unnecessary personal information.'],
  terms: ['Terms and conditions', 'PlayMitra is provided for personal, free entertainment. Games are for fun and browser-stored scores are not verified competitions. Do not use the site for unlawful purposes.'],
}

export default function InfoPage({ slug }) {
  const [title, body] = copy[slug] || ['Page not found', 'The requested page could not be found.']
  return <main className="page-container prose-page"><span className="eyebrow">PLAYMITRA</span><h1>{title}</h1><p>{body}</p></main>
}
