import type { Metadata } from 'next';
import Link from 'next/link';
import Hero from '@/components/landing/Hero';
import HowItWorks from '@/components/landing/HowItWorks';
import Features from '@/components/landing/Features';
import HomeFAQ from '@/components/landing/HomeFAQ';
import Footer from '@/components/landing/Footer';
import KakaPhotoShowcase from '@/components/landing/KakaPhotoShowcase';
import { PLANS } from '@/lib/pricing';

const title = 'Desktop Pet From Your Photo for Windows & Mac | DeskBub';
const description = 'Turn a photo of your dog, cat, or other pet into an animated desktop pet for Windows or Mac. A free pet is included. Custom pets start at $2.99.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: null,
  alternates: { canonical: '/' },
  openGraph: {
    title,
    description,
    url: 'https://deskbub.com/',
    siteName: 'DeskBub',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title, description },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-cream">
      <Hero />
      <KakaPhotoShowcase
        id="kaka-actions"
        showCtas={false}
        title="With DeskBub, your pet can have up to five desktop animations"
        animationLabel="Desktop animation"
        description="With Plus, you can keep up to five animations of your own pet. Explore the examples below to see how our dog Kaka moves in each one."
      >
        <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-coral/20 bg-white p-5 text-center shadow-sm sm:p-7">
          <h3 className="font-display text-xl font-bold text-text-primary">Make a set for your own pet with Plus</h3>
          <dl className="mt-5 grid grid-cols-2 divide-x divide-coral/20 rounded-2xl bg-cream py-3">
            <div className="px-2">
              <dt className="text-sm text-text-secondary">Generation attempts</dt>
              <dd className="mt-1 font-display text-lg font-bold text-[#aa454b]">Up to {PLANS.plus.credits}</dd>
            </div>
            <div className="px-2">
              <dt className="text-sm text-text-secondary">Animations to keep</dt>
              <dd className="mt-1 font-display text-lg font-bold text-[#aa454b]">Up to 5</dd>
            </div>
          </dl>
          <Link href="/custom-desktop-pet#custom-create" className="mt-4 inline-flex min-h-12 items-center justify-center rounded-full bg-coral px-6 py-3 text-center font-bold text-white shadow-lg shadow-coral/20 transition-colors hover:bg-coral-dark focus-visible:outline-2 focus-visible:outline-offset-4">
            Create My Pet From a Photo
          </Link>
        </div>
      </KakaPhotoShowcase>
      <HowItWorks />
      <Features />
      <HomeFAQ />
      <Footer lazyBadges showDailyGamesLink />
    </main>
  );
}
