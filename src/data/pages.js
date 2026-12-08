'use strict';
// Page registry: URL, view file, SEO defaults and structured data for every public page.
// Structured data (JSON-LD) uses {{SITE}} which is replaced with SITE_URL at render time.

const PAGES = [
  {
    key: "index.html",
    view: "index",
    url: "/",
    label: "Home page",
    nav: "home",
    title: "Doctor at Home Delhi | 24x7 doctor consults and home visits",
    description: "24x7 phone consultations and doctor home visits in selected areas of Delhi NCR. Call +91 70154 01570.",
    editable: true,
    jsonld: ["{\"@context\": \"https://schema.org\", \"@graph\": [{\"@type\": [\"MedicalBusiness\", \"LocalBusiness\"], \"@id\": \"{{SITE}}/#business\", \"name\": \"Doctor at Home Delhi\", \"url\": \"{{SITE}}/\", \"logo\": {\"@type\": \"ImageObject\", \"url\": \"{{SITE}}/logo-512.png\", \"width\": 512, \"height\": 512}, \"image\": \"{{SITE}}/og-image.png\", \"description\": \"24x7 phone consultations and doctor home visits in selected areas of Delhi NCR.\", \"telephone\": \"+917015401570\", \"email\": \"Safdarjungdoctorathome@gmail.com\", \"priceRange\": \"₹1,299\", \"areaServed\": {\"@type\": \"AdministrativeArea\", \"name\": \"Delhi NCR\"}, \"openingHoursSpecification\": {\"@type\": \"OpeningHoursSpecification\", \"dayOfWeek\": [\"Monday\", \"Tuesday\", \"Wednesday\", \"Thursday\", \"Friday\", \"Saturday\", \"Sunday\"], \"opens\": \"00:00\", \"closes\": \"23:59\"}, \"contactPoint\": {\"@type\": \"ContactPoint\", \"telephone\": \"+917015401570\", \"contactType\": \"customer service\", \"areaServed\": \"IN\"}}, {\"@type\": \"WebSite\", \"@id\": \"{{SITE}}/#website\", \"url\": \"{{SITE}}/\", \"name\": \"Doctor at Home Delhi\", \"inLanguage\": \"en-IN\", \"publisher\": {\"@id\": \"{{SITE}}/#business\"}}]}"],
  },
  {
    key: "how-it-works.html",
    view: "how-it-works",
    url: "/how-it-works.html",
    label: "How it works page",
    nav: "how",
    title: "How it works | Doctor at Home Delhi",
    description: "How a doctor call or home visit works with Doctor at Home Delhi, the health concerns we visit for, and the areas we cover.",
    editable: true,
    jsonld: ["{\"@context\": \"https://schema.org\", \"@type\": \"BreadcrumbList\", \"itemListElement\": [{\"@type\": \"ListItem\", \"position\": 1, \"name\": \"Home\", \"item\": \"{{SITE}}/\"}, {\"@type\": \"ListItem\", \"position\": 2, \"name\": \"How it works\", \"item\": \"{{SITE}}/how-it-works.html\"}]}"],
  },
  {
    key: "book-visit.html",
    view: "book-visit",
    url: "/book-visit.html",
    label: "Book & FAQs page",
    nav: "book",
    title: "Book a home visit & FAQs | Doctor at Home Delhi",
    description: "Request a doctor home visit in Delhi NCR, read patient reviews, answers to common questions, and our terms.",
    editable: true,
    jsonld: ["{\"@context\": \"https://schema.org\", \"@type\": \"BreadcrumbList\", \"itemListElement\": [{\"@type\": \"ListItem\", \"position\": 1, \"name\": \"Home\", \"item\": \"{{SITE}}/\"}, {\"@type\": \"ListItem\", \"position\": 2, \"name\": \"Book a home visit & FAQs\", \"item\": \"{{SITE}}/book-visit.html\"}]}"],
  },
  {
    key: "about.html",
    view: "about",
    url: "/about.html",
    label: "About us page",
    nav: "about",
    title: "About us | Doctor at Home Delhi",
    description: "Who we are and how Doctor at Home Delhi brings a doctor to your home: phone advice, home visits and follow-up in selected areas of Delhi NCR.",
    editable: true,
    jsonld: [],
  },
  {
    key: "privacy.html",
    view: "privacy",
    url: "/privacy.html",
    label: "Privacy policy page",
    nav: "privacy",
    title: "Privacy policy | Doctor at Home Delhi",
    description: "How Doctor at Home Delhi collects, uses and protects your personal and health information.",
    editable: true,
    jsonld: [],
  },
  {
    key: "terms.html",
    view: "terms",
    url: "/terms.html",
    label: "Terms and conditions page",
    nav: "terms",
    title: "Terms and conditions | Doctor at Home Delhi",
    description: "The terms that apply when you use the Doctor at Home Delhi website or book a call, a home visit or a follow-up.",
    editable: true,
    jsonld: [],
  },
];

const byKey = Object.fromEntries(PAGES.map((p) => [p.key, p]));
const byUrl = Object.fromEntries(PAGES.map((p) => [p.url, p]));
module.exports = { PAGES, byKey, byUrl };
