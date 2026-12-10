'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const STORAGE_KEY = 'os-site-unlocked'
const SITE_PASSWORD = 'oficina2026'

function isAdminPath(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

export default function PasswordGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [ready, setReady] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)

  useEffect(() => {
    try {
      setUnlocked(window.localStorage.getItem(STORAGE_KEY) === '1')
    } catch {
      setUnlocked(false)
    }
    setReady(true)
  }, [])

  if (isAdminPath(pathname)) {
    return children
  }

  if (!ready || !unlocked) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-white">
        {ready ? (
          <form
            className="flex flex-col items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (value === SITE_PASSWORD) {
                try {
                  window.localStorage.setItem(STORAGE_KEY, '1')
                } catch {
                  /* ignore */
                }
                setUnlocked(true)
                setWrong(false)
                return
              }
              setWrong(true)
              setValue('')
            }}
          >
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              autoFocus
              value={value}
              onChange={(event) => {
                setWrong(false)
                setValue(event.target.value)
              }}
              placeholder="password"
              aria-label="Password"
              className="w-40 bg-transparent text-center text-xs tracking-wide text-black outline-none placeholder:text-black/40"
            />
            {wrong ? (
              <p className="text-[10px] tracking-wide text-black/50">incorrect</p>
            ) : null}
          </form>
        ) : null}
      </div>
    )
  }

  return children
}
