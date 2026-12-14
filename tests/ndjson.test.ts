import { describe, expect, it } from "vitest";
import { parseNdjson } from "../src/utils/ndjson";

describe("parseNdjson (US-44)", () => {
    it("parses one object per line", () => {
        expect(parseNdjson('{"id":1}\n{"id":2}')).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it("ignores blank lines and a trailing newline", () => {
        expect(parseNdjson('{"id":1}\n\n  \n{"id":2}\n')).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it("handles Windows line endings and empty input", () => {
        expect(parseNdjson('{"id":1}\r\n{"id":2}\r\n')).toEqual([{ id: 1 }, { id: 2 }]);
        expect(parseNdjson("")).toEqual([]);
    });
});
