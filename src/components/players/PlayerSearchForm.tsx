import { useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateUsername } from "../../services/playerService";
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from "../../utils/recentSearches";
import {
  Box,
  Button,
  Divider,
  IconButton,
  InputBase,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";

interface PlayerSearchFormProps {
  initialValue?: string;
}

export function PlayerSearchForm({ initialValue = "" }: PlayerSearchFormProps) {
  const [username, setUsername] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState(getRecentSearches);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const recentSearchesId = useId();
  const recentSearchesTitleId = `${recentSearchesId}-title`;
  const showRecentSearches = isFocused && recentSearches.length > 0;
  const navigate = useNavigate();

  const searchForPlayer = (value: string) => {
    const validationError = validateUsername(value);
    if (validationError) {
      setError(validationError);
      return;
    }

    const trimmedUsername = value.trim();
    setUsername(trimmedUsername);
    setError(null);
    setRecentSearches(addRecentSearch(trimmedUsername));
    setIsFocused(false);
    navigate(`/players/${encodeURIComponent(trimmedUsername)}`);
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    searchForPlayer(username);
  };

  return (
    <Box
      sx={{ width: 400, maxWidth: "100%", mx: "auto" }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          inputRef.current?.focus();
          setIsFocused(false);
        }
      }}
    >
      <Box sx={{ position: "relative" }}>
        <Paper
          component="form"
          sx={{
            p: "2px 4px",
            display: "flex",
            alignItems: "center",
            width: "100%",
            boxSizing: "border-box",
          }}
          onSubmit={handleSubmit}
        >
          <InputBase
            inputRef={inputRef}
            sx={{ ml: 1, flex: 1, minWidth: 0 }}
            placeholder="Search Lichess username"
            autoComplete="off"
            inputProps={{
              "aria-label": "search lichess username",
              "aria-controls": showRecentSearches ? recentSearchesId : undefined,
            }}
            value={username}
            onFocus={() => {
              setRecentSearches(getRecentSearches());
              setIsFocused(true);
            }}
            onChange={(e) => {
              setUsername(e.target.value);
              setIsFocused(true);
              if (error) setError(null);
            }}
            error={Boolean(error)}
            aria-describedby={error ? "username-error" : undefined}
          />
          <IconButton type="submit" sx={{ p: "10px" }} aria-label="search">
            <SearchIcon />
          </IconButton>
        </Paper>

        {showRecentSearches && (
          <Paper
            id={recentSearchesId}
            elevation={4}
            sx={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              right: 0,
              zIndex: 1,
            }}
            // Keep the input focused when clicking dropdown actions.
            onMouseDown={(event) => event.preventDefault()}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                px: 2,
                py: 1,
              }}
            >
              <Typography id={recentSearchesTitleId} variant="subtitle2">
                Recent searches
              </Typography>
              <Button
                type="button"
                size="small"
                onClick={() => {
                  clearRecentSearches();
                  inputRef.current?.focus();
                  setRecentSearches([]);
                }}
              >
                Clear searches
              </Button>
            </Box>
            <Divider />
            <List
              disablePadding
              aria-labelledby={recentSearchesTitleId}
              sx={{ maxHeight: 280, overflowY: "auto" }}
            >
              {recentSearches.map((recentUsername) => (
                <ListItem
                  key={recentUsername}
                  disablePadding
                  secondaryAction={
                    <IconButton
                      type="button"
                      edge="end"
                      size="small"
                      aria-label={`Remove ${recentUsername} from recent searches`}
                      onClick={() => {
                        const updated = removeRecentSearch(recentUsername);
                        inputRef.current?.focus();
                        setRecentSearches(updated);
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  }
                >
                  <ListItemButton
                    onClick={() => searchForPlayer(recentUsername)}
                    sx={{ pr: 6 }}
                  >
                    <ListItemText primary={recentUsername} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Paper>
        )}
      </Box>

      {error && (
        <p
          id="username-error"
          role="alert"
          style={{ color: "red", marginTop: "0.5rem" }}
        >
          {error}
        </p>
      )}
    </Box>
  );
}
