import { Box, Typography } from "@mui/material";
import { cardRadius } from "../../theme/theme";
import { UnbrokenHyphens } from "./UnbrokenHyphens";
import { visuallyHidden } from "./visuallyHidden";

// `xs` is the stack, `md` the row.
type Layout = "xs" | "md";
type Areas = Record<Layout, string>;

const LABEL_ROW = "44px";

/**
 * The browser, the API's layers, and what they call. Boxes and arrows are
 * cells of one grid, so an arrow is always as long as the gap it crosses.
 */
export function ArchitectureDiagram() {
  return (
    <Box
      component="figure"
      sx={{
        position: "relative",
        width: "100%",
        maxWidth: { xs: 480, md: 960 },
        m: 0,
        mx: "auto",
        breakInside: "avoid",
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: "grid",
          // Tracks are boxes, the gaps arrows cross, and the hosts' padding and label rows.
          // In the row layout, Services reaches down to Resend's row, so its two calls
          // run straight under Repositories.
          gridTemplateColumns: {
            xs: "12px minmax(0, 1fr) 12px minmax(0, 1fr) 16px 12px",
            md: "minmax(0, 1fr) 24px 20px minmax(0, 1fr) 32px minmax(0, 1fr) 32px minmax(0, 1fr) 20px 24px 20px minmax(0, 1fr) 20px",
          },
          gridTemplateRows: {
            xs: `auto 28px ${LABEL_ROW} auto 28px auto 28px auto 12px 28px ${LABEL_ROW} auto 12px auto 12px 28px auto`,
            md: `${LABEL_ROW} auto 28px auto 20px 20px auto 20px`,
          },
        }}
      >
        <Host name="Go API" areas={{ xs: "3 / 1 / 10 / 7", md: "1 / 3 / 9 / 10" }} />
        <Host name="Supabase" areas={{ xs: "11 / 1 / 16 / 7", md: "1 / 11 / 6 / 14" }} />

        <Part
          name="Browser"
          detail="React single-page app"
          areas={{ xs: "1 / 2 / 2 / 5", md: "2 / 1 / 3 / 2" }}
          standalone
        />
        <Part name="Handlers" detail="HTTP" areas={{ xs: "4 / 2 / 5 / 3", md: "2 / 4 / 3 / 5" }} />
        <Part
          name="Background jobs"
          detail="Digest, demo cleanup"
          areas={{ xs: "4 / 4 / 5 / 5", md: "4 / 4 / 5 / 5" }}
        />
        <Part name="Services" detail="Rules" areas={{ xs: "6 / 2 / 7 / 5", md: "2 / 6 / 8 / 7" }} />
        <Part name="Repositories" detail="SQL" areas={{ xs: "8 / 2 / 9 / 5", md: "2 / 8 / 3 / 9" }} />
        <Part name="Postgres" areas={{ xs: "12 / 2 / 13 / 5", md: "2 / 12 / 3 / 13" }} />
        <Part name="Private file storage" areas={{ xs: "14 / 2 / 15 / 5", md: "4 / 12 / 5 / 13" }} />
        <Part name="Resend" detail="Email" areas={{ xs: "17 / 2 / 18 / 5", md: "7 / 11 / 8 / 14" }} standalone />

        {/* Row: the request path, browser to Postgres, then jobs to services, and services to storage and Resend. */}
        <Arrow layout="md" direction="right" area="2 / 2 / 3 / 4" />
        <Arrow layout="md" direction="right" area="2 / 5 / 3 / 6" />
        <Arrow layout="md" direction="right" area="2 / 7 / 3 / 8" />
        <Arrow layout="md" direction="right" area="2 / 9 / 3 / 12" />
        <Arrow layout="md" direction="right" area="4 / 5 / 5 / 6" />
        <Arrow layout="md" direction="right" area="4 / 7 / 5 / 12" />
        <Arrow layout="md" direction="right" area="7 / 7 / 8 / 11" />

        {/* Stack: the same arrows in the same order, with services' two calls on one side line. */}
        <Arrow layout="xs" direction="down" area="2 / 2 / 4 / 3" />
        <Arrow layout="xs" direction="down" area="5 / 2 / 6 / 3" />
        <Arrow layout="xs" direction="down" area="7 / 2 / 8 / 5" />
        <Arrow layout="xs" direction="down" area="5 / 4 / 6 / 5" />
        <SideLine />
        <Arrow layout="xs" direction="down" area="9 / 2 / 12 / 5" />
      </Box>

      <Typography sx={visuallyHidden}>
        The React single-page app in the browser calls the Go API. Inside the API, handlers call services, and services
        call repositories. Two background jobs, the digest and the demo cleanup, call services too. Repositories query
        Postgres. Services use the private file storage and send email through Resend. Postgres and the file storage are
        both on Supabase.
      </Typography>

      <Typography component="figcaption" sx={{ mt: 2.5, fontSize: 14, color: "text.secondary", textAlign: "center" }}>
        How the pieces of Caretree fit together.
      </Typography>
    </Box>
  );
}

