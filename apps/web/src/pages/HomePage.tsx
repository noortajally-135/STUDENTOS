import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { APP_NAME } from '@studentos/shared';
import { Reveal } from '../motion/Reveal';
import { setPageMeta } from '../lib/meta';

export function HomePage() {
  useEffect(() => {
    setPageMeta({
      title: `${APP_NAME} — Academic OS for students`,
      description:
        'Organize courses, grades, attendance, and adaptive study plans in one free student-owned platform.',
    });
  }, []);

  return (
    <>
      <section className="hero-plane" aria-label="Hero">
        <p className="brand-hero">{APP_NAME}</p>
        <h1>Your academic life, organized.</h1>
        <p className="lede">
          A free, university-agnostic platform for grades, attendance risk, quizzes, and study
          planning — built for clarity, not clutter.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/register">
            Get started
          </Link>
          <Link className="btn btn-ghost" to="/features">
            View features
          </Link>
        </div>
      </section>

      <Reveal>
        <section className="panel" aria-labelledby="clarity-heading">
          <h2 id="clarity-heading">Academic Clarity</h2>
          <p className="muted">
            Deterministic GPA and attendance stay authoritative. AI assists — it never invents your
            numbers. Design tokens, dual shells, and reduced-motion support ship in this phase.
          </p>
        </section>
      </Reveal>
    </>
  );
}
