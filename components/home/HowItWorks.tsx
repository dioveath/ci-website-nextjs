import { BookOpen, MonitorPlay, UserPlus } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';

/*
 * Three steps, and each one describes something the site does today. Keep it
 * that way: a step that promises a feature still being built is worse than a
 * shorter list.
 */
const STEPS = [
  {
    icon: BookOpen,
    title: 'Pick a course',
    body: 'Browse the catalogue and choose the course and level that match where you are now.'
  },
  {
    icon: UserPlus,
    title: 'Sign in and enrol',
    body: 'Sign in with your Google account and enrol from the course page. There are no forms to fill in.'
  },
  {
    icon: MonitorPlay,
    title: 'Learn at your own pace',
    body: 'Work through the lessons on your own schedule, from a phone, tablet or computer.'
  }
];

export default function HowItWorks() {
  return (
    <Section>
      <SectionHeading
        align="center"
        eyebrow="How it works"
        title="From sign-up to your first lesson"
        description="No timetable and no classroom. Three steps and you are learning."
        className="reveal"
      />

      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((step, index) => (
          <li key={step.title} className="reveal relative flex flex-col gap-4">
            {/* The connector to the next step; only where the steps sit in a row. */}
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden
                className="absolute top-7 right-0 left-20 hidden border-t-2 border-dashed md:block"
              />
            ) : null}

            <div className="flex items-center gap-4">
              <span
                aria-hidden
                className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card"
              >
                <step.icon className="size-6" />
              </span>
              <span className="bg-background pr-3 font-heading text-sm font-semibold tracking-widest text-primary uppercase md:relative">
                Step {index + 1}
              </span>
            </div>

            <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
            <p className="text-base text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
