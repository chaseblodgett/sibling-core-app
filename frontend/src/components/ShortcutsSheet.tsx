import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import { Box, Divider, IconButton, Modal, Stack, Typography } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { useThemeMode } from "../context/ThemeModeContext";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { elevationShadow, glassSurfaceSx } from "../theme/elevation";
import { scaleIn, withReducedMotion } from "../theme/motion";

interface ShortcutsSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * One shortcut's key combo. `combos` holds every way to trigger it — most
 * rows have exactly one, but "open the palette" has two (`/` and `⌘K`) that
 * render as alternatives joined by "or". Within a combo, `steps` are keys
 * pressed in sequence (the `g`-chords are "g" then a letter); within a
 * step, `keys` are keys held together (none of this sheet's rows need
 * that, but `/` or `⌘K` already needs the combo/step split).
 */
interface ShortcutRow {
  label: string;
  combos: string[][];
}

const navigationRows: ShortcutRow[] = [
  { label: "Dashboard", combos: [["G", "D"]] },
  { label: "Calendar", combos: [["G", "C"]] },
  { label: "Parents", combos: [["G", "P"]] },
  { label: "Tasks", combos: [["G", "T"]] },
  { label: "Expenses", combos: [["G", "E"]] },
  { label: "Documents", combos: [["G", "O"]] },
  { label: "Family", combos: [["G", "F"]] },
];

const actionRows: ShortcutRow[] = [
  { label: "New task", combos: [["N"]] },
  { label: "Open command palette", combos: [["/"], ["⌘K"]] },
  { label: "Show this sheet", combos: [["?"]] },
];

function KeyChip({ children }: { children: string }) {
  return (
    <Box
      component="kbd"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 24,
        height: 24,
        px: 0.75,
        borderRadius: 1,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "action.selected",
        color: "text.secondary",
        fontFamily: "inherit",
        fontSize: 12,
        fontWeight: 600,
        lineHeight: "22px",
      }}
    >
      {children}
    </Box>
  );
}

/** One combo's key sequence, e.g. "G" "then" "D", or a bare "⌘K". */
function ComboSteps({ steps }: { steps: string[] }) {
  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
      {steps.map((step, index) => (
        <Stack key={`${step}-${index}`} direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
          {index > 0 && (
            <Typography variant="caption" color="text.disabled">
              then
            </Typography>
          )}
          <KeyChip>{step}</KeyChip>
        </Stack>
      ))}
    </Stack>
  );
}

/** A row's full set of combos, e.g. "/" or "⌘K", each a ComboSteps. */
function ComboGroup({ combos }: { combos: string[][] }) {
  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
      {combos.map((steps, index) => (
        <Stack key={index} direction="row" sx={{ alignItems: "center", gap: 1 }}>
          {index > 0 && (
            <Typography variant="caption" color="text.disabled">
              or
            </Typography>
          )}
          <ComboSteps steps={steps} />
        </Stack>
      ))}
    </Stack>
  );
}

function ShortcutList({ title, rows }: { title: string; rows: ShortcutRow[] }) {
  return (
    <Box sx={{ px: 2, py: 1.5 }}>
      <Typography
        variant="caption"
        sx={{ display: "block", pb: 0.5, color: "text.secondary", fontWeight: 600 }}
      >
        {title}
      </Typography>
      <Stack sx={{ gap: 1 }}>
        {rows.map((row) => (
          <Stack key={row.label} direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Typography variant="body2" sx={{ color: "text.primary" }}>
              {row.label}
            </Typography>
            <ComboGroup combos={row.combos} />
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

/**
 * Static reference sheet for the global keyboard shortcuts (`useGlobalShortcuts`):
 * the `g`-chords that jump to a destination, plus `n`, `/`/`⌘K` and `?`
 * themselves. No search or filtering — unlike CommandPalette, there's
 * nothing here to narrow down, just a list to glance at.
 *
 * Shares CommandPalette's overlay treatment (Modal + glass surface +
 * scaleIn) so the two floating panels feel like the same system, but
 * keeps MUI Modal's default Escape/backdrop-click handling since this
 * component owns no internal keyboard navigation that could conflict
 * with it.
 */
export function ShortcutsSheet({ open, onClose }: ShortcutsSheetProps) {
  const { mode } = useThemeMode();
  const reduced = usePrefersReducedMotion();

  return (
    <Modal
      open={open}
      onClose={onClose}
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
              aria-label="Keyboard shortcuts"
              variants={withReducedMotion(scaleIn, reduced)}
              initial="hidden"
              animate="visible"
              exit="hidden"
              style={{ width: "100%", maxWidth: 480, pointerEvents: "auto" }}
            >
              <Box
                sx={{
                  ...glassSurfaceSx(mode),
                  borderRadius: 2,
                  boxShadow: elevationShadow(mode, 2),
                  overflow: "hidden",
                }}
              >
                <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Keyboard shortcuts
                  </Typography>
                  {/* autoFocus matters beyond the obvious a11y win: MUI Modal's
                      default FocusTrap (unlike CommandPalette, this sheet
                      doesn't disable it) otherwise parks focus on the Modal's
                      own outer wrapper, outside this role="dialog" element —
                      useGlobalShortcuts' suppression check walks up from
                      document.activeElement via .closest('[role="dialog"]'),
                      so without a focused descendant inside the dialog, it
                      never matches and g/n/? leak through to the global
                      listener while this sheet is open. */}
                  <IconButton size="small" aria-label="Close" onClick={onClose} autoFocus>
                    <CloseOutlinedIcon fontSize="small" />
                  </IconButton>
                </Stack>

                <Divider />

                <ShortcutList title="Navigate" rows={navigationRows} />
                <Divider />
                <ShortcutList title="Actions" rows={actionRows} />
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Modal>
  );
}
