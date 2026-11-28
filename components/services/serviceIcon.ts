import {
  Award,
  CodeXml,
  DatabaseBackup,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Wrench,
  type LucideIcon
} from 'lucide-react';

/*
 * A service in the CMS is a title and a description; it has no icon field.
 * Rather than ask an editor to pick one from a list of several hundred names,
 * the icon is read off the title. Order matters: the first match wins, so the
 * narrower subjects sit above "training", which several titles mention.
 */
const ICONS: [RegExp, LucideIcon][] = [
  [/certif|exam/i, Award],
  [/repair|maint|hardware/i, Wrench],
  [/network|secur/i, ShieldCheck],
  [/web|design|develop|software/i, CodeXml],
  [/data|backup|recover/i, DatabaseBackup],
  [/train|course|class|learn/i, GraduationCap]
];

/** The icon for a service title, or a neutral one when nothing matches. */
export function serviceIcon(title: string): LucideIcon {
  return ICONS.find(([pattern]) => pattern.test(title))?.[1] ?? Sparkles;
}
