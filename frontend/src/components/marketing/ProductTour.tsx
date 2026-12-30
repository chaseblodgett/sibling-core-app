import { Box, Container, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { lazy, useId } from "react";
import type { ComponentType } from "react";
import type { SvgIconComponent } from "@mui/icons-material";
import { ActivityIcon, DocumentIcon, ExpenseIcon, TaskIcon } from "../../theme/icons";
import { LazyVisual } from "./LazyVisual";
import { useMarketingPalette } from "./marketingPalette";
import type { MarketingPalette } from "./marketingPalette";
import { ScrollReveal } from "./ScrollReveal";
import { smallPhone } from "./VignetteFrame";
import type { ReservedHeight } from "./VignetteFrame";

const TasksVisual = lazy(() => import("./TasksVisual").then((module) => ({ default: module.TasksVisual })));
const ExpensesVisual = lazy(() => import("./ExpensesVisual").then((module) => ({ default: module.ExpensesVisual })));
const DocumentsVisual = lazy(() => import("./DocumentsVisual").then((module) => ({ default: module.DocumentsVisual })));
const ActivityVisual = lazy(() => import("./ActivityVisual").then((module) => ({ default: module.ActivityVisual })));

interface Feature {
  headline: string;
  body: string;
  points: string[];
  icon: SvgIconComponent;
  color: keyof Pick<MarketingPalette, "clay" | "sage" | "dustyBlue" | "plum">;
  visual: ComponentType;
  /** What the visual's content needs at each width. */
  visualHeight: ReservedHeight;
}

const FEATURES: Feature[] = [
  {
    headline: "Assigned, not asked about.",
    body: "Every task has an owner and a due date. Recurring ones too, for things that repeat: a weekly check-in call, a monthly refill. Overdue, today, and this week sort themselves automatically, so nobody has to ask what's left.",
    points: [
      "Tie a task to a specific parent, if your family is coordinating care for more than one.",
      "Add notes directly on the task, so the context doesn't live in a separate text thread.",
    ],
    icon: TaskIcon,
    color: "clay",
    visual: TasksVisual,
    visualHeight: {
      height: { xs: 632, sm: 550, md: 580, lg: 466 },
      "@media (max-width: 374.95px)": { height: 672 },
      [smallPhone]: { height: 704 },
      "@media (min-width: 670px) and (max-width: 899.95px)": { height: 466 },
      "@media (min-width: 1072px) and (max-width: 1199.95px)": { height: 524 },
    },
  },
  {
    headline: "Split it, track it, settle it.",
    body: "Log an expense once and Caretree splits it, evenly or by exact amount, and keeps a running balance of who owes what. Attach the receipt right then, so it's never a separate step later.",
    points: [
      "Categorize by type (copay, pharmacy, groceries), so a month's spending actually means something.",
      "Tie an expense to a specific parent too, same as tasks.",
    ],
    icon: ExpenseIcon,
    color: "sage",
    visual: ExpensesVisual,
    visualHeight: { height: { xs: 617, sm: 643, md: 668, lg: 643 } },
  },
  {
    headline: "Find it before you need it.",
    body: "Insurance cards, discharge paperwork, the power of attorney: upload it once and any sibling can pull it up later, instead of digging through old texts and email.",
    points: [
      "Organize by category (insurance, medical, legal), so searching isn't necessary.",
      "Attach any document directly to an expense as its receipt.",
    ],
    icon: DocumentIcon,
    color: "dustyBlue",
    visual: DocumentsVisual,
    visualHeight: {
      height: { xs: 756, sm: 722, lg: 464 },
      "@media (max-width: 379.95px)": { height: 800 },
      "@media (min-width: 680px) and (max-width: 899.95px)": { height: 464 },
    },
  },
  {
    headline: "Catch up without six phone calls.",
    body: "A feed shows what's been done, and by whom, across tasks, expenses, and documents. Turn on a daily or weekly digest email in Settings, and it comes to you instead.",
    points: [
      "If you're in more than one family, one digest covers all of them.",
      "Turn it off completely whenever you want, right from Settings.",
    ],
    icon: ActivityIcon,
    color: "plum",
    visual: ActivityVisual,
    visualHeight: {
      height: { xs: 880, sm: 672, md: 734, lg: 564 },
      [smallPhone]: { height: 948 },
      "@media (min-width: 400px) and (max-width: 599.95px)": { height: 840 },
      "@media (min-width: 680px) and (max-width: 899.95px)": { height: 564 },
      "@media (min-width: 920px) and (max-width: 1199.95px)": { height: 692 },
    },
  },
];

/** The four features, each beside a picture of its own part of the app. */
export function ProductTour() {
  const palette = useMarketingPalette(useTheme().palette.mode);
  const headingId = useId();

  return (
    <Box component="section" id="features" aria-labelledby={headingId} sx={{ py: { xs: 8, md: 12 } }}>
      <Container sx={{ maxWidth: 1200 }}>
        <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance" }}>
          The four things you'll use every week
        </Typography>
        {FEATURES.map(({ headline, body, points, icon: Icon, color, visual, visualHeight }, index) => (
          <Box
            key={headline}
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                md: index % 2 === 0 ? "minmax(0, 5fr) minmax(0, 7fr)" : "minmax(0, 7fr) minmax(0, 5fr)",
              },
              columnGap: { md: 6, lg: 8 },
              rowGap: 4,
              alignItems: "center",
              mt: index === 0 ? { xs: 5, md: 7 } : { xs: 10, md: 16 },
            }}
          >
            <Box sx={{ order: { md: index % 2 }, textWrap: "pretty" }}>
              <Box
                aria-hidden
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 40,
                  height: 40,
                  mb: 2,
                  borderRadius: "10px",
                  bgcolor: palette[color].bg,
                  color: palette[color].text,
                }}
              >
                <Icon sx={{ fontSize: 22 }} />
              </Box>
              <Typography variant="h3" sx={{ fontSize: { xs: 24, md: 28 }, textWrap: "balance" }}>
                {headline}
              </Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary" }}>{body}</Typography>
              <Box
                component="ul"
                sx={{ mt: 2.5, mb: 0, pl: 2.5, "& li": { pl: 0.5 }, "& li + li": { mt: 1 }, "& li::marker": { color: palette[color].border } }}
              >
                {points.map((point) => (
                  <Typography component="li" key={point}>
                    {point}
                  </Typography>
                ))}
              </Box>
            </Box>
            <ScrollReveal>
              <LazyVisual component={visual} height={visualHeight} />
            </ScrollReveal>
          </Box>
        ))}
      </Container>
    </Box>
  );
}
