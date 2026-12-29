import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useCollection } from '../context/LocalData'
import { projectBySlug } from '../data/projects'

export function useShortlist() {
  const { records, add, remove } = useCollection('shortlist')
  const projects = records.map((record) => projectBySlug(record.slug)).filter(Boolean)
  function toggle(slug) {
    const item = records.find((record) => record.slug === slug)
    if (item) return remove(item.id)
    return add({ slug })
  }
  return { projects, toggle }
}

export function SaveProject({ project, compact = false }) {
  const { projects, toggle } = useShortlist()
  const saved = projects.some((p) => p.slug === project.slug)
  const Icon = saved ? BookmarkCheck : Bookmark
  const label = saved ? `Remove ${project.title} from saved work` : `Save ${project.title} to saved work`
  return (
    <button
      type="button"
      className={`save-project ${compact ? 'save-compact' : ''}`}
      aria-pressed={saved}
      title={label}
      aria-label={label}
      onClick={() => toggle(project.slug)}
    >
      <Icon size={20} strokeWidth={1.7} />
      {!compact && <span>{saved ? 'Saved' : 'Save project'}</span>}
    </button>
  )
}
