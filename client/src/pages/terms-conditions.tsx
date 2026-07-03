import LegalPage, { type LegalSection } from "@/components/LegalPage";

const sections: LegalSection[] = [
  {
    title: "1. About these terms",
    body: [
      "These Terms and Conditions govern your use of the Oceans website and community, operated by Enigmee Ventures (\"we\", \"us\", \"our\"). By applying for membership or using our website, you agree to these terms.",
    ],
  },
  {
    title: "2. The community",
    body: [
      "Oceans is an invite-only community for venture capital and private equity investors. Membership is granted at our discretion following an application and verification process.",
    ],
  },
  {
    title: "3. Eligibility",
    body: [
      "Membership is intended for active investors. You are responsible for ensuring that the information you provide in your application is accurate and complete. We may decline or revoke membership if information is found to be inaccurate.",
    ],
  },
  {
    title: "4. Applications and verification",
    body: [
      "All applications are reviewed and verified. We reserve the right to accept or decline any application at our discretion. Submitting an application or making a payment does not guarantee admission.",
    ],
  },
  {
    title: "5. Fees and payment",
    body: [
      "Membership requires a one-time fee of ₹20,000. Payment is collected at the time of application and is processed by our third-party payment provider. The fee is described further in our Refund Policy.",
    ],
  },
  {
    title: "6. No guarantee of outcomes",
    body: [
      "Oceans provides access to a community and network. We do not promise any specific business outcome, introduction, deal, or result. Nothing shared within the community constitutes investment, legal, tax, or financial advice.",
    ],
  },
  {
    title: "7. Member conduct",
    body: [
      "Members are expected to act in good faith and treat one another with respect. We may remove any member for conduct that harms the community, including spam, harassment, misrepresentation, or sharing private community content without consent.",
    ],
  },
  {
    title: "8. Confidentiality",
    body: [
      "Information and discussions shared within the community are confidential. You agree not to share, publish, or distribute private community content outside the group without consent.",
    ],
  },
  {
    title: "9. Intellectual property",
    body: [
      "The Oceans website, branding, and content are owned by Enigmee Ventures and may not be copied or reused without permission.",
    ],
  },
  {
    title: "10. Limitation of liability",
    body: [
      "To the extent permitted by law, Enigmee Ventures is not liable for any indirect or consequential loss arising from your use of the website or community. Our total liability is limited to the amount you have paid to us.",
    ],
  },
  {
    title: "11. Governing law",
    body: [
      "These terms are governed by the laws of India, and any disputes will be subject to the jurisdiction of the courts of India.",
    ],
  },
  {
    title: "12. Changes and contact",
    body: [
      "We may update these terms from time to time. Continued use of the website or community after an update constitutes acceptance of the revised terms. If you have any questions, please contact us through our Contact page.",
    ],
  },
];

export default function TermsConditions() {
  return (
    <LegalPage
      eyebrow="Terms & Conditions"
      title="Terms & Conditions"
      lastUpdated="26 June 2026"
      intro="These Terms and Conditions set out the basis on which Enigmee Ventures provides the Oceans website and community. Please read them carefully."
      sections={sections}
      testId="page-terms-conditions"
    />
  );
}
