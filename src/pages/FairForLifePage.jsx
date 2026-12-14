import { ArrowRight, ClipboardCheck, MapPin, MessagesSquare, Vote } from 'lucide-react'
import { Link } from 'react-router'
import fairForLife from '../assets/graphics/fair-for-life.webp'
import deharagodaWater from '../assets/images/deharagoda-water.webp'
import healthcareMedicalCamp from '../assets/images/healthcare-medical-camp.webp'
import healthcareWaitingArea from '../assets/images/healthcare-waiting-area.webp'
import ppeKitDistribution from '../assets/images/ppe-kit-distribution.webp'
import { certifications } from '../data/certifications.js'
import usePageMeta from '../hooks/usePageMeta.js'
import { ArrowUpRightIcon } from '../components/icons.jsx'
import '../styles/fair-for-life.css'

const fairForLifeCert = certifications.find((cert) => cert.id === 'fair-for-life')

// Content from Earthfoam's "Fair For Life - Write Up" (December 2026).

const GROWTH = [
  { value: '1,848', label: 'organic farmers and growing, up from just 60 in 2020' },
  { value: '3,000 ha', label: 'of organic land and growing, up from 481.44 hectares in 2020' },
  { value: '2,714.26 ha', label: 'of organic land active in our ongoing 2025 cycle' },
]

const GOVERNANCE = [
  {
    icon: MessagesSquare,
    title: 'Grassroots voice',
    text: 'Farmer groups hold biannual pocket meetings to elect their own fair trade representatives.',
  },
  {
    icon: Vote,
    title: 'Farmer-led decisions',
    text: 'Every two years, those representatives elect a 24-member Fair for Life Committee.',
  },
  {
    icon: ClipboardCheck,
    title: 'The committee decides',
    text: 'The committee manages the fund, reviews annual progress and approves new projects.',
  },
  {
    icon: MapPin,
    title: 'Field officers on the ground',
    text: 'In addition to collecting rubber, our field officers meet every farmer and tapper once every three months to assess the condition of their certified lands and discuss their concerns.',
  },
]

// Where the fund goes. Items with a photo, and a project page that tells
// more of the story, link to it.
const FUND_AREAS = [
  {
    title: 'Empowering farmers and families',
    summary: 'We invest directly in farmer livelihoods, workplace safety and education.',
    items: [
      {
        title: 'Better incomes and safer work',
        text: 'Rain guard subsidies help farmers boost their income, while free personal protective equipment (PPE) and first aid boxes keep them safe in the field.',
        image: ppeKitDistribution,
        alt: 'People in Sri Lanka receiving protective equipment',
        to: '/improving-productivity-and-working-conditions',
      },
      {
        title: 'Health and life coverage',
        text: 'Annual medical camps pair with critical illness and health insurance, providing Rs. 1,000,000 for accidental death, Rs. 100,000 for natural death and Rs. 2,000 per day for hospitalization.',
        image: healthcareMedicalCamp,
        alt: 'A crowd of people in Sri Lanka waiting at a medical camp',
        to: '/increasing-access-to-healthcare',
      },
      {
        title: 'Education and training',
        text: 'Alongside hands-on farmer training, we provide annual school kits for the children of farmers and factory staff, including 2,000 school bags for member families and 1,500 for students in Dithva in 2026.',
      },
    ],
  },
  {
    title: 'Strengthening local communities',
    summary: 'From hospitals to classrooms, our farmers direct funds where neighbors need them most.',
    items: [
      {
        title: 'Healthcare',
        text: 'Covered the Emergency Treatment Unit at Eheliyagoda Base Hospital, built a roofed waiting area with seating at Badalkumbura District Hospital, and ran a dengue prevention program in Ellawala.',
        image: healthcareWaitingArea,
        alt: 'People sitting in the covered waiting area at Badalkumbura Hospital',
        to: '/increasing-access-to-healthcare',
      },
      {
        title: 'Schools',
        text: 'Installed clean drinking water at Ellawala Deheragoda School, constructed a new building for Medagama Keenagoda School, and renovated the playground at Ellawala Pahalagama School.',
        image: deharagodaWater,
        alt: 'People standing in front of the new well at Ellawala Deheragoda School',
        to: '/strengthening-the-community',
      },
      {
        title: 'Community care',
        text: 'Built a side wall for Kanuggala Community Hall, constructed a pagoda for Halwala Pawrupatha Temple, donated essential supplies to a Paleegala orphanage, and provided daily and training resources to the Badalkumbura Special Needs Training Center.',
      },
    ],
  },
  {
    title: 'Protecting our ecosystems',
    summary:
      'We channel funds into soil and water conservation, biodiversity protection and deforestation prevention, including distributing ecologically important plants across our farming communities.',
    items: [],
  },
]

const AUDIT = [
  { value: '66.4%', label: 'Fair for Life audit score in 2020' },
  { value: '86.20%', label: 'Fair for Life audit score in 2026' },
]

function Stats({ stats }) {
  return (
    <ul className="fflStats">
      {stats.map((stat, i) => (
        <li key={stat.label} data-animate="slide-up" data-delay={i + 1}>
          <p className="fflStats__value">{stat.value}</p>
          <p className="color-gray7">{stat.label}</p>
        </li>
      ))}
    </ul>
  )
}

