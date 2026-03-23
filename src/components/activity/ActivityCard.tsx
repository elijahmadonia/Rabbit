import type { Activity } from "@/types";
import { timeAgo, getDomain, sourceTypeLabel, sourceTypeColor, truncate } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import { ExternalLink } from "lucide-react";

export default function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <div className="flex items-start gap-4 py-4 border-b border-gray-100 last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Badge className={sourceTypeColor(activity.sourceType)}>
            {sourceTypeLabel(activity.sourceType)}
          </Badge>
          <span className="text-xs text-gray-400">{timeAgo(activity.loggedAt)}</span>
        </div>

        <h3 className="text-sm font-medium text-gray-900 truncate">
          {activity.url ? (
            <a
              href={activity.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-600 inline-flex items-center gap-1"
            >
              {activity.title}
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            activity.title
          )}
        </h3>

        {activity.url && (
          <p className="text-xs text-gray-400 mt-0.5">{getDomain(activity.url)}</p>
        )}

        {activity.description && (
          <p className="text-sm text-gray-500 mt-1">{truncate(activity.description, 200)}</p>
        )}

        {activity.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {activity.tags.map((tag) => (
              <Badge key={tag} className="bg-gray-100 text-gray-600">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
