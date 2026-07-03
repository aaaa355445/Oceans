import LegalPage, { type LegalSection } from "@/components/LegalPage";

const sections: LegalSection[] = [
  {
    title: "1. One-time fee",
    body: [
      "Membership of Oceans requires a one-time fee of ₹20,000, operated by Enigmee Ventures. This fee is collected at the time of application to hold your place while your application is reviewed.",
    ],
  },
  {
    title: "2. Refunds for declined applications",
    body: [
      "If your application is not approved during verification, your one-time fee will be refunded in full.",
    ],
  },
  {
    title: "3. After admission",
    body: [
      "Once your application has been approved and you have been granted access to the community, the one-time fee is non-refundable.",
    ],
  },
  {
    title: "4. Removal for cause",
    body: [
      "If a member is removed for conduct that violates our Terms and Conditions, the fee is not refundable.",
    ],
  },
  {
    title: "5. How refunds are processed",
    body: [
      "Eligible refunds are made to the original payment method through our payment provider. Refunds are typically processed within 7–10 business days, though the exact timing may depend on your bank or card issuer.",
    ],
  },
  {
    title: "6. How to request a refund or get help",
    body: [
      "If you believe you are entitled to a refund or have any questions about a payment, please contact us through our Contact page and we will assist you.",
    ],
  },
];

export default function RefundPolicy() {
  return (
    <LegalPage
      eyebrow="Refund Policy"
      title="Refund Policy"
      lastUpdated="26 June 2026"
      intro="This Refund Policy explains when the Oceans one-time fee, operated by Enigmee Ventures, is refundable."
      sections={sections}
      testId="page-refund-policy"
    />
  );
}
