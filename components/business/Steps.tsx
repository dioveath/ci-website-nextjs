import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { businessPageFallback } from '../../lib/sanity/fallbacks';

export default function Steps({ steps }: { steps: typeof businessPageFallback.steps }) {
  if (!steps.length) return null;

  return (
    <Section className="aurora relative isolate overflow-hidden">
      <SectionHeading
        align="center"
        title="How we work"
        description="From the first call to the day your team runs it on its own."
        className="reveal"
      />

      <ol className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8 md:before:absolute md:before:inset-x-1/6 md:before:top-6 md:before:h-0.5 md:before:rounded-full md:before:bg-linear-to-r md:before:from-primary md:before:via-highlight md:before:to-primary">
        {steps.map((step, index) => (
          <li key={step.title} className="reveal relative flex flex-col items-center gap-4 text-center">
            <span className="brand-band flex size-12 items-center justify-center rounded-2xl font-heading text-lg font-semibold shadow-deep ring-4 ring-background">
              0{index + 1}
            </span>
            <h3 className="text-2xl font-semibold text-foreground">{step.title}</h3>
            <p className="max-w-xs text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
