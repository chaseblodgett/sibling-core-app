import SearchOffOutlinedIcon from "@mui/icons-material/SearchOffOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { Box, Chip, Divider, InputBase, Modal, Stack, Typography } from "@mui/material";
import type SvgIcon from "@mui/material/SvgIcon";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useFamilies } from "../../context/FamilyContext";
import { useQuickAdd } from "../../context/QuickAddContext";
import { useThemeMode } from "../../context/ThemeModeContext";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { elevationShadow, glassSurfaceSx } from "../../theme/elevation";
import { scaleIn, withReducedMotion } from "../../theme/motion";
import { familyColorMap } from "../../utils/familyColor";
import { fuzzyScore } from "../../utils/search";
import { EmptyState } from "../EmptyState";
import type { PaletteActionContext } from "./paletteData";
import { paletteActions, palettePages } from "./paletteData";
import { useRecentItems } from "./useRecentItems";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

/** One selectable row, flattened out of whichever group it came from. */
interface PaletteRow {
  key: string;
  label: string;
  icon: typeof SvgIcon;
  /** Family accent for Recent rows; undefined everywhere else. */
  dotColor?: string;
  /** What selecting the row does — the single activation path. */
  activate: () => void;
}

interface PaletteGroup {
  label: string;
  rows: PaletteRow[];
}

const LISTBOX_ID = "command-palette-results";

// Three ways out of a dead end, by the key of the row each one re-runs.
const SUGGESTION_KEYS = [
  { label: "New task", key: "action:new-task" },
  { label: "Go to Tasks", key: "page:/tasks" },
  { label: "Toggle theme", key: "action:toggle-theme" },
];

/**
 * Ranks one group's rows against the query, dropping non-matches entirely
 * (fuzzyScore returns null, not a low score) and ordering the survivors
 * best-first. An empty query keeps the group as-is, unfiltered — the
 * palette's resting state is a browsable menu, not an empty box.
 */
function rankGroup(label: string, rows: PaletteRow[], query: string): PaletteGroup {
  if (!query) return { label, rows };

  const scored: { row: PaletteRow; score: number }[] = [];
  for (const row of rows) {
    const score = fuzzyScore(query, row.label);
    if (score !== null) scored.push({ row, score });
  }
  // Array.prototype.sort is stable, so equal scores keep their catalogue
  // order (Dashboard before Calendar, ...) rather than shuffling per keystroke.
  scored.sort((a, b) => b.score - a.score);

  return { label, rows: scored.map((entry) => entry.row) };
}

/**
 * The ⌘K command palette (DESIGN.md "Glass" surface): one box that
 * navigates, creates and toggles, so the whole app is reachable without
 * hunting through the sidebar.
 *
 * Built on Modal rather than Dialog because this isn't a form with a title
 * and actions — it's a floating overlay that owns its own layout, and
 * Dialog's paper/title/content scaffolding would only be fought with.
 *
 * Results are grouped Pages → Actions → Recent in that fixed order and
 * never interleaved (a high-scoring Recent item still renders below a
 * weak Page match) so the list stays somewhere muscle memory can land,
 * while arrow-key navigation runs across every visible row regardless of
 * group — the grouping is visual, the keyboard treats it as one list.
 */
