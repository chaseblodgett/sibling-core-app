import { Box, Container, Link, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { useId, useState } from "react";
import { ExpandIcon } from "../../theme/icons";
import { cssTransition, motionDuration } from "../../theme/motion";
import { FAQ_ITEMS, faqJsonLd } from "./faqData";
import type { FaqItem } from "./faqData";

// Splits an answer around its linked substring so the rendered text and the
// JSON-LD's plain string stay identical.
function renderAnswer(item: FaqItem): ReactNode {
  if (!item.link) return item.answer;
  const { text, href } = item.link;
  const start = item.answer.indexOf(text);
  if (start === -1) return item.answer;
  return (
    <>
      {item.answer.slice(0, start)}
      <Link href={href} underline="always">
        {text}
      </Link>
      {item.answer.slice(start + text.length)}
    </>
  );
}

/**
 * The FAQ accordion: one `FaqRow` per question, page ground, hairline rows.
 * Closed answers stay mounted so the collapse can animate, and hidden so
 * their links can't be tabbed to.
 */
export function Faq() {
  const headingId = useId();

  return (
    <Box component="section" id="faq" aria-labelledby={headingId} sx={{ py: { xs: 8, md: 10 } }}>
      <Container sx={{ maxWidth: 1200 }}>
        <Box sx={{ maxWidth: 800, mx: "auto" }}>
          <Typography id={headingId} variant="h2" sx={{ fontSize: { xs: 28, md: 36 }, textWrap: "balance", mb: { xs: 5, md: 6 } }}>
            Frequently asked questions
          </Typography>
          <Box
            component="ul"
            // Safari drops the list role along with the markers.
            role="list"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              borderColor: "divider",
              borderStyle: "solid",
              borderWidth: 0,
              // The line above the first row; each row supplies its own below.
              borderTopWidth: 1,
              "& > li": { borderColor: "divider", borderStyle: "solid", borderWidth: 0, borderBottomWidth: 1 },
            }}
          >
            {FAQ_ITEMS.map((item) => (
              <FaqRow item={item} key={item.question} />
            ))}
          </Box>
        </Box>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd() }} />
      </Container>
    </Box>
  );
}

function FaqRow({ item }: { item: FaqItem }) {
  const buttonId = useId();
  const panelId = useId();
  const [open, setOpen] = useState(false);

  return (
    <Box component="li">
      <Box component="h3" sx={{ m: 0 }}>
        <Box
          component="button"
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          sx={{
            width: "100%",
            minHeight: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            px: 0,
            py: 1.5,
            bgcolor: "transparent",
            border: "none",
            fontFamily: "inherit",
            fontSize: 18,
            fontWeight: 600,
            color: "text.primary",
            textAlign: "left",
            cursor: "pointer",
            // No fill: the text is flush with the row's edge, so a hover
            // background would look cramped against it.
            "@media (hover: hover)": {
              "&:hover": { color: "primary.main" },
              "&:hover .faq-chevron": { color: "primary.main" },
            },
            ...cssTransition({ color: [motionDuration.base] }),
          }}
        >
          <Box component="span">{item.question}</Box>
          <ExpandIcon
            aria-hidden
            className="faq-chevron"
            sx={{
              flexShrink: 0,
              // The glyph sits inset in its 24px box; pulled out so its
              // drawn stroke lines up with the hairline's own right edge.
              mr: "-6px",
              color: "text.secondary",
              transform: open ? "rotate(180deg)" : "none",
              ...cssTransition({ transform: [motionDuration.base], color: [motionDuration.base] }),
            }}
          />
        </Box>
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateRows: open ? "1fr" : "0fr",
          overflow: "hidden",
          ...cssTransition({ "grid-template-rows": [motionDuration.base] }),
        }}
      >
        {/* Required by the 0fr collapse trick: a grid row can't shrink
            below its content's height unless that content is itself
            clipped. The region role lives here, the box hidden while closed. */}
        <Box
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          sx={{
            overflow: "hidden",
            visibility: open ? "visible" : "hidden",
            // Closing: wait for the row to finish collapsing before the
            // link drops out of the tab order. Opening: visible at once.
            ...cssTransition({ visibility: [0, open ? 0 : motionDuration.base] }),
          }}
        >
          {/* pt clears the focus ring on the privacy answer's link: the
              panel above is clipped by overflow: hidden too. */}
          <Typography sx={{ pt: 1, pb: 3, color: "text.secondary", fontSize: 16, maxWidth: "65ch", textWrap: "pretty" }}>
            {renderAnswer(item)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
