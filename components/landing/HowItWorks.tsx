import Link from 'next/link';

const steps = [
  { number: '01', emoji: '📷', title: 'Upload your pet photos', description: 'Choose clear photos of your dog, cat, or other pet. With Plus, you can upload multiple photos.' },
  { number: '02', emoji: '🎬', title: 'Choose a plan and create your animations', description: 'Basic creates one default action. With Plus, generate more options and choose up to five animations to keep.' },
  { number: '03', emoji: '🖥️', title: 'Put your pet on your desktop', description: <><Link href="/download" className="font-medium text-[#894040] underline underline-offset-4">Download the app</Link> and enter your pairing code to see your pet float above your apps.</> },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-cream px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">Make a Desktop Pet in Three Steps</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-text-secondary">Turn your pet photos into an animated desktop companion in three steps.</p>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number} className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm">
              <div className="flex items-center justify-between"><span aria-hidden="true" className="text-4xl">{step.emoji}</span><span aria-hidden="true" className="font-display text-sm font-extrabold text-[#aa454b]">{step.number}</span></div>
              <h3 className="mt-6 font-display text-xl font-bold text-text-primary">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-text-secondary">{step.description}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 text-center">
          <Link href="/custom-desktop-pet#custom-create" className="inline-flex min-h-12 items-center justify-center rounded-full bg-coral px-6 py-3 text-center font-bold text-white shadow-lg shadow-coral/20 transition-colors hover:bg-coral-dark focus-visible:outline-2 focus-visible:outline-offset-4">Start Creating My Pet</Link>
        </div>
      </div>
    </section>
  );
}
