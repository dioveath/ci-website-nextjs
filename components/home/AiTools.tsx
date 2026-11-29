'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

import Section from '../layout/Section';
import SectionHeading from '../layout/SectionHeading';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

const APPS = [
  { name: 'ChatGPT', logo: 'openai' },
  { name: 'Claude', logo: 'claude' },
  { name: 'Gemini', logo: 'gemini' },
  { name: 'Midjourney', logo: 'midjourney' },
  { name: 'DeepSeek', logo: 'deepseek' },
  { name: 'Sora', logo: 'sora' },
  { name: 'Kimi', logo: 'kimi' },
  { name: 'ElevenLabs', logo: 'elevenlabs' },
  { name: 'Grok', logo: 'grok' },
  { name: 'Kling', logo: 'kling' },
  { name: 'Qwen', logo: 'qwen' },
  { name: 'Suno', logo: 'suno' },
  { name: 'Mistral', logo: 'mistral' },
  { name: 'CapCut', logo: 'capcut' },
  { name: 'Meta AI', logo: 'meta' }
];

const TOOLS = [
  {
    name: 'ChatGPT',
    logo: 'openai',
    kind: 'Chat assistant',
    prompt: 'Write a short leave request to my manager for Monday and Tuesday next week.',
    reply:
      'Dear Mr. Shrestha,\nI would like to request leave on Monday and Tuesday next week for a family wedding. Sita has agreed to cover my work, and I will be reachable by phone.\nThank you for considering my request.\nAnita'
  },
  {
    name: 'Claude',
    logo: 'claude',
    kind: 'Chat assistant',
    prompt: 'Here is a 30-page loan agreement. What should I watch out for?',
    reply:
      'Three things stand out:\n• The interest rate is fixed for three years, then follows the bank’s base rate.\n• Paying the loan off early costs a 1% fee.\n• Two missed payments let the bank ask for the full amount.'
  },
  {
    name: 'Nano Banana',
    logo: 'nano-banana',
    kind: 'Image creation',
    prompt: 'Make a YouTube thumbnail for my momo recipe video, bright and easy to read on a phone.',
    reply: '✓ Made four thumbnail options at 1280×720\n✓ Steaming momos up close, with the title “Perfect Momo in 20 Minutes”\n✓ Checked the text stays readable at phone size'
  },
  {
    name: 'ElevenLabs',
    logo: 'elevenlabs',
    kind: 'Voice and dubbing',
    prompt: 'Turn this script into a Nepali voiceover in my own voice.',
    reply: '✓ Learned your voice from a one-minute sample\n✓ Recorded the three-minute script in Nepali\n✓ Exported an MP3, plus an English version for your second channel'
  },
  {
    name: 'Codex',
    logo: 'codex',
    kind: 'Coding agent',
    prompt: 'Add a contact form to my shop’s website that emails me new messages.',
    reply: '✓ Built the form and its styles\n✓ Sent new messages to your email, with a spam check\n✓ Opened a pull request for you to review'
  },
  {
    name: 'Claude Code',
    logo: 'claude-code',
    kind: 'Coding agent',
    prompt: 'Bookings show the wrong time for Nepal. Find the bug and fix it.',
    reply: '✓ Found it in booking.ts: times were shown in UTC\n✓ Switched to Nepal time, UTC+5:45\n✓ Added a test, and all 24 tests pass'
  },
  {
    name: 'Cursor',
    logo: 'cursor',
    kind: 'AI code editor',
    prompt: 'Explain this function, then give the variables clearer names.',
    reply: 'It adds 13% VAT to each item and returns the bill total.\n✓ Renamed x to price, q to quantity and t to total\n✓ Added an example of how to use it'
  },
  {
    name: 'Hermes Agent',
    logo: 'hermes-agent',
    kind: 'Self-improving agent',
    prompt: 'Every morning, check the dollar rate and message me if it goes above Rs 140.',
    reply: '✓ Scheduled a check every day at 9:00\n✓ Today it is Rs 137.20, so no alert\n✓ Saved this as a skill to reuse for other currencies'
  },
  {
    name: 'OpenClaw',
    logo: 'openclaw',
    kind: 'Agent on WhatsApp',
    prompt: 'Sort my inbox, answer the simple emails and tell me what needs me.',
    reply: '✓ Read 32 new emails\n✓ Answered 9 routine questions\n3 need you: a client invoice, a meeting change and a notice from the bank.'
  },
  {
    name: 'Computer use',
    logo: 'computer-use',
    kind: 'AI in your browser',
    prompt: 'Fill in this job application with the details from my CV.',
    reply: '✓ Opened the application form\n✓ Copied your name, education and work history from CV.pdf\nI stopped before submitting so you can check it.'
  }
];

const TILE = 'flex shrink-0 items-center justify-center rounded-xl bg-on-brand shadow-card ring-1 ring-foreground/10';
const THINKING = 45;
const READING = 420;

