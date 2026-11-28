import { BookOpen, MonitorPlay, UserPlus } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';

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

      <div className="relative mt-12">
        <svg
          aria-hidden
          className="absolute inset-x-0 top-10 hidden h-10 w-full md:block"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M2 30 C 25 5, 75 35, 98 10"
            pathLength={1}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            className="draw stroke-primary/40"
          />
        </svg>

        <ol className="relative grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="reveal group relative flex flex-col gap-4 rounded-2xl bg-card p-6 shadow-card ring-1 ring-foreground/10 transition-transform duration-300 motion-safe:hover:-translate-y-1 md:p-8"
            >
              <span
                aria-hidden
                className="absolute top-5 right-6 font-heading text-5xl font-semibold text-primary/15 transition-colors duration-300 group-hover:text-highlight"
              >
                0{index + 1}
              </span>
              <span
                aria-hidden
                className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card transition-all duration-300 group-hover:rotate-6 group-hover:bg-highlight group-hover:text-highlight-foreground"
              >
                <step.icon className="size-6" />
              </span>
              <h3 className="text-xl font-semibold text-card-foreground">{step.title}</h3>
              <p className="text-base text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
