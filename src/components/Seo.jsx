import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getSeo } from '../seo'

export default function Seo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const seo = getSeo(pathname)
    document.title = seo.title
    const setMeta = (attribute, name, content) => {
      let tag = document.head.querySelector(`meta[${attribute}="${name}"]`)
      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute(attribute, name)
        document.head.appendChild(tag)
      }
      tag.content = content
    }
    setMeta('name', 'description', seo.description)
    setMeta('name', 'robots', seo.noindex ? 'noindex, follow' : 'index, follow')
    setMeta('property', 'og:title', seo.title)
    setMeta('property', 'og:description', seo.description)
    setMeta('name', 'twitter:title', seo.title)
    setMeta('name', 'twitter:description', seo.description)
    let canonical = document.head.querySelector('link[rel="canonical"]')
    let ogUrl = document.head.querySelector('meta[property="og:url"]')
    if (seo.url) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = seo.url
      setMeta('property', 'og:url', seo.url)
    } else {
      canonical?.remove()
      ogUrl?.remove()
    }
  }, [pathname])
  return null
}
