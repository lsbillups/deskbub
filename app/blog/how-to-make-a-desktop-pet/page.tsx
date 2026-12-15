import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { readFileSync } from 'node:fs';
import Footer from '@/components/landing/Footer';
import TrackedLink from '@/components/analytics/TrackedLink';
import { getBlogPost } from '@/lib/blog';
import { CopyBlock, Kaka, WindowsClip } from './GuideTools';
import s from './guide.module.css';

const post = getBlogPost('how-to-make-a-desktop-pet')!;
const url = 'https://deskbub.com/blog/' + post.slug;
const cover = '/media/kaka-showcase/P01-original.jpg';
const recording = '/media/make/kaka-happy-windows';
const python = readFileSync('public/media/make/pet.py', 'utf8').trim();
const prompt = 'Create a custom pixel-art pet called Miso, a small orange tabby with a cream muzzle, white paws, three forehead stripes and a teal collar. Keep the silhouette and markings consistent in every frame. Give Miso a slow blink while idle, a curious head tilt while working and a little hop when a task finishes. Use a transparent background. Check the loops at desktop size, especially the paws and tail.';
const title = 'How to Make a Desktop Pet: Photo, AI or Python';
export const metadata: Metadata = {
  title, description: post.description, keywords: [],
  alternates: {canonical: url},
  openGraph: {type: 'article', title, description: post.description, url, publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt, images: [{url:cover,alt:'Kaka beside his yellow toy duck'}]},
  twitter: {card:'summary_large_image', title, description: post.description, images: [cover]},
};

const methods = [
  ['method-deskbub','📷','Use a pet photo','No','From $2.99','Your own pet in DeskBub'],
  ['method-codex','✨','Create with AI','No','Check your ChatGPT plan','A character for ChatGPT'],
  ['method-build','💻','Write a Python app','Yes','Free tools','A standalone, draggable cat'],
];
const faq = [
  ['Can I make a desktop pet for free?', <>Yes. Use the Python example above with the included cat artwork, or <Link href="/free-desktop-pet">try Kaka for free</Link> without an account. Turning your own photo into a DeskBub pet starts at $2.99.</>],
  ['Can I make a desktop pet without coding?', <>Yes. Choose <a href="#method-deskbub">DeskBub</a> for a pet made from a real photo, or <a href="#method-codex">ChatGPT Pets</a> to describe a character and its movements.</>],
  ['How do I turn my own pet into a desktop pet?', <>Choose a clear photo, remove the background in DeskBub and preview the generated movement. Once you have saved your pet, enter the pairing code in the desktop app. See the <Link href="/blog/how-to-turn-a-pet-photo-into-a-desktop-pet">photo walkthrough</Link>.</>],
  ['Can I make a desktop pet with ChatGPT?', <>Yes, where custom Pets are enabled. Open Pets in the desktop app, create a character, then use <code>/pet</code> to show it. Custom pets created there stay on that computer.</>],
  ['What’s the difference between ChatGPT Pets and DeskBub?', <>A ChatGPT pet can show you when a task needs your attention and lets you start a chat from your desktop. DeskBub runs in its own app on Windows and Mac. You can animate photos of your pet, choose where it sits and turn on optional water or stretch reminders.</>],
  ['How do I make a desktop pet on Windows 11?', <>Download the Windows installer, open DeskBub and try Kaka. Use your pairing code to switch to your own pet. Follow the <Link href="/blog/how-to-get-a-desktop-pet-on-windows-11">Windows 11 setup guide</Link>.</>],
  ['How do I make a desktop pet on Mac?', <>On macOS 12 or later, get the Mac version, open the DMG and drag DeskBub into Applications. Launch it there and enter your code for a custom pet. See the <Link href="/blog/how-to-get-a-desktop-pet-on-mac">Mac setup guide</Link>.</>],
  ['Can I use a GIF as a desktop pet?', <>A GIF supplies frames. You also need an app to display them in a floating window. In Python you can play an animated GIF with Qt’s QMovie. DeskBub accepts JPG, PNG and WebP photos.</>],
  ['How do I keep a desktop pet above other windows?', <>In the Python example, <code>WindowStaysOnTopHint</code> asks the operating system to keep the window visible. Test it by opening another window. Full-screen apps can behave differently.</>],
  ['How hard is it to make a desktop pet?', <>A photo-based pet takes a few choices. A small Python pet needs an interpreter, a window and artwork. Building an app for other people also involves installers, updates and testing on each system.</>],
  ['Are desktop pets safe to install?', <>Check the publisher, download from the official site and review permissions before installing. Read the <Link href="/blog/are-desktop-pets-safe">desktop pet safety checklist</Link>.</>],
] as const;

