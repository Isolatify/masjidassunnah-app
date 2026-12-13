/**
 * Masjidbox answers over MCP. The timetable arrives as a JSON-RPC result whose
 * `structuredContent` is sometimes absent: the same payload then lives inside
 * `result.content[].text`, after a short prose line. Both shapes are read here
 * so a style change on the server never leaves the app on saved times.
 */
type McpContentBlock = { type?: string; text?: string };

type McpResult = {
  structuredContent?: { days?: unknown } | null;
  content?: McpContentBlock[] | null;
};

export function extractMcpDays(payload: unknown): unknown[] | null {
  const result = (payload as { result?: McpResult } | null)?.result;
  if (!result) return null;

  const structured = result.structuredContent?.days;
  if (Array.isArray(structured) && structured.length > 0) return structured;

  const text = (result.content ?? [])
    .map((block) => (typeof block?.text === 'string' ? block.text : ''))
    .filter(Boolean)
    .join('\n');
  if (!text) return null;

  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;

  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as { days?: unknown };
    return Array.isArray(parsed?.days) ? parsed.days : null;
  } catch {
    return null;
  }
}
