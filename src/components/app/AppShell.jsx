import { useState } from 'react'
import { Outlet } from 'react-router'
import AppSidebar from './AppSidebar.jsx'
import Button from '../ui/Button.jsx'
import Logo from '../ui/Logo.jsx'
import { Menu } from '../ui/icons.js'

// The layout for every signed-in page: sidebar on desktop, a top bar with a menu button on mobile.
export default function AppShell() {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-canvas">
      <AppSidebar open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur lg:hidden">
          <Button variant="icon" size="icon" aria-label="Open navigation" onClick={() => setNavOpen(true)}>
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Logo variant="light" width={104} className="h-auto" />
          <span className="w-11" aria-hidden="true" />
        </header>

        <main id="main" className="flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-4xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
