import { TransitionLink } from '@/components/motion/TransitionLink'
import { SplitWords } from '@/components/motion/SplitWords'
import { Picture } from '@/components/ui/Picture'
import { joinBand } from '@/content/join'
import { branches } from '@/content/site'
import { SIZES } from '@/lib/images'

/** The invitation that closes the home page. */
export function JoinBand() {
  return (
    <section aria-labelledby="join-band-heading" data-ground="dark" className="join-band bg-navy text-paper">
      <div className="join-band-photo">
        <Picture src={joinBand.photo.src} alt={joinBand.photo.alt} sizes={SIZES.full} />
      </div>
      <span aria-hidden className="join-band-shade" />
      <div className="container-page relative py-28 md:py-40">
        <SplitWords as="h2" id="join-band-heading" text={joinBand.heading} className="text-display max-w-[13ch]" />
        <p data-reveal="up" className="text-lead mt-6 max-w-[32rem] text-paper">
          {joinBand.body}
        </p>
        <div data-reveal="up" className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <TransitionLink to="/join" className="btn btn-gold px-8 py-5">
            <span className="btn-label">Join IES</span>
          </TransitionLink>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
            {branches.map((b) => (
              <li key={b.id}>
                <TransitionLink to={`/join?country=${b.id}#apply`} className="link">
                  in {b.inCountry}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
