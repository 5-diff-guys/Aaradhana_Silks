import React, { useState } from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin, Youtube, Send, Check } from 'lucide-react';
import '../styles/Footer.css';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail('');
      }, 3000);
    }
  };

  return (
    <footer className="footer">
      <div className="footer-bg-effect">
        <div className="footer-blob footer-blob-1"></div>
        <div className="footer-blob footer-blob-2"></div>
      </div>

      <div className="footer-container">
        {/* Newsletter Section */}
        <div className="newsletter-card">
          <div className="newsletter-content">
            <div className="newsletter-text">
              <h2 className="newsletter-title">
                <span className="newsletter-emoji">🎉</span>
                Unlock VIP Discounts on Fresh Drops!
              </h2>
              <p className="newsletter-subtitle">Join our exclusive community and get 15% off your first order</p>
            </div>
            <div className="newsletter-form-wrapper">
              <div className="newsletter-input-group">
                <Mail className="newsletter-input-icon" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="newsletter-input"
                  required
                />
              </div>
              <button
                type="submit"
                onClick={handleSubscribe}
                className={`newsletter-btn ${subscribed ? 'subscribed' : ''}`}
              >
                {subscribed ? (
                  <>
                    <Check size={20} />
                    <span>Subscribed!</span>
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    <span>Subscribe</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="footer-grid">
          {/* Brand Section */}
          <div className="footer-column">
            <div className="footer-brand">
              <div className="brand-logo">
                <div className="brand-logo-icon">KS</div>
                <span className="brand-name">Kovai Stories</span>
              </div>
              <p className="brand-description">
                Your destination for premium fashion and exclusive deals. Quality meets affordability.
              </p>
              <div className="contact-info">
                <div className="contact-item">
                  <Phone size={18} className="contact-icon" />
                  <span>87542 49791</span>
                </div>
                <div className="contact-item">
                  <Mail size={18} className="contact-icon" />
                  <span>kovaistories@gmail.com</span>
                </div>
                <div className="contact-item">
                  <MapPin size={18} className="contact-icon" />
                  <span>123 Fashion Street, Style City, SC 12345</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-column">
            <h3 className="footer-heading">
              <span className="heading-accent"></span>
              Quick Links
            </h3>
            <ul className="footer-links">
              {['About Us', 'Shop All', 'New Arrivals', 'Best Sellers'].map((link) => (
                <li key={link}>
                  <a href="/home">{link}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div className="footer-column">
            <h3 className="footer-heading">
              <span className="heading-accent"></span>
              Customer Service
            </h3>
            <ul className="footer-links">
              {[
                'Shipping Policy',
                'Returns & Exchange',
                'Track Order',
                'FAQ\'s',
                'Privacy Policy',
                'Terms of Service',
                'Contact Us'
              ].map((link) => (
                <li key={link}>
                  <a href="/customer-support">{link}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Payment */}
          <div className="footer-column" >
            <h3 className="footer-heading">
              <span className="heading-accent" ></span>
              Connect With Us
            </h3>
            <div className="social-links">
              {[
                { Icon: Facebook, className: 'social-facebook' },
                { Icon: Instagram, className: 'social-instagram' },
                { Icon: Twitter, className: 'social-twitter' },
                { Icon: Youtube, className: 'social-youtube' },
                { Icon: Linkedin, className: 'social-linkedin' }
              ].map(({ Icon, className }, index) => (
                <a key={index} href="#" className={`social-link ${className}`}>
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="copyright">
              © 2025 Kovai Stories. All rights reserved. Made with ❤️ for fashion lovers.
            </p>
            <div className="legal-links">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Cookies</a>
              <a href="#">Accessibility</a>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="scroll-top-btn"
        aria-label="Scroll to top"
      >
        ↑
      </button>
    </footer>
  );
};

export default Footer;