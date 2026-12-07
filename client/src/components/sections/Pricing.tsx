import { Link } from 'react-router-dom';
import { finalPrice, pricing, taxAmounts } from '../../content/pricing';
import { formatINRWhole } from '../../lib/format';
import { Doodle } from '../doodles/Doodle';

/** Single plan, one-time price. Edit numbers in content/pricing.ts. */
export function Pricing() {
  const taxes = taxAmounts();
  const total = finalPrice();

  return (
    <section id="pricing" className="section pricing" aria-labelledby="pricing-title">
      <div className="container">
        <div className="pricing__panel">
          <div className="pricing__left">
            <h2 id="pricing-title" className="pricing__heading">
              One price. Yours to keep.
            </h2>
            <p className="pricing__plan">{pricing.planName}</p>
            <p className="pricing__price tnum">
              <span className="visually-hidden">Price: </span>
              {formatINRWhole(total)}
            </p>
            <p className="pricing__note">
              {pricing.billingNote}
              {taxes.length > 0 ? ' Includes all taxes.' : ''}
            </p>

            {taxes.length > 0 && (
              <dl className="pricing__breakdown tnum">
                <div>
                  <dt>Licence</dt>
                  <dd>{formatINRWhole(pricing.basePrice)}</dd>
                </div>
                {taxes.map((t) => (
                  <div key={t.label}>
                    <dt>
                      {t.label} {t.percent}%
                    </dt>
                    <dd>{formatINRWhole(t.amount)}</dd>
                  </div>
                ))}
                <div>
                  <dt>Total</dt>
                  <dd>{formatINRWhole(total)}</dd>
                </div>
              </dl>
            )}

            <div className="pricing__ctas">
              <Link to="/#buy" className="btn btn--solid btn--lg">
                Buy and download
              </Link>
              <Link to="/#trial" className="btn btn--outline btn--lg">
                Start free trial and download
              </Link>
            </div>
            <p className="pricing__fine">{pricing.trialDays} days free first. No card needed for the trial.</p>
          </div>

          <div className="pricing__right">
            <h3 className="pricing__includes-title">What you get</h3>
            {/* MADE-UP: inclusions list, see content/pricing.ts */}
            <ul className="pricing__includes">
              {pricing.includes.map((item) => (
                <li key={item}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4.5 10.5 8.3 14 15.5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <Doodle name="key" className="pricing__doodle" />
          </div>
        </div>
      </div>
    </section>
  );
}