function Miso() {
  return <span className={s.cat}><Image src="/media/make/miso.png" width={224} height={192} alt="Miso, a pixel cat with a teal collar" unoptimized />
    <Image src="/media/make/blink.png" width={224} height={192} alt="" unoptimized /></span>;
}

export default function Article() {
  const schema = {
    '@context':'https://schema.org',
    '@graph':[
      {'@type':'BlogPosting', headline:post.title,description:post.description,image:'https://deskbub.com'+cover,
        datePublished:post.publishedAt,dateModified:post.updatedAt,mainEntityOfPage:url,
        author:{'@type':'Organization',name:'DeskBub',url:'https://deskbub.com'},
        publisher:{'@type':'Organization',name:'DeskBub',url:'https://deskbub.com'}},
      {'@type':'BreadcrumbList', itemListElement:[['Home','https://deskbub.com/'],['Blog','https://deskbub.com/blog'],[post.title,url]]
        .map(([name,item],index)=>({'@type':'ListItem',position:index+1,name,item}))},
    ],
  };
  return <main className="bg-cream pt-16">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} />
    <article className={s.guide}>
      <header className={s.hero}>
        <div className={s.wrap}>
          <nav aria-label="Breadcrumb" className={s.crumbs}><Link href="/">Home</Link> / <Link href="/blog">Blog</Link> / Desktop pet guide</nav>
          <div className={s.split}>
            <div>
              <h1>How to Make Your Own <em>Desktop Pet</em> <span>(3 Ways)</span></h1>
              <p id="quick-answer">Turn a favorite photo into a moving pet, design a character with AI, or code a tiny app yourself. The first two methods require no programming.</p>
              <div className={s.byline}>By DeskBub <span>·</span> Updated <time dateTime={post.updatedAt}>Dec 15, 2026</time></div>
            </div>
            <figure>
              <div className={s.scene}>
                <div className={s.monitor}>
                  <span className={s.sun} />
                  <div className={s.note} aria-hidden="true"><div>● <b>●</b> <i>●</i></div>
                    <strong>Weekend plans</strong><span>✓ &nbsp; Pack a picnic</span><span>✓ &nbsp; Walk Kaka</span></div>
                  <div className={s.dock} aria-hidden="true">🗂️　✉️　📝　🌤️</div>
                  <Kaka desktop />
                </div>
                <div className={s.print}><Image src={cover} width={180} height={240} sizes="160px" loading="eager" alt="Kaka standing on grass with his yellow duck" /> Kaka <span>♥</span></div>
              </div>
              <figcaption>Drag Kaka around this simulated desktop. You can also use the arrow keys.</figcaption>
            </figure>
          </div>
          <div className={s.compare} id="comparison">
            <table><caption className="sr-only">Choose a method to jump to its instructions</caption>
              <thead><tr><th scope="col">Choose a method</th><th scope="col">Coding</th><th scope="col">Cost</th><th scope="col">What you’ll make</th><td /></tr></thead>
              <tbody>{methods.map(([id,icon,name,coding,cost,result])=><tr key={id}>
                <th scope="row"><a href={'#'+id}><span aria-hidden="true">{icon}</span>{name}</a></th>
                <td>{coding}</td><td>{cost}</td><td>{result}</td><td aria-hidden="true">↓</td></tr>)}</tbody>
            </table>
          </div>
          <p id="what-is-a-desktop-pet" className={s.definition}><strong>What is a desktop pet?</strong> It’s a little animated companion that can float above your open apps. You can move it out of the way as you work. <Link href="/blog/shimeji-vs-desktop-pet">Compare Shimeji and other desktop pets</Link>.</p>
        </div>
      </header>

      <section id="method-deskbub" className={s.section}>
        <div className={s.eyebrow}>📷 &nbsp; Method 1 · DeskBub</div>
        <h2>How to make a desktop pet from a photo without coding</h2>
        <p className={s.lead}>See how a photo of Kaka becomes an animated desktop pet. Watch him turn his head and stay on screen as the window disappears.</p>
        <div className={s.strip}>
          <figure><div><Image src={cover} fill sizes="220px" alt="The original outdoor photo" /></div><figcaption>Original photo</figcaption></figure>
          <figure><div><Image src="/media/make/kaka-p01-cutout.webp" fill sizes="220px" alt="Kaka facing right beside his yellow duck, with the grass and background removed" /></div><figcaption>Background removed</figcaption></figure>
          <figure><div><Kaka /></div><figcaption>Animated pet</figcaption></figure>
          <figure><div><WindowsClip recording={recording} /></div><figcaption><a href={recording+'.mp4'}>On a Windows desktop ↗</a></figcaption></figure>
        </div>
        <div className={s.steps}>
          <ol>
            <li id="photo-tips"><h3>Pick a photo that fits the movement</h3>For walking, show every paw and the tail. For a head tilt, prioritize the eyes and ears. Avoid hands or blankets across the body. <Link href="/blog/how-to-turn-a-pet-photo-into-a-desktop-pet">See photo tips</Link>.</li>
            <li><h3>Choose your plan and sign in</h3>Open the <Link href="/custom-desktop-pet#custom-create">desktop pet maker</Link> and select your photos. Check the originals in your browser, choose a plan, then sign in and pay once before generation.</li>
            <li><h3>Check the cutout and preview the motion</h3>Click Remove Background. Check the ears and paws before generating. On Plus, match each action to a photo. Watch each loop and save your favorites before finalizing the set.</li>
            <li><h3>Pair your pet with the app</h3><Link href="/download">Download DeskBub</Link>, open the app and enter the pairing code shown after you save. Move your pet beside a window and switch apps to check it stays visible.</li>
          </ol>
          <div><figure className={s.screen}><Image src="/media/make/upload.png" alt="DeskBub’s Choose Pet Photos button and accepted formats" width={539} height={465} sizes="(max-width: 720px) 88vw, 370px" /><figcaption>Photo picker · JPG, PNG or WebP · 10 MB each</figcaption></figure>
          <p className={s.plan}><strong>Basic · $2.99</strong> One photo, one default action.<br/><strong>Plus · $9.99</strong> Use 1–5 photos, generate up to eight times and keep up to five animations. Finalizing locks your set. <Link href="/pricing">Compare plans</Link>.</p></div>
        </div>
        <div className={s.actions}><TrackedLink href="/custom-desktop-pet#custom-create" eventName="blog_cta_click" eventProperties={{article:post.slug,destination:'custom',placement:'deskbub-method'}} className={s.primary}>Create My Desktop Pet From a Photo →</TrackedLink><Link href="/free-desktop-pet">Try Kaka for free →</Link></div>
      </section>
      <section id="method-codex" className={s.section}>
        <div className={s.eyebrow}>✨ &nbsp; Method 2 · Create with AI</div>
        <h2>How to make a desktop pet with ChatGPT Pets</h2>
        <p className={s.lead}>Want a character that reacts when a task finishes? Start with a few details you can still recognize at the size of a desktop icon.</p>
        <div className={s.ai}>
          <figure><Miso /><figcaption>Miso · our pixel-art reference</figcaption></figure>
          <ol>
            <li><h3>Open Pets in the ChatGPT desktop app</h3>Go to Settings → Pets → Create pet. A new chat opens. If you cannot see this option, check your app version and workspace settings.</li>
            <li><h3>Describe the look and the actions</h3>Attach a clear reference if you have one. Try the prompt below. If the collar changes color, ask for that one detail to be fixed across all frames.</li>
            <li><h3>Refresh and show your pet</h3>Return to Settings → Pets, refresh and select the new character. Use <code>/pet</code> to show it. Check the blink and watch the feet when the loop restarts.</li>
          </ol>
        </div>
        <CopyBlock label="Example prompt for Miso" text={prompt} />
        <p className={s.small}>Miso is our own illustration, also used in the Python example. Your generated pet will look different.</p>
        <p className={s.cost}><strong>What does it cost?</strong> <a href="https://learn.chatgpt.com/docs/pets">OpenAI’s Pets guide</a> lists no fixed price per pet. Check your ChatGPT plan and usage limits before you start.</p>
        <p className={s.choice}>ChatGPT Pets let you follow a task while you work in other apps. Want your own dog or cat beside you even when ChatGPT is closed? <TrackedLink href="/custom-desktop-pet#custom-create" eventName="blog_cta_click" eventProperties={{ article: post.slug, destination: 'custom', placement: 'chatgpt-method' }}>Create a desktop pet from your photo with DeskBub</TrackedLink>.</p>
      </section>
      <section id="method-build" className={s.section}>
        <div className={s.eyebrow}>💻 &nbsp; Method 3 · Python</div>
        <h2>How to code a desktop pet from scratch</h2>
        <p className={s.lead}>Make Miso blink every three seconds in a transparent window. Drag the cat with your left mouse button. Right-click to quit.</p>
        <h3>1. Download the cat and the code</h3>
        <p>Extract the ZIP into a folder. It contains <code>pet.py</code> and two transparent PNGs. Open a terminal in that folder.</p>
        <div className={s.files}>
          <a href="/media/make/miso.png" download><Image src="/media/make/miso.png" alt="Eyes open" width={76} height={65} unoptimized />miso.png ↓</a>
          <a href="/media/make/blink.png" download><Image src="/media/make/blink.png" alt="Eyes closed" width={76} height={65} unoptimized />blink.png ↓</a>
          <a className={s.primary} href="/media/make/miso.zip" download>Download Python starter ZIP ↓</a>
        </div>
        <h3>2. Install Qt and run the script</h3>
        <p>Use <a href="https://www.python.org/downloads/">Python 3.12</a> with pip. The commands below create a virtual environment in your folder, install the Qt window toolkit and start Miso.</p>
        <div className={s.commands}>
          <CopyBlock label="Windows · PowerShell" text={'py -3.12 -m venv .venv\n.\\.venv\\Scripts\\python.exe -m pip install PySide6-Essentials\n.\\.venv\\Scripts\\python.exe pet.py'} />
          <CopyBlock label="macOS · Terminal" text={'python3.12 -m venv .venv\n.venv/bin/python -m pip install PySide6-Essentials\n.venv/bin/python pet.py'} />
        </div>
        <h3>3. Change the behavior</h3>
        <p>Open <code>pet.py</code>. Change <code>timer.start(3000)</code> to <code>timer.start(5000)</code>, save and restart the script with the last command. The cat now blinks every five seconds. For your own design, replace both PNGs with matching transparent images and line up the paws.</p>
        <details className={s.source}><summary>View and copy the full Python code</summary><CopyBlock label="pet.py" text={python} /></details>
        <p>The window uses a translucent background and stays above ordinary apps. If Miso jumps when blinking, check that both images have identical dimensions and matching positions. If you plan to share an installer, test scaling, multiple displays and quitting on each operating system.</p>
      </section>
      <section className={s.section} id="faq"><h2>Frequently asked questions</h2>
        {faq.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
        <div className={s.actions}><TrackedLink className={s.primary} href="/custom-desktop-pet#custom-create" eventName="blog_cta_click" eventProperties={{article:post.slug,destination:'custom',placement:'footer'}}>Create My Desktop Pet →</TrackedLink><a href="#comparison">Compare the methods ↑</a></div>
        <p className={s.small}>DeskBub is independent of OpenAI. ChatGPT and Codex are products of OpenAI.</p>
      </section>
    </article>
    <Footer/>
  </main>;
}
