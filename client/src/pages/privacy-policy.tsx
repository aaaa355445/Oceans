import LegalPage, { type LegalSection } from "@/components/LegalPage";

const sections: LegalSection[] = [
  {
    title: "1. Who we are",
    body: [
      "Oceans is operated by Enigmee Ventures (\"we\", \"us\", \"our\"). This Privacy Policy explains what information we collect when you apply for or use the Oceans community, how we use it, and the choices you have.",
    ],
  },
  {
    title: "2. Information we collect",
    body: [
      "When you submit an application, we collect the details you provide: your name, email address, WhatsApp/phone number, LinkedIn profile, firm or fund, and your reason for joining.",
      "When you make a payment, your transaction is processed by our third-party payment provider. We do not store your full card or banking details on our servers; we receive only confirmation of payment and limited transaction information.",
      "We also collect basic technical information automatically, such as your IP address and browser type, and we use a session cookie to keep you signed in.",
    ],
  },
  {
    title: "3. How we use your information",
    body: [
      "We use your information to review and verify your application, to communicate with you about your application and membership, to process payments and refunds, to provide and maintain access to the community, and to comply with our legal obligations.",
    ],
  },
  {
    title: "4. How we share your information",
    body: [
      "We do not sell your personal information. We share it only with service providers who help us operate Oceans — such as our payment provider, hosting provider, and email or messaging tools — and only to the extent needed to provide those services.",
      "We may also disclose information where required by law or to protect our legal rights.",
    ],
  },
  {
    title: "5. Data retention",
    body: [
      "We retain your information for as long as your application or membership is active, and afterwards only as long as necessary for legitimate business or legal purposes.",
    ],
  },
  {
    title: "6. Security",
    body: [
      "We take reasonable technical and organisational measures to protect your information. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    title: "7. Your rights",
    body: [
      "You may request access to the personal information we hold about you, ask us to correct it, or request its deletion, subject to any legal obligations we have to retain it. To make a request, please contact us.",
    ],
  },
  {
    title: "8. Cookies",
    body: [
      "We use a small number of cookies that are necessary for the website to function, including keeping you signed in. We do not use cookies for advertising.",
    ],
  },
  {
    title: "9. Changes to this policy",
    body: [
      "We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated date.",
    ],
  },
  {
    title: "10. Contact",
    body: [
      "If you have any questions about this Privacy Policy or how we handle your information, please contact us through our Contact page.",
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      eyebrow="Privacy Policy"
      title="Privacy Policy"
      lastUpdated="26 June 2026"
      intro="This Privacy Policy describes how Enigmee Ventures collects, uses, and protects your information in connection with the Oceans community."
      sections={sections}
      testId="page-privacy-policy"
    />
  );
}
