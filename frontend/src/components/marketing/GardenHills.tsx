import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { tabularNums } from "../../theme/theme";
import { Logo } from "../Logo";
import { useMarketingPalette } from "./marketingPalette";

// x is measured from the middle of the page, so a wider window shows more of
// the drawing instead of stretching it. The hills run past the bottom, to
// keep their edge lines out of sight there.
const WIDTH = 8000;
const HEIGHT = 300;
const SAGE =
  "M-4000 320V150C-3800 150 -3700 60 -3400 60C-3060 60 -2900 160 -2640 160C-2400 160 -2200 146 -2000 110C-1900 92 -1840 84 -1760 84C-1560 84 -1480 156 -1300 156C-1000 156 -760 40 -460 40C-240 40 -150 186 110 186C400 186 640 68 940 68C1180 68 1270 160 1460 160C1660 160 1800 100 2000 92C2150 86 2260 70 2440 70C2740 70 2860 164 3160 164C3480 164 3660 80 4000 80V320Z";
const GOLD =
  "M-4000 320V210C-3820 210 -3660 130 -3400 130C-3180 130 -3120 214 -2920 214C-2700 214 -2660 120 -2460 120C-2260 120 -2160 180 -2000 180C-1860 180 -1640 126 -1430 126C-1140 126 -1000 226 -640 226C-260 226 10 92 330 92C640 92 800 206 1120 206C1380 206 1480 112 1720 112C1840 112 1920 132 2000 150C2120 177 2260 216 2480 216C2780 216 2900 104 3200 104C3520 104 3700 190 4000 190V320Z";
const CLAY =
  "M-4000 320V180C-3780 180 -3600 232 -3320 232C-3020 232 -2920 150 -2640 150C-2400 150 -2240 224 -2000 224C-1760 224 -1560 212 -1340 188C-1160 168 -1010 142 -820 142C-520 142 -330 230 -40 230C150 230 330 162 720 162C1010 166 1160 234 1500 234C1700 234 1860 204 2000 196C2140 188 2300 158 2540 158C2840 158 2980 232 3280 232C3560 232 3740 176 4000 176V320Z";
const FRONT =
  "M-4000 320V236C-3800 236 -3640 266 -3400 266C-3120 266 -3000 224 -2760 224C-2580 224 -2540 264 -2360 264C-2220 264 -2140 244 -2000 244C-1820 244 -1720 266 -1540 266C-1260 266 -1120 222 -900 222C-680 222 -560 262 -400 262C-240 262 -200 192 -56 192C130 192 250 266 560 266C830 264 940 234 1140 234C1360 234 1500 266 1720 266C1840 266 1920 252 2000 246C2120 237 2260 220 2460 220C2740 220 2900 266 3180 266C3480 266 3700 230 4000 230V320Z";

// Each `ground` is a little below the front hill's edge, which covers the
// foot of the trunk and of the stake.
const TREE = { x: -56, ground: 194, size: 128 };
const TAG = { ground: 204, stake: 28 };
// Where the trunk path in Logo.tsx ends, in its 64-unit box.
const TRUNK_END = 58 / 64;

const VIEW_BOX = `${-WIDTH / 2} 0 ${WIDTH} ${HEIGHT}`;
const units = (n: number) => `calc(${n} * var(--unit))`;

/**
 * The page's one illustration: the logo's tree on the nearest of four hills,
 * beside a plant label with the invite code from How it works. The nearest
 * hill is paper, like the footer below it.
 */
export function GardenHills() {
  const theme = useTheme();
  const { sage, gold, clay } = useMarketingPalette(theme.palette.mode);

  return (
    <Box
      aria-hidden
      sx={{
        "--unit": { xs: "0.75px", sm: "1px" },
        position: "relative",
        overflow: "hidden",
        height: units(HEIGHT),
        "& > svg": {
          position: "absolute",
          top: 0,
          left: "50%",
          width: units(WIDTH),
          height: units(HEIGHT),
          transform: "translateX(-50%)",
          stroke: theme.palette.divider,
        },
      }}
    >
      <svg viewBox={VIEW_BOX}>
        <path d={SAGE} fill={sage.bg} />
        <path d={GOLD} fill={gold.bg} />
        <path d={CLAY} fill={clay.bg} />
      </svg>

      <Box
        sx={{
          position: "absolute",
          left: `calc(50% + ${units(TREE.x)})`,
          top: units(TREE.ground),
          transform: `translate(-50%, ${-TRUNK_END * 100}%)`,
          display: "flex",
          "& svg": { width: units(TREE.size), height: units(TREE.size) },
        }}
      >
        <Logo variant="mark" size={TREE.size} />
      </Box>

      <Box
        sx={{
          position: "absolute",
          left: "calc(50% + 8px)",
          // From the bottom, because the label's px height isn't in units.
          bottom: units(HEIGHT - TAG.ground),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: "rotate(4deg)",
          transformOrigin: "50% 100%",
        }}
      >
        {/* In px, not units, so the code stays readable on phones. */}
        <Box
          sx={{
            px: 1.25,
            py: 0.5,
            bgcolor: "background.paper",
            border: 1,
            borderColor: "divider",
            borderRadius: "4px",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: "text.primary",
            ...tabularNums,
          }}
        >
          38APY4NB
        </Box>
        <Box sx={{ width: "2px", height: units(TAG.stake), bgcolor: "text.secondary" }} />
      </Box>

      <svg viewBox={VIEW_BOX}>
        <path d={FRONT} fill={theme.palette.background.paper} />
      </svg>
    </Box>
  );
}
