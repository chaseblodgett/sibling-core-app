// Copy: docs/MARKETING_COPY.md §5, in order.

export interface FaqLink {
  text: string;
  href: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  // `text` must be a substring of `answer`; Faq.tsx splits on it to insert the link.
  link?: FaqLink;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Is it free?",
    answer: "Yes. Caretree is free to use, with no credit card required and no paid tier today.",
  },
  {
    question: "Does my parent need an account?",
    answer:
      "No. A parent is a profile your family keeps: their name, key info, tasks, and documents. They never need an email or a password to be part of it.",
  },
  {
    question: "What about privacy for medical info?",
    answer:
      "Covered above, under Privacy & trust: documents are private to your family, and nothing is ever posted publicly.",
    link: { text: "Privacy & trust", href: "#privacy" },
  },
  {
    question: "Can my spouse see it but not edit?",
    answer:
      "Yes, with the viewer role. They join the same way anyone does, with your invite code, and then an owner switches their role to viewer from the Family page. After that, they can see every task, expense, and document, but Caretree blocks them from changing any of it.",
  },
  {
    question: "Can I export my data?",
    answer: "Yes. Export your family's tasks and expenses as a CSV any time, from the Expenses and Tasks pages.",
  },
  {
    question: "What if a sibling won't use it?",
    answer:
      "Caretree still works if it's just you keeping track, not the whole family signed up on day one. When someone's ready, joining takes one invite code.",
  },
  {
    question: "Is this a medical record?",
    answer:
      "No. The emergency card is a quick reference: allergies, medications, who to call. Keep using your parent's actual doctors and medical records the way you do today.",
  },
  {
    question: "Does it work on my phone?",
    answer:
      "Yes. Caretree is a responsive web app, so it works right in your phone's browser. A dedicated installable app isn't here yet.",
  },
];

/**
 * FAQPage structured data for the eight questions above. Every `<` is
 * written as `\u003c`, so an answer can't close the script tag early.
 */
export function faqJsonLd(): string {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}
