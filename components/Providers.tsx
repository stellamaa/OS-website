'use client'

import PasswordGate from './PasswordGate'
import SiteTransition from './SiteTransition'

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PasswordGate>
      <SiteTransition>{children}</SiteTransition>
    </PasswordGate>
  )
}
