const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default function OsLogo({ className = '' }: { className?: string }) {
  return (
    <img
      src={`${basePath}/assets/og-logo.svg`}
      alt=""
      className={className}
    />
  )
}
