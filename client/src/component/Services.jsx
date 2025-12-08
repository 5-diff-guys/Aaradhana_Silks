import React, { useEffect, useRef } from "react";
import "../styles/services.css";

const services = [
  {
    title: "Ad Shoots & Social Media Marketing",
    desc:
      "Professional ad shoots and comprehensive social media campaigns to amplify your brand's reach and engagement.",
    img: "/assets/adshoots.png",
  },
  {
    title: "Kovai Media Productions",
    desc:
      "Engaging vlogs, industrial podcasts, local news coverage, and entertainment content celebrating Coimbatore.",
    img: "/assets/media.png",
  },
  {
    title: "Clothing Merchandise",
    desc:
      "Custom-designed T-shirts and apparel that tell your story. Quality merchandise with creative designs.",
    img: "/assets/clothing.png",
  },
  {
    title: "Design Services",
    desc:
      "Complete design solutions for events, branding, and marketing materials tailored to your brand's needs.",
    img: "/assets/design.png",
  },
];

function Services() {
  const containerRef = useRef(null);

  useEffect(() => {
    const nodes = containerRef.current?.querySelectorAll(".service-item");
    if (!nodes || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    nodes.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="services" ref={containerRef}>
      <div className="services-inner">
        <h2 className="services-title">Our Services</h2>
        <div className="services-grid">
          {services.map((s, idx) => (
            <article
              key={s.title}
              className={`service-item ${idx % 2 ? "reverse" : ""}`}
            >
              <div className="service-media">
                <div className="shape-bg" />
                <img src={s.img} alt={s.title} loading="lazy" />
              </div>
              <div className="service-content">
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
