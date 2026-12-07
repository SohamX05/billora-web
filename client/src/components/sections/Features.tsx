import { features } from '../../content/features';
import { Doodle } from '../doodles/Doodle';

/** MADE-UP: features come from content/features.ts and are placeholders. */
export function Features() {
  return (
    <section id="features" className="section features" aria-labelledby="features-title">
      <div className="container">
        <div className="section-head">
          <h2 id="features-title">Everything the shop needs, nothing it doesn’t</h2>
          <p>From the first bill of the morning to the GST summary at month end.</p>
        </div>
        <ul className="features__grid">
          {features.map((f) => (
            <li key={f.title} className="feature">
              <Doodle name={f.doodle} className="feature__doodle" />
              <h3 className="feature__title">{f.title}</h3>
              <p className="feature__body">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
