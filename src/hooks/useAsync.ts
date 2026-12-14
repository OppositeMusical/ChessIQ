/**
 * useAsync: runs an async function (such as a Lichess request) and tracks its result.
 *
 *   const result = useAsync(`${a}|${b}`, () => fetchComparisonProfiles(a, b));
 *   if (result.status === "success") console.log(result.data);
 *
 * `key` says WHAT to load. When it changes, the data is loaded again. Pass null to
 * load nothing yet (status "idle"), e.g. until the user clicks a button.
 *
 * If the key changes before the old request finishes, the old result is ignored,
 * so a slow response can never replace newer data.
 */


import { useEffect, useRef, useState } from "react";

export type AsyncState<T> =
    | {status: "idle"}
    | { status: "loading" }
    | { status: "error"; error: string }
    | { status: "success"; data: T };

export function useAsync<T>(key: string | null, load: () => Promise<T>): AsyncState<T> {
    // The finished result, tagged with the key it belongs to.
    const [result, setResult] = useState<{ key: string; state: AsyncState<T> } | null>(null);

    // Always call the latest `load` function, without restarting the effect
    // every time the component re-renders and creates a new function.
    const loadRef = useRef(load);
    useEffect(() => {
        loadRef.current = load;
    });

    useEffect(() => {
        if (key === null) return;
        let cancelled = false;
        loadRef.current().then(
            (data) => {
                if (!cancelled) setResult({key, state: { status: "success", data} });
            },
            (error: unknown) => {
                if(!cancelled) {
                    const message = error instanceof Error ? error.message: "Something went wrong.";
                    setResult({key, state: {status: "error", error: message} });
                }
            },
        );
        // Runs when the key changes or the component unmounts: ignore the old request.
        return () => {
            cancelled = true;
        };
    }, [key]);

    // "Loading" is worked out here instead of being stored: if the result we have
    // belongs to a different key, the data for this key hasn't arrived yet.
    if( key === null) return { status: "idle"};
    if (result?.key !== key) return {status: "loading"};
    return result?.state;
}