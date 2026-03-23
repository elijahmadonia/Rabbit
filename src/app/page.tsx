import Link from "next/link";
import { getActivityStats, getRecentActivitySummary, getSuggestionStats, getAllSuggestions } from "@/lib/db";
import { Activity, Sparkles, Upload, Plus } from "lucide-react";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import ActivityFeed from "@/components/activity/ActivityFeed";
import SuggestionCard from "@/components/suggestions/SuggestionCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const stats = getActivityStats();
  const recentActivities = getRecentActivitySummary(5);
  const suggestionStats = getSuggestionStats();
  const { suggestions: latestSuggestions } = getAllSuggestions({ limit: 3 });

  const statCards = [
    { label: "Total Activities", value: stats.total, icon: Activity, color: "text-blue-600" },
    { label: "This Week", value: stats.thisWeek, icon: Upload, color: "text-green-600" },
    { label: "Suggestions Generated", value: suggestionStats.total, icon: Sparkles, color: "text-indigo-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Track your activity and discover new rabbit holes</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardBody className="flex items-center gap-4">
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <Link href="/activity/new">
              <Button size="sm" variant="secondary">
                <Plus className="h-3.5 w-3.5 mr-1" /> Add
              </Button>
            </Link>
          </CardHeader>
          <CardBody>
            {recentActivities.length > 0 ? (
              <>
                <ActivityFeed activities={recentActivities} />
                <Link
                  href="/activity"
                  className="block text-center text-sm text-indigo-600 hover:text-indigo-800 mt-4"
                >
                  View all activity
                </Link>
              </>
            ) : (
              <EmptyState
                icon={Activity}
                title="No activity yet"
                description="Add your first activity or import your bookmarks to get started."
                action={
                  <div className="flex gap-3 justify-center">
                    <Link href="/activity/new"><Button size="sm">Add Activity</Button></Link>
                    <Link href="/import"><Button size="sm" variant="secondary">Import</Button></Link>
                  </div>
                }
              />
            )}
          </CardBody>
        </Card>

        {/* Latest Suggestions */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Latest Suggestions</h2>
            <Link href="/suggestions">
              <Button size="sm" variant="secondary">
                <Sparkles className="h-3.5 w-3.5 mr-1" /> View All
              </Button>
            </Link>
          </CardHeader>
          <CardBody>
            {latestSuggestions.length > 0 ? (
              <div className="space-y-4">
                {latestSuggestions.map((s) => (
                  <SuggestionCard key={s.id} suggestion={s} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Sparkles}
                title="No suggestions yet"
                description="Add some activity first, then generate AI-powered suggestions for what to learn next."
                action={
                  <Link href="/suggestions">
                    <Button size="sm">Go to Suggestions</Button>
                  </Link>
                }
              />
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
