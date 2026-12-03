import { BRAND_PATHS } from '../content/brandIcons'

interface Props {
  /** Key of a Simple Icons brand. Without a match, a monogram is drawn from `name`. */
  icon?: string
  name: string
  size?: number
}

/**
 * Real brand marks from Simple Icons, drawn in the current text color so they work in
 * both themes. Tools without an official mark get a plain monogram, never a hand-drawn logo.
 * Only the paths ship (src/content/brandIcons.ts, made by `npm run icons`), and only with the
 * sections that show them, which load after the first screen.
 */
export function BrandIcon({ icon, name, size = 20 }: Props) {
  const path = icon ? BRAND_PATHS[icon] : undefined
  if (path) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d={path} />
      </svg>
    )
  }
  const letters = name
    .replace(/[^A-Za-z0-9+#.]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        borderRadius: 6,
        border: '1px solid currentColor',
        fontSize: size * 0.42,
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      {letters}
    </span>
  )
}
