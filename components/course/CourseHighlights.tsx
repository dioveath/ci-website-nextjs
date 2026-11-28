import { Award, Infinity as InfinityIcon, Wallet, type LucideIcon } from 'lucide-react';

const HIGHLIGHTS: Array<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: InfinityIcon,
    title: 'Learn at your own pace',
    body: 'No class times. Lessons stay open for life, on your phone or your computer.',
  },
  {
    icon: Award,
    title: 'Earn a certificate',
    body: 'Finish every lesson and your certificate is issued with a link anyone can verify.',
  },
  {
    icon: Wallet,
    title: 'Pay the way you already do',
    body: 'Enroll with eSewa or Khalti. Access opens as soon as the payment is confirmed.',
  },
];

export default function CourseHighlights() {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
        <li key={title} className="flex flex-col gap-2 rounded-xl bg-muted p-5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
            <Icon className="size-4" aria-hidden />
          </span>
          <h3 className="font-heading text-base font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{body}</p>
        </li>
      ))}
    </ul>
  );
}
