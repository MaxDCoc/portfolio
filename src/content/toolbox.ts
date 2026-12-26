import { l } from './types'
import type { L } from './types'

/** `icon` is a key of the Simple Icons map in BrandIcon.tsx. No icon means a monogram. */
export interface ToolItem {
  name: string
  icon?: string
}

export interface ToolGroup {
  id: string
  label: L
  items: ToolItem[]
}

/** Straight from the CV skills section, plus tools that appear in the project repos. */
export const TOOLBOX: ToolGroup[] = [
  {
    id: 'languages',
    label: l('Languages', 'Lenguajes'),
    items: [
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Python', icon: 'python' },
      { name: 'C++', icon: 'cplusplus' },
      { name: 'C#' },
      { name: 'Go', icon: 'go' },
      { name: 'SQL' },
      { name: 'Bash', icon: 'gnubash' },
    ],
  },
  {
    id: 'backend',
    label: l('Backend', 'Backend'),
    items: [
      { name: 'NestJS', icon: 'nestjs' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Fastify', icon: 'fastify' },
      { name: 'Django REST Framework', icon: 'django' },
      { name: 'Express', icon: 'express' },
      { name: 'Prisma', icon: 'prisma' },
      { name: 'Drizzle', icon: 'drizzle' },
      { name: 'TypeORM', icon: 'typeorm' },
      { name: 'SQLAlchemy', icon: 'sqlalchemy' },
      { name: 'Alembic' },
      { name: '.NET / Blazor', icon: 'dotnet' },
      { name: 'Entity Framework Core' },
      { name: 'Socket.IO', icon: 'socketdotio' },
      { name: 'JWT', icon: 'jsonwebtokens' },
    ],
  },
  {
    id: 'frontend',
    label: l('Frontend and mobile', 'Frontend y móvil'),
    items: [
      { name: 'React', icon: 'react' },
      { name: 'React Native', icon: 'react' },
      { name: 'Expo', icon: 'expo' },
      { name: 'Next.js', icon: 'nextdotjs' },
      { name: 'Svelte / SvelteKit', icon: 'svelte' },
      { name: 'Vite', icon: 'vite' },
      { name: 'Tailwind CSS', icon: 'tailwindcss' },
      { name: 'HTMX', icon: 'htmx' },
      { name: 'PWA', icon: 'pwa' },
      { name: 'Leaflet', icon: 'leaflet' },
      { name: 'Three.js', icon: 'threedotjs' },
      { name: 'GSAP', icon: 'greensock' },
    ],
  },
  {
    id: 'databases',
    label: l('Databases', 'Bases de datos'),
    items: [
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'TimescaleDB', icon: 'timescale' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'MariaDB', icon: 'mariadb' },
      { name: 'SQLite', icon: 'sqlite' },
      { name: 'PowerSync' },
      { name: 'SQL Server' },
      { name: 'Supabase', icon: 'supabase' },
      { name: 'Redis', icon: 'redis' },
      { name: 'PostGIS / GeoServer' },
    ],
  },
  {
    id: 'devops',
    label: l('DevOps and infrastructure', 'DevOps e infraestructura'),
    items: [
      { name: 'Docker', icon: 'docker' },
      { name: 'Docker Compose', icon: 'docker' },
      { name: 'GitHub Actions', icon: 'githubactions' },
      { name: 'Traefik', icon: 'traefikproxy' },
      { name: 'Linux', icon: 'linux' },
      { name: 'Semgrep' },
      { name: 'Prometheus', icon: 'prometheus' },
      { name: 'Railway', icon: 'railway' },
      { name: 'Vercel', icon: 'vercel' },
    ],
  },
  {
    id: 'embedded',
    label: l('IoT and embedded', 'IoT y embebidos'),
    items: [
      { name: 'ESP32 (C++)', icon: 'espressif' },
      { name: 'Raspberry Pi Pico 2W', icon: 'raspberrypi' },
      { name: 'MQTT', icon: 'mqtt' },
      { name: 'Arduino', icon: 'arduino' },
      { name: 'OpenPLC (Structured Text)' },
      { name: 'CircuitPython', icon: 'python' },
      { name: 'Blender', icon: 'blender' },
    ],
  },
  {
    id: 'data',
    label: l('Data, AI and testing', 'Datos, IA y testing'),
    items: [
      { name: 'pandas', icon: 'pandas' },
      { name: 'NumPy', icon: 'numpy' },
      { name: 'scikit-learn', icon: 'scikitlearn' },
      { name: 'Power BI' },
      { name: 'ECharts', icon: 'apacheecharts' },
      { name: 'Ollama (local LLMs)', icon: 'ollama' },
      { name: 'Anthropic API', icon: 'anthropic' },
      { name: 'MCP', icon: 'modelcontextprotocol' },
      { name: 'pytest', icon: 'pytest' },
      { name: 'Vitest', icon: 'vitest' },
      { name: 'Jest', icon: 'jest' },
      { name: 'Playwright' },
    ],
  },
  {
    id: 'automation',
    label: l('Automation and integration', 'Automatización e integración'),
    items: [{ name: 'n8n', icon: 'n8n' }, { name: 'GoHighLevel' }, { name: 'Webhooks' }, { name: 'ETL (Python, SQL)' }],
  },
  {
    id: 'process',
    label: l('How I work', 'Cómo trabajo'),
    items: [
      { name: 'Scrum' },
      { name: 'Git / GitHub', icon: 'github' },
      { name: 'Jira', icon: 'jira' },
      { name: 'Trello', icon: 'trello' },
      { name: 'ClickUp', icon: 'clickup' },
    ],
  },
]
