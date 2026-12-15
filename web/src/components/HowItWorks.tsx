import css from '@/styles/Pairing.module.css';
import { PairingDemo } from './how/PairingDemo';
import { SendFlow } from './how/SendFlow';

/** Home page "How it works" band: pairing (part 1) and sending (part 2). */
export function HowItWorks() {
  return (
    <section id="how-it-works" className={`band ${css.how}`} aria-labelledby="how-title">
      <div className="inner">
        <div className="section-head center">
          <span className="kicker">How it works</span>
          <h2 id="how-title">Only the locked envelope travels.</h2>
          <p className="lede">
            Your keys stay on the offline Vault Phone. Your everyday phone sends the encrypted image through any app you
            already use.
          </p>
        </div>
        <PairingDemo />
        <div className={css.flowHead}>
          <span className={css.num}>2</span>
          <div>
            <h3>Then send, as often as you like</h3>
            <p>The readable text exists only on the two Vault Phones.</p>
          </div>
        </div>
        <SendFlow />
        <p className={css.note}>Illustration of the flow. Screens are not app screenshots.</p>
      </div>
    </section>
  );
}
