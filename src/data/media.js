import carousel02 from '../assets/images/carousel-02.webp'
import foamBlock from '../assets/images/foam-block.webp'
import healthcareMedicalCamp from '../assets/images/healthcare-medical-camp.webp'
import halfHeightPillow01 from '../assets/images/half-height-pillow-01.webp'
import team from '../assets/images/team.webp'
import { HERO_VIDEOS } from './site.js'
import { VIDEOS, youtubeThumbnail } from './videos.js'

// Award and exhibition photos, one folder per entry in
// assets/images/awards/ and assets/images/exhibitions/. Files are numbered in
// the order the card shows them (the first is also the thumbnail);
// awardPhotos() and exhibitionPhotos() keep that order and pair each with its
// alt text.
const PHOTO_URLS = import.meta.glob('../assets/images/{awards,exhibitions}/*/*.{jpeg,jpg,png}', {
  eager: true,
  import: 'default',
})

function photosIn(dir, alts) {
  const urls = Object.keys(PHOTO_URLS)
    .filter((path) => path.startsWith(`../assets/images/${dir}/`))
    .sort()
    .map((path) => PHOTO_URLS[path])
  return urls.map((src, i) => ({ src, alt: alts[i] ?? '' }))
}

const awardPhotos = (folder, alts) => photosIn(`awards/${folder}`, alts)
const exhibitionPhotos = (folder, alts) => photosIn(`exhibitions/${folder}`, alts)

// Gallery (/gallery).
//
// !! SAMPLE CONTENT !! Apart from the videos, exhibitions and awards, every entry below is
// a placeholder that shows how the page lays out. Replace them with the real
// exhibitions, press etc. before launch.
//
// Fields:
//   id        unique slug
//   category  one of the MEDIA_CATEGORIES keys
//   title     headline
//   date      'YYYY-MM-DD'. Start date for multi-day events; publish date for
//             articles, press and brochures. Drives the calendar view.
//             Just 'YYYY' is allowed when only the year is known (awards so
//             far). It then shows as the year, sits under "Also in <year>"
//             in the calendar, and moves into its month once a full date is
//             filled in.
//   period    optional label shown instead of a year-only date, e.g. '2022/23'
//   achievement  awards only: the result, e.g. 'Winner', 'Bronze Award'
//   photos    awards and exhibitions: [{ src, alt }], shown in order in the
//             photo card, e.g. the trophy (or the booth) first, then our
//             people. The first one is also the thumbnail. Until an award's
//             are added its card shows two placeholder slides (award, people).
//             Add logo: true to a photo that is a logo, so it shows whole
//             on white instead of being cropped to fill.
//   endDate   optional, for multi-day exhibitions and events
//   location  optional, for exhibitions, events and awards
//   booth     optional, our booth number(s) at an exhibition, e.g. 'C 07'
//             or 'A99, A100' (shown as "Booths A99, A100")
//   source    optional, publication or awarding body
//   summary   optional, one or two sentences
//   image     optional thumbnail; also what the viewer shows if nothing else
//   Then at most one of these, which decides the card's action:
//   youtube   YouTube video ID  plays in the viewer (see src/data/videos.js)
//   video     { src, poster? }  self-hosted file, plays in the viewer
//   file      PDF url (brochures)  opens in a new tab
//   href      external url (articles)  opens in a new tab
//   (none)    the image opens in the viewer (press clippings, award photos)
//             With no image either, the entry just shows (awards for now).

// First-place results. Within a year these awards are listed first, then
// the rest (bronze, runner-up, merit) in the order they appear below.
export const TOP_ACHIEVEMENTS = new Set(['Winner', 'Best Exporter', 'People’s Pinnacle Award'])

// "Booth C 07" / "Booths A99, A100", for exhibitions where we have one.
export const boothOf = (item) => item.booth && `Booth${item.booth.includes(',') ? 's' : ''} ${item.booth}`

export const MEDIA_CATEGORIES = [
  { key: 'awards', label: 'Awards' },
  { key: 'exhibitions', label: 'Exhibitions' },
  { key: 'events', label: 'Events' },
  { key: 'press', label: 'In the Press' },
  { key: 'articles', label: 'Articles' },
  { key: 'brochures', label: 'Brochures' },
  { key: 'videos', label: 'Videos' },
]

