import { SearchX } from 'lucide-react'
import { buttonClass } from '../../components/Button'
import { EmptyState } from '../../components/Feedback'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { Link } from '../../router'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="space-y-6">
      <header className="page-intro"><h1 className="title-page">Page not found</h1></header>
      <EmptyState
        icon={SearchX}
        title="There's nothing at this address."
        action={
          <Link to="/" className={buttonClass('primary', 'md')}>
            Go to Home
          </Link>
        }
      >
        The link may be old or mistyped.
      </EmptyState>
    </div>
  )
}
