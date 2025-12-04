import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './nav';
import '../styles/CustomerSupport.css';
import API_BASE_URL from '../config/api';

const CustomerSupport = () => {
  const [activeTab, setActiveTab] = useState('help');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    orderNumber: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setContactForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      if (response.ok) {
        alert('Your message has been sent! We\'ll get back to you within 24 hours.');
        setContactForm({
          name: '',
          email: '',
          subject: '',
          message: '',
          orderNumber: ''
        });
      } else {
        alert('Failed to send message. Please try again.');
      }
    } catch (error) {
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const helpTopics = [
    {
      icon: '📦',
      title: 'Order Issues',
      description: 'Track orders, delivery issues, order cancellation',
      action: () => navigate('/my-orders')
    },
    {
      icon: '💰',
      title: 'Payment & Refunds',
      description: 'Payment methods, refund status, billing issues',
      action: () => setActiveTab('contact')
    },
    {
      icon: '🔄',
      title: 'Returns & Exchanges',
      description: 'Return policy, exchange process, return status',
      action: () => navigate('/faq')
    },
    {
      icon: '👤',
      title: 'Account Help',
      description: 'Login issues, account settings, profile updates',
      action: () => navigate('/my-profile')
    }
  ];

  const faqs = [
    {
      question: 'How long does delivery take?',
      answer: 'Standard delivery takes 3-5 business days. Express delivery is available for 1-2 days.'
    },
    {
      question: 'What is your return policy?',
      answer: 'We offer 30-day returns for most items. Items must be unused and in original packaging.'
    },
    {
      question: 'How can I track my order?',
      answer: 'You can track your order from the "My Orders" section in your account or using the tracking link sent via email.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, UPI, net banking, and cash on delivery.'
    }
  ];

  return (
    <>
      <Navbar />
      <div className="customer-support-container">
        <div className="support-header">
          <h1>🎧 Customer Support</h1>
          <p>We're here to help! Get quick answers or contact our support team.</p>
        </div>

        <div className="support-tabs">
          <button 
            className={`tab-btn ${activeTab === 'help' ? 'active' : ''}`}
            onClick={() => setActiveTab('help')}
          >
            📚 Help Center
          </button>
          <button 
            className={`tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
            onClick={() => setActiveTab('faq')}
          >
            ❓ FAQ
          </button>
          <button 
            className={`tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => setActiveTab('contact')}
          >
            📞 Contact Us
          </button>
        </div>

        <div className="support-content">
          {activeTab === 'help' && (
            <div className="help-center">
              <h2>How can we help you today?</h2>
              <div className="help-topics">
                {helpTopics.map((topic, index) => (
                  <div key={index} className="help-topic-card" onClick={topic.action}>
                    <div className="topic-icon">{topic.icon}</div>
                    <div className="topic-content">
                      <h3>{topic.title}</h3>
                      <p>{topic.description}</p>
                    </div>
                    <div className="topic-arrow">→</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="faq-section">
              <h2>Frequently Asked Questions</h2>
              <div className="faq-list">
                {faqs.map((faq, index) => (
                  <div key={index} className="faq-item">
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="contact-section">
              <div className="contact-info">
                <h2>Get in Touch</h2>
                <div className="contact-methods">
                  <div className="contact-method">
                    <div className="method-icon">📞</div>
                    <div className="method-details">
                      <h3>Phone Support</h3>
                      <p>+91 12345 67890</p>
                      <span>Mon-Sat, 9 AM - 6 PM</span>
                    </div>
                  </div>
                  <div className="contact-method">
                    <div className="method-icon">📧</div>
                    <div className="method-details">
                      <h3>Email Support</h3>
                      <p>kovaistories@gmail.com</p>
                      <span>Response within 24 hours</span>
                    </div>
                  </div>
                  <div className="contact-method">
                    <div className="method-icon">💬</div>
                    <div className="method-details">
                      <h3>Live Chat</h3>
                      <p>Chat with our team</p>
                      <span>Available 24/7</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="contact-form-section">
                <h3>Send us a message</h3>
                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-row">
                    <input
                      type="text"
                      name="name"
                      value={contactForm.name}
                      onChange={handleInputChange}
                      placeholder="Your Name"
                      required
                    />
                    <input
                      type="email"
                      name="email"
                      value={contactForm.email}
                      onChange={handleInputChange}
                      placeholder="Your Email"
                      required
                    />
                  </div>
                  <div className="form-row">
                    <input
                      type="text"
                      name="orderNumber"
                      value={contactForm.orderNumber}
                      onChange={handleInputChange}
                      placeholder="Order Number (Optional)"
                    />
                    <select
                      name="subject"
                      value={contactForm.subject}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Subject</option>
                      <option value="order-issue">Order Issue</option>
                      <option value="payment-issue">Payment Issue</option>
                      <option value="return-exchange">Return/Exchange</option>
                      <option value="account-help">Account Help</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <textarea
                    name="message"
                    value={contactForm.message}
                    onChange={handleInputChange}
                    placeholder="Describe your issue or question..."
                    rows="5"
                    required
                  />
                  <button 
                    type="submit" 
                    className="submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CustomerSupport;