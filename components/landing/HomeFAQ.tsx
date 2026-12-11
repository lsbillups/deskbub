import Link from 'next/link';
import { BASIC_PRICE } from '@/lib/pricing';

const questions = [
  {
    question: 'Is DeskBub free?',
    answer: <>Yes. DeskBub includes Kaka, a free desktop pet with five ready-made actions. Creating a custom pet from your own photo starts at {BASIC_PRICE} as a one-time purchase.</>,
    link: { href: '/pricing', text: 'Compare plans' },
  },
  {
    question: 'Can I turn a photo of my own pet into a desktop pet?',
    answer: 'Yes. Start with a clear photo of your dog, cat, or other pet. DeskBub turns it into an animated companion that appears above your apps. The result depends on the photo and action.',
    link: { href: '/custom-desktop-pet#custom-create', text: 'Choose a pet photo' },
  },
  {
    question: 'Does DeskBub work on Windows and Mac?',
    answer: <>DeskBub supports Windows 10 and 11, and macOS 12 or later. For installation help, see the <Link href="/blog/how-to-get-a-desktop-pet-on-windows-11" className="font-medium text-[#894040] underline underline-offset-4">Windows 11 setup guide</Link> or the <Link href="/blog/how-to-get-a-desktop-pet-on-mac" className="font-medium text-[#894040] underline underline-offset-4">Mac setup guide</Link>.</>,
  },
  {
    question: 'Does my pet stay on screen when I switch apps?',
    answer: 'Yes. The desktop pet can float above your open apps. You can move it, resize it, adjust its opacity, or hide it when you need more space.',
  },
  {
    question: 'What kind of pet photo should I use?',
    answer: 'Use a sharp, well-lit photo of one pet with its face and body clearly visible. For movements that show the paws or tail, choose a photo where those parts are visible. DeskBub accepts JPG, PNG, and WebP files up to 10 MB each.',
  },
  {
    question: 'How do I get my finished pet onto my computer?',
    answer: 'Create your animations on the website. Then install the DeskBub desktop app and enter your pairing code to sync your pet.',
    link: { href: '/download', text: 'See download and pairing instructions' },
  },
  {
    question: 'Do I need an account or a subscription?',
    answer: 'You can use free Kaka without an account. Creating a pet from your own photo requires an account and a one-time payment. There is no subscription.',
  },
  {
    question: 'How is DeskBub different from a Shimeji desktop pet?',
    answer: 'DeskBub specializes in animated companions made from real pet photos for its Windows and Mac app. Many Shimeji pets use illustrated character sprites.',
    link: { href: '/blog/shimeji-vs-desktop-pet', text: 'Read the Shimeji comparison' },
  },
];

export default function HomeFAQ() {
  return (
    <section id="faq" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <h2 className="font-display text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Frequently asked questions</h2>
        <div className="mt-7 grid gap-2">
          {questions.map(({ question, answer, link }) => (
            <details key={question} className="group rounded-2xl border border-coral/15 bg-white px-5 shadow-sm open:border-mint/50">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-3 font-bold text-text-primary [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="shrink-0 text-xl text-[#9a4141] group-open:hidden">+</span>
                <span aria-hidden="true" className="hidden shrink-0 text-xl text-[#9a4141] group-open:inline">−</span>
              </summary>
              <p className="max-w-prose pb-4 leading-relaxed text-text-secondary">{answer}{link && <> <Link href={link.href} className="font-medium text-[#894040] underline underline-offset-4">{link.text}</Link>.</>}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/custom-desktop-pet#custom-create" className="inline-flex min-h-12 items-center justify-center rounded-full bg-coral px-6 py-3 text-center font-bold text-white shadow-lg shadow-coral/20 transition-colors hover:bg-coral-dark focus-visible:outline-2 focus-visible:outline-offset-4">Create My Pet From a Photo</Link>
        </div>
      </div>
    </section>
  );
}
