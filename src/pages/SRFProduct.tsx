import { useStructuredData } from '@/hooks/useStructuredData'
import { getSEO } from '@/utils/seo'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import SRFHero from '@/components/srf/SRFHero'
import SRFGallery from '@/components/srf/SRFGallery'
import SRFSpecs from '@/components/srf/SRFSpecs'
import SRFApplications from '@/components/srf/SRFApplications'
import SRFCompliance from '@/components/srf/SRFCompliance'

export default function SRFProduct() {
  useStructuredData('/products/srf')

  return (
    <PageTransition>
      <div
        lang="en"
        className="min-h-screen bg-navy-950 selection:bg-emerald-500/25 selection:text-white"
      >
        <SEO
          title="Solid Recovered Fuel (SRF/RDF) — Sustainable Industrial Solution"
          description="High-quality Solid Recovered Fuel with 17.1 MJ/kg calorific value and ultra-low chlorine content of 0.11% — a sustainable coal alternative for cement kilns and heavy industry."
          path="/products/srf"
          keywords={getSEO('/products/srf').keywords.join(', ')}
          dateModified="2026-06-24"
        />

        <SRFHero />
        <SRFGallery />
        <SRFSpecs />
        <SRFApplications />
        <SRFCompliance />

        <div className="h-16" />
      </div>
    </PageTransition>
  )
}
