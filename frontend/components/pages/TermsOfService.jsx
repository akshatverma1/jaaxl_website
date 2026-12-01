"use client";
import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const schema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://jaqyi.com/terms-of-service#webpage",
  "url": "https://jaqyi.com/terms-of-service",
  "name": "Terms of Service — JAQYI",
  "isPartOf": { "@id": "https://jaqyi.com/#website" },
  "about": { "@id": "https://jaqyi.com/#organization" },
  "description": "Terms of Service for JAQYI — the conditions governing use of our website and products.",
  "inLanguage": "en-IN",
  "breadcrumb": {
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://jaqyi.com/" },
      { "@type": "ListItem", "position": 2, "name": "Terms of Service", "item": "https://jaqyi.com/terms-of-service" }
    ]
  }
};

const Section = ({ title, children }) => (
  <div className="legal-section">
    <h2 className="legal-h2">{title}</h2>
    {children}
  </div>
);

const TermsOfService = () => (
  <div className="legal-page">
    <Header />

    <main className="legal-main">
      <div className="legal-container">
        {/* Breadcrumb */}
        <nav className="svc-page-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span>/</span> <span>Terms of Service</span>
        </nav>

        <header className="legal-header">
          <h1 className="legal-title">Terms of Service</h1>
          <p className="legal-meta">
            <strong>JAQYI</strong> &nbsp;|&nbsp; Last updated: <time dateTime="2026-12-01">December 1, 2026</time>
          </p>
          <p className="legal-intro">
            Please read these Terms of Service ("Terms") carefully before using the website at{' '}
            <a href="https://jaqyi.com">jaqyi.com</a> or any software product made by JAQYI ("we", "us", "our").
            By accessing our website or using our products, you agree to be bound by these Terms.
          </p>
        </header>

        <Section title="1. Acceptance of Terms">
          <p>
            By using our website or products, you confirm that you are at least 18 years old, have the legal
            authority to enter into agreements, and agree to comply with these Terms. If you do not agree, please do not
            use our website or products.
          </p>
        </Section>

        <Section title="2. Our Products">
          <p>
            JAQYI is a software product company. We build and run our own software products, such as{' '}
            <Link href="/products/doott">Doott</Link>. Each product may publish its own terms, pricing and policies on
            its website; those apply in addition to these Terms, and take precedence where they differ.
          </p>
          <p>
            JAQYI no longer offers custom development services. Existing client engagements continue to be governed by
            the agreement signed for that engagement.
          </p>
        </Section>

        <Section title="3. Purchases &amp; Pricing">
          <ul className="legal-list">
            <li><strong>Prices:</strong> Product prices are shown on the relevant product page or checkout and include or exclude taxes as stated there.</li>
            <li><strong>Payment:</strong> Payments are processed by third-party payment providers (such as Razorpay). We do not store your full card or bank details.</li>
            <li><strong>Refunds &amp; billing questions:</strong> Refunds are handled according to the policy of the product you purchased. For any billing question, contact us at <a href="mailto:akshat@jaqyi.com">akshat@jaqyi.com</a>.</li>
          </ul>
        </Section>

        <Section title="4. Intellectual Property">
          <ul className="legal-list">
            <li><strong>Our software:</strong> JAQYI's products, website, code, designs and content remain the intellectual property of JAQYI. A purchase grants you a licence to use the product as described for that product; it does not transfer ownership.</li>
            <li><strong>Third-Party Libraries:</strong> Our software may include open-source libraries and third-party tools. Their use is governed by their respective licences.</li>
          </ul>
        </Section>

        <Section title="5. Acceptable Use of Products">
          <p>When using a JAQYI product, you agree to:</p>
          <ul className="legal-list">
            <li>Keep your account credentials secure and not share paid access with others unless the product allows it.</li>
            <li>Use any data you obtain through our products in compliance with applicable laws, including data protection and anti-spam laws.</li>
            <li>Not resell, republish or redistribute product data or access except where the product explicitly allows it.</li>
            <li>Not attempt to disrupt, reverse engineer or overload our systems.</li>
          </ul>
          <p>We may suspend access for accounts that breach these Terms.</p>
        </Section>

        <Section title="6. Availability &amp; Changes">
          <p>
            We work to keep our products available and accurate, but we do not guarantee uninterrupted service or that
            all data will be complete or error-free at all times. We may improve, change or retire features over time.
          </p>
        </Section>

        <Section title="7. Confidentiality">
          <p>
            We treat any non-public information you share with us (for example in support or partnership conversations)
            as confidential, and use it only to respond to you and improve our products.
          </p>
        </Section>

        <Section title="8. Limitation of Liability">
          <p>
            To the maximum extent permitted by law, JAQYI's total liability for any claim arising from our website or
            products shall not exceed the amount you paid us for the relevant product in the 3 months preceding the claim.
          </p>
          <p>
            We are not liable for any indirect, incidental, special, consequential, or punitive damages, including
            loss of profit, loss of data, or loss of business, even if advised of the possibility of such damages.
          </p>
        </Section>

        <Section title="9. Support">
          <p>
            For help with any JAQYI product, email <a href="mailto:akshat@jaqyi.com">akshat@jaqyi.com</a> or message
            us on WhatsApp at <a href="https://wa.me/919109621850">+91 9109621850</a>.
          </p>
        </Section>

        <Section title="10. Termination">
          <p>
            You may stop using our products at any time. We may suspend or terminate access if you breach these Terms
            and do not remedy the breach within 7 days of notice, or immediately in cases of abuse or unlawful use.
          </p>
        </Section>

        <Section title="11. Use of Website">
          <p>You agree not to use our website to:</p>
          <ul className="legal-list">
            <li>Transmit any unlawful, harmful, defamatory, or otherwise objectionable content.</li>
            <li>Attempt to gain unauthorised access to our systems or data.</li>
            <li>Use automated scraping or data extraction tools without our written permission.</li>
            <li>Violate any applicable local, national, or international laws or regulations.</li>
          </ul>
        </Section>

        <Section title="12. Governing Law">
          <p>
            These Terms are governed by the laws of India. Any disputes arising from these Terms or our products
            shall be subject to the exclusive jurisdiction of the courts in Indore, Madhya Pradesh, India.
            For international users, we will first attempt to resolve disputes through good-faith negotiation.
          </p>
        </Section>

        <Section title="13. Changes to These Terms">
          <p>
            We reserve the right to update these Terms at any time. Updated Terms will be posted on this page with
            a revised "Last updated" date. Your continued use of our website or products after such changes
            constitutes your acceptance of the revised Terms.
          </p>
        </Section>

        <Section title="14. Contact Us">
          <p>For questions about these Terms, please contact us:</p>
          <address className="legal-address">
            <strong>JAQYI</strong><br />
            Industrial Estate, Sector-C, Indore, Madhya Pradesh 452001, India<br />
            Email: <a href="mailto:akshat@jaqyi.com">akshat@jaqyi.com</a><br />
            Phone: <a href="tel:+919109621850">+91 9109621850</a>
          </address>
        </Section>

        <div className="legal-footer-nav">
          <Link href="/privacy-policy" className="legal-link">← Privacy Policy</Link>
          <Link href="/" className="legal-link">← Back to Home</Link>
        </div>
      </div>
    </main>

    <Footer />
  </div>
);

export default TermsOfService;
