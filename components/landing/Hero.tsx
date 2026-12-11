import Image from 'next/image';
import Link from 'next/link';

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-cream px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute -z-10 inset-0 bg-[radial-gradient(ellipse_at_84%_24%,#ffe3d7_0%,transparent_49%),radial-gradient(ellipse_at_24%_82%,#fff2cf_0%,transparent_40%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.25fr] lg:gap-9">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-coral/25 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] text-[#9a4141] sm:text-sm">
            <span aria-hidden="true">🐾</span> Desktop Pet From a Photo · Windows &amp; Mac
          </p>
          <h1 className="mt-4 max-w-xl text-balance font-display text-[2rem] font-bold leading-[1.07] tracking-[-0.03em] text-text-primary sm:text-6xl">
            Turn your pet’s photo into a desktop pet
          </h1>
          <p className="mt-5 max-w-[53ch] text-base leading-relaxed text-text-secondary sm:text-lg">
            Upload your favorite pet photo and keep that familiar face beside you while you work. Your pet floats above your apps on Windows or Mac. From $2.99, with no subscription.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/custom-desktop-pet#custom-create" className="inline-flex min-h-12 items-center rounded-full bg-coral shadow-lg shadow-coral/25 px-6 py-3 text-center font-bold text-white transition-colors hover:bg-coral-dark focus-visible:outline-2 focus-visible:outline-offset-4">
              Create My Pet From a Photo
            </Link>
            <Link href="/free-desktop-pet" className="inline-flex min-h-11 items-center text-sm font-semibold text-text-primary underline decoration-coral underline-offset-4 hover:decoration-2">
              Try a free desktop pet&nbsp; →
            </Link>
          </div>
        </div>

        <figure className="mx-auto w-full min-w-0 max-w-[47rem]">
          <div className="grid items-stretch gap-3 min-[360px]:grid-cols-[0.65fr_1fr] sm:gap-4">
            <div className="flex min-w-0 flex-col">
              <p className="mb-2 text-xs font-semibold text-text-primary sm:text-sm">Original photo</p>
              <div className="relative aspect-[3/4] max-h-80 grow overflow-hidden rounded-2xl border-4 border-white bg-[#ffefca] shadow-sm min-[360px]:aspect-auto min-[360px]:max-h-none">
                <Image src="/media/kaka-showcase/P01-original.jpg" alt="Kaka outdoors in a red harness beside a yellow toy duck" fill sizes="(min-width: 1280px) 260px, (min-width: 360px) 38vw, 90vw" className="object-contain" loading="eager" />
              </div>
            </div>
            <div className="flex min-w-0 flex-col">
              <p className="mb-2 text-xs font-semibold text-text-primary sm:text-sm">Desktop preview</p>
              <div className="@container relative aspect-[1.22] overflow-hidden rounded-2xl border-4 border-[#d7eafa] bg-linear-to-br from-[#a8d4f4] via-[#e3efff] to-[#ffdfcd] shadow-sm sm:rounded-[1.5rem] sm:border-8">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,transparent_55%,#ffffff45_55%)]" />
                <div aria-hidden="true" className="absolute left-[7%] top-[18%] h-[58%] w-[62%] overflow-hidden rounded-lg border border-white/80 bg-white shadow-lg shadow-[#5792be]/20">
                  <div className="flex h-[15%] items-center gap-1 border-b border-[#eaf0f7] bg-[#f8fbff] px-[5%]">
                    <span className="size-[1.5cqw] rounded-full bg-coral" />
                    <span className="size-[1.5cqw] rounded-full bg-[#ffd166]" />
                    <span className="size-[1.5cqw] rounded-full bg-mint" />
                    <span className="ml-1 text-[2.1cqw] font-bold text-text-secondary">Work dashboard</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 px-[5%] py-[4%]">
                    {[['Tasks', '12'], ['Focus', '48m'], ['Done', '7']].map(([label, value]) => (
                      <div key={label} className="rounded bg-[#eff6fc] px-[10%] py-[8%] text-[2cqw] font-semibold text-text-secondary">
                        {label}
                        <span className="block text-[2.7cqw] font-bold text-text-primary">{value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mx-[5%] flex h-[45%] items-end gap-[3%] rounded-md border border-[#eaf0f7] bg-[#f8fbff] px-[5%] pb-[5%] pt-[4%]">
                    {[42, 68, 54, 82, 63, 92].map((height) => (
                      <span key={height} className="flex-1 rounded-t-sm bg-mint/75" style={{ height: `${height}%` }} />
                    ))}
                  </div>
                </div>
                <div aria-hidden="true" className="absolute right-[4%] top-[11%] z-20 rounded-lg border border-white bg-white px-[3%] py-[2%] text-[2.5cqw] font-bold text-text-primary shadow-md shadow-[#5792be]/15">
                  Water break? 💧
                </div>
                <video src="/media/kaka/kaka-happy.webm" poster="/media/kaka-showcase/happy-thumb.png" autoPlay loop muted playsInline aria-label="Kaka and his yellow toy duck above a simulated work dashboard" className="absolute -right-[4%] bottom-[9%] z-10 h-[55%] w-[37%] object-contain object-right-bottom drop-shadow-md" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-20 flex h-[9%] items-center justify-center gap-1 border-t border-white/70 bg-white/75">
                  <span className="size-[3cqw] rounded-sm bg-[#badcf5]" />
                  <span className="h-[3cqw] w-[14%] rounded-sm bg-white shadow-sm" />
                  <span className="size-[3cqw] rounded-sm bg-mint/45" />
                  <span className="size-[3cqw] rounded-sm bg-coral/35" />
                </div>
              </div>
            </div>
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
            <span>Kaka’s original photo and simulated desktop view.</span>
            <span className="rounded-full bg-mint/20 px-3 py-1 text-xs font-bold text-[#21645e]">Kaka included with DeskBub for free</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
