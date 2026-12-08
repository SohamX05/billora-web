import { useState } from 'react';
import { Link } from 'react-router-dom';
import { finalPrice, pricing } from '../../content/pricing';
import { formatINRWhole } from '../../lib/format';
import { Doodle } from '../doodles/Doodle';
import { InvoiceDemo } from './InvoiceDemo';

export function Hero() {
  const [statusMessage, setStatusMessage] = useState('Opening demo: adding item on phone…');

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="hero__eyebrow">Built for Indian shops</span>

          <h1 id="hero-title" className="hero__title">
            Bills in{' '}
            <span className="hero__title-accent">
              seconds.
              <svg className="hero__underline" viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M4 13 Q 110 2 216 10"
                  stroke="var(--accent)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>
            <br />
            Books in order.
          </h1>

          <p className="hero__lede">
            Edit items or GST rates right on the phone, then tap <strong>Print Bill</strong> — the phone slides up and
            your thermal receipt prints live.
          </p>

          <div className="hero__ctas">
            <Link to="/#trial" className="btn btn--solid btn--lg">
              Start {pricing.trialDays}-day free trial
            </Link>
            <Link to="/#pricing" className="btn btn--outline btn--lg">
              {formatINRWhole(finalPrice())} one-time
            </Link>
          </div>

          <div className="hero__status" role="status" aria-live="polite">
            <span className="hero__status-dot" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        </div>

        <div className="hero__stage">
          <div className="hero__doodles" aria-hidden="true">
            <Doodle name="coin" className="hero__doodle hero__doodle--coin" />
            <svg className="hero__doodle hero__doodle--star" viewBox="0 0 64 64" fill="none">
              <path
                d="M32 6 L37 25 L56 32 L37 39 L32 58 L27 39 L8 32 L27 25 Z"
                fill="var(--accent-secondary-soft)"
                stroke="var(--doodle-stroke)"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="hero__stage-clip">
            <InvoiceDemo onStatusChange={setStatusMessage} />
          </div>
        </div>
      </div>
    </section>
  );
}
