import { steps } from '../../content/features';

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section steps" aria-labelledby="steps-title">
      <div className="container">
        <div className="section-head">
          <h2 id="steps-title">Try it before you pay a rupee</h2>
        </div>
        <ol className="steps__list">
          {steps.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="step__title">{s.title}</h3>
              <p className="step__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
