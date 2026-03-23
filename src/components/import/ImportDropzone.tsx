"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, CheckCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type ImportType = "bookmarks" | "youtube";

export default function ImportDropzone() {
  const [activeTab, setActiveTab] = useState<ImportType>("bookmarks");
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ imported: number; duplicates: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  }, []);

  async function handleImport() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", activeTab);

      const res = await fetch("/api/import", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Import failed");
      }

      setResult(data);
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl">
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-6">
        <button
          onClick={() => { setActiveTab("bookmarks"); setFile(null); setResult(null); setError(null); }}
          className={cn(
            "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors",
            activeTab === "bookmarks" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
          )}
        >
          Browser Bookmarks
        </button>
        <button
          onClick={() => { setActiveTab("youtube"); setFile(null); setResult(null); setError(null); }}
          className={cn(
            "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors",
            activeTab === "youtube" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
          )}
        >
          YouTube History
        </button>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm text-gray-600">
        {activeTab === "bookmarks" ? (
          <>
            <p className="font-medium text-gray-900 mb-2">How to export bookmarks:</p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Chrome:</strong> Bookmark Manager &rarr; Three dots menu &rarr; Export bookmarks</li>
              <li><strong>Firefox:</strong> Bookmarks &rarr; Manage Bookmarks &rarr; Import and Backup &rarr; Export to HTML</li>
              <li><strong>Safari:</strong> File &rarr; Export Bookmarks</li>
            </ul>
          </>
        ) : (
          <>
            <p className="font-medium text-gray-900 mb-2">How to export YouTube history:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Go to <strong>takeout.google.com</strong></li>
              <li>Deselect all, then select only <strong>YouTube and YouTube Music</strong></li>
              <li>Export and download the archive</li>
              <li>Find <strong>watch-history.json</strong> in the downloaded folder</li>
            </ul>
          </>
        )}
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer",
          dragOver ? "border-indigo-400 bg-indigo-50" : "border-gray-300 hover:border-gray-400"
        )}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept={activeTab === "bookmarks" ? ".html,.htm" : ".json"}
          onChange={handleFileSelect}
          className="hidden"
        />

        {file ? (
          <div className="flex items-center justify-center gap-3">
            <FileText className="h-8 w-8 text-indigo-500" />
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
        ) : (
          <>
            <Upload className="mx-auto h-10 w-10 text-gray-400 mb-3" />
            <p className="text-sm text-gray-600">
              Drop your {activeTab === "bookmarks" ? "bookmarks HTML" : "watch-history.json"} file here
            </p>
            <p className="text-xs text-gray-400 mt-1">or click to browse</p>
          </>
        )}
      </div>

      {/* Actions */}
      {file && (
        <div className="mt-4">
          <Button onClick={handleImport} disabled={loading} className="w-full">
            {loading ? "Importing..." : `Import ${activeTab === "bookmarks" ? "Bookmarks" : "YouTube History"}`}
          </Button>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="mt-4 bg-green-50 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm">
            Imported <strong>{result.imported}</strong> items
            {result.duplicates > 0 && ` (${result.duplicates} duplicates skipped)`}
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}
    </div>
  );
}
