import Link from 'next/link';
import { BASIC_PRICE, PLUS_PRICE } from '@/lib/pricing';

export default function ProductChoice() {
  return (
    <section className="border-y border-coral/15 bg-[#fff4e8] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span aria-hidden="true" className="text-3xl">🐾</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Make a desktop pet from your photo</h2>
          <p className="mt-3 leading-relaxed text-text-secondary">Use a photo of your dog, cat, or other pet. Both plans are a one-time purchase.</p>
        </div>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-coral/25 bg-white p-6">
            <dt className="font-display text-xl font-bold text-text-primary">Basic · {BASIC_PRICE}</dt>
            <dd className="mt-2 leading-relaxed text-text-secondary">One photo, one finished action.</dd>
          </div>
          <div className="rounded-2xl border border-coral/25 bg-white p-6">
            <dt className="font-display text-xl font-bold text-text-primary">Plus · {PLUS_PRICE}</dt>
            <dd className="mt-2 leading-relaxed text-text-secondary">Generate up to eight times and keep up to five actions.</dd>
          </div>
        </dl>
        <div className="mt-7 text-center">
          <Link href="/custom-desktop-pet#custom-create" className="inline-flex min-h-12 items-center justify-center rounded-full bg-coral px-6 py-3 text-center font-bold text-white shadow-lg shadow-coral/20 transition-colors hover:bg-coral-dark focus-visible:outline-2 focus-visible:outline-offset-4">
            Create My Pet From a Photo
          </Link>
        </div>
      </div>
    </section>
  );
}
