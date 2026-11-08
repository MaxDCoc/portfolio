import {
  siAnthropic,
  siApacheecharts,
  siArduino,
  siBlender,
  siCloudinary,
  siCplusplus,
  siDjango,
  siDocker,
  siDotnet,
  siEspressif,
  siExpo,
  siExpress,
  siFastapi,
  siGit,
  siGithub,
  siGithubactions,
  siGnubash,
  siGo,
  siGreensock,
  siHuawei,
  siJavascript,
  siJest,
  siJira,
  siJsonwebtokens,
  siLinux,
  siMqtt,
  siMysql,
  siNestjs,
  siNumpy,
  siOllama,
  siPandas,
  siPostgresql,
  siPrisma,
  siPwa,
  siPytest,
  siPython,
  siRailway,
  siReact,
  siRedis,
  siScikitlearn,
  siSocketdotio,
  siSqlalchemy,
  siSupabase,
  siSvelte,
  siTailwindcss,
  siThreedotjs,
  siTimescale,
  siTraefikproxy,
  siTrello,
  siTypeorm,
  siTypescript,
  siVercel,
  siVite,
  siVitest,
  type SimpleIcon,
} from 'simple-icons'

const ICONS: Record<string, SimpleIcon> = {
  anthropic: siAnthropic,
  apacheecharts: siApacheecharts,
  arduino: siArduino,
  blender: siBlender,
  cloudinary: siCloudinary,
  cplusplus: siCplusplus,
  django: siDjango,
  docker: siDocker,
  dotnet: siDotnet,
  espressif: siEspressif,
  expo: siExpo,
  express: siExpress,
  fastapi: siFastapi,
  git: siGit,
  github: siGithub,
  githubactions: siGithubactions,
  gnubash: siGnubash,
  go: siGo,
  greensock: siGreensock,
  huawei: siHuawei,
  javascript: siJavascript,
  jest: siJest,
  jira: siJira,
  jsonwebtokens: siJsonwebtokens,
  linux: siLinux,
  mqtt: siMqtt,
  mysql: siMysql,
  nestjs: siNestjs,
  numpy: siNumpy,
  ollama: siOllama,
  pandas: siPandas,
  postgresql: siPostgresql,
  prisma: siPrisma,
  pwa: siPwa,
  pytest: siPytest,
  python: siPython,
  railway: siRailway,
  react: siReact,
  redis: siRedis,
  scikitlearn: siScikitlearn,
  socketdotio: siSocketdotio,
  sqlalchemy: siSqlalchemy,
  supabase: siSupabase,
  svelte: siSvelte,
  tailwindcss: siTailwindcss,
  threedotjs: siThreedotjs,
  timescale: siTimescale,
  traefikproxy: siTraefikproxy,
  trello: siTrello,
  typeorm: siTypeorm,
  typescript: siTypescript,
  vercel: siVercel,
  vite: siVite,
  vitest: siVitest,
}

interface Props {
  /** Key of a Simple Icons brand. Without a match, a monogram is drawn from `name`. */
  icon?: string
  name: string
  size?: number
}

/**
 * Real brand marks from Simple Icons, drawn in the current text color so they work in
 * both themes. Tools without an official mark get a plain monogram, never a hand-drawn logo.
 */
export function BrandIcon({ icon, name, size = 20 }: Props) {
  const data = icon ? ICONS[icon] : undefined
  if (data) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d={data.path} />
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
