import { CalendarClock } from 'lucide-react';

import Calendar from './Calendar';
import MessageForm from '../content/MessageForm';
import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { businessPageFallback } from '../../lib/sanity/fallbacks';

const CHOICES = [
  { name: 'budget', legend: 'Budget', options: ['Under Rs 2 lakh', 'Rs 2–5 lakh', 'Rs 5–10 lakh', 'Over Rs 10 lakh', 'Not sure yet'] },
  { name: 'timeline', legend: 'When do you want to start?', options: ['This month', 'In 1–3 months', 'Just exploring'] }
];

export default function Booking({ booking, capacity }: Pick<typeof businessPageFallback, 'booking' | 'capacity'>) {
  return (
    <Section id="book" className="scroll-mt-16">
      <div className="reveal flex flex-col items-center gap-5">
        <SectionHeading align="center" title={booking.title} description={booking.description} />
        <p className="flex items-center gap-2 rounded-full bg-highlight/15 px-4 py-1.5 text-sm font-medium text-foreground ring-1 ring-highlight/40">
          <CalendarClock aria-hidden className="size-4 shrink-0" />
          {capacity}
        </p>
      </div>

      <div className="mt-14 grid items-start gap-8 lg:auto-cols-fr lg:grid-flow-col">
        {booking.link ? <Calendar link={booking.link} /> : null}

        <div className="reveal w-full max-w-3xl justify-self-center rounded-xl shadow-deep">
          <MessageForm title="Tell us about your business" prompt="What takes up most of your team's time?" submitLabel="Send details">
            <input type="hidden" name="topic" value="business" />

            <div className="flex flex-col gap-2">
              <Label htmlFor="company">Business name</Label>
              <Input id="company" name="company" autoComplete="organization" required />
            </div>

            {CHOICES.map((choice) => (
              <fieldset key={choice.name}>
                <legend className="mb-2.5 text-sm font-medium">{choice.legend}</legend>
                <div className="flex flex-wrap gap-2">
                  {choice.options.map((option) => (
                    <label
                      key={option}
                      className="cursor-pointer rounded-full px-3.5 py-1.5 text-sm ring-1 ring-foreground/15 transition not-has-checked:hover:bg-accent has-checked:bg-primary has-checked:text-primary-foreground has-checked:shadow-card has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                    >
                      <input type="radio" name={choice.name} value={option} required className="sr-only" />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </MessageForm>
        </div>
      </div>
    </Section>
  );
}
