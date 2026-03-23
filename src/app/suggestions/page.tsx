import { getAllSuggestions, getActivityStats } from "@/lib/db";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import SuggestionCard from "@/components/suggestions/SuggestionCard";
import GenerateButton from "@/components/suggestions/GenerateButton";
import EmptyState from "@/components/ui/EmptyState";
import { Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default function SuggestionsPage() {
  const { suggestions, total } = getAllSuggestions({ limit: 50 });
  const stats = getActivityStats();
  const hasEnoughActivity = stats.total >= 3;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suggestions</h1>
          <p className="text-gray-500 mt-1">
            {total > 0 ? `${total} rabbit holes discovered` : "AI-powered learning suggestions"}
          </p>
        </div>
        <GenerateButton hasEnoughActivity={hasEnoughActivity} />
      </div>

      {suggestions.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {suggestions.map((suggestion) => (
            <SuggestionCard key={suggestion.id} suggestion={suggestion} />
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <h2 className="text-sm font-medium text-gray-500">Get Started</h2>
          </CardHeader>
          <CardBody>
            <EmptyState
              icon={Sparkles}
              title="No suggestions yet"
              description={
                hasEnoughActivity
                  ? "Click 'Generate Suggestions' to let AI analyze your activity and recommend fascinating rabbit holes."
                  : "Add at least 3 activities first, then generate AI-powered suggestions for what to learn next."
              }
            />
          </CardBody>
        </Card>
      )}
    </div>
  );
}
