import Link from "next/link";
import { FeaturedProducts, HeroTile } from "@/components/home";
import { Photo } from "@/components/ui/photo";

const aisles = [
  ["Seating", "1586023492125-27b2c045efd7", "Yellow armchair beside a brass lamp"],
  ["Lighting", "1507473885765-e6ed057f782c", "Dark steel floor lamp"],
  ["Table", "1514228742587-6b1558fcca3d", "White porcelain mug"],
  ["Audio", "1484704849700-f032a568e944", "Aluminium and leather headphones"],
  ["Carry", "1553062407-98eeb64c6a62", "Navy backpack against a white wall"],
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-[86rem] px-4 md:px-8">
      <section className="grid gap-3 pt-4 lg:h-[min(78vh,46rem)] lg:min-h-[36rem] lg:grid-cols-[1.25fr_1fr_1fr] lg:grid-rows-2">
        <div className="flex flex-col justify-between gap-10 rounded-panel bg-accent p-6 text-white md:p-9 lg:row-span-2">
          <h1 className="text-[clamp(3.4rem,11vw,6.4rem)] lg:text-[min(6.6vw,6.1rem)] font-extrabold leading-[0.82] tracking-[-0.06em]">Good things for ordinary days</h1>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/shop/" className="inline-flex min-h-12 items-center rounded-control bg-tag px-6 font-bold text-ink transition-colors hover:bg-white">Shop everything</Link>
            <p className="text-white/85">Free delivery from $150</p>
          </div>
        </div>
        <HeroTile id="orbit-headphones" className="lg:col-span-2" />
        <div className="grid grid-cols-2 gap-3 lg:col-span-2">
          <HeroTile id="workshop-pendant" />
          <HeroTile id="scoop-chair" />
        </div>
      </section>

      <section className="pt-20">
        <h2 className="text-4xl md:text-6xl">Pick an aisle</h2>
        <ul className="mt-8">
          {aisles.map(([name, image, alt]) => (
            <li key={name} className="border-t border-line last:border-b">
              <Link href={`/shop/?category=${name}`} className="group flex items-center justify-between gap-6 py-3 md:py-4">
                <span className="text-4xl font-bold tracking-[-0.04em] transition-transform duration-300 group-hover:translate-x-3 group-hover:text-accent md:text-6xl">{name}</span>
                <Photo src={image} alt={alt} sizes="220px" className="h-16 w-28 rounded-control transition-[width] duration-300 md:h-24 md:w-44 md:group-hover:w-64" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FeaturedProducts />
    </div>
  );
}
