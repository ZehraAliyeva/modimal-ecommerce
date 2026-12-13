import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const FAQ_ITEMS = [
  {
    q: 'How do I find my right size at Modimal?',
    a: 'Each product page includes fit details and measurements. We recommend checking your usual size or comparing with our size guide before placing an order.',
  },
  {
    q: 'What materials does Modimal use?',
    a: 'We prioritize natural, organic, and responsibly sourced fabrics such as linen, organic cotton, and traceable blends crafted for everyday durability.',
  },
  {
    q: 'When is shipping free?',
    a: 'Standard shipping is free on orders over $100. Orders below $100 show exact shipping options at checkout.',
  },
  {
    q: 'Can I return or exchange an item?',
    a: 'Unused items with original tags can be returned or exchanged within the return window. Visit our Contact or Shipping page for assistance.',
  },
  {
    q: 'How do I view or remove saved items in Favorites?',
    a: 'Click the heart icon on any product card to save or remove it, or open My Favorites from the header to manage your saved items.',
  },
];

function Faqs() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div data-page="faqs">
      <div className="bundles-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>FAQs</span>
      </div>

      <h1 className="bundles-title">Frequently Asked Questions</h1>

      <div className="faq-list">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="faq-question"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              >
                <span>{item.q}</span>
                <span>{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && <p className="faq-answer">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Faqs;