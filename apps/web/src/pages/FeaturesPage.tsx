import { useEffect } from 'react';
import { Reveal } from '../motion/Reveal';
import { setPageMeta } from '../lib/meta';

const features = [
  'Integrated AI academic recommendations',
  'Adaptive study planning',
  'Lecture-to-quiz learning cycle',
  'Attendance and progress risk insights',
];

export function FeaturesPage() {
  useEffect(() => {
    setPageMeta({
      title: 'Features — STUDENTOS',
      description: 'Four distinctive STUDENTOS capabilities for academic management and learning.',
    });
  }, []);

  return (
    <Reveal>
      <section className="panel">
        <h1>Features</h1>
        <p className="muted">
          Distinctive capabilities planned across later phases. Marketing layout uses the Phase 3
          shell today.
        </p>
        <ul className="feature-list">
          {features.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </Reveal>
  );
}
