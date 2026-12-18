import Image from 'next/image'

import { site, type Brand, type ClientGroup, type LogoTile } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { CountryTag } from './CountryTag'
import { LogoMarquee } from './LogoMarquee'
import { Section } from './Section'

const tileClass: Record<Exclude<LogoTile, null>, string> = {
  light: 'bg-tile-light border border-line',
  dark: 'bg-tile-dark',
}

function GroupHeading({ group }: { group: ClientGroup }) {
  const name = <span className="font-display text-ink text-2xl font-extrabold">{group.name}</span>
  if (!group.logo) return name

  const logo = (
    <span
      className={`inline-flex items-center justify-center rounded-[11px] p-1.5 ${group.logoTile ? tileClass[group.logoTile] : ''}`}
    >
      <Image
        src={group.logo}
        alt={group.logoReplacesName ? group.name : ''}
        width={group.logoReplacesName ? 120 : 40}
        height={40}
        className="h-10 w-auto"
      />
    </span>
  )
  if (group.logoReplacesName) return logo
  return (
    <span className="inline-flex items-center gap-3">
      {logo}
      {name}
    </span>
  )
}

function BrandChip({ brand, t }: { brand: Brand; t: Dictionary }) {
  if (brand.logo) {
    return (
      <li
        className={`inline-flex items-center rounded-full px-3.5 py-1.5 ${brand.logoTile ? tileClass[brand.logoTile] : 'bg-surface border-line border'}`}
      >
        <Image src={brand.logo} alt={brand.name} width={80} height={18} className="h-4 w-auto" />
      </li>
    )
  }
  return (
    <li className="border-tag-line bg-tag-bg text-tag inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[13px]">
      <span>{brand.name}</span>
      {brand.country === 'us' && <CountryTag {...t.clients.countryUs} />}
    </li>
  )
}

function GroupCard({ group, t }: { group: ClientGroup; t: Dictionary }) {
  return (
    <li
      data-testid={`client-${group.id}`}
      className={`border-line bg-card flex flex-col justify-between gap-6 rounded-[20px] border p-8 md:min-h-[170px] ${
        group.wide ? 'md:col-span-2 md:flex-row md:flex-wrap md:items-center md:py-7' : ''
      }`}
    >
      <GroupHeading group={group} />
      {group.kind === 'platform' ? (
        <div>
          <p className="text-subtle mb-2 text-[13px]">{t.clients.ticto.category}</p>
          <p className="text-muted font-mono text-[13px]">{t.clients.ticto.description}</p>
        </div>
      ) : (
        <div className={group.wide ? 'md:flex md:items-center md:gap-3.5' : ''}>
          <p className="text-subtle mb-2.5 text-[13px] md:mb-2.5">{t.clients.brandsLabel}</p>
          <ul className="flex flex-wrap gap-2">
            {group.brands.map((brand) => (
              <BrandChip key={brand.name} brand={brand} t={t} />
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}

export function Clients({ t }: { t: Dictionary }) {
  return (
    <Section id="clients" eyebrow={t.clients.eyebrow} title={t.clients.title}>
      <p className="text-muted mt-4 text-lg">{t.clients.subtitle}</p>
      <div className="mt-10">
        <LogoMarquee
          logos={site.clientLogos}
          label={t.clients.marquee.label}
          pauseLabel={t.clients.marquee.pause}
          countryUs={t.clients.countryUs}
        />
      </div>
      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {site.clientGroups.map((group) => (
          <GroupCard key={group.id} group={group} t={t} />
        ))}
      </ul>
    </Section>
  )
}