export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { openCreate } = useQuickAdd();
  const { mode, toggleMode } = useThemeMode();
  const { families } = useFamilies();
  const reduced = usePrefersReducedMotion();
  const recentItems = useRecentItems(open);

  const [query, setQuery] = useState("");
  const [storedHighlightIndex, setHighlightIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // The element focus should go back to when the palette closes — the
  // sidebar's Search row, or whatever had focus when ⌘K was pressed.
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const highlightedRowRef = useRef<HTMLDivElement | null>(null);

  const context = useMemo<PaletteActionContext>(
    () => ({ navigate: (to: string) => navigate(to), openCreate, toggleMode }),
    [navigate, openCreate, toggleMode],
  );

  const familyColors = useMemo(() => familyColorMap(families, mode), [families, mode]);

  // Every candidate row, unfiltered. The empty state's suggestion chips
  // look their row up in here, so a chip click runs the exact same
  // `activate` closure selecting that row from the list would.
  const allGroups = useMemo<PaletteGroup[]>(() => {
    const pageRows: PaletteRow[] = palettePages.map((page) => ({
      key: page.key,
      label: page.label,
      icon: page.icon,
      activate: () => navigate(page.to),
    }));

    const actionRows: PaletteRow[] = paletteActions.map((action) => ({
      key: action.key,
      label: action.label,
      icon: action.icon,
      activate: () => action.run(context),
    }));

    const recentRows: PaletteRow[] = recentItems.map((item) => ({
      key: `recent:${item.id}`,
      label: item.label,
      icon: item.icon,
      dotColor: familyColors.get(item.familyId)?.border,
      activate: () => navigate(item.to),
    }));

    return [
      { label: "Pages", rows: pageRows },
      { label: "Actions", rows: actionRows },
      { label: "Recent", rows: recentRows },
    ];
  }, [context, familyColors, navigate, recentItems]);

  const visibleGroups = useMemo(() => {
    const trimmed = query.trim();
    return allGroups
      .map((group) => rankGroup(group.label, group.rows, trimmed))
      .filter((group) => group.rows.length > 0);
  }, [allGroups, query]);

  const flatRows = useMemo(() => visibleGroups.flatMap((group) => group.rows), [visibleGroups]);

  const indexByKey = useMemo(() => {
    const map = new Map<string, number>();
    flatRows.forEach((row, index) => map.set(row.key, index));
    return map;
  }, [flatRows]);

  // Clamped during render rather than corrected in an effect: typing can
  // shrink the list out from under the stored index, and deriving it means
  // there's never a frame where the highlight points past the last row.
  const highlightIndex = storedHighlightIndex < flatRows.length ? storedHighlightIndex : 0;
  const highlightedRow = flatRows[highlightIndex];

  const handleClose = useCallback(() => {
    onClose();
    // Focus goes back where it came from (the sidebar's Search row, say), so
    // dismissing the palette doesn't dump a keyboard user at the top of the
    // document. Synchronous, while the Modal is still mounted: anything a row
    // activated — a create dialog opening, a route changing — takes focus
    // afterwards, on its own mount, and so still wins.
    restoreFocusRef.current?.focus();
  }, [onClose]);

  const activateRow = useCallback(
    (row: PaletteRow) => {
      row.activate();
      handleClose();
    },
    [handleClose],
  );

  // Each open starts clean: blank query, first row highlighted, and a note
  // of where focus was so handleClose can put it back.
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setHighlightIndex(0);
    // Deferred a frame: the input is inside a Modal portal that Framer
    // Motion is mounting this tick, so it isn't focusable yet.
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    highlightedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [highlightIndex]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Enter" && event.key !== "Escape") {
      return;
    }

    // The palette owns these four keys completely: preventDefault stops the
    // caret jumping/the form submitting, and stopPropagation keeps them from
    // reaching MUI's own Modal handler or the global ⌘K-era window listener.
    event.preventDefault();
    event.stopPropagation();

    if (event.key === "Escape") {
      handleClose();
      return;
    }
    if (flatRows.length === 0) return;

    // Wraps at both ends, and runs over the flattened list, so arrowing off
    // the last Page lands on the first Action rather than stopping dead.
    if (event.key === "ArrowDown") {
      setHighlightIndex((highlightIndex + 1) % flatRows.length);
    } else if (event.key === "ArrowUp") {
      setHighlightIndex((highlightIndex - 1 + flatRows.length) % flatRows.length);
    } else if (highlightedRow) {
      activateRow(highlightedRow);
    }
  }

  // The empty state's chips, resolved to the very rows they stand for, so a
  // chip click runs the same `activate` closure selecting that row would —
  // one activation path, not a parallel copy that can drift.
  const suggestions = useMemo(() => {
    const rows = allGroups.flatMap((group) => group.rows);
    return SUGGESTION_KEYS.map(({ label, key }) => ({
      label,
      row: rows.find((row) => row.key === key),
    })).filter((suggestion): suggestion is { label: string; row: PaletteRow } => suggestion.row !== undefined);
  }, [allGroups]);

  return (
    <Modal
      open={open}
      onClose={handleClose}
      // Focus is captured and restored by hand (see restoreFocusRef) so every
      // way out — Escape, backdrop click, activating a row — behaves the same.
      // enforceFocus is off because it would otherwise yank that restored
      // focus straight back into the still-mounted palette; Tab still cycles
      // inside it via MUI's focus-trap sentinels.
      disableRestoreFocus
      disableEnforceFocus
      disableAutoFocus
      slotProps={{ backdrop: { sx: { backgroundColor: "rgba(0,0,0,0.45)" } } }}
    >
      <Box
        sx={{
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          pt: { xs: 6, sm: 12 },
          px: 2,
          outline: "none",
          pointerEvents: "none",
        }}
      >
        <AnimatePresence>
          {open && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              variants={withReducedMotion(scaleIn, reduced)}
              initial="hidden"
              animate="visible"
              exit="hidden"
              style={{ width: "100%", maxWidth: 560, pointerEvents: "auto" }}
            >
              <Box
                sx={{
                  ...glassSurfaceSx(mode),
                  borderRadius: 2,
                  boxShadow: elevationShadow(mode, 2),
                  overflow: "hidden",
                }}
              >
                <Stack direction="row" sx={{ alignItems: "center", gap: 1.5, px: 2, py: 1.5 }}>
                  <SearchOutlinedIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  <InputBase
                    inputRef={inputRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search pages, actions and recent items"
                    sx={{ flexGrow: 1, fontSize: 16 }}
                    inputProps={{
                      role: "combobox",
                      "aria-expanded": true,
                      "aria-controls": LISTBOX_ID,
                      "aria-activedescendant": highlightedRow
                        ? `palette-option-${highlightIndex}`
                        : undefined,
                      "aria-autocomplete": "list",
                      "aria-label": "Search pages, actions and recent items",
                    }}
                  />
                </Stack>

                <Divider />

                <Box sx={{ maxHeight: 380, overflowY: "auto", py: 0.5 }}>
                  {/* The listbox stays mounted even with nothing in it, so the
                      input's aria-controls always resolves; the no-results
                      message is a sibling rather than a non-option child of it. */}
                  <Box id={LISTBOX_ID} role="listbox" aria-label="Command palette results">
                    {visibleGroups.map((group) => (
                      <Box key={group.label} role="group" aria-label={group.label}>
                        <Typography
                          variant="caption"
                          sx={{ display: "block", px: 2, pt: 1, pb: 0.5, color: "text.secondary", fontWeight: 600 }}
                        >
                          {group.label}
                        </Typography>
                        {group.rows.map((row) => {
                          const index = indexByKey.get(row.key) ?? 0;
                          const highlighted = index === highlightIndex;
                          const Icon = row.icon;

                          return (
                            <Box
                              key={row.key}
                              ref={highlighted ? highlightedRowRef : undefined}
                              id={`palette-option-${index}`}
                              role="option"
                              aria-selected={highlighted}
                              onClick={() => activateRow(row)}
                              onMouseMove={() => setHighlightIndex(index)}
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                mx: 1,
                                px: 1.5,
                                py: 1,
                                borderRadius: 1.5,
                                cursor: "pointer",
                                bgcolor: highlighted ? "action.selected" : "transparent",
                                // action.selected's ~8% overlay alone is too
                                // low-contrast against the glass surface to be
                                // the only cue a keyboard user gets for which
                                // row is current — add the same left-accent
                                // bar Sidebar.tsx uses for its active nav item,
                                // on top of (not instead of) that background.
                                borderLeft: "4px solid",
                                borderLeftColor: highlighted ? "primary.main" : "transparent",
                              }}
                            >
                              <Icon fontSize="small" sx={{ color: "text.secondary" }} />
                              {row.dotColor && (
                                <Box
                                  sx={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: "50%",
                                    flexShrink: 0,
                                    bgcolor: row.dotColor,
                                    border: "1px solid",
                                    borderColor: "divider",
                                  }}
                                />
                              )}
                              <Typography variant="body2" noWrap sx={{ color: "text.primary" }}>
                                {row.label}
                              </Typography>
                            </Box>
                          );
                        })}
                      </Box>
                    ))}
                  </Box>

                  {flatRows.length === 0 && (
                    <>
                      <EmptyState
                        icon={<SearchOffOutlinedIcon />}
                        title="Nothing matches that."
                        description="Try a page name, or one of these:"
                      />
                      <Stack
                        direction="row"
                        sx={{ justifyContent: "center", flexWrap: "wrap", gap: 1, px: 3, pb: 3, mt: -3 }}
                      >
                        {suggestions.map((suggestion) => (
                          <Chip
                            key={suggestion.row.key}
                            label={suggestion.label}
                            onClick={() => activateRow(suggestion.row)}
                          />
                        ))}
                      </Stack>
                    </>
                  )}
                </Box>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Modal>
  );
}
