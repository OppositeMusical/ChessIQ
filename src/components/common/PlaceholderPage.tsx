/**
 * PlaceholderPage: a temporary stand-in for pages that haven't been built yet.
 *
 * App.tsx uses it for every route that doesn't have a real page so that navigation
 * works end to end. Each developer replaces it with their own page component
 * when they build that feature.
 */
export function PlaceholderPage({ title}: {title: string}) {
    return (
        // py-5 = vertical padding; text-center centers the text.
        // <section>, not <main>: AppLayout already wraps every page in <main>.
        <section className="py-5 text-center">
            {/* display-5 = Bootstrap's large heading style. */}
            <h1 className="display-5">{title}</h1>
            {/* lead = slightly larger intro text; text-body-secondary = muted gray. */}
            <p className="lead text-body-secondary">Coming soon.</p>
        </section>
    )
}