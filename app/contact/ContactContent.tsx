import Image from 'next/image';
import { Mail, Phone } from 'lucide-react';

import MessageForm from '../../components/content/MessageForm';
import { Card, CardContent } from '../../components/ui/card';
import { contactPageFallback } from '../../lib/sanity/fallbacks';

export default function ContactContent({ page }: { page: typeof contactPageFallback }) {
  const contact = page.contact ?? {};

  const details = [
    { Icon: Phone, label: 'Call us', value: contact.phone, href: `tel:${contact.phone?.replace(/[^+\d]/g, '')}` },
    { Icon: Mail, label: 'Email us', value: contact.email, href: `mailto:${contact.email}` }
  ].filter((detail) => detail.value);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-5 lg:gap-10">
      <MessageForm title="Send us a message" prompt="Message" submitLabel="Send message" className="lg:col-span-3" />

      <div className="flex flex-col gap-4 lg:col-span-2">
        {page.image ? (
          <div className="relative aspect-3/2 overflow-hidden rounded-3xl shadow-deep ring-1 ring-foreground/10">
            <Image src={page.image} alt="" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
          </div>
        ) : null}
        <ul className="flex flex-col gap-4">
          {details.map(({ Icon, label, value, href }) => (
            <li key={label}>
              <Card interactive>
                <a href={href} className="group">
                  <CardContent>
                    <span className="flex items-center gap-4">
                      <span aria-hidden className="brand-band flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-deep">
                        <Icon className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-sm text-muted-foreground">{label}</span>
                        <span className="truncate text-lg font-semibold text-card-foreground transition-colors group-hover:text-primary">
                          {value}
                        </span>
                      </span>
                    </span>
                  </CardContent>
                </a>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
