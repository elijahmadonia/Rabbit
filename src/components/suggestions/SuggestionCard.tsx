"use client";

import type { Suggestion, SuggestionStatus } from "@/types";
import Card, { CardBody } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { depthColor } from "@/lib/utils";
import { ExternalLink, Bookmark, Compass, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const router = useRouter();
  const [updating, setUpdating] = useState(false);

  async function updateStatus(status: SuggestionStatus) {
    setUpdating(true);
    try {
      await fetch("/api/suggestions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: suggestion.id, status }),
      });
      router.refresh();
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardBody className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900">{suggestion.topic}</h3>
          <div className="flex items-center gap-2 shrink-0">
            <Badge className={depthColor(suggestion.estimatedDepth)}>
              {suggestion.estimatedDepth}
            </Badge>
            <Badge className="bg-gray-100 text-gray-600">
              {suggestion.estimatedTime}
            </Badge>
          </div>
        </div>

        {/* Interest score bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full"
              style={{ width: `${suggestion.interestScore * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-400">{Math.round(suggestion.interestScore * 100)}% match</span>
        </div>

        {/* Reasoning */}
        <p className="text-sm text-gray-600">{suggestion.reasoning}</p>

        {/* Resources */}
        {suggestion.startingResources.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Where to start</p>
            {suggestion.startingResources.map((resource, i) => (
              <a
                key={i}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-sm text-indigo-600 hover:text-indigo-800 group"
              >
                <ExternalLink className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <div>
                  <span className="group-hover:underline">{resource.title}</span>
                  <p className="text-xs text-gray-400">{resource.description}</p>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Actions */}
        {suggestion.status === "new" && (
          <div className="flex gap-2 pt-2 border-t border-gray-100">
            <Button size="sm" variant="secondary" onClick={() => updateStatus("saved")} disabled={updating}>
              <Bookmark className="h-3.5 w-3.5 mr-1" /> Save
            </Button>
            <Button size="sm" onClick={() => updateStatus("exploring")} disabled={updating}>
              <Compass className="h-3.5 w-3.5 mr-1" /> Explore
            </Button>
            <Button size="sm" variant="ghost" onClick={() => updateStatus("dismissed")} disabled={updating}>
              <X className="h-3.5 w-3.5 mr-1" /> Dismiss
            </Button>
          </div>
        )}

        {suggestion.status !== "new" && (
          <div className="pt-2 border-t border-gray-100">
            <Badge className={
              suggestion.status === "saved" ? "bg-blue-100 text-blue-700" :
              suggestion.status === "exploring" ? "bg-indigo-100 text-indigo-700" :
              "bg-gray-100 text-gray-500"
            }>
              {suggestion.status === "saved" ? "Saved" : suggestion.status === "exploring" ? "Exploring" : "Dismissed"}
            </Badge>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
