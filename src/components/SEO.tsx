import { Helmet } from 'react-helmet-async'

interface SEOProps {
  title?: string
  description?: string
  path?: string
}

const BASE_TITLE = 'Trilogy Supplies Commercial Agencies Trading LLC'
const BASE_DESC = 'Trusted B2B commodity trading for MENA markets — fertilizers, metals, energy products, and construction materials.'
const BASE_URL = 'https://trilogytradingllc.com'

export default function SEO({ title, description, path = '' }: SEOProps) {
  const fullTitle = title ? `${title} | ${BASE_TITLE}` : `${BASE_TITLE} — Trusted B2B Commodity Trading for MENA Markets`
  const desc = description || BASE_DESC
  const url = `${BASE_URL}${path}`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
    </Helmet>
  )
}
