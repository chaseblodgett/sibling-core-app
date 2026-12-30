import { Box } from "@mui/material";
import { ThemeProvider, useTheme } from "@mui/material/styles";
import { useLayoutEffect, useRef, useState } from "react";
import { EmergencyCard } from "../EmergencyCard";
import { elevationShadow } from "../../theme/elevation";
import { buildTheme } from "../../theme/theme";
import type { Parent } from "../../types";
import { buildMarshParent } from "./marshParent";

// Paper stays light in dark mode, as the print stylesheet has it.
const lightTheme = buildTheme("light");

const TILT_DEG = 2;
const TILT_SIN = Math.sin((TILT_DEG * Math.PI) / 180);

// How far right of the card the labels start. From md that's the section's
// column gap, so they line up with its text column.
const LABEL_OFFSET = { sm: 18, md: 48 };

const CALLOUTS = [
  { label: "Who to call", field: "emergency_contact_name" },
  { label: "Allergies", field: "allergies" },
  { label: "Current meds", field: "medications" },
] as const satisfies readonly { label: string; field: keyof Parent }[];

interface CalloutPosition {
  label: string;
  /** Where the field's caption text ends, and its middle, in the card's own untilted pixels. */
  x: number;
  y: number;
  /** How far the tilt moves this height sideways, so labels can share one left edge. */
  drift: number;
}

/**
 * Grace's emergency card as a tilted sheet of paper, with three labels
 * joined to the fields they name. The labels are hidden from screen
 * readers, since the card already says it all.
 */
export function EmergencyCardVisual() {
  const pageMode = useTheme().palette.mode;
  const [parent] = useState(() => buildMarshParent(new Date()));
  const paperRef = useRef<HTMLDivElement>(null);
  const [positions, setPositions] = useState<CalloutPosition[]>([]);

  useLayoutEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;

    // offsetTop and offsetLeft ignore the tilt and the entrance, so this
    // is right whenever it runs.
    const measure = () => {
      setPositions(
        CALLOUTS.flatMap(({ label, field }) => {
          const caption = paper.querySelector<HTMLElement>(`[data-field="${field}"] dt`);
          if (!caption) return [];
          const text = document.createRange();
          text.selectNodeContents(caption);
          const y = caption.offsetTop + caption.offsetHeight / 2;
          return {
            label,
            x: caption.offsetLeft + text.getBoundingClientRect().width,
            y,
            drift: (y - paper.offsetHeight / 2) * TILT_SIN,
          };
        }),
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(paper);
    document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <Box component="figure" sx={{ m: 0 }} aria-label={`${parent.name}'s filled-in emergency card`}>
      <Box
        ref={paperRef}
        sx={{
          position: "relative",
          // Tablets keep room beside the card for the labels.
          maxWidth: { xs: 560, sm: "min(560px, calc(100% - 108px))", md: 560 },
          transform: `rotate(-${TILT_DEG}deg)`,
        }}
      >
        <ThemeProvider theme={lightTheme}>
          <EmergencyCard
            parent={parent}
            headingComponent="p"
            showFooter={false}
            // The logo inherits its color, which would be the page's.
            sx={{ boxShadow: elevationShadow(pageMode, 2), color: "text.primary" }}
          />
        </ThemeProvider>

        {positions.map(({ label, x, y, drift }) => (
          <Box
            key={label}
            aria-hidden
            sx={{
              position: "absolute",
              top: y,
              left: x + 8,
              right: { xs: -2, sm: 0 },
              display: "flex",
              alignItems: "center",
              transform: "translateY(-50%)",
            }}
          >
            {/* Two parts, since the line crosses from light paper onto the page. */}
            <Box sx={{ flex: 1, height: "1px", bgcolor: lightTheme.palette.text.secondary, opacity: 0.8 }} />
            <Box
              sx={{
                display: { xs: "none", sm: "block" },
                position: "absolute",
                left: "100%",
                width: { sm: LABEL_OFFSET.sm - drift, md: LABEL_OFFSET.md - 10 - drift },
                height: "1px",
                bgcolor: "text.secondary",
                opacity: 0.8,
              }}
            />
            <Box
              sx={{
                position: { sm: "absolute" },
                left: { sm: `calc(100% + ${LABEL_OFFSET.sm - drift}px)`, md: `calc(100% + ${LABEL_OFFSET.md - drift}px)` },
                transform: `rotate(${TILT_DEG}deg)`,
                transformOrigin: { xs: "right center", sm: "left center" },
                whiteSpace: "nowrap",
                fontSize: { xs: 12, md: 18 },
                fontWeight: 600,
                lineHeight: 1.4,
                color: "text.primary",
                px: { xs: 1, md: 0 },
                py: { xs: 0.375, md: 0 },
                border: { xs: 1, md: 0 },
                borderColor: { xs: "divider", md: "transparent" },
                borderRadius: 999,
                bgcolor: { xs: "background.default", md: "transparent" },
              }}
            >
              {label}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
