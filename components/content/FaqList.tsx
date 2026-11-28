import { Plus } from 'lucide-react';

import type { Faq } from '@/types/courses';

export default function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="flex flex-col gap-3">
      {faqs.map((faq) => (
        <details
          key={faq.question}
          className="group rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 open:shadow-card"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            {faq.question}
            <Plus
              aria-hidden
              className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45"
            />
          </summary>
          <p className="px-5 pb-5 text-base text-muted-foreground">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
