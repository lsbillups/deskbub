import type { Metadata } from 'next';
import Image from 'next/image';
import Footer from '@/components/landing/Footer';
import KakaPhotoShowcase from '@/components/landing/KakaPhotoShowcase';
import CustomFlow from '@/components/custom/CustomFlow';
import { CustomDesktopDemo, CustomPurchaseDetails, CustomFAQ } from '@/components/custom/CustomDetails';
import styles from '@/components/custom/CustomDetails.module.css';

const title = 'Custom Desktop Pet Maker for Windows & Mac';
const description = 'Turn your pet photos into an animated desktop pet for Windows or Mac. Choose Basic or Plus. One-time pricing starts at $2.99.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [],
  alternates: { canonical: '/custom-desktop-pet' },
  openGraph: {
    title: `${title} | DeskBub`,
    description,
    url: 'https://deskbub.com/custom-desktop-pet',
  },
  twitter: { card: 'summary', title: `${title} | DeskBub`, description },
};

export default function CustomDesktopPetPage() {
  return (
    <main className={`${styles.page} min-h-screen bg-cream pt-16`}>
      <section className={styles.hero}>
        <div className={styles.heroGrid}>
          <div id="custom-create" className={styles.heroTool}>
            <h1 className={styles.heroTitle}>Create Your Custom Desktop Pet</h1>
            <p className={styles.heroIntro}>Upload photos of your dog, cat, or other pet to create a desktop companion that floats above your apps. From $2.99, with no subscription.</p>
            <CustomFlow />
          </div>
          <figure className={styles.heroExample} aria-label="Kaka’s original photo and desktop preview">
            <div className={styles.heroComparison}>
              <div>
                <p>Original photo</p>
                <div className={styles.heroPhoto}>
                  <Image src="/media/kaka-showcase/P01-original.jpg" alt="Kaka in his red harness beside a yellow toy duck" fill sizes="(max-width: 959px) 36vw, 235px" loading="eager" className="object-cover" />
                </div>
              </div>
              <div>
                <p>Desktop preview</p>
                <div className={styles.heroDesktop}>
                  <div className={styles.heroWindow} aria-hidden="true">
                    <span><i /><i /><i /></span>
                    <b /><b /><b />
                  </div>
                  <Image src="/media/kaka-showcase/happy-thumb.png" alt="Kaka as a desktop pet" width={320} height={320} className={styles.stillPet} />
                  <video src="/media/kaka/kaka-happy.webm" poster="/media/kaka-showcase/happy-thumb.png" autoPlay loop muted playsInline aria-label="Kaka moving above a simulated desktop window" className={styles.heroPet} />
                  <div className={styles.heroDock} aria-hidden="true"><span /><span /><span /></div>
                </div>
              </div>
            </div>
            <figcaption>Kaka on a simulated desktop. <a href="#kaka-examples">See all five actions</a></figcaption>
          </figure>
        </div>
      </section>

      <nav className={styles.jumpNav} aria-label="Explore the desktop pet maker">
        <a href="#kaka-examples">Explore five actions ↓</a>
        <a href="#custom-plans">Compare plans</a>
        <a href="#desktop-demo">Watch the desktop demo</a>
        <a href="#custom-faq">FAQ</a>
      </nav>
      <KakaPhotoShowcase
        id="kaka-examples"
        mode="full"
        showCtas={false}
        title="From your favorite pet photos to desktop pets"
        description="With Plus, use up to five photos of your pet, try up to eight generations, and keep up to five animations. Tap an action to see how it looks on our dog Kaka."
        animationLabel="Example desktop animation"
      >
        <div className={styles.actions}><a className={styles.primary} href="#custom-create">Create my desktop pet</a> <a className={styles.nextLink} href="#custom-plans">Compare the plans ↓</a></div>
      </KakaPhotoShowcase>

      <CustomPurchaseDetails />
      <CustomDesktopDemo />
      <CustomFAQ />

      <section className="bg-text-primary px-6 py-20 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Custom generation starts at $2.99.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/70">Create one default action with Basic, or generate more options and keep your five favorites with Plus. One-time payment, no subscription.</p>
          <a href="#custom-create" className="mt-8 inline-block rounded-full bg-coral px-7 py-3.5 font-bold text-white hover:bg-coral-dark">Upload a Pet Photo</a>
        </div>
      </section>
      <Footer />
    </main>
  );
}
