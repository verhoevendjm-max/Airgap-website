import { Device } from '@/components/Device';
import { DuoConcept } from '@/components/DuoConcept';
import { HeroDemo } from '@/components/HeroDemo';
import { Headline } from '@/components/Headline';
import { HowItWorks } from '@/components/HowItWorks';
import { ArrowIcon, Glyph } from '@/components/icons';
import { PricingCards } from '@/components/PricingCards';
import { cx } from '@/lib/cx';
import { metaFor } from '@/lib/meta';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import hero from '@/styles/HeroDemo.module.css';
import homeCss from '@/styles/HomeSections.module.css';

export const metadata = metaFor('/');

/** Structured data: who publishes the site. Kept to facts; no product or rating claims. */
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon.svg`,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      publisher: { '@id': `${SITE_URL}/#org` },
      inLanguage: 'en',
    },
  ],
};

const FACTS = [
  ['Encrypted first', 'The message is locked on the Vault Phone before it becomes an image.'],
  ['Keys stay offline', 'The Vault Phone works without internet and asks for no network access.'],
  ['Any app delivers', 'Your everyday phone sends the image with an app you already use. It cannot open it.'],
];

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <section className={hero.hero} aria-labelledby="hero-title">
        <div className={hero.inner}>
          <div className={hero.copy}>
            <span className={hero.badge}>
              <i aria-hidden="true" />
              Android · in development
            </span>
            <Headline as="h1" id="hero-title" text="Share in secret." />
            <p className={hero.lede}>
              Write and read on a phone that stays offline. Your everyday phone only carries an encrypted image.
            </p>
            <div className={hero.actions}>
              <a className="btn btn-primary" href="/pricing/">
                Get access <ArrowIcon />
              </a>
              <a className="btn btn-secondary" href="#how-it-works">
                How it works
              </a>
            </div>
          </div>
          <HeroDemo />
        </div>
        <ul className={hero.facts}>
          {FACTS.map(([title, body], i) => (
            <li key={title} className={hero.fact}>
              <span className={hero.factNo}>{String(i + 1).padStart(2, '0')}</span>
              <strong>{title}</strong>
              <span>{body}</span>
            </li>
          ))}
        </ul>
      </section>
      <HowItWorks />
      <section className="band" aria-labelledby="anatomy-teaser-title">
        <div className={cx('inner', homeCss.anatomyGrid)}>
          <div className={homeCss.anatomyCopy}>
            <span className="kicker">Software layers</span>
            <h2 id="anatomy-teaser-title">A dedicated system with a clear purpose.</h2>
            <ol className={homeCss.layerList}>
              <li>
                <span>01</span>App Lock
              </li>
              <li>
                <span>02</span>Protected storage
              </li>
              <li>
                <span>03</span>Encryption
              </li>
              <li>
                <span>04</span>Network isolation
              </li>
              <li>
                <span>05</span>Panic wipe
              </li>
            </ol>
            <p className={homeCss.anatomyNote}>Conceptual software layers, not separate chips.</p>
            <a className="btn btn-secondary" href="/security/">
              {'Open the anatomy '}
              <ArrowIcon />
            </a>
          </div>
          <a className={homeCss.anatomyArt} aria-label="The anatomy of privacy" href="/security/">
            <img src="/anatomy-poster.webp" alt="" loading="lazy" decoding="async" width="1000" height="1116" />
          </a>
        </div>
      </section>
      <section className="band" aria-labelledby="old-title">
        <div className={cx('inner', homeCss.split, homeCss.reverse)}>
          <div className={homeCss.copy}>
            <span className="kicker">Your old phone. Your new vault.</span>
            <h2 id="old-title">A spare Android phone becomes your Vault Phone.</h2>
            <p className="lede">Often the phone in your drawer will do, if it meets a few conditions.</p>
            <ol className={homeCss.checklist}>
              <li>
                <span className={homeCss.checkNum}>1</span>
                <span>
                  <strong>SIM out</strong> No SIM card in the Vault Phone.
                </span>
              </li>
              <li>
                <span className={homeCss.checkNum}>2</span>
                <span>
                  <strong>Airplane mode</strong> Wi-Fi, Bluetooth and NFC off.
                </span>
              </li>
              <li>
                <span className={homeCss.checkNum}>3</span>
                <span>
                  <strong>Not rooted</strong> A locked bootloader, no root access.
                </span>
              </li>
              <li>
                <span className={homeCss.checkNum}>4</span>
                <span>
                  <strong>Paired in person</strong> Compare the ten digits aloud.
                </span>
              </li>
            </ol>
            <div className={homeCss.hardware}>
              <span className={homeCss.hardwareTag}>Strongest option</span>
              <p>
                <strong>Have the radios physically removed.</strong>
                {
                  ' A repair specialist can remove or disconnect the Wi-Fi, Bluetooth, NFC and mobile network hardware. Then staying offline no longer depends on a setting. Keep the camera: the Vault Phone needs it to scan.'
                }
              </p>
              <p className={homeCss.hardwareFine}>
                {
                  'On many phones these radios are built into the main chip and cannot be taken out separately; ask what is possible for your model. '
                }
                <span className={homeCss.hardwareWarn}>It voids the warranty and cannot be undone.</span>
              </p>
            </div>
            <p className={homeCss.fine}>
              The full guide is published once the requirements are verified on real devices.
            </p>
            <a className="textlink" href="/get-started/">
              Get started
            </a>
          </div>
          <div className={homeCss.oldArt} aria-hidden="true">
            <div>
              <Device kind="vault" label="Vault Phone" sublabel="Airplane mode · no SIM" mode="">
                <Glyph className={homeCss.vaultGlyph} />
              </Device>
            </div>
            <div className={homeCss.simCard}>
              <span>SIM</span>
            </div>
          </div>
        </div>
      </section>
      <section id="access" className="band" aria-labelledby="access-title">
        <div className="inner">
          <div className="section-head">
            <span className="kicker">AIR/GAP Access</span>
            <h2 id="access-title">Choose your access duration.</h2>
            <p className="lede">Use AIR/GAP on your own compatible Android phone. Same features in every option.</p>
          </div>
          <PricingCards compact />
          <DuoConcept />
        </div>
      </section>
      <section className="band" aria-labelledby="honest-title">
        <div className="inner">
          <div className="section-head">
            <span className="kicker">Honest by design</span>
            <h2 id="honest-title">What it protects. And what it does not.</h2>
          </div>
          <div className={homeCss.twoCol}>
            <div className={homeCss.listCard}>
              <h3>Protects against</h3>
              <ul className={homeCss.yes}>
                <li>Delivery apps, clouds or servers reading your messages</li>
                <li>Someone who takes over your online phone: they see only encrypted images</li>
                <li>A modified or forged image: it is rejected</li>
                <li>An old image sent again: it is recognised and ignored</li>
              </ul>
            </div>
            <div className={homeCss.listCard}>
              <h3>Does not protect against</h3>
              <ul className={homeCss.no}>
                <li>Someone with your unlocked Vault Phone</li>
                <li>A camera watching while you read or type</li>
                <li>Metadata: the delivery app sees who sends an image, and when</li>
                <li>A pairing where the code was not compared in person</li>
              </ul>
            </div>
          </div>
          <div className={homeCss.statusGrid}>
            <div className={homeCss.statusCard}>
              <span className="kicker">Where we are now</span>
              <h3 className={homeCss.statusTitle}>In development. Not yet audited.</h3>
              <p>
                AIR/GAP is not publicly available. The cryptographic core has been tested and reviewed extensively
                in-house, but there has been no independent audit or penetration test yet. We release only once the open
                security items are fixed and externally reviewed.
              </p>
              <a className="textlink" href="/trust/">
                Visit the Trust Center
              </a>
            </div>
            <div className={homeCss.faq}>
              <h3 className={homeCss.faqTitle}>Questions</h3>
              <details>
                <summary>Do I need two phones?</summary>
                <p>
                  Yes. The Vault Phone stays offline and holds your keys and messages. Your everyday phone only sends
                  the encrypted images.
                </p>
              </details>
              <details>
                <summary>Does my everyday phone need AIR/GAP?</summary>
                <p>No. It only uses its normal camera and an app that can send photos.</p>
              </details>
              <details>
                <summary>Can WhatsApp read my message?</summary>
                <p>
                  No. WhatsApp, or any other app you use, only sees an image of encrypted data. It does see that you
                  send an image, to whom and when.
                </p>
              </details>
              <details>
                <summary>Why do we have to meet to pair?</summary>
                <p>
                  Because the ten-digit code only protects you when you compare it side by side. Over a phone or video
                  call, someone could sit in the middle without you noticing.
                </p>
              </details>
              <details>
                <summary>Does it work on iPhone?</summary>
                <p>
                  Not yet. We start with Android, where the app can run without any network permission. An iPhone
                  version is planned.
                </p>
              </details>
              <a className="textlink" href="/help/">
                More answers
              </a>
            </div>
          </div>
        </div>
      </section>
      <section id="waitlist" className={cx('band', homeCss.closing)} aria-labelledby="closing-title">
        <div className={cx('inner', homeCss.waitlist)}>
          <div>
            <Headline as="h2" id="closing-title" text="Share in secret." closing />
            <p className="lede">Join the waitlist for the first Android release, or choose your access.</p>
            <a className="btn btn-primary" href="/pricing/">
              {'Get access '}
              <ArrowIcon />
            </a>
          </div>
          <form className={homeCss.form} aria-describedby="waitlist-note">
            <label htmlFor="waitlist-email">Email address</label>
            <div className={homeCss.formRow}>
              <input
                id="waitlist-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled
                name="email"
              />
              <button type="submit" className="btn btn-primary" disabled>
                Join
              </button>
            </div>
            <p id="waitlist-note" className={homeCss.formNote}>
              Opens once our privacy policy is live. We will ask only for your email address, use it only to tell you
              about the release, and never share it.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
