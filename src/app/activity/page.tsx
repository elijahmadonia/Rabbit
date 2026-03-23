import Link from "next/link";
import { getAllActivities } from "@/lib/db";
import { Plus } from "lucide-react";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import ActivityFeed from "@/components/activity/ActivityFeed";
import Button from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default function ActivityPage() {
  const { activities, total } = getAllActivities({ limit: 100 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activity</h1>
          <p className="text-gray-500 mt-1">{total} items tracked</p>
        </div>
        <Link href="/activity/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" /> Add Activity
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-500">All Activity</h2>
          </div>
        </CardHeader>
        <CardBody>
          <ActivityFeed activities={activities} />
        </CardBody>
      </Card>
    </div>
  );
}
