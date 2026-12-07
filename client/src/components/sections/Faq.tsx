import { faqs } from '../../content/faq';
import { company } from '../../content/site';

/** MADE-UP: answers in content/faq.ts are placeholders. */
export function Faq() {
  return (
    <section id="faq" className="section faq" aria-labelledby="faq-title">
      <div className="container faq__grid">
        <div className="section-head faq__head">
          <h2 id="faq-title">Questions shop owners ask us</h2>
          <p>
            Still unsure? Write to <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a> or use the chat
            button.
          </p>
        </div>
        <div className="faq__list">
          {faqs.map((f) => (
            <details key={f.q} className="faq__item">
              <summary>
                <span>{f.q}</span>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
