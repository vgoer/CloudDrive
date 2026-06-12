export interface ByteRange {
  start: number;
  end?: number;
}

export function parseRangeHeader(header?: string): ByteRange | undefined {
  if (!header) return undefined;
  const parts = header.replace('bytes=', '').split('-');
  if (parts.length === 0) return undefined;
  const range: ByteRange = { start: parseInt(parts[0], 10) };
  if (parts[1]) range.end = parseInt(parts[1], 10);
  return range;
}
