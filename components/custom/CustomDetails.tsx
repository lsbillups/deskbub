import Link from 'next/link';
import styles from './CustomDetails.module.css';

export function CustomDesktopDemo() {
  return <section id="desktop-demo" className={styles.demoSection} aria-labelledby="desktop-demo-title">
    <div className={styles.container}>
      <h2 id="desktop-demo-title" className={styles.heading}>A familiar face, right beside your work.</h2>
      <p className={styles.lead}>Your custom desktop pet runs in the DeskBub app for Windows or Mac, above your open apps.</p>
      <figure className={styles.recording}>
        <video controls playsInline muted preload="none" poster="/media/custom-desktop-demo/kaka-windows-clear-v2-poster.jpg" aria-label="Kaka running beside an example spreadsheet on a Windows desktop">
          <source src="/media/custom-desktop-demo/kaka-windows-clear-v2.mp4" type="video/mp4" />
          Your browser cannot play this video. <a href="/media/custom-desktop-demo/kaka-windows-clear-v2.mp4">Open the Windows recording</a>.
        </video>
        <figcaption>Actual Windows desktop recording with Kaka and an example spreadsheet. Earlier app version; audio removed. Custom results vary.</figcaption>
      </figure>
      <p className={styles.desktopNote}>Create and preview on the website. Then download DeskBub, enter your pairing code in the app, and bring your pet to your desktop.</p>
      <div className={styles.actions}><a className={styles.primary} href="#custom-create">Make my desktop pet</a> <a className={styles.nextLink} href="#custom-faq">Read the FAQ ↓</a></div>
    </div>
  </section>;
}

export function CustomPurchaseDetails() {
  return <section id="custom-plans" className={styles.purchaseSection} aria-labelledby="custom-plans-title">
    <div className={styles.container}>
      <h2 id="custom-plans-title" className={styles.heading}>What you get with your custom desktop pet</h2>
      <p className={styles.lead}>Make a desktop pet from your own photos. Both plans are a one-time purchase.</p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <caption className="sr-only">Basic and Plus custom desktop pet plans. All prices are in US dollars.</caption>
          <thead><tr>
            <td className={styles.tableIntro}>Choose the amount of<br />creative room you need.</td>
            <th scope="col"><span className={styles.planName}>Basic</span><span className={styles.price}>$2.99</span><span className={styles.payment}>one-time · USD</span></th>
            <th scope="col"><span className={styles.planName}>Plus</span><span className={styles.price}>$9.99</span><span className={styles.payment}>one-time · USD</span></th>
          </tr></thead>
          <tbody>
            <tr><th scope="row">Pet photos</th><td>1 photo</td><td>1–5 photos</td></tr>
            <tr><th scope="row">Animation generations</th><td>1</td><td>Up to 8</td></tr>
            <tr><th scope="row">Actions</th><td>1 default action</td><td>Choose from the available actions</td></tr>
            <tr><th scope="row">Final animations</th><td>1 animation</td><td>Select up to 5 favorites</td></tr>
            <tr><th scope="row">Desktop app</th><td>Windows &amp; Mac</td><td>Windows &amp; Mac</td></tr>
          </tbody>
        </table>
      </div>
      <div className={styles.delivery}>
        <h3>How the desktop pet maker works</h3>
        <ol className={styles.steps}>
          <li><i aria-hidden="true">📷</i><strong>Choose your photos</strong><span>Pick clear pet photos and preview them here.</span></li>
          <li><i aria-hidden="true">🎟️</i><strong>Pick your plan</strong><span>Choose Basic or Plus, then sign in for one-time checkout.</span></li>
          <li><i aria-hidden="true">🎬</i><strong>Make them move</strong><span>Preview the animations. With Plus, keep up to five favorites.</span></li>
          <li><i aria-hidden="true">💻</i><strong>Pair your desktop</strong><span>Enter your pairing code in the app to bring your pet along.</span></li>
        </ol>
        <p>Windows 10/11 or macOS 12 and later. The website is for creating and previewing; the desktop app displays your companion.</p>
      </div>
      <div className={styles.actions}><a href="#custom-create" className={styles.primary}>Choose my pet photos</a> <a className={styles.nextLink} href="#desktop-demo">Watch the desktop demo ↓</a></div>
    </div>
  </section>;
}

const faqs = [
  ['Can I make a desktop pet from my own photo?', 'Yes. Choose a clear photo of your dog, cat, or other pet to start. You can preview your original photos in the browser before choosing a plan.'],
  ['What is the difference between Basic and Plus?', 'Basic is $2.99 for one photo and one default action. Plus is $9.99 for up to five photos and eight generation attempts. You can keep up to five finished animations. Both plans are a one-time purchase.'],
  ['Can I use different photos for different actions?', 'Yes. With Plus, choose up to five photos of your pet and pick the one that best suits each action. A full-body photo is a good choice for an action that shows the paws or tail.'],
  ['Can I create more animations after I finalize?', 'Once you finalize a Plus set, its animations are locked for pairing. We recommend generating enough options to choose up to five favorites before you finalize.'],
  ['Do I need an app to see my pet on my desktop?', <>
    Yes. Create and preview your pet on the website, then <Link href="/download" className="font-medium text-[#894040] underline underline-offset-4">download DeskBub</Link> and enter your pairing code in the app.
    For installation help, see the <Link href="/blog/how-to-get-a-desktop-pet-on-windows-11" className="font-medium text-[#894040] underline underline-offset-4">Windows 11 setup guide</Link> or the <Link href="/blog/how-to-get-a-desktop-pet-on-mac" className="font-medium text-[#894040] underline underline-offset-4">Mac setup guide</Link>.
  </>],
  ['What kind of pet photo works best?', 'Choose a clear, well-lit photo with one pet standing out from the background. Keep the face, body and paws visible where possible. Avoid motion blur and hands, furniture or other pets covering the subject. You can select JPG, PNG or WebP photos, up to 10 MB each.'],
  ['Will the animation look exactly like my pet?', 'Your photo is the starting point, but generated appearance and movement can vary. Clear photos help, while cropped or hidden body parts can make results less predictable. Kaka’s examples are not a guarantee of an identical result from every photo or action.'],
] as const;

export function CustomFAQ() {
  return <section id="custom-faq" className={styles.faqSection} aria-labelledby="custom-faq-title">
    <div className={styles.faqContainer}>
      <h2 id="custom-faq-title" className={styles.heading}>Questions before you create your pet?</h2>
      <p className={styles.lead}>A few things to know before turning your pet photo into a desktop companion.</p>
      <div className={styles.faqList}>
        {faqs.map(([question, answer], index) => <details key={question} className={styles.faq} open={index === 0}>
          <summary>{question}<svg className={styles.faqIcon} aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5v14" /></svg></summary>
          <p>{answer}</p>
        </details>)}
      </div>
    </div>
  </section>;
}
