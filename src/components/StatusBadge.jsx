const STATUS_MAP = {
  applied:          { label: 'Applied',           cls: 'badge-applied' },
  sourcing:         { label: 'Sourcing',          cls: 'badge-sourcing' },
  drafting:         { label: 'Drafting',          cls: 'badge-drafting' },
  interviewing:     { label: 'Interviewing',      cls: 'badge-interview' },
  recruiter_screen: { label: 'Recruiter Screen',  cls: 'badge-interview' },
  offer:            { label: 'Offer 🎉',           cls: 'badge-offer' },
  rejected:         { label: 'Rejected',          cls: 'badge-rejected' },
  saved:            { label: 'Saved',             cls: 'badge-sourcing' },
}

export default function StatusBadge({ status }) {
  const s = STATUS_MAP[status?.toLowerCase()] || { label: status || '—', cls: 'badge-sourcing' }
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${s.cls}`}>
      {s.label}
    </span>
  )
}

export const STATUSES = Object.keys(STATUS_MAP)
