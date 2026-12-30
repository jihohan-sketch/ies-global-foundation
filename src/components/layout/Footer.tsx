import { useRef } from 'react'
import { ReactiveWord } from '@/components/motion/ReactiveWord'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { branches, instagramUrl, legalNav, pageNav, site } from '@/content/site'
import { useMotionOK, useScrollProgress } from '@/lib/motion'
import { replayOpening } from './Intro'
import { Logo } from './Logo'

/**
 * The footer sits beneath the page (sticky to the bottom, a layer down), so
 * the last section lifts off it as you reach the end. The Foundation's name
 * runs across it at full width and rises as it is uncovered.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const word = useRef<HTMLParagraphElement>(null)
  const motion = useMotionOK()

  useScrollProgress(
    ref,
    (p) => {
      const el = word.current
      if (el) el.style.transform = `translate3d(0, ${(1 - p) * 40}%, 0)`
    },
    { mode: 'enter', enabled: motion },
  )

  return (
    <footer
      ref={ref}
      data-ground="dark"
      className="relative z-0 overflow-hidden bg-navy-700 text-mist md:sticky md:bottom-0"
    >
      <div className="container-page grid gap-10 pt-20 pb-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr] lg:gap-12">
        <div>
          <Logo variant="light" />
          <p className="mt-6 max-w-[22rem] text-[0.9375rem]">
            Connecting the IES branches in Korea, the United States, and the United Kingdom.
          </p>
        </div>

        <div>
          <h2 className="eyebrow">Explore</h2>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            {[...pageNav, { to: '/#impact', label: 'Impact' }, { to: '/#how-we-work', label: 'How we work' }, { to: '/join', label: 'Join IES' }].map((item) => (
              <li key={item.to}>
                <TransitionLink to={item.to} className="link">
                  {item.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Contact</h2>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            <li>
              <a href={`mailto:${site.email}`} className="link text-paper">
                {site.email}
              </a>
            </li>
            <li>
              <TransitionLink to="/contact" className="link">
                Contact form
              </TransitionLink>
            </li>
            {site.instagram.map((handle) => (
              <li key={handle}>
                <a href={instagramUrl(handle)} target="_blank" rel="noopener noreferrer" className="link">
                  Instagram @{handle}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Branches</h2>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            {branches.map((b) => (
              <li key={b.id}>
                <TransitionLink to={`/branches/${b.id}`} className="link">
                  {b.name}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Policies</h2>
          <ul className="mt-4 space-y-2 text-[0.9375rem]">
            {legalNav.map((item) => (
              <li key={item.href}>
                <TransitionLink to={item.href} className="link">
                  {item.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-hidden className="container-page select-none">
        <p
          ref={word}
          className="footer-word font-semibold tracking-[-0.02em] leading-[0.8] whitespace-nowrap"
        >
          <ReactiveWord text="IES Global Foundation" />
        </p>
      </div>

      <div className="relative border-t bg-navy-700">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-6 text-[0.8125rem]">
          <p>{site.copyright}</p>
          <div className="flex gap-6">
            {motion && (
              <button type="button" onClick={replayOpening} className="link">
                Replay the opening
              </button>
            )}
            <a href="#main" className="link">
              Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
