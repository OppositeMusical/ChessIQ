/**
 * PlaceholderPage: a temporary stand-in for pages that haven't been built yet.
 *
 * App.tsx uses it for every route that doesn't have a real page so that navigation
 * works end to end. Each developer replaces it with their own page component
 * when they build that feature.
 */
export function PlaceholderPage({ title}: {title: string}) {
    return (
        <main>
            <h1>{title}</h1>
            <p>Coming soon.</p>
        </main>
    )
}
