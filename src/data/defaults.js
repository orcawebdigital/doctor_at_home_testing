'use strict';
/** Built-in content. Anything the admin saves overrides these. */

const DEFAULT_SETTINGS = {
  phoneDisp: '+91 70154 01570',
  phone: '917015401570',
  fee: '₹1,299',
  notify_email: '',
};

const DEFAULT_THEME = { red: '#e11d2a', navy: '#0b1d4d', green: '#1f5fd1', lime: '#4aa8f5' };

// answers may contain trusted HTML here (the 112 link)
const DEFAULT_FAQS = [
  ['How do I book?', 'Call or message us on WhatsApp, or fill in the request slip on this page and send the message it prepares. No app or login is needed.'],
  ['Who will see me?', 'We assign a doctor based on your concern and your area. Their name is shared when the visit is confirmed.'],
  ['How soon can a doctor come?', 'It depends on your area, the time of day and which doctors are free. We give you an estimate when you call.'],
  ['Which areas do you cover?', 'Selected areas of Delhi NCR to begin with. Share your locality and PIN code and we will tell you if we can visit.'],
  ['What does it cost?', 'The fee is ₹1,299. We confirm it before the booking is accepted, and tell you first about any extra charge.'],
  ['Can I call you in an emergency?', 'Yes, call us any time and a doctor will guide you. But if life is at risk, such as chest pain, difficulty breathing, heavy bleeding, a seizure or loss of consciousness, call <a class="e112" href="tel:112">112</a> first or go to the nearest hospital, because an ambulance and a hospital can help faster than a home visit.'],
];

const MARQUEE = [
  ['Phone consult', 'Home visit', 'Open 24x7', 'Delhi NCR'],
  ['Fee ₹1,299', 'No app, no login', 'Call or WhatsApp', 'Doctor at your door'],
];

const SECTION_LABELS = {
  pre: 'Loading screen (first visit only)',
  nav: 'Top menu',
  mm: 'Mobile menu',
  top: 'Page top',
  reach: 'Ways to reach a doctor',
  care: 'Professional care',
  doctors: 'Our doctors',
  request: 'Request slip',
  how: 'How a visit works',
  areas: 'Areas we cover',
  reviews: 'Patient reviews',
  faq: 'FAQs',
  footer: 'Footer',
  bar: 'Mobile bottom bar',
  wpop: 'Welcome popup',
};

module.exports = { DEFAULT_SETTINGS, DEFAULT_THEME, DEFAULT_FAQS, MARQUEE, SECTION_LABELS };
