import { useState } from 'react';
import { Mail, MapPin, Clock, Send, HelpCircle, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { useToast } from '../context/ToastContext';

const FAQS = [
  {
    q: 'Is SkillBridge free to use?',
    a: 'Yes! SkillBridge is built around peer-to-peer knowledge exchange—no subscriptions or paid courses required.',
  },
  {
    q: 'How are compatibility scores calculated?',
    a: 'Scores combine mutual match bonus (40 pts), learning goal coverage (40 pts), proficiency alignment (10 pts), and shared availability (10 pts).',
  },
  {
    q: 'When can I leave a review for a partner?',
    a: 'Reviews unlock only after an accepted exchange request is marked as completed, and duplicates are blocked automatically.',
  },
];

const ContactPage = () => {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || form.message.trim().length < 10) {
      toast.error('Please enter your name and a message of at least 10 characters.');
      return;
    }
    setSubmitted(true);
    toast.success('Thanks for reaching out! Your message preview has been recorded locally.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div>
      <PublicNavbar />

      <section className="page-hero-banner">
        <div className="container">
          <span className="badge badge-navy mb-3">
            <Mail size={14} /> Contact SkillBridge
          </span>
          <h1>We&apos;d Love to Hear From You</h1>
          <p>
            Have a question about skill matching, account support, or feedback on the platform? Send us a message below.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="dashboard-grid" style={{ gridTemplateColumns: '0.9fr 1.1fr', alignItems: 'start' }}>
            {/* Info Column */}
            <div className="flex-col gap-4">
              <div className="card">
                <h2 className="card-title mb-4">Support Details</h2>
                <div className="flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <div className="stat-icon" style={{ width: 42, height: 42 }}>
                      <Mail size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Email</div>
                      <div className="text-sm text-secondary">support@skillbridge.dev</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="stat-icon" style={{ width: 42, height: 42 }}>
                      <MapPin size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Community Hub</div>
                      <div className="text-sm text-secondary">Bengaluru, India · Global Online</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="stat-icon" style={{ width: 42, height: 42 }}>
                      <Clock size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">Response Time</div>
                      <div className="text-sm text-secondary">Typically within 24–48 hours</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center gap-2 mb-3">
                  <HelpCircle size={18} color="#223A5E" />
                  <h3 className="card-title">Quick Answers</h3>
                </div>
                <div className="flex-col gap-3">
                  {FAQS.map((item) => (
                    <div key={item.q} style={{ borderTop: '1px solid var(--pale-blue)', paddingTop: '0.75rem' }}>
                      <div className="text-sm font-bold mb-1">{item.q}</div>
                      <p className="text-xs text-secondary">{item.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="card" style={{ padding: '2rem' }}>
              <h2 className="card-title mb-2">Send a Message</h2>
              <p className="text-sm text-muted mb-4">
                Note: Live email delivery (SMTP) is not enabled in this assessment build; submitting validates the form in the browser.
              </p>

              {submitted && (
                <div className="alert alert-success">
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    Thank you! Your inquiry has passed validation and been acknowledged locally.
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subject *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="How can we help?"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: 130 }}
                    placeholder="Share details about your question or feedback..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full">
                  <Send size={16} /> Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default ContactPage;
