import { ArrowRight, ClipboardCheck, Images, MapPin, MessagesSquare, Vote } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import fairForLife from '../assets/graphics/fair-for-life.webp'
import { certifications } from '../data/certifications.js'
import usePageMeta from '../hooks/usePageMeta.js'
import { ArrowUpRightIcon } from '../components/icons.jsx'
import MediaViewer from '../components/MediaViewer.jsx'
import '../styles/media.css'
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

// Project photos, one folder per project in assets/images/fair-for-life/,
// numbered in the order the viewer shows them. covers/ holds a lighter copy
// of each project's first photo, sized for its card.
const PHOTO_URLS = import.meta.glob('../assets/images/fair-for-life/*/*.jpg', { eager: true, import: 'default' })
const photoUrl = (path) => PHOTO_URLS[`../assets/images/fair-for-life/${path}`]
const photosOf = (project) =>
  project.alts.map((alt, i) => ({ src: photoUrl(`${project.id}/${String(i + 1).padStart(2, '0')}.jpg`), alt }))

// Where the fund goes: areas, then groups, then one card per project. A
// project's id is its photo folder. Groups with a project page link to it.
const FUND_AREAS = [
  {
    title: 'Empowering farmers and families',
    summary: 'We invest directly in farmer livelihoods, workplace safety and education.',
    groups: [
      {
        title: 'Better incomes and safer work',
        text: 'Rain guard subsidies help farmers boost their income, while free personal protective equipment (PPE) and first aid boxes keep them safe in the field.',
        to: '/improving-productivity-and-working-conditions',
        projects: [
          {
            id: 'rain-guards',
            title: 'Rain guard subsidies',
            text: 'Rain guards keep rubber trees tappable through the wet season, so farmers lose fewer working days. The fund subsidizes them for member farmers.',
            alts: [
              'Rubber trees fitted with rain guards above a green ground cover',
              'A rubber plantation with rain guards on the trees',
              'Rain-guarded rubber trees on a hillside plantation',
            ],
          },
          {
            id: 'ppe',
            title: 'Protective equipment',
            text: 'Free personal protective equipment for producers, so tapping and field work are safer.',
            alts: [
              'A farmer receiving a protective equipment kit',
              'Producers collecting protective equipment kits',
              'A producer speaking at a protective equipment handover',
            ],
          },
          {
            id: 'first-aid',
            title: 'First aid boxes',
            text: 'First aid boxes for farmers, so injuries in the field can be treated straight away.',
            alts: [
              'A farmer receiving a first aid box',
              'First aid boxes handed over to farmers',
              'A farmer receiving a first aid box at a collection centre',
            ],
          },
        ],
      },
      {
        title: 'Health and life coverage',
        text: 'Annual medical camps pair with critical illness and health insurance, providing Rs. 1,000,000 for accidental death, Rs. 100,000 for natural death and Rs. 2,000 per day for hospitalization.',
        to: '/increasing-access-to-healthcare',
        projects: [
          {
            id: 'medical-camp',
            title: 'Annual medical camp',
            text: 'Every year, doctors hold a medical camp for our producers, with check-ups and tests. Every fair trade beneficiary is also covered by health insurance and critical illness cover.',
            alts: [
              'Producers being checked by doctors at a medical camp',
              'A producer having an ECG at the medical camp',
              'Health insurance booklets ready for producers',
            ],
          },
        ],
      },
      {
        title: 'Education and training',
        text: 'Alongside hands-on farmer training, we provide annual school kits for the children of farmers and factory staff, including 2,000 school bags for member families and 1,500 for students affected by Cyclone Ditwah in 2026.',
        projects: [
          {
            id: 'school-supplies',
            title: 'School supplies',
            text: 'School kits every year for the children of factory employees and producers. In 2026 that means 2,000 school bags with accessories for member families, and 1,500 for students affected by Cyclone Ditwah.',
            alts: [
              'Children of producers and factory staff with their new school bags',
              'A boy receiving a school bag',
              'School bags handed out to producers’ families',
            ],
          },
          {
            id: 'training',
            title: 'Training and development',
            text: 'Hands-on training for producers, in the classroom and out in the plantations.',
            alts: [
              'Producers at a training session in a community hall',
              'A trainer presenting to producers',
              'Field officers showing tapping practice on a rubber tree',
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Strengthening local communities',
    summary: 'From hospitals to classrooms, our farmers direct funds where neighbors need them most.',
    groups: [
      {
        title: 'Healthcare',
        to: '/increasing-access-to-healthcare',
        projects: [
          {
            id: 'waiting-area',
            title: 'Hospital waiting area',
            location: 'Badalkumbura District Hospital',
            text: 'A new roofed waiting area with seating for patients at Badalkumbura District Hospital.',
            alts: [
              'Hospital staff and monks at the opening of the new roofed waiting area',
              'Guests at the opening of the waiting area at Badalkumbura District Hospital',
              'Hospital staff gathered for the handover ceremony',
            ],
          },
          {
            id: 'etu-cover',
            title: 'Emergency Treatment Unit',
            location: 'Eheliyagoda Base Hospital',
            text: 'Curtains around the beds of the Emergency Treatment Unit at Eheliyagoda Base Hospital, giving patients privacy.',
            alts: [
              'Privacy curtains installed around the beds in the Emergency Treatment Unit',
              'Nurses in the Emergency Treatment Unit with its new curtains',
            ],
          },
          {
            id: 'dengue',
            title: 'Dengue prevention',
            location: 'Ellawala',
            text: 'A dengue prevention program in Ellawala, clearing the waste where mosquitoes breed.',
            alts: [
              'Volunteers clearing roadside waste to stop dengue mosquitoes breeding',
              'A volunteer loading collected waste onto a truck',
              'The clean-up convoy on the road in Ellawala',
            ],
          },
        ],
      },
      {
        title: 'Schools',
        to: '/strengthening-the-community',
        projects: [
          {
            id: 'drinking-water',
            title: 'Clean drinking water',
            location: 'Ellawala Deheragoda School',
            text: 'A new well bringing clean drinking water to Ellawala Deheragoda School.',
            alts: [
              'Students and guests at the handover of the new well',
              'Guests inspecting the new well at the school',
              'The gate of Ellawala Deheragoda School',
            ],
          },
          {
            id: 'medagama-school',
            title: 'New school building',
            location: 'Medagama Keenagoda School',
            text: 'A new building for Medagama Keenagoda School.',
            alts: [
              'Students lined up in front of the new school building',
              'Guests cutting the ribbon to open the new building',
              'The opening ceremony at Medagama Keenagoda School',
            ],
          },
          {
            id: 'playground',
            title: 'Playground renovation',
            location: 'Ellawala Pahalagama School',
            text: 'The playground at Ellawala Pahalagama School, levelled and renovated.',
            alts: [
              'The renovated playground at Ellawala Pahalagama School',
              'The renovation handed over to the school',
              'The playground being levelled',
              'The playground after levelling',
              'Grass growing back on the new playground',
            ],
          },
        ],
      },
      {
        title: 'Community care',
        projects: [
          {
            id: 'hall-wall',
            title: 'Community hall wall',
            location: 'Kanuggala Community Hall',
            text: 'A new side wall for Kanuggala Community Hall.',
            alts: [
              'Children at Kanuggala Community Hall behind the new side wall',
              'Guests planting a tree at the community hall',
              'Workers laying the foundation for the side wall',
            ],
          },
          {
            id: 'pagoda',
            title: 'Temple pagoda',
            location: 'Halwala Pawrupatha Temple',
            text: 'A new pagoda for Halwala Pawrupatha Temple.',
            alts: [
              'A monk receiving the donation for the new pagoda',
              'Monks and guests looking over the pagoda plans',
              'The foundation ceremony for the pagoda',
            ],
          },
          {
            id: 'orphanage',
            title: 'Orphanage supplies',
            location: 'Paleegala',
            text: 'Sanitary items and other essentials donated to an orphanage in Paleegala.',
            alts: ['Sanitary items and supplies donated to the orphanage', 'Supplies handed over to the orphanage staff'],
          },
          {
            id: 'special-needs',
            title: 'Special needs training center',
            location: 'Badalkumbura',
            text: 'Training materials and daily needs donated to the Special Needs Training Center at Badalkumbura.',
            alts: [
              'Students, staff and guests at the training center',
              'Guests with staff at the training center',
              'Students and families gathered for the donation',
            ],
          },
        ],
      },
    ],
  },
  {
    title: 'Protecting our ecosystems',
    summary:
      'We channel funds into soil and water conservation, biodiversity protection and deforestation prevention.',
    groups: [
      {
        projects: [
          {
            id: 'plants',
            title: 'Environmentally important plants',
            text: 'Saplings of environmentally important plants, raised and handed out across our farming communities.',
            alts: [
              'Saplings in grow bags at the nursery',
              'Young trees ready to hand out to farmers',
              'A farmer collecting saplings',
            ],
          },
        ],
      },
    ],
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
  const viewerRef = useRef(null)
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
              <div className="fflGroups">
                {area.groups.map((group) => (
                  <section key={group.title ?? area.title} className="fflGroup">
                    {group.title && (
                      <header className="fflGroup__head">
                        <h4 className="h3">{group.title}</h4>
                        {group.text && <p className="color-gray8 fflGroup__text">{group.text}</p>}
                        {group.to && (
                          <Link to={group.to} className="fflProject__more text-14">
                            Read the full story <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                          </Link>
                        )}
                      </header>
                    )}
                    <ul className="fflWork">
                      {group.projects.map((project) => {
                        const photos = photosOf(project)
                        return (
                          <li key={project.id}>
                            <button
                              type="button"
                              className="fflCard"
                              onClick={() => viewerRef.current.open({ ...project, photos, summary: project.text })}
                            >
                              <span className="fflCard__photo">
                                <img
                                  src={photoUrl(`covers/${project.id}.jpg`)}
                                  alt=""
                                  width="640"
                                  height="480"
                                  loading="lazy"
                                />
                                <span className="fflCard__count text-14">
                                  <Images size={14} strokeWidth={1.75} aria-hidden="true" />
                                  {photos.length} photos
                                </span>
                              </span>
                              <span className="fflCard__title">{project.title}</span>
                              {project.location && (
                                <span className="fflCard__location text-14 color-gray7">{project.location}</span>
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                ))}
              </div>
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
      <MediaViewer ref={viewerRef} formatDate={() => null} />
    </section>
  )
}
