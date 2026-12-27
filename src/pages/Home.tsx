import { Branches } from '@/components/home/Branches'
import { Council } from '@/components/home/Council'
import { Hero } from '@/components/home/Hero'
import { HowWeWork } from '@/components/home/HowWeWork'
import { Impact } from '@/components/home/Impact'
import { JoinBand } from '@/components/home/JoinBand'
import { Latest } from '@/components/home/Latest'
import { Marquee } from '@/components/home/Marquee'
import { Purpose } from '@/components/home/Purpose'
import { Timeline } from '@/components/home/Timeline'
import { Work } from '@/components/home/Work'
import { site } from '@/content/site'
import { useSeo } from '@/lib/seo'

export default function Home() {
  useSeo({ title: site.seo.title, description: site.seo.description, path: '/' })
  return (
    <>
      <Hero />
      <Purpose />
      <Branches />
      <Impact />
      <Work />
      <Marquee />
      <Timeline />
      <Latest />
      <Council />
      <HowWeWork />
      <JoinBand />
    </>
  )
}
