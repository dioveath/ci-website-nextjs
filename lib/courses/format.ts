import type { CatalogCourse, Money } from '../../types/courses';

export function formatMoney(money: Money | null): string {
  if (!money || money.amount <= 0) return 'Free';
  const rupees = money.amount / 100;
  return `Rs ${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function toRupeeString(paisa: number): string {
  if (!Number.isInteger(paisa) || paisa < 0) throw new Error(`Invalid amount: ${paisa}`);
  return paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);
}

export function formatEnrollment(course: Pick<CatalogCourse, 'enrollmentOpen'>): string {
  return course.enrollmentOpen ? 'Enrolling now' : 'Seats opening soon';
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${String(rest).padStart(2, '0')}m`;
}
