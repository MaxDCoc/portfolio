import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { ProjectSlug } from '../content/slugs'

/**
 * One interactive piece per case study, each in its own chunk. A case only downloads its own
 * piece, and the home page downloads none.
 */
export const PIECES: Partial<Record<ProjectSlug, LazyExoticComponent<ComponentType>>> = {
  faro: lazy(() => import('./Faro')),
  carpincho: lazy(() => import('./Carpincho')),
  auctions: lazy(() => import('./Auctions')),
  deployflow: lazy(() => import('./DeployFlow')),
  susi: lazy(() => import('./Susi')),
  crowdwisdom: lazy(() => import('./CrowdWisdom')),
  dataleak: lazy(() => import('./DataLeak')),
  climax: lazy(() => import('./Climax')),
  cheprecio: lazy(() => import('./ChePrecio')),
  michicho: lazy(() => import('./Michicho')),
  eden: lazy(() => import('./Eden')),
  eike: lazy(() => import('./Eike')),
  'cuentas-claras': lazy(() => import('./CuentasClaras')),
  'la-fabiana': lazy(() => import('./LaFabiana')),
  voltcare: lazy(() => import('./VoltCare')),
  lockit: lazy(() => import('./LockIT')),
}
