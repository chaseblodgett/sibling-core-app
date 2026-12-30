import { Box, List, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { elevationShadow } from "../../theme/elevation";
import type { ActivityEntry } from "../../types";
import { describeActivity } from "../../utils/activity";
import { ActivityItem } from "../ActivityFeed";
import { Logo } from "../Logo";
import { useMarketingPalette } from "./marketingPalette";
import { buildMarshActivity } from "./marshActivity";
import { buildMarshFamily, offsetDays, siblingKevin } from "./marshShared";
import { pxTypeSx } from "./pxType";

const FEED_LENGTH = 6;
const POCKET_HEIGHT = 112;

// Where the letter fits beside the feed instead of under it.
const sideBySide = "@media (min-width: 680px) and (max-width: 899.95px), (min-width: 1200px)";

/** The Marsh family's feed, and the weekly email it turns into. */
export function ActivityVisual() {
  const [{ familyName, feed, thisWeek }] = useState(() => {
    const now = new Date();
    const entries = buildMarshActivity(now);
    const weekAgo = offsetDays(now, -7);
    return {
      familyName: buildMarshFamily(now).name,
      feed: entries.slice(0, FEED_LENGTH),
      thisWeek: entries.filter(({ created_at }) => created_at >= weekAgo),
    };
  });

  return (
    <Box
      role="group"
      aria-label="Preview: the Marsh family's activity and the digest email it becomes"
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 3,
        height: "100%",
        [sideBySide]: { flexDirection: "row", alignItems: "center" },
        ...pxTypeSx,
      }}
    >
      <Feed entries={feed} />
      <Letter familyName={familyName} entries={thisWeek} />
    </Box>
  );
}

// The app's feed, strung along a line.
function Feed({ entries }: { entries: ActivityEntry[] }) {
  const palette = useMarketingPalette(useTheme().palette.mode);

  return (
    <List
      dense
      disablePadding
      sx={{
        position: "relative",
        flex: 1,
        "&::before": { content: '""', position: "absolute", top: 18, bottom: 40, left: 5, width: 2, bgcolor: palette.plum.border, opacity: 0.4 },
      }}
    >
      {entries.map((entry) => (
        <ActivityItem
          key={entry.id}
          entry={entry}
          sx={{
            pl: 3.5,
            pr: 0,
            // Under the feed, the email already repeats most of it.
            "&:nth-of-type(n + 5)": { display: "none", [sideBySide]: { display: "flex" } },
            "&::before": {
              content: '""',
              position: "absolute",
              top: 13,
              left: 0,
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: palette.plum.border,
              border: 2,
              borderColor: "background.default",
            },
          }}
        />
      ))}
    </List>
  );
}

// The email itself, in the words of the one the app sends, on paper in an
// open envelope. Only the blank foot of the page is inside the pocket.
function Letter({ familyName, entries }: { familyName: string; entries: ActivityEntry[] }) {
  const mode = useTheme().palette.mode;
  const { plum } = useMarketingPalette(mode);

  return (
    <Box sx={{ position: "relative", zIndex: 0, flexShrink: 0, px: 2, pb: 2, [sideBySide]: { width: 368 } }}>
      <Box
        sx={{
          position: "absolute",
          zIndex: -1,
          inset: "auto 0 0",
          height: POCKET_HEIGHT + 56,
          borderRadius: "10px",
          bgcolor: `color-mix(in srgb, ${plum.border} 35%, ${plum.bg})`,
        }}
      />
      <Box
        sx={{
          px: 3,
          pt: 3,
          pb: `${POCKET_HEIGHT}px`,
          bgcolor: "background.paper",
          border: 1,
          borderColor: "divider",
          borderRadius: "4px",
          boxShadow: elevationShadow(mode, 2),
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Box aria-hidden sx={{ display: "flex" }}>
            <Logo variant="mark" size={20} />
          </Box>
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>Caretree</Typography>
        </Stack>
        <Typography sx={{ mt: 1, pb: 2, fontSize: 18, fontWeight: 600, lineHeight: 1.35, borderBottom: 1, borderColor: "divider" }}>
          Your weekly Caretree digest
        </Typography>
        <Typography variant="body2" sx={{ mt: 2 }}>
          Here's your weekly Caretree digest, <Box component="span" sx={{ whiteSpace: "nowrap" }}>{siblingKevin.fullName}:</Box>
        </Typography>
        <Typography variant="body2" sx={{ mt: 2, fontWeight: 600 }}>
          {familyName}
        </Typography>
        <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5, "& li + li": { mt: 0.5 } }}>
          {entries.map((entry) => (
            <Typography component="li" variant="body2" key={entry.id}>
              {entry.actor_name} {describeActivity(entry)}
            </Typography>
          ))}
        </Box>
      </Box>
      <Box
        component="svg"
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        sx={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: POCKET_HEIGHT, borderRadius: "0 0 10px 10px" }}
      >
        <path d="M0 0 L50 52 L100 0 V100 H0 Z" fill={plum.bg} />
        <path d="M0 0 L50 52 L100 0" fill="none" stroke={plum.border} strokeOpacity={0.5} vectorEffect="non-scaling-stroke" />
      </Box>
    </Box>
  );
}
