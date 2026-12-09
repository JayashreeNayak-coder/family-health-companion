import type { Account } from '../../api/auth'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { Dashboard } from './Dashboard'

export function HomePage({ account }: { account: Account }) {
  useDocumentTitle('Home')
  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="page-intro">
        <h1 className="title-page wrap-anywhere sm:text-[2.25rem]">
          Good to see you, {account.displayName}.
        </h1>
        <p className="mt-2 text-sm text-body sm:text-base">Open a profile to see that person’s health records.</p>
      </header>
      <Dashboard />
    </div>
  )
}
