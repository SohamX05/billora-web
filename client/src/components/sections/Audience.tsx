import { audiences } from '../../content/features';
import { Doodle } from '../doodles/Doodle';

export function Audience() {
  return (
    <section className="section audience" aria-labelledby="audience-title">
      <div className="container">
        <div className="section-head">
          <h2 id="audience-title">Made for the counter, not the boardroom</h2>
          <p>Billora is built for owners who bill customers all day and want their accounts to stay out of the way.</p>
        </div>
        <ul className="audience__list">
          {audiences.map((a) => (
            <li key={a.title} className="audience__item">
              <Doodle name={a.doodle} className="audience__doodle" />
              <h3>{a.title}</h3>
              <p>{a.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
