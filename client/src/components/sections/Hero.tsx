import { Link } from 'react-router-dom';
import { brand } from '../../content/site';
import { finalPrice, pricing } from '../../content/pricing';
import { formatINRWhole } from '../../lib/format';
import { Doodle } from '../doodles/Doodle';
import { InvoiceDemo } from './InvoiceDemo';

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            {brand.tagline}
          </h1>
          <p className="hero__lede">
            GST billing software for shops, wholesalers and small businesses. Try the invoice here: change a quantity, a
            discount or a GST rate and watch the total update.
          </p>
          <div className="hero__ctas">
            <Link to="/#trial" className="btn btn--solid btn--lg">
              Start {pricing.trialDays}-day free trial
            </Link>
            <Link to="/#pricing" className="btn btn--outline btn--lg">
              See pricing
            </Link>
          </div>
          <p className="hero__fine">
            No card needed for the trial. {formatINRWhole(finalPrice())} one-time when you decide to buy.
          </p>
        </div>

        <div className="hero__stage">
          <div className="hero__slab" aria-hidden="true" />
          <div className="hero__doodles" aria-hidden="true">
            <Doodle name="coin" className="hero__doodle hero__doodle--coin" />
            <Doodle name="calculator" className="hero__doodle hero__doodle--calc" />
            <Doodle name="scale" className="hero__doodle hero__doodle--scale" />
          </div>
          <div className="hero__paper">
            <InvoiceDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