export default function AiTools() {
  const ref = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState(false);
  const [{ active, typed }, setScript] = useState({ active: 0, typed: 0 });
  const tool = TOOLS[active];
  const stage = [
    ...TOOLS.map((item) => ({ item, shown: Number.MAX_SAFE_INTEGER, ghost: true })),
    { item: tool, shown: motion ? typed : Number.MAX_SAFE_INTEGER, ghost: false }
  ];

  useEffect(() => {
    const node = ref.current;
    if (!node || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    setMotion(true);
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        timer = entry.isIntersecting
          ? window.setInterval(
              () =>
                setScript((script) => {
                  const { prompt, reply: answer } = TOOLS[script.active];
                  return script.typed > prompt.length + THINKING + answer.length + READING
                    ? { active: (script.active + 1) % TOOLS.length, typed: 0 }
                    : { active: script.active, typed: script.typed + 4 };
                }),
              50
            )
          : 0;
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <Section className="relative isolate overflow-hidden">
      <SectionHeading
        align="center"
        title="Make AI do the boring parts"
        description="Learn each tool by using it on real tasks: writing, images and video, building software and agents that work for you."
        className="reveal"
      />

      <div className="reveal mt-9 overflow-hidden py-3 mask-x-from-85% mask-x-to-100%">
        <div className="marquee flex w-max">
          {[APPS, APPS].map((apps, copy) => (
            <ul key={copy} aria-hidden={copy > 0} className="flex gap-4 pr-4">
              {apps.map((app) => (
                <li
                  key={app.name}
                  className="flex items-center gap-3 rounded-2xl bg-card py-2.5 pr-5 pl-2.5 text-card-foreground shadow-card ring-1 ring-foreground/10"
                >
                  <span className={cn(TILE, 'size-10')}>
                    <Image src={`/logos/${app.logo}.svg`} alt="" width={24} height={24} className="size-6" />
                  </span>
                  <span className="font-heading font-semibold whitespace-nowrap">{app.name}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div ref={ref} className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <div className="reveal flex flex-col gap-6 lg:col-span-5">
          <div
            role="tablist"
            aria-label="AI tools"
            className="-my-2 flex snap-x gap-3 overflow-x-auto py-2 sm:my-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:py-0"
          >
            {TOOLS.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                id={`ai-tool-${index}`}
                aria-selected={index === active}
                aria-controls="ai-tool-panel"
                onClick={() => setScript({ active: index, typed: 0 })}
                className={cn(
                  'flex shrink-0 snap-start items-center gap-3 rounded-2xl p-3 text-left ring-1 transition duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  index === active
                    ? 'bg-card shadow-deep ring-primary/40 motion-safe:-translate-y-0.5'
                    : 'ring-foreground/10 hover:bg-card hover:shadow-card'
                )}
              >
                <span className={cn(TILE, 'size-10')}>
                  <Image src={`/logos/${item.logo}.svg`} alt="" width={24} height={24} className="size-6" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold text-foreground">{item.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{item.kind}</span>
                </span>
              </button>
            ))}
          </div>
          <Button asChild size="xl" className="self-start">
            <Link href="/courses?category=ai">
              Browse AI courses
              <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="reveal relative lg:col-span-7">
          <div aria-hidden className="absolute -inset-8 -z-10 rounded-4xl bg-linear-to-br from-highlight/25 via-primary/15 to-transparent blur-3xl" />
          <div
            role="tabpanel"
            id="ai-tool-panel"
            aria-labelledby={`ai-tool-${active}`}
            className="brand-band overflow-hidden rounded-3xl shadow-deep ring-1 ring-on-brand/10"
          >
            <div className="flex items-center gap-3 border-b border-on-brand/10 px-5 py-3.5">
              <span className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-on-brand/20" />
                <span className="size-2.5 rounded-full bg-on-brand/20" />
                <span className="size-2.5 rounded-full bg-on-brand/20" />
              </span>
              <span className="truncate text-sm font-medium text-on-brand">
                {tool.name} <span className="text-on-brand-muted">· {tool.kind}</span>
              </span>
              <span className="ml-auto rounded-full bg-on-brand/10 px-2.5 py-0.5 text-xs text-on-brand-muted">Example</span>
            </div>

            <p className="sr-only">
              {tool.prompt} {tool.reply}
            </p>
            <div aria-hidden className="grid p-5 *:col-start-1 *:row-start-1 md:p-7">
              {stage.map(({ item, shown, ghost }) => (
                <div key={`${item.name}-${ghost}`} className={cn('flex flex-col gap-5', ghost && 'invisible')}>
                  <p className="ml-auto max-w-md rounded-2xl rounded-br-sm bg-highlight px-4 py-3 text-highlight-foreground shadow-glow">
                    {item.prompt.slice(0, shown)}
                  </p>
                  {shown > item.prompt.length ? (
                    <div className="flex items-start gap-3">
                      <span className={cn(TILE, 'size-9')}>
                        <Image src={`/logos/${item.logo}.svg`} alt="" width={20} height={20} className="size-5" />
                      </span>
                      <p className="max-w-lg rounded-2xl rounded-tl-sm bg-on-brand/10 px-4 py-3 whitespace-pre-line text-on-brand ring-1 ring-on-brand/10">
                        {item.reply.slice(0, Math.max(shown - item.prompt.length - THINKING, 0)) || (
                          <span className="flex gap-1 py-2">
                            <span className="size-1.5 rounded-full bg-on-brand motion-safe:animate-bounce" />
                            <span className="size-1.5 rounded-full bg-on-brand motion-safe:animate-bounce" />
                            <span className="size-1.5 rounded-full bg-on-brand motion-safe:animate-bounce" />
                          </span>
                        )}
                      </p>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
