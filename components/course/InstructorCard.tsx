import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import type { Instructor } from '@/types/courses';

export default function InstructorCard({ instructor }: { instructor: Instructor }) {
  return (
    <Card>
      <CardContent>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <Avatar className="size-16">
            {instructor.photo ? <AvatarImage src={instructor.photo} alt="" /> : null}
            <AvatarFallback>{instructor.name.slice(0, 1).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-heading text-lg font-semibold text-card-foreground">{instructor.name}</p>
            {instructor.role ? <p className="text-sm text-muted-foreground">{instructor.role}</p> : null}
            {instructor.bio ? <p className="mt-2 text-base text-muted-foreground">{instructor.bio}</p> : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
