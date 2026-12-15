/**
 * RatingGoalsSection: set and track personal rating goals (US-52).
 *
 * Two parts:
 *   1. A form: Lichess username + game mode + target rating → "Add goal".
 *      Submitting asks Lichess for the player's current rating (goalService.createGoal),
 *      which checks the player exists and records the starting point.
 *   2. One <GoalRow> per goal. Each row loads the player's CURRENT rating with
 *      useAsync and draws a progress bar from the starting rating to the target.
 *
 * Every Lichess request goes through apiClient, so the rows load one at a time and
 * profiles are cached: the row for a goal you've just added needs no extra request.
 */
import { useState, type FormEvent } from "react";
import {
    Alert,
    Box,
    Button,
    IconButton,
    LinearProgress,
    ListItem,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useAuth } from "../../hooks/useAuth";
import { useAsync } from "../../hooks/useAsync";
import { FormTextField } from "../common/FormTextField";
import {
    MAX_GOAL_RATING,
    MIN_GOAL_RATING,
    createGoal,
    fetchCurrentRating,
    getGoals,
    goalId,
    goalProgress,
    removeGoal,
    validateGoal,
    type GoalErrors,
} from "../../services/goalService";
import { GOAL_MODES, type GoalMode, type RatingGoal } from "../../types/dashboard";
import { DashboardSection } from "./DashboardSection";

export function RatingGoalsSection() {
    const { session } = useAuth();
    const [goals, setGoals] = useState(() => (session ? getGoals(session.userId) : []));

    // Form fields. The target is kept as text because that's what an <input> gives us;
    // validateGoal() parses and checks it.
    const [username, setUsername] = useState("");
    const [mode, setMode] = useState<GoalMode>("blitz");
    const [target, setTarget] = useState("");
    const [errors, setErrors] = useState<GoalErrors>({});
    // An error from Lichess (player not found, rate limited), shown above the form.
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    if (!session) return null;
    // A const copy, so TypeScript knows it's not null inside the async function below.
    const userId = session.userId;

    async function handleSubmit(event: FormEvent) {
        // Stop the browser's default full-page form submit.
        event.preventDefault();
        setSubmitError(null);

        // 1. Validate locally first, so we don't call Lichess for obvious typos.
        const found = validateGoal(username, target);
        setErrors(found);
        if (found.username || found.target) return;

        // 2. Ask Lichess (async). Disable the button meanwhile so it can't be double-submitted.
        setSubmitting(true);
        try {
            setGoals(await createGoal(userId, username, mode, Number(target)));
            // Clear the form for the next goal, but keep the username: users usually track
            // several modes for the same player.
            setTarget("");
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : "Could not add the goal.");
        } finally {
            // `finally` runs on success AND failure, so the button is always re-enabled.
            setSubmitting(false);
        }
    }

    const form = (
        // noValidate turns off the browser's own popups; we show our own messages instead.
        <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Add a rating goal" sx={{ mb: 2 }}>
            {submitError && (
                <Alert severity="error" sx={{ mb: 1 }}>
                    {submitError}
                </Alert>
            )}
            {/* On small screens the fields stack; from "sm" up they sit in one row. */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={{ sm: 2 }} sx={{ alignItems: { sm: "flex-start" } }}>
                <FormTextField
                    id="goal-username"
                    label="Lichess username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    error={errors.username}
                    autoComplete="off"
                />
                {/* A native <select> (via slotProps) is simple, keyboard-friendly and screen-reader-friendly. */}
                <TextField
                    id="goal-mode"
                    select
                    label="Game mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as GoalMode)}
                    margin="normal"
                    fullWidth
                    slotProps={{ select: { native: true } }}
                >
                    {GOAL_MODES.map((m) => (
                        <option key={m} value={m}>
                            {m[0].toUpperCase() + m.slice(1)}
                        </option>
                    ))}
                </TextField>
                <FormTextField
                    id="goal-target"
                    label="Target rating"
                    type="number"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    error={errors.target}
                    hint={`${MIN_GOAL_RATING}–${MAX_GOAL_RATING}`}
                />
            </Stack>
            <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? "Adding…" : "Add goal"}
            </Button>
        </Box>
    );

    return (
        <DashboardSection
            id="goals"
            title="Rating goals"
            header={form}
            isEmpty={goals.length === 0}
            emptyMessage="No goals yet. Pick a player, a game mode and a target rating above."
        >
            {goals.map((goal) => (
                <GoalRow
                    key={goalId(goal.lichessUsername, goal.mode)}
                    goal={goal}
                    onRemove={() => setGoals(removeGoal(userId, goal.lichessUsername, goal.mode))}
                />
            ))}
        </DashboardSection>
    );
}

/** One goal: its target, the current rating from Lichess and a progress bar. */
function GoalRow({ goal, onRemove }: { goal: RatingGoal; onRemove: () => void }) {
    // useAsync re-fetches only when the key changes, and ignores stale responses.
    const current = useAsync(goalId(goal.lichessUsername, goal.mode), () =>
        fetchCurrentRating(goal.lichessUsername, goal.mode),
    );
    const title = `${goal.lichessUsername} · ${goal.mode} → ${goal.targetRating}`;

    // Work out the second line and the bar from the loading state.
    let detail: string;
    let percent = 0;
    if (current.status === "success") {
        const progress = goalProgress(goal, current.data);
        percent = progress.percent;
        detail =
            current.data === null
                ? `No ${goal.mode} rating yet.`
                : progress.reached
                  ? `Goal reached! Current rating ${current.data}.`
                  : `Current rating ${current.data}. ${progress.remaining} to go.`;
    } else if (current.status === "error") {
        detail = current.error;
    } else {
        detail = "Loading current rating…";
    }

    return (
        <ListItem
            divider
            secondaryAction={
                <IconButton edge="end" aria-label={`Remove goal ${title}`} onClick={onRemove}>
                    <DeleteIcon />
                </IconButton>
            }
        >
            <Box sx={{ width: "100%", pr: 2 }}>
                <ListItemText primary={title} secondary={detail} />
                {current.status === "success" ? (
                    // "determinate" = a filled bar at `value`%. aria-label names it for screen readers.
                    <LinearProgress
                        variant="determinate"
                        value={percent}
                        color={percent >= 100 ? "success" : "primary"}
                        aria-label={`Progress towards ${title}`}
                    />
                ) : current.status === "loading" ? (
                    // "indeterminate" = an animated bar while we don't know the value yet.
                    <LinearProgress aria-label="Loading current rating" />
                ) : null}
                {goal.startRating !== null && (
                    <Typography variant="caption" color="text.secondary">
                        Started at {goal.startRating}
                    </Typography>
                )}
            </Box>
        </ListItem>
    );
}
