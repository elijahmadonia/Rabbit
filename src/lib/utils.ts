import { formatDistanceToNow, format } from "date-fns";

export function timeAgo(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), "MMM d, yyyy");
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "…";
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function sourceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    manual: "Manual",
    bookmark: "Bookmark",
    browser_history: "Browser History",
    youtube: "YouTube",
    other: "Other",
  };
  return labels[type] || type;
}

export function sourceTypeColor(type: string): string {
  const colors: Record<string, string> = {
    manual: "bg-blue-100 text-blue-800",
    bookmark: "bg-amber-100 text-amber-800",
    browser_history: "bg-green-100 text-green-800",
    youtube: "bg-red-100 text-red-800",
    other: "bg-gray-100 text-gray-800",
  };
  return colors[type] || colors.other;
}

export function depthColor(depth: string): string {
  const colors: Record<string, string> = {
    shallow: "bg-emerald-100 text-emerald-800",
    medium: "bg-yellow-100 text-yellow-800",
    deep: "bg-purple-100 text-purple-800",
  };
  return colors[depth] || colors.medium;
}