export const mediaItems = [
  // Real entries, from src/data/videos.js.
  ...Object.entries(VIDEOS).map(([key, v]) => ({
    id: key,
    category: 'videos',
    title: v.title,
    date: v.date,
    summary: v.summary,
    image: youtubeThumbnail(v.youtubeId),
    youtube: v.youtubeId,
  })),
  // {
  //   id: 'sample-factory-open-day-2026',
  //   category: 'events',
  //   title: 'India Mattresstech 2027',
  //   date: '2026-12-20',
  //   location: 'Horana, Sri Lanka',
  //   summary: 'Placeholder for an upcoming event.',
  //   image: team,
  // },
  {
    id: 'sample-newspaper-2026',
    category: 'press',
    title: 'Sample: Newspaper feature on natural latex',
    date: '2026-08-02',
    source: 'Newspaper name',
    summary: 'Placeholder clipping. The scanned page opens full size in the viewer.',
    image: carousel02,
  },
  {
    id: 'sample-brochure-2026',
    category: 'brochures',
    title: 'Sample: Earthfoam product brochure 2026',
    date: '2026-06-01',
    summary: 'Placeholder brochure. Point `file` at the PDF in public/assets.',
    image: halfHeightPillow01,
    file: '/assets/2026-PVL-Cert-GOLS.pdf',
  },
  {
    id: 'sample-story-video',
    category: 'videos',
    title: 'Sample: Our story',
    date: '2026-04-22',
    summary: 'Placeholder video, using the brand story film from the home page.',
    image: HERO_VIDEOS.background.poster,
    video: { src: HERO_VIDEOS.story.src, poster: HERO_VIDEOS.background.poster },
  },
  {
    id: 'sample-article-2026',
    category: 'articles',
    title: 'Sample: Online article about fair trade rubber',
    date: '2026-02-14',
    source: 'Publication name',
    summary: 'Placeholder article. Set `href` to the article’s URL.',
    image: foamBlock,
    href: 'https://example.com',
  },
  {
    id: 'sample-community-event-2025',
    category: 'events',
    title: 'Sample: Community medical camp',
    date: '2025-11-08',
    location: 'Badalkumbura, Sri Lanka',
    image: healthcareMedicalCamp,
  },
  {
    id: 'sample-newspaper-2025',
    category: 'press',
    title: 'Sample: Business section interview',
    date: '2025-05-03',
    source: 'Newspaper name',
    image: carousel02,
  },
  // Exhibitions, as sent by Earthfoam.
  {
    id: 'exhibition-2027-interzum-guangzhou',
    category: 'exhibitions',
    title: 'Interzum Guangzhou 2027',
    date: '2027-03-28',
    endDate: '2027-03-31',
    location: 'Canton Fair Complex, Guangzhou, China',
    // Only the expo's logo until there are booth photos.
    photos: exhibitionPhotos('2027-interzum-guangzhou', ['Interzum Guangzhou logo']).map((photo) => ({
      ...photo,
      logo: true,
    })),
  },
  {
    id: 'exhibition-2027-ciff-guangzhou',
    category: 'exhibitions',
    title: 'CIFF Guangzhou 2027',
    date: '2027-03-18',
    endDate: '2027-03-21',
    location: 'Canton Fair Complex & PWTC Expo, Guangzhou, China',
    summary: 'Canton Fair Complex & PWTC Expo, Pazhou district, Haizhu, Guangzhou',
    // Only the expo's logo until there are booth photos.
    photos: exhibitionPhotos('2027-ciff-guangzhou', ['CIFF (China International Furniture Fair) logo']).map(
      (photo) => ({ ...photo, logo: true }),
    ),
  },
  {
    id: 'exhibition-2027-india-mattresstech',
    category: 'exhibitions',
    title: 'India Mattresstech 2027',
    date: '2027-03-03',
    endDate: '2027-03-06',
    location: 'India Expo Centre and Mart (IEML), Greater Noida, India',
    booth: 'C 07',
    summary: 'India Expo Centre and Mart (IEML), 25-29, Knowledge Park II, Greater Noida, Uttar Pradesh 201310',
    // Only the expo's logo until there are booth photos.
    photos: exhibitionPhotos('2027-india-mattresstech', ['India Mattresstech Expo + Upholstery Supplies logo']).map(
      (photo) => ({ ...photo, logo: true }),
    ),
  },
  {
    id: 'exhibition-2027-sri-lanka-expo',
    category: 'exhibitions',
    title: 'Sri Lanka Expo 2027',
    date: '2027-01-14',
    endDate: '2027-01-17',
    location: 'BMICH, Colombo, Sri Lanka',
    booth: 'A99, A100',
    // Only the expo's logo until there are booth photos.
    photos: exhibitionPhotos('2027-sri-lanka-expo', ['Sri Lanka Expo logo']).map((photo) => ({ ...photo, logo: true })),
  },
  {
    id: 'exhibition-2026-kofurn',
    category: 'exhibitions',
    title: 'Kofurn 2026',
    date: '2026-08-27',
    endDate: '2026-08-30',
    location: 'KINTEX, South Korea',
    photos: exhibitionPhotos('2026-kofurn', [
      'The Earthfoam booth at Kofurn 2026, with latex sheets, pillows and mattresses on show',
      'Visitors at the Earthfoam booth at Kofurn 2026',
      'Mattresses and pillows on display under the “Good sleep grows on trees” wall',
      'Natural latex foam sheets on display at the booth',
      'The Earthfoam team with visitors at the booth',
      'The Earthfoam team with visitors at the booth',
      'The Earthfoam team at the booth',
    ]),
  },
  {
    id: 'exhibition-2026-interzum-guangzhou',
    category: 'exhibitions',
    title: 'Interzum Guangzhou 2026',
    date: '2026-03-28',
    endDate: '2026-03-31',
    location: 'Canton Fair Complex, Guangzhou, China',
    photos: exhibitionPhotos('2026-interzum-guangzhou', [
      'The Earthfoam team in front of the booth at Interzum Guangzhou 2026',
      'Visitors at the Earthfoam booth',
      'The Earthfoam booth, with mattresses and pillows on show',
      'Visitors talking with the team at the booth counter',
      'The side of the Earthfoam booth, with mattresses on display',
      'The Earthfoam counter, “100% natural latex products”',
      'Pillows and latex samples on display beside the flowers',
      'The Earthfoam booth seen from down the aisle',
    ]),
  },
  {
    id: 'exhibition-2026-ispa-expo',
    category: 'exhibitions',
    title: 'ISPA Expo 2026',
    date: '2026-03-10',
    endDate: '2026-03-12',
    location: 'Orlando, USA',
    photos: exhibitionPhotos('2026-ispa-expo', [
      'The Earthfoam team at the booth at ISPA Expo 2026',
      'The Earthfoam team with visitors at the booth',
      'The Earthfoam team with visitors at the booth',
    ]),
  },
  {
    id: 'exhibition-2025-interzum-jakarta',
    category: 'exhibitions',
    title: 'Interzum Jakarta 2025',
    date: '2025-09-24',
    endDate: '2025-09-27',
    location: 'Jakarta International Expo (JIExpo), Kemayoran, Jakarta, Indonesia',
    photos: exhibitionPhotos('2025-interzum-jakarta', [
      'The Earthfoam booth at Interzum Jakarta 2025, under the “Good sleep grows on trees” wall',
      'The Earthfoam team at the booth',
      'A contour pillow stamped “Made in Sri Lanka” on display',
      'Organic pillows and latex samples on the shelves',
    ]),
  },
  {
    id: 'exhibition-2025-interzum',
    category: 'exhibitions',
    title: 'Interzum Cologne 2025',
    date: '2025-05-20',
    endDate: '2025-05-23',
    location: 'Cologne, Germany',
    photos: exhibitionPhotos('2025-interzum', [
      'The Earthfoam booth at Interzum Cologne 2025, with pillows, mattresses and latex foam on show',
      'The “Good to the core” side of the Earthfoam booth',
      'The Earthfoam team with visitors at the booth',
      'Visitors at the Earthfoam booth',
    ]),
  },
  {
    id: 'exhibition-2025-interzum-guangzhou',
    category: 'exhibitions',
    title: 'Interzum Guangzhou 2025',
    date: '2025-03-28',
    endDate: '2025-03-31',
    location: 'Canton Fair Complex, Guangzhou, China',
    photos: exhibitionPhotos('2025-interzum-guangzhou', [
      'The booth at Interzum Guangzhou 2025, with latex mattresses, pillows and foam on show',
      'Pillows and latex samples on the shelves, under the Chinese, Sri Lankan and US flags',
    ]),
  },
  // Awards, as sent by Earthfoam. Only the year is known so far, so dates are
  // 'YYYY' (the later year for split years like 2022/23). Within a year,
  // keep this order.
  {
    id: 'award-2023-presidential-export-25-lifestyle',
    category: 'awards',
    title: 'Lifestyle Products 2022/2023',
    achievement: 'Best Exporter',
    date: '2023',
    source: '25th Presidential Export Awards',
    photos: awardPhotos('2023-presidential-export-25', [
      'The Earthfoam team with the Best Exporter award at the 25th Presidential Export Awards',
      'The Earthfoam team at the entrance to the 25th Presidential Export Awards',
      'The Earthfoam team celebrating the award',
    ]),
  },
  {
    id: 'award-2023-national-industry-excellence-rubber-plastics',
    category: 'awards',
    title: 'Large Scale – Rubber, Plastics and Allied Sector 2023',
    achievement: 'Bronze Winner',
    date: '2023',
    source: 'National Industry Excellence Awards',
    photos: awardPhotos('2023-national-industry-excellence', [
      'The National Industry Excellence Awards 2023 bronze trophy, with photos of our team and factory',
    ]),
  },
  {
    id: 'award-2024-presidential-export-26-lifestyle',
    category: 'awards',
    title: 'Lifestyle Products 2023/2024',
    achievement: 'Best Exporter',
    date: '2024',
    source: '26th Presidential Export Awards',
    photos: awardPhotos('2024-presidential-export-26', [
      'The Earthfoam team with the Best Exporter award at the 26th Presidential Export Awards',
      'Our announcement of the Best Exporter award for Lifestyle Products',
    ]),
  },
  {
    id: 'award-2024-pinnacle-best-mattress-brand',
    category: 'awards',
    title: 'Best Mattress Brand 2024',
    achievement: 'People’s Pinnacle Award',
    date: '2024',
    source: 'Pinnacle Sri Lanka',
    photos: awardPhotos('2024-pinnacle', [
      'The People’s Pinnacle Best Mattress Brand of the Year 2024 trophy',
      'Receiving the award on stage at Pinnacle Sri Lanka 2024',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team celebrating the award',
    ]),
  },
  {
    id: 'award-2024-national-industry-brand-excellence-large-scale',
    category: 'awards',
    title: 'Large Scale 2024',
    achievement: 'Winner',
    date: '2024',
    source: 'National Industry Brand Excellence Awards',
    photos: awardPhotos('2024-national-industry-brand-excellence', [
      'The National Industry Brand Excellence 2024 trophy',
      'Receiving the award on stage',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
    ]),
  },
  {
    id: 'award-2025-ncc-agriculture-large-scale',
    category: 'awards',
    title: 'Agriculture, Livestock and Fisheries – Large Scale 2025',
    achievement: 'Winner',
    date: '2025',
    source: 'National Chamber of Commerce',
    photos: awardPhotos('2025-ncc', [
      'The two National Chamber of Commerce 2025 trophies',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'All of the evening’s award winners on stage',
    ]),
  },
  {
    id: 'award-2025-ncc-best-value-addition',
    category: 'awards',
    title: 'Best Value Addition Enterprise 2025',
    achievement: 'Winner',
    date: '2025',
    source: 'National Chamber of Commerce',
    photos: awardPhotos('2025-ncc', [
      'The two National Chamber of Commerce 2025 trophies',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'All of the evening’s award winners on stage',
    ]),
  },
  {
    id: 'award-2025-prisl-outstanding-exporter',
    category: 'awards',
    title: 'Most Outstanding Exporter of the Year 2025',
    achievement: 'Winner',
    date: '2025',
    source: 'Plastic and Rubber Institute of Sri Lanka (PRISL)',
    photos: awardPhotos('2025-prisl', [
      'The PRISL Awards 2025 Most Outstanding Exporter of the Year trophy',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team on stage at the PRISL Awards 2025',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team celebrating the awards',
    ]),
  },
  {
    id: 'award-2025-prisl-sustainability',
    category: 'awards',
    title: 'Sustainability and Environmental Responsibilities 2025',
    achievement: '2nd Runner-up',
    date: '2025',
    source: 'Plastic and Rubber Institute of Sri Lanka (PRISL)',
    // Same evening as the Outstanding Exporter award; its trophy photo is left out.
    photos: awardPhotos('2025-prisl', [
      'The PRISL Awards 2025 Most Outstanding Exporter of the Year trophy',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team on stage at the PRISL Awards 2025',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team celebrating the awards',
    ]).slice(1),
  },
  {
    id: 'award-2025-presidential-export-27-dry-rubber',
    category: 'awards',
    title: 'Dry Rubber Product 2025',
    achievement: 'Merit Award',
    date: '2025',
    source: '27th Presidential Export Awards',
    photos: awardPhotos('2025-presidential-export-27', [
      'The Presidential Export Awards 2024/25 Merit Award plaque for Dry Rubber Products',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
    ]),
  },
  {
    id: 'award-2026-cnci-manufacturing-extra-large',
    category: 'awards',
    title: 'Manufacturing Sector – Extra Large Category 2026',
    achievement: 'Bronze Award',
    date: '2026',
    source: 'Ceylon National Chamber of Industries',
    photos: awardPhotos('2026-cnci', [
      'The CNCI Achiever of Industrial Excellence 2026 trophy',
      'Receiving the award on stage at the CNCI Achiever Awards 2026',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team at the ceremony',
      'The Earthfoam team celebrating the award',
    ]),
  },
  {
    id: 'award-2026-prisl-outstanding-exporter',
    category: 'awards',
    title: 'Most Outstanding Exporter of the Year 2026',
    achievement: 'Winner',
    date: '2026',
    source: 'Plastic and Rubber Institute of Sri Lanka (PRISL)',
  },
  {
    id: 'award-2026-prisl-outstanding-large-enterprise',
    category: 'awards',
    title: 'Most Outstanding Large Enterprise 2026',
    achievement: 'Winner',
    date: '2026',
    source: 'Plastic and Rubber Institute of Sri Lanka (PRISL)',
  },
]
