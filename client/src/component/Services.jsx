import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/services.css";
//hii
const services = [
  {
    title: "Ad Shoots & Social Media Marketing",
    desc:
      "Professional ad shoots and comprehensive social media campaigns to amplify your brand's reach and engagement.",
    img: "/assets/adshoots.png",
    clickable: false,
  },
  {
    title: "Kovai Media Productions",
    desc:
      "Engaging vlogs, industrial podcasts, local news coverage, and entertainment content celebrating Coimbatore.",
    img: "/assets/media.png",
    clickable: false,
  },
  {
    title: "Clothing Merchandise",
    desc:
      "Custom-designed T-shirts and apparel that tell your story. Quality merchandise with creative designs.",
    img: "/assets/clothing.png",
    clickable: true,
    externalUrl: "https://kovaistories.com/home",
    openInNewTab: false,  
  },
  {
    title: "Design Services",
    desc:
      "Complete design solutions for events, branding, and marketing materials tailored to your brand's needs.",
    img: "/assets/design.png",
    clickable: false,
  },
];

function Services() {
  const containerRef = useRef(null);
  const navigate = useNavigate();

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

  const handleImageClick = (service) => {
    if (!service.clickable) return;

    if (service.externalUrl) {
      // Open external URL in new tab
      if (service.openInNewTab) {
        window.open(service.externalUrl, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = service.externalUrl;
      }
    } else if (service.route) {
      // Navigate to internal route
      navigate(service.route);
    }
  };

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
              <div
                className={`service-media ${s.clickable ? "clickable" : ""}`}
                onClick={() => handleImageClick(s)}
              >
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
