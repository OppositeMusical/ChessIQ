/**
 * Parses NDJSON ("newline-delimited JSON"): one JSON object per line.
 * Lichess sends game exports in this format. Blank lines are skipped.
 *
 *   parseNdjson('{"id":1}\n{"id":2}\n') → [{ id: 1 }, { id: 2 }]
 */
export function parseNdjson<T>(text: string): T[] {
    return text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== "")
        .map((line) => JSON.parse(line) as T);
}
