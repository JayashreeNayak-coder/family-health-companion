import type { Account } from '../../api/auth'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { Dashboard } from './Dashboard'

export function HomePage({ account }: { account: Account }) {
  useDocumentTitle('Home')
  return (
    <div className="space-y-6 sm:space-y-8">
      <header>
        <h1 className="font-display text-[clamp(1.75rem,4vw,3rem)] leading-tight font-[560] tracking-[-0.045em] wrap-anywhere">
          Good to see you, {account.displayName}.
        </h1>
        <p className="mt-2 text-sm text-body sm:text-base">Open a profile to see that person’s health records.</p>
      </header>
      <Dashboard />
    </div>
  )
}
