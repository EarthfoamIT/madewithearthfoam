import carousel01 from '../assets/images/carousel/01.jpeg'
import carousel02 from '../assets/images/carousel/02.jpeg'
import carousel03 from '../assets/images/carousel/03.jpeg'
import carousel04 from '../assets/images/carousel/04.jpeg'
import carousel05 from '../assets/images/carousel/05.jpeg'
import carousel06 from '../assets/images/carousel/06.jpeg'
import carousel08 from '../assets/images/carousel/08.jpeg'

// From the rubber tree to the finished mattress, in order.
const images = [
  { src: carousel01, alt: 'A farmer tapping a rubber tree' },
  { src: carousel02, alt: 'A worker at an Earthfoam rubber collection tank' },
  { src: carousel03, alt: 'Liquid latex being poured into a mould' },
  { src: carousel04, alt: 'Factory workers in hard hats handling a sheet of latex foam' },
  { src: carousel05, alt: 'Stacked layers of latex foam' },
  { src: carousel06, alt: 'Latex foam moving through machines on the factory line' },
  { src: carousel08, alt: 'A hand resting on a finished Earthfoam mattress' },
]

// Endless strip. The images are rendered twice and the `carousel-scroll`
// keyframes translate the strip so the loop is seamless.
export default function Carousel() {
  return (
    <section className="bt1-gray1 pt-5 pb-5 lg:pt-10 lg:pb-10 carousel overflow-h">
      <div
        id="carousel-container"
        className="carousel__container flex gap-1 lg:gap-2"
        style={{ animationDuration: `calc(8s * ${images.length})` }}
      >
        {[...images, ...images].map((image, i) => (
          <img
            key={i}
            src={image.src}
            width="640"
            height="428"
            className="brad-1 aspect-16x9 fit-cover"
            alt={i < images.length ? image.alt : ''}
            aria-hidden={i < images.length ? undefined : 'true'}
          />
        ))}
      </div>
    </section>
  )
}
