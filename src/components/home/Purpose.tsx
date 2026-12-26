import { purpose } from '@/content/home'
import { SIZES } from '@/lib/images'
import { PhotoFigure } from '@/components/ui/PhotoFigure'
import { Section, SectionHeading } from './Section'

export function Purpose() {
  const [wide, tall] = purpose.photos
  return (
    <Section id="purpose" labelledBy="purpose-heading">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <SectionHeading id="purpose-heading">{purpose.heading}</SectionHeading>
        <div className="max-w-[40rem] space-y-6 text-ink-soft">
          {purpose.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <p className="border-l-2 border-gold-600 pl-6 font-serif text-[1.5rem] leading-snug text-navy md:text-[1.75rem]">
            {purpose.aim}
          </p>
        </div>
      </div>

      {/* Both photographs come from one event, so one caption serves them. */}
      <figure className="mt-16 md:mt-20">
        <div className="grid gap-4 md:grid-cols-[1.6fr_1fr] md:gap-5">
          <PhotoFigure
            photo={wide}
            sizes={SIZES.half}
            className="md:h-full"
            frameClassName="aspect-[16/10] md:aspect-auto md:h-full"
            caption={false}
          />
          <PhotoFigure
            photo={tall}
            sizes={SIZES.card}
            frameClassName="aspect-[15/16]"
            caption={false}
          />
        </div>
        <figcaption className="mt-3 text-[0.8125rem] text-slate">{wide.caption}</figcaption>
      </figure>
    </Section>
  )
}
