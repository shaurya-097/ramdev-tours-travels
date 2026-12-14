import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { isValidIndianMobile, isValidEmail } from '../../utils/validators';
import { generateWhatsAppInquiryLink } from '../../services/whatsappService';
import {
  Phone,
  MessageSquare,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  HelpCircle,
  ExternalLink
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { settings, createInquiry, addToast } = useData();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Outstation Cab Inquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = (): boolean => {
    const err: { [key: string]: string } = {};
    if (!name.trim() || name.trim().length < 2) {
      err.name = 'Please enter your name (at least 2 characters)';
    }
    if (!phone.trim() || !isValidIndianMobile(phone)) {
      err.phone = 'Please enter a valid 10-digit mobile number';
    }
    if (email.trim() && !isValidEmail(email)) {
      err.email = 'Please enter a valid email address';
    }
    if (!message.trim() || message.trim().length < 5) {
      err.message = 'Please write your inquiry or travel requirement (at least 5 characters)';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await createInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
        status: 'new'
      });
      setIsSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      addToast('error', 'Failed to submit inquiry. Please try again or call us.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactCards = [
    {
      icon: <Phone size={24} color="var(--primary)" />,
      title: 'Call Us (24x7 Helpline)',
      details: [settings.phonePrimary || 'Contact number not configured', settings.phoneSecondary].filter(Boolean) as string[],
      actionText: 'Call Now',
      actionUrl: settings.phonePrimary ? `tel:${settings.phonePrimary}` : ''
    },
    {
      icon: <MessageSquare size={24} color="#10B981" />,
      title: 'WhatsApp Instant Chat',
      details: [settings.whatsappNumber ? `+${settings.whatsappNumber}` : 'WhatsApp not configured', 'Instant replies & fare quotes'],
      actionText: 'Open WhatsApp',
      actionUrl: settings.whatsappNumber ? generateWhatsAppInquiryLink(settings.whatsappNumber) : ''
    },
    {
      icon: <Mail size={24} color="var(--primary)" />,
      title: 'Email Address',
      details: [settings.email || 'Email not configured', 'For corporate invoices & quotes'],
      actionText: 'Send Email',
      actionUrl: settings.email ? `mailto:${settings.email}` : ''
    },
    {
      icon: <MapPin size={24} color="var(--primary)" />,
      title: 'Head Office Address',
      details: [settings.address || 'Address not configured'],
      actionText: 'View on Maps',
      actionUrl: settings.googleMapsUrl || ''
    }
  ];

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-pattern" style={{ padding: '3.5rem 0 3rem', backgroundColor: 'var(--secondary)' }}>
        <div className="container text-center">
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
            24x7 Customer Support Desk
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '2.5rem', marginBottom: '0.75rem', fontWeight: 800 }}>
            Contact RAMDEV Tours & Travels
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Have a question regarding routes, custom outstation packages, corporate leasing, or wedding cars? We are here round-the-clock.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-padding">
        <div className="container">
          {/* Quick Contact Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '3.5rem' }}>
            {contactCards.map((card, i) => (
              <div
                key={i}
                className="card"
                style={{
                  padding: '1.75rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid var(--border-light)'
                }}
              >
                <div>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-main)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1rem'
                    }}
                  >
                    {card.icon}
                  </div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
                    {card.title}
                  </h3>
                  {card.details.map((d, di) => (
                    <div key={di} style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>
                      {d}
                    </div>
                  ))}
                </div>

                {card.actionUrl && (
                  <a
                    href={card.actionUrl}
                    target={card.actionUrl.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    style={{
                      color: 'var(--primary)',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      marginTop: '1.25rem'
                    }}
                  >
                    {card.actionText} <ExternalLink size={14} />
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Form & Office Information */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2.5rem', alignItems: 'flex-start' }} className="contact-grid">
            
            {/* Inquiry Form */}
            <div className="card" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>
                Send Us a Message
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
                Fill out the form below and our customer relations manager will get in touch with you shortly.
              </p>

              {isSent ? (
                <div
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid var(--success)',
                    padding: '1.75rem',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center'
                  }}
                >
                  <CheckCircle2 size={40} color="var(--success)" style={{ margin: '0 auto 0.75rem' }} />
                  <h4 style={{ color: 'var(--secondary)', marginBottom: '0.5rem' }}>
                    Message Received Successfully!
                  </h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                    Thank you for reaching out. We will review your requirement and contact you soon.
                  </p>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setIsSent(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">
                        Your Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        className={`form-control ${errors.name ? 'error' : ''}`}
                        placeholder="e.g. Anand Trivedi"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      {errors.name && <span className="form-error">{errors.name}</span>}
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">
                        Phone Number <span className="required">*</span>
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        className={`form-control ${errors.phone ? 'error' : ''}`}
                        placeholder="10-digit mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      />
                      {errors.phone && <span className="form-error">{errors.phone}</span>}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Email Address (Optional)</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'error' : ''}`}
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Inquiry Type</label>
                      <select
                        className="form-control"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                      >
                        <option value="Outstation Cab Inquiry">Outstation Intercity Trip</option>
                        <option value="Local City Rental">Local Hourly Rental</option>
                        <option value="Pilgrimage Tour Package">Pilgrimage (Somnath/Dwarka/Udaipur)</option>
                        <option value="Corporate / Monthly Leasing">Corporate / Monthly Leasing</option>
                        <option value="Wedding / Event Fleet">Wedding / Event Fleet</option>
                        <option value="Other Query">Other Question</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Message / Travel Details <span className="required">*</span>
                    </label>
                    <textarea
                      rows={4}
                      className={`form-control ${errors.message ? 'error' : ''}`}
                      placeholder="Please mention dates, passenger count, pickup & drop cities, or any special requirements..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    {errors.message && <span className="form-error">{errors.message}</span>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {isSubmitting ? (
                      'Sending Message...'
                    ) : (
                      <>
                        <Send size={16} /> Send Inquiry
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Operating Hours & Google Map Box */}
            <div>
              <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} color="var(--primary)" /> Operating Hours & Booking Desk
                </h3>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                  Our reservation desk and emergency helpline operate <strong>24 hours a day, 7 days a week, 365 days a year</strong>. Even for 3:00 AM midnight flights or emergency hospital travels, we have drivers on standby.
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
                  <strong>Office Visiting Hours:</strong> 09:00 AM - 08:30 PM (Daily)
                </div>
              </div>

              {/* Map Preview Card */}
              <div className="card" style={{ padding: '1.75rem' }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={18} color="var(--primary)" /> Find Our Location
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
                  {settings.address}
                </p>

                <div
                  style={{
                    backgroundColor: '#1E293B',
                    height: '160px',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    padding: '1rem'
                  }}
                >
                  <MapPin size={32} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Ahmedabad Head Office</span>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: '0.75rem' }}
                  >
                    Get Driving Directions <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .contact-grid {
            grid-templateColumns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
