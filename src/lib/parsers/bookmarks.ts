import type { NewActivity } from "@/types";

interface BookmarkEntry {
  title: string;
  url: string;
  addDate: number | null;
  folders: string[];
}

export function parseBookmarksHtml(html: string): NewActivity[] {
  const entries: BookmarkEntry[] = [];
  const folderStack: string[] = [];

  const lines = html.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();

    // Track folder names from <H3> tags
    const folderMatch = trimmed.match(/<H3[^>]*>(.*?)<\/H3>/i);
    if (folderMatch) {
      folderStack.push(folderMatch[1]);
      continue;
    }

    // Close folder on </DL>
    if (trimmed.match(/<\/DL>/i)) {
      folderStack.pop();
      continue;
    }

    // Extract bookmark from <A> tags
    const linkMatch = trimmed.match(/<A\s+HREF="([^"]*)"[^>]*(?:ADD_DATE="(\d+)")?[^>]*>(.*?)<\/A>/i);
    if (linkMatch) {
      const url = linkMatch[1];
      const addDate = linkMatch[2] ? parseInt(linkMatch[2], 10) : null;
      const title = linkMatch[3].replace(/<[^>]*>/g, "").trim();

      if (title && url && url.startsWith("http")) {
        entries.push({
          title,
          url,
          addDate,
          folders: [...folderStack],
        });
      }
    }
  }

  return entries.map((entry) => ({
    title: entry.title,
    url: entry.url,
    sourceType: "bookmark" as const,
    tags: entry.folders.filter(Boolean),
    metadata: {},
    loggedAt: entry.addDate
      ? new Date(entry.addDate * 1000).toISOString()
      : new Date().toISOString(),
  }));
}