interface HostProps {
  name: string;
  areas: Areas;
}

/** What a group of parts runs in. */
function Host({ name, areas }: HostProps) {
  return (
    <Box
      sx={{
        gridArea: areas,
        border: 1,
        borderColor: "divider",
        borderRadius: `${cardRadius}px`,
        bgcolor: "background.paper",
      }}
    >
      <Typography
        sx={{ px: { xs: 1.5, md: 2.5 }, fontSize: 13, fontWeight: 600, lineHeight: LABEL_ROW, color: "text.secondary" }}
      >
        {name}
      </Typography>
    </Box>
  );
}

interface PartProps extends HostProps {
  detail?: string;
  /** Not inside a `Host`. */
  standalone?: boolean;
}

function Part({ name, detail, areas, standalone }: PartProps) {
  return (
    <Box
      sx={{
        gridArea: areas,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        minHeight: 64,
        px: 1.5,
        py: 1.25,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: standalone ? "background.paper" : "background.default",
      }}
    >
      <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: "20px", overflowWrap: "break-word" }}>
        {name}
      </Typography>
      {detail && (
        <Typography sx={{ fontSize: 13, lineHeight: "18px", color: "text.secondary" }}>
          <UnbrokenHyphens text={detail} />
        </Typography>
      )}
    </Box>
  );
}

const onlyAt = (layout: Layout) => ({
  display: layout === "xs" ? { xs: "block", md: "none" } : { xs: "none", md: "block" },
});

// The head's tip is as wide as the shaft and on the same offset, so both round to the same pixel.
const arrows = {
  right: {
    shaftSx: { left: 0, right: "6px", top: "50%", borderTop: "1px solid" },
    headSx: { right: 0, top: "calc(50% - 3px)", width: 6, height: 7 },
    points: "0,0 6,3 6,4 0,7",
  },
  left: {
    shaftSx: { left: "6px", right: 0, top: "50%", borderTop: "1px solid" },
    headSx: { left: 0, top: "calc(50% - 3px)", width: 6, height: 7 },
    points: "6,0 0,3 0,4 6,7",
  },
  down: {
    shaftSx: { top: 0, bottom: "6px", left: "50%", borderLeft: "1px solid" },
    headSx: { bottom: 0, left: "calc(50% - 3px)", width: 7, height: 6 },
    points: "0,0 3,6 4,6 7,0",
  },
};

interface ArrowProps {
  layout: Layout;
  direction: keyof typeof arrows;
  area: string;
}

/** A border and an SVG, because print and forced colors drop or repaint backgrounds. */
function Arrow({ layout, direction, area }: ArrowProps) {
  const { shaftSx, headSx, points } = arrows[direction];

  return (
    <Box sx={{ ...onlyAt(layout), gridArea: area, position: "relative", color: "text.secondary" }}>
      <Box sx={{ position: "absolute", ...shaftSx }} />
      <Box component="svg" sx={{ position: "absolute", ...headSx }}>
        <polygon points={points} fill="currentColor" />
      </Box>
    </Box>
  );
}

/** In the stack, services' calls to storage and Resend go around the boxes between them. */
function SideLine() {
  const lineSx = {
    ...onlyAt("xs"),
    borderStyle: "solid",
    borderWidth: 0,
    borderRightWidth: 1,
    borderColor: "text.secondary",
  };

  return (
    <>
      <Box sx={{ ...lineSx, gridArea: "6 / 5 / 7 / 6", alignSelf: "end", height: "50%", borderTopWidth: 1 }} />
      <Box sx={{ ...lineSx, gridArea: "7 / 5 / 17 / 6" }} />
      <Box sx={{ ...lineSx, gridArea: "17 / 5 / 18 / 6", height: "50%" }} />
      <Arrow layout="xs" direction="left" area="14 / 5 / 15 / 6" />
      <Arrow layout="xs" direction="left" area="17 / 5 / 18 / 6" />
    </>
  );
}
