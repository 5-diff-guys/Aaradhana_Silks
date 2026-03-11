import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter, Youtube } from "lucide-react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">
          {/* Brand */}
          <div className="footer-col brand-col">
            <Link to="/" className="footer-logo">
              <span className="logo-text">Kovai Stories</span><span className="logo-dot">✦</span>
            </Link>
            <p className="footer-tagline">
              Media | Marketing | Merchandise<br />
              Every noun tells a story💫<br />
              We make brands unstoppable🌪<br />
              Build, Connect, Deliver.💬
            </p>
            <div className="footer-contact">
              <div className="fc-item">
                <Phone size={14} />
                <span>+91 73588 05222</span>
              </div>
              <div className="fc-item">
                <Mail size={14} />
                <span>kovaistories@gmail.com</span>
              </div>
              <div className="fc-item">
                <MapPin size={14} />
                <span>2nd Floor, Heaven Radha Krishna Enclave, 1741, Coimbatore, Tamil Nadu - 641045</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-col-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">About Us</Link></li>
              <li><Link to="/home">Shop All</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="footer-col">
            <h4 className="footer-col-title">Customer Care</h4>
            <ul className="footer-links">
              <li><a href="/customer-support">Shipping Policy</a></li>
              <li><a href="/customer-support">Returns & Exchange</a></li>
              <li><a href="/customer-support">Track Order</a></li>
              <li><a href="/customer-support">FAQ's</a></li>
              <li><Link to="/customer-support">Contact Us</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div className="footer-col">
            <h4 className="footer-col-title">Follow Us</h4>
            <div className="footer-socials">
              <a href="https://www.instagram.com/kovaistoriesofficial/" target="_blank" rel="noopener noreferrer" className="social-icon">
                <Instagram size={18} />
              </a>
              <a href="#" className="social-icon"><Facebook size={18} /></a>
              <a href="#" className="social-icon"><Twitter size={18} /></a>
              <a href="#" className="social-icon"><Youtube size={18} /></a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© 2025 Kovai Stories. All rights reserved. Made with ❤️ for fashion lovers.</p>
          <div className="footer-legal">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>

      <button
        className="scroll-top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
      >↑</button>
    </footer>
  );
}
