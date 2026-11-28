import { Award, CodeXml, DatabaseBackup, GraduationCap, ShieldCheck, Sparkles, Wrench, type LucideIcon } from 'lucide-react';

import { Card, CardContent } from '../ui/card';

const ICONS: [RegExp, LucideIcon][] = [
  [/certif|exam/i, Award],
  [/repair|maint|hardware/i, Wrench],
  [/network|secur/i, ShieldCheck],
  [/web|design|develop|software/i, CodeXml],
  [/data|backup|recover/i, DatabaseBackup],
  [/train|course|class|learn/i, GraduationCap]
];

export default function ServiceCard({ title, description }: { title: string; description: string }) {
  const Icon = ICONS.find(([pattern]) => pattern.test(title))?.[1] ?? Sparkles;

  return (
    <Card interactive className="h-full">
      <CardContent className="h-full">
        <div className="flex h-full flex-col gap-4">
          <span
            aria-hidden
            className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-brand-from to-brand-to text-on-brand shadow-deep"
          >
            <Icon className="size-5" />
          </span>
          <h2 className="text-lg font-semibold text-card-foreground">{title}</h2>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
