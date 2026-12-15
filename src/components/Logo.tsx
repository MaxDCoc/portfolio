import { useId } from 'react'
import { logoSvg } from '../lib/logo'

interface Props {
  variant?: 'full' | 'mark'
  size: number
  className?: string
  /** Keep the dark square behind the star. The nav leaves it out. */
  tile?: boolean
}

/**
 * The MHC logo, decorative: the link or heading around it carries the name. The markup comes from
 * src/lib/logo.ts, the same source as the favicon, and is a fixed string with no user input.
 */
export function Logo({ variant = 'full', size, className, tile = true }: Props) {
  // useId keeps the mask and clip ids unique if the logo ever appears twice on a page.
  const id = 'logo' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', width: size, height: size, lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: logoSvg(variant, id, { tile }).replace('<svg ', `<svg width="${size}" height="${size}" focusable="false" `) }}
    />
  )
}
