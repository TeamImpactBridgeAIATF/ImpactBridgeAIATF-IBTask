import Logo from '../ui/Logo.jsx'
import BrandPanel from './BrandPanel.jsx'
import ServiceStatusBanner from './ServiceStatusBanner.jsx'

// Shared frame for every authentication page.
// Desktop (lg and up): dark brand panel on the left, form column on the right.
// Tablet and mobile: logo at the top, then one centred column.
export function AuthLayout({ children, showBrandPanel = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      {showBrandPanel && <BrandPanel />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 px-4 pt-6 sm:px-8 lg:px-12 lg:pt-8">
          <div className="lg:hidden">
            <Logo variant="light" width={128} className="h-auto w-32 sm:w-36" />
          </div>
          <p className="hidden text-caption text-ink-secondary lg:block">IBTask / Authentication</p>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:py-16">
          <div className="w-full max-w-[448px]">
            <ServiceStatusBanner />
            {children}
          </div>
        </main>

        <footer className="flex items-center justify-between gap-4 px-4 pb-6 text-caption text-ink-secondary sm:px-8 lg:px-12">
          <span>IBTask by ImpactBridge</span>
          <span className="hidden sm:inline">Account access</span>
        </footer>
      </div>
    </div>
  )
}

// Eyebrow, heading and description used at the top of each form.
export function AuthHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="text-caption font-semibold uppercase tracking-wider text-primary-700">{eyebrow}</p>
      )}
      <h1 className="mt-2 text-h1 text-ink">{title}</h1>
      {description && <p className="mt-2 text-body text-ink-secondary">{description}</p>}
    </div>
  )
}

export default AuthLayout
