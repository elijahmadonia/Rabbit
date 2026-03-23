"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { Sparkles, Loader2 } from "lucide-react";

export default function GenerateButton({ hasEnoughActivity }: { hasEnoughActivity: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/suggestions/generate", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate suggestions");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Button
        onClick={handleGenerate}
        disabled={loading || !hasEnoughActivity}
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Analyzing your activity...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Suggestions
          </>
        )}
      </Button>

      {!hasEnoughActivity && (
        <p className="text-sm text-gray-500 mt-2">
          Add at least 3 activities before generating suggestions.
        </p>
      )}

      {error && (
        <div className="mt-3 bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}
    </div>
  );
}
