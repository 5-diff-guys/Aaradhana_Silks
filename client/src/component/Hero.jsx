import React from "react";
import "../styles/hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-container">
        <picture>
          <source media="(max-width: 767px)" srcSet="/kovaistory-mobile.svg" />
          <img src="/kovaistory.svg" alt="Kovai Stories" className="hero-image" loading="eager" />
        </picture>
      </div>
    </section>
  );
}

export default Hero;
