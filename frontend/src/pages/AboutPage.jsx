/**
 * frontend/src/pages/AboutPage.jsx
 * Purpose: Explains the mission of ReuseHub, how circular reuse reduces landfill waste,
 * and how students/neighbors can participate.
 */

import { Link } from 'react-router-dom';
import { Globe2, HeartHandshake, Leaf, Recycle } from 'lucide-react';
import './AboutPage.css';

export default function AboutPage() {
  return (
    <div className="container page-shell">
      <section className="about-hero">
        <span className="section-eyebrow">Our Purpose</span>
        <h1>Reimagining How Communities Share, Reuse &amp; Care for the Planet</h1>
        <p>
          ReuseHub was created to solve a simple everyday problem: too many working
          gadgets, books, clothes, and pieces of furniture sit unused—or get thrown away—
          while someone nearby needs that exact item.
        </p>
      </section>

      <section className="about-pillars">
        <article className="pillar-card">
          <div className="pillar-icon">
            <Recycle size={26} />
          </div>
          <h3>Extending Product Lifecycles</h3>
          <p>
            Manufacturing a single laptop, jacket, or wooden desk consumes raw materials,
            water, and energy. Passing usable goods to a new owner multiplies their value
            without new factory emissions.
          </p>
        </article>

        <article className="pillar-card">
          <div className="pillar-icon">
            <Globe2 size={26} />
          </div>
          <h3>Reducing Landfill Waste</h3>
          <p>
            Every item donated, swapped, or sold locally is one fewer object entering
            overburdened municipal landfills or e-waste streams.
          </p>
        </article>

        <article className="pillar-card">
          <div className="pillar-icon">
            <HeartHandshake size={26} />
          </div>
          <h3>Accessible &amp; Community-First</h3>
          <p>
            Whether you are a student furnishing a dorm on a budget or a household
            decluttering responsibly, ReuseHub supports selling, free donations, and
            item-for-item exchanges.
          </p>
        </article>
      </section>

      <section className="about-cta-card">
        <div className="about-cta-icon">
          <Leaf size={28} />
        </div>
        <div>
          <h2>Ready to Give Something a Second Life?</h2>
          <p>Browse local listings or list an item for reuse in under two minutes.</p>
        </div>
        <div className="about-cta-actions">
          <Link to="/explore" className="btn btn-secondary">
            Explore Items
          </Link>
          <Link to="/add-item" className="btn btn-primary">
            List an Item
          </Link>
        </div>
      </section>
    </div>
  );
}
