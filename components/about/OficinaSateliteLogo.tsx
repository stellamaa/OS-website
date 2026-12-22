const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default function OficinaSateliteLogo({
  className = '',
}: {
  className?: string
}) {
  return (
    <img
      src={`${basePath}/assets/wordmark-black.svg`}
      alt="OFICINASATELITE"
      className={`block h-4 w-auto md:h-4 4xl:h-10 ${className}`}
    />
  )
}
