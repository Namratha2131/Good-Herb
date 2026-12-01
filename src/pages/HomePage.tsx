import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { WellnessBodyExplorer } from '../components/explorer/WellnessBodyExplorer'
import {
  Bestsellers, Faqs, Hero, Ingredients, Journal, Newsletter, Philosophy, ShopByGoal, Testimonials, WellnessMatch, WhyGoodHerb,
} from '../components/home/HomeSections'

export function HomePage() {
  const location = useLocation()
  useEffect(() => {
    const id = (location.state as { scrollTo?: string } | null)?.scrollTo
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50)
  }, [location.state])

  return (
    <main>
      <Hero />
      <WellnessBodyExplorer
        id="explore"
        key={(location.state as { select?: string[] } | null)?.select?.join(',') ?? 'default'}
        initialSelection={(location.state as { select?: string[] } | null)?.select}
      />
      <WellnessMatch />
      <ShopByGoal />
      <Bestsellers />
      <Ingredients />
      <Philosophy />
      <WhyGoodHerb />
      <Journal />
      <Testimonials />
      <Faqs />
      <Newsletter />
    </main>
  )
}