export default function FairForLifePage() {
  usePageMeta({
    title: 'Fair for Life | Made With Earthfoam',
    description:
      'Earthfoam’s Fair for Life program: over $1 million USD remitted into a fund run by our farmers and workers, 1,848 organic farmers, and the projects they have chosen across Sri Lanka.',
    path: '/fair-for-life',
  })

  return (
    <section className="fflPage">
      <div className="content pt-5 pb-6 lg:pt-10 lg:pb-8">
        {/* Intro */}
        <div className="contentgrid">
          <div className="lg:col-start-1 lg:col-span-4">
            <img
              src={fairForLife}
              alt="Fair for Life certified"
              width="128"
              height="151"
              className="fflPage__seal mb-4"
              data-animate="slide-up"
            />
            <h1 className="pageTitle" data-animate="slide-up" data-delay="1">
              Fair for Life
            </h1>
          </div>
          <div className="lg:col-start-5 lg:col-span-4 mt-3 lg:mt-0 fflPage__intro">
            <p className="h3" data-animate="slide-up" data-delay="2">
              The Earth’s most rewarding fair trade rubber program.
            </p>
            <p className="color-gray8" data-animate="slide-up" data-delay="3">
              Caring for our planet means nothing if we don’t care for our people. That’s why we hold the Fair for
              Life certification, one of the strictest and most impactful fair trade standards in the world.
            </p>
            <p className="color-gray8" data-animate="slide-up" data-delay="3">
              This program protects everyone in our supply chain, from the rubber tappers in the forest to the
              dedicated team on our factory floor.
            </p>
            <a
              href={fairForLifeCert.href}
              target="_blank"
              rel="noopener"
              className="fflPage__cert inline-flex items-center gap-2 rounded pl-3 pr-3 pt-2 pb-2 b-gray2"
              data-animate="slide-up"
              data-delay="4"
            >
              <span>View our certificate</span>
              <ArrowUpRightIcon />
            </a>
          </div>
        </div>

        {/* The fund */}
        <div className="fflFund mt-8 lg:mt-10" data-animate="slide-up">
          <p className="fflStats__value">$1M+</p>
          <div className="fflFund__body">
            <p className="h3 fflFund__text">
              remitted to date into a dedicated Fair for Life fund, fully managed by our farmers and workers.
            </p>
            <p className="color-gray8 fflFund__note mt-2">
              These funds go directly toward uplifting local communities, protecting biodiversity and improving
              livelihoods exactly where we operate.
            </p>
          </div>
        </div>

        {/* Growth */}
        <div className="fflSection">
          <h2 className="eyebrow-sm color-gray7 mb-2">Growing together across Sri Lanka</h2>
          <p className="h2 fflSection__lede">
            Our organic rubber network keeps bringing more farmers and land into fair, sustainable production.
          </p>
          <Stats stats={GROWTH} />
        </div>

        {/* Governance */}
        <div className="fflSection">
          <h2 className="eyebrow-sm color-gray7 mb-2">Run by farmers, not just for them</h2>
          <p className="h2 fflSection__lede">
            Our fair trade fund is governed democratically by the Fair for Life Committee.
          </p>
          <ol className="fflSteps">
            {GOVERNANCE.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <span className="fflSteps__num eyebrow-sm color-gray7">0{i + 1}</span>
                <Icon size={24} strokeWidth={1.5} aria-hidden="true" className="fflSteps__icon" />
                <h3 className="h3 mb-1">{title}</h3>
                <p className="color-gray8">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Where the fund goes */}
        <div className="fflSection">
          <h2 className="eyebrow-sm color-gray7 mb-2">Where the fund goes</h2>
          <p className="h2 fflSection__lede">This is what real impact looks like on the ground.</p>

          {FUND_AREAS.map((area) => (
            <article key={area.title} className="fflProject">
              <header className="fflProject__head">
                <h3 className="h2">{area.title}</h3>
                <p className="color-gray8 fflProject__summary">{area.summary}</p>
              </header>
              {area.items.length > 0 && (
                <ul className="fflWork">
                  {area.items.map((item) => (
                    <li key={item.title} className={`fflWork__item${item.image ? '' : ' fflWork__item--text'}`}>
                      {item.image && (
                        <img src={item.image} alt={item.alt} width="640" height="480" loading="lazy" className="mb-3" />
                      )}
                      <h4 className="h4 mb-1">{item.title}</h4>
                      <p className="text-14 color-gray8">{item.text}</p>
                      {item.to && (
                        <Link to={item.to} className="fflProject__more text-14">
                          Read the full story <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        {/* Audits */}
        <div className="fflSection">
          <h2 className="eyebrow-sm color-gray7 mb-2">Audited for real accountability</h2>
          <p className="h2 fflSection__lede">Independent annual audits keep our promises measurable.</p>
          <Stats stats={AUDIT} />
        </div>

        {/* Next steps */}
        <div className="fflSection fflOutro">
          <p className="h2">Want to source fair trade foam?</p>
          <div className="flex flex-wrap gap-1">
            <Link to="/contact" className="button">
              Contact us
            </Link>
            <Link to="/gallery" className="button">
              Media Gallery
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
