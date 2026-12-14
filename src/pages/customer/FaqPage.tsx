import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import {
  ChevronDown,
  ChevronUp,
  Search,
  HelpCircle,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  CreditCard,
  Car,
  Navigation
} from 'lucide-react';

interface FaqItem {
  id: string;
  category: 'pricing' | 'fleet' | 'safety' | 'outstation';
  question: string;
  answer: string;
}

export const FaqPage: React.FC = () => {
  const { settings } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'pricing' | 'fleet' | 'safety' | 'outstation'>('all');
  const [openIds, setOpenIds] = useState<string[]>(['faq-1', 'faq-2']);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const faqs: FaqItem[] = [
    {
      id: 'faq-1',
      category: 'pricing',
      question: 'How is the outstation cab fare calculated?',
      answer:
        'Outstation fares are calculated purely on a per-kilometer basis. There is a standard minimum billing of 250 Km/day for Sedans & Hatchbacks (300 Km/day for Innova/SUVs). If your actual running distance exceeds the daily minimum limit, you simply pay the per-km rate for extra kilometers. Driver daily allowance (bata) covers meals and lodging for the driver.'
    },
    {
      id: 'faq-2',
      category: 'pricing',
      question: 'Are Toll Taxes, State Border Entry Permits, and Parking charges included?',
      answer:
        'Toll charges, state entry taxes (when crossing state lines like Gujarat into Rajasthan/Maharashtra), and airport/monument parking fees are paid directly as per actual toll slips/Fastag receipts. This ensures 100% transparency with zero hidden markups.'
    },
    {
      id: 'faq-3',
      category: 'pricing',
      question: 'Do I need to make a full advance payment to book a cab?',
      answer:
        'No advance payment is needed for regular bookings! You can book online or over WhatsApp. You pay 20% to the driver at pickup time and the remaining balance upon reaching your destination or completing the tour.'
    },
    {
      id: 'faq-4',
      category: 'fleet',
      question: 'Will the Air Conditioning (AC) stay turned on during hill station travel?',
      answer:
        'In steep hill climbing sections (such as the final uphill ascent of Mount Abu or Saputara ghats), the driver may temporarily turn off the AC to prevent engine overloading. As soon as flat mountain roads resume, the AC is turned back on. Everywhere else, AC remains 100% functional throughout the journey.'
    },
    {
      id: 'faq-5',
      category: 'fleet',
      question: 'How much luggage can fit into Sedan and SUV cabs?',
      answer:
        'A Sedan (Maruti Dzire) comfortably fits 3 medium trolley suitcases and 2 handbags in the boot. For large families with 4+ large suitcases or pilgrimage luggage, we recommend our Toyota Innova Crysta or Maruti Ertiga which are equipped with overhead luggage carriers.'
    },
    {
      id: 'faq-6',
      category: 'safety',
      question: 'Is it safe for women, families, and senior citizens to travel late at night?',
      answer:
        'Yes, passenger safety is our highest priority. All our chauffeurs are thoroughly background-verified with government ID checks and years of highway experience. Our dispatch office tracks vehicle progress, and our 24x7 control room is always reachable.'
    },
    {
      id: 'faq-7',
      category: 'safety',
      question: 'What happens if the vehicle has a mechanical breakdown during my trip?',
      answer:
        'In the rare event of a breakdown, our roadside assistance team coordinates with our nearby network garage to fix the issue or dispatches a replacement cab immediately to ensure your travel schedule is uninterrupted.'
    },
    {
      id: 'faq-8',
      category: 'outstation',
      question: 'Can we stop for refreshments, temple darshan, or photos along the highway?',
      answer:
        'Yes! When booking a dedicated cab with RAMDEV Tours & Travels, the vehicle is exclusively at your disposal. You have complete freedom to stop at hygienic highway dhabas, tea stalls, and scenic viewpoints.'
    },
    {
      id: 'faq-9',
      category: 'outstation',
      question: 'Do you offer customized multi-day pilgrimage tours (e.g. Somnath-Dwarka-Gir)?',
      answer:
        'Yes, we specialize in Saurashtra pilgrimage circuits, Statue of Unity day trips, and Rajasthan tour packages. You can customize the day-by-day itinerary with our reservation desk.'
    },
    {
      id: 'faq-10',
      category: 'pricing',
      question: 'What is your cancellation policy?',
      answer:
        'We have a zero-hassle cancellation policy. You can cancel or reschedule your ride free of charge up to 4 hours before the scheduled departure time.'
    }
  ];

  const filteredFaqs = faqs.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-pattern" style={{ padding: '3.5rem 0 3rem', backgroundColor: 'var(--secondary)' }}>
        <div className="container text-center">
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>
            Frequently Asked Questions
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '2.5rem', marginBottom: '0.75rem', fontWeight: 800 }}>
            Got Questions? We Have Answers.
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Everything you need to know about our per-km pricing, booking process, driver allowances, and trip policies.
          </p>

          {/* Search Bar */}
          <div style={{ maxWidth: '520px', margin: '1.75rem auto 0', position: 'relative' }}>
            <Search size={18} color="var(--primary)" style={{ position: 'absolute', left: '16px', top: '15px' }} />
            <input
              type="text"
              placeholder="Search questions (e.g. tolls, cancellation, AC, luggage)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.85rem 1rem 0.85rem 2.75rem',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                backgroundColor: '#FFFFFF',
                fontSize: '0.95rem',
                boxShadow: 'var(--shadow-md)',
                outline: 'none'
              }}
            />
          </div>
        </div>
      </section>

      {/* FAQs List Section */}
      <section className="section-padding">
        <div className="container" style={{ maxWidth: '1060px' }}>
          {/* Category Filter Pills */}
          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginBottom: '2.5rem'
            }}
          >
            {[
              { id: 'all', label: 'All Questions' },
              { id: 'pricing', label: 'Pricing & Billing' },
              { id: 'fleet', label: 'Vehicles & Comfort' },
              { id: 'safety', label: 'Safety & Drivers' },
              { id: 'outstation', label: 'Outstation Tours' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                style={{
                  padding: '0.5rem 1.15rem',
                  borderRadius: 'var(--radius-full)',
                  border: `1.5px solid ${activeCategory === cat.id ? 'var(--primary)' : 'var(--border-light)'}`,
                  backgroundColor: activeCategory === cat.id ? 'var(--primary)' : '#FFFFFF',
                  color: activeCategory === cat.id ? '#FFFFFF' : 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Accordion list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredFaqs.length === 0 ? (
              <div className="card text-center" style={{ padding: '3rem 2rem' }}>
                <HelpCircle size={40} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
                <h4 style={{ color: 'var(--secondary)', marginBottom: '0.5rem' }}>No matching questions found</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Have a specific question? Feel free to contact our 24x7 helpline or message us on WhatsApp.
                </p>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openIds.includes(faq.id);
                return (
                  <div
                    key={faq.id}
                    className="card"
                    style={{
                      padding: '1.25rem 1.5rem',
                      border: `1px solid ${isOpen ? 'var(--primary)' : 'var(--border-light)'}`,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div
                      onClick={() => toggleFaq(faq.id)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        gap: '1rem'
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1.05rem',
                          color: isOpen ? 'var(--primary)' : 'var(--secondary)',
                          margin: 0,
                          fontWeight: 600
                        }}
                      >
                        {faq.question}
                      </h3>
                      <div style={{ color: isOpen ? 'var(--primary)' : 'var(--text-muted)', flexShrink: 0 }}>
                        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>

                    {isOpen && (
                      <div
                        style={{
                          marginTop: '0.85rem',
                          paddingTop: '0.85rem',
                          borderTop: '1px solid var(--border-light)',
                          color: 'var(--text-muted)',
                          fontSize: '0.93rem',
                          lineHeight: 1.65
                        }}
                      >
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Help Banner */}
          <div
            className="card"
            style={{
              marginTop: '3.5rem',
              padding: '2rem',
              backgroundColor: 'var(--bg-main)',
              border: '2px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.5rem'
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', marginBottom: '0.35rem' }}>
                Still have a question?
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
                Our team is available 24/7 to provide instant itinerary advice and customized fare quotes.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent('Hello RAMDEV Travels, I have a question regarding outstation booking.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <MessageSquare size={16} /> WhatsApp Us
              </a>
              <a href={`tel:${settings.phonePrimary}`} className="btn btn-primary">
                <PhoneCall size={16} /> Call Now
              </a>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
