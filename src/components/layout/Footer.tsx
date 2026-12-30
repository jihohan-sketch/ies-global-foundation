import { TransitionLink } from '@/components/motion/TransitionLink'
import { branches, instagramUrl, legalNav, pageNav, site } from '@/content/site'
import { useMotionOK } from '@/lib/motion'
import { replayOpening } from './Intro'
import { Logo } from './Logo'

const explore = [
  ...pageNav,
  { to: '/#impact', label: 'Impact' },
  { to: '/#how-we-work', label: 'How we work' },
  { to: '/join', label: 'Join IES' },
]

export function Footer() {
  const motion = useMotionOK()
  return (
    <footer data-ground="dark" className="bg-navy-700 text-mist">
      <div className="container-page grid gap-x-10 gap-y-10 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.3fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo variant="light" />
          <p className="mt-5 max-w-[20rem] text-[0.9375rem]">
            Connecting the IES branches in Korea, the United States, and the United Kingdom.
          </p>
        </div>
        <FooterList title="Explore">
          {explore.map((i) => (
            <li key={i.to}>
              <TransitionLink to={i.to} className="foot-link">{i.label}</TransitionLink>
            </li>
          ))}
        </FooterList>
        <FooterList title="Contact">
          <li>
            <a href={`mailto:${site.email}`} className="foot-link">{site.email}</a>
          </li>
          <li>
            <TransitionLink to="/contact" className="foot-link">Contact form</TransitionLink>
          </li>
          {site.instagram.map((h) => (
            <li key={h}>
              <a href={instagramUrl(h)} target="_blank" rel="noopener noreferrer" className="foot-link">
                Instagram @{h}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </FooterList>
        <FooterList title="Branches">
          {branches.map((b) => (
            <li key={b.id}>
              <TransitionLink to={`/branches/${b.id}`} className="foot-link">{b.name}</TransitionLink>
            </li>
          ))}
        </FooterList>
        <FooterList title="Policies">
          {legalNav.map((i) => (
            <li key={i.href}>
              <TransitionLink to={i.href} className="foot-link">{i.label}</TransitionLink>
            </li>
          ))}
        </FooterList>
      </div>
      <div className="container-page flex flex-wrap items-center justify-between gap-4 pb-8 text-[0.875rem]">
        <p>{site.copyright}</p>
        <div className="flex gap-6">
          {motion && (
            <button type="button" onClick={replayOpening} className="foot-link">Replay the opening</button>
          )}
          <a href="#main" className="foot-link">Back to top</a>
        </div>
      </div>
    </footer>
  )
}

function FooterList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="eyebrow">{title}</h2>
      <ul className="mt-3 text-[0.9375rem]">{children}</ul>
    </div>
  )
}
