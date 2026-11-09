import Image from 'next/image'

import logo from '@/public/assets/os-logo-long.svg'

export default function OficinaSateliteLogo({
  className = '',
}: {
  className?: string
}) {
  return (
    <Image
      src={logo}
      alt="OFICINASATELITE"
      priority
      className={`block h-4 w-auto md:h-4 4xl:h-10 ${className}`}
    />
  )
}
