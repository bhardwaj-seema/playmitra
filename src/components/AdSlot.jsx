export default function AdSlot({ label = 'Advertisement space' }) {
  return (
    <aside className="ad-slot" aria-label={label}>
      <span>{label}</span>
      <small>Reserved for future display ads</small>
    </aside>
  )
}
