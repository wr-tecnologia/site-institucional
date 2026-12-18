import type { ReactNode, SVGProps } from 'react'

import type { ServiceId } from '@/i18n/types'

type IconProps = SVGProps<SVGSVGElement>

function Stroke({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export const MonitorIcon = (props: IconProps) => (
  <Stroke {...props}>
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </Stroke>
)

export const RefreshIcon = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M4 4v6h6M20 20v-6h-6" />
    <path d="M4 10a8 8 0 0 1 14-3M20 14a8 8 0 0 1-14 3" />
  </Stroke>
)

export const SparkIcon = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M12 2a3 3 0 0 1 3 3 3 3 0 0 1 0 6 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 0-6 3 3 0 0 1 3-3zM12 14v8M8 22h8" />
  </Stroke>
)

export const CodeIcon = (props: IconProps) => (
  <Stroke {...props}>
    <path d="m8 6-6 6 6 6M16 6l6 6-6 6" />
  </Stroke>
)

export const MenuIcon = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Stroke>
)

export const CloseIcon = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Stroke>
)

export const SunIcon = (props: IconProps) => (
  <Stroke {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </Stroke>
)

export const MoonIcon = (props: IconProps) => (
  <Stroke {...props}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </Stroke>
)

export const WhatsAppIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
    <path d="M12.004 2C6.48 2 2 6.478 2 12c0 1.764.46 3.483 1.336 5.001L2 22l5.12-1.313A9.96 9.96 0 0 0 12.004 22C17.524 22 22 17.522 22 12S17.524 2 12.004 2zm0 18.15a8.13 8.13 0 0 1-4.15-1.136l-.297-.177-3.04.78.81-2.962-.194-.305A8.11 8.11 0 0 1 3.85 12c0-4.495 3.659-8.152 8.154-8.152 4.494 0 8.15 3.657 8.15 8.152 0 4.494-3.656 8.15-8.15 8.15z" />
  </svg>
)

export const serviceIcons: Record<ServiceId, (props: IconProps) => ReactNode> = {
  'custom-software': MonitorIcon,
  migration: RefreshIcon,
  'applied-ai': SparkIcon,
  'full-stack': CodeIcon,
}
