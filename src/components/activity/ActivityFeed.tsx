import type { Activity } from "@/types";
import ActivityCard from "./ActivityCard";
import EmptyState from "@/components/ui/EmptyState";
import { Activity as ActivityIcon } from "lucide-react";
import Link from "next/link";
import Button from "@/components/ui/Button";

export default function ActivityFeed({ activities }: { activities: Activity[] }) {
  if (activities.length === 0) {
    return (
      <EmptyState
        icon={ActivityIcon}
        title="No activity yet"
        description="Start by adding what you've been reading, watching, or learning about."
        action={
          <Link href="/activity/new">
            <Button>Add Activity</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div>
      {activities.map((activity) => (
        <ActivityCard key={activity.id} activity={activity} />
      ))}
    </div>
  );
}
