import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { RefObject } from "react";
import { chatTimeline, cssTransition, motionDuration } from "../../theme/motion";
import { firstName } from "../../utils/name";
import type { MarshSibling } from "./marshShared";
import { marshSiblings, siblingDaniel, siblingKevin, siblingSarah, withSiblingColors } from "./marshShared";
import { SiblingAvatar } from "./SiblingAvatar";
import type { RowKind, TravelRefs } from "./useTravel";
import { smallPhone } from "./VignetteFrame";

interface Message {
  sender: MarshSibling;
  time: string;
  dateTime: string;
  text: string;
  /** The row this message turns into. The others are noise. */
  becomes?: RowKind;
  /** Space above, in theme units: replies minutes apart sit close
   * together, ones hours apart don't. */
  gap: number;
  /** How far it sits from its own side, so the edges don't line up. */
  inset: number;
}

// docs/MARKETING_COPY.md §3.2, word for word.
const MESSAGES: Message[] = [
  {
    sender: siblingSarah,
    time: "9:14 PM",
    dateTime: "21:14",
    text: "can someone call the pharmacy, the refill didn't go through again",
    becomes: "task",
    gap: 0,
    inset: 0,
  },
  {
    sender: siblingDaniel,
    time: "11:52 PM",
    dateTime: "23:52",
    text: "sorry just saw this, long day",
    gap: 1.5,
    inset: 1.5,
  },
  {
    sender: siblingKevin,
    time: "7:03 AM",
    dateTime: "07:03",
    text: "wait i thought you had the insurance card",
    becomes: "document",
    gap: 2,
    inset: 1,
  },
  {
    sender: siblingSarah,
    time: "7:05 AM",
    dateTime: "07:05",
    text: "no that was you in march lol",
    gap: 0.75,
    inset: 0,
  },
  {
    sender: siblingDaniel,
    time: "6:40 PM",
    dateTime: "18:40",
    text: "did we ever figure out who's paying the copay back",
    becomes: "expense",
    gap: 2,
    inset: 0,
  },
];

const KEPT = MESSAGES.filter((message) => message.becomes);

// For the punctuation that only a screen reader needs, between the parts
// that size and weight tell apart on screen.
const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "pre",
};

interface GroupChatProps {
  labelledBy: string;
  /** Whether it shares a stage with the list. If not, nothing animates. */
  staged: boolean;
  /** Whether the messages have come in. They do so once, one by one. */
  arrived: boolean;
  /** Whether the chat has turned into the list. */
  resolved: boolean;
  /** Put each kept message on its row. */
  transforms: Partial<Record<RowKind, string>>;
  travelRefs: RefObject<TravelRefs>;
}

/**
 * The siblings' group chat. Daniel's messages are on the right, because he
 * is who the demo signs a visitor in as.
 */
export function GroupChat({ labelledBy, staged, arrived, resolved, transforms, travelRefs }: GroupChatProps) {
  const siblings = withSiblingColors(marshSiblings, useTheme().palette.mode);

  return (
    <Box
      component="ol"
      // Safari drops the list role along with the markers.
      role="list"
      aria-labelledby={labelledBy}
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
        display: "flex",
        flexDirection: "column",
        // Messages travel in front of the list, then leave it to the pointer.
        zIndex: 1,
        pointerEvents: resolved ? "none" : undefined,
      }}
    >
      {MESSAGES.map((message, index) => {
        const { becomes } = message;
        const sender = siblings.find((sibling) => sibling.id === message.sender.id)!;
        const own = sender.id === siblingDaniel.id;
        const arrival: [number, number] = [motionDuration.base, index * chatTimeline.arrivalGap];

        return (
          <Box
            component="li"
            key={message.dateTime}
            sx={{
              // Kept apart from the move to a row, below, so that one can
              // start while a message is still coming in.
              opacity: arrived ? 1 : 0,
              transform: arrived ? "none" : "translateY(12px)",
              ...(staged && arrived && cssTransition({ opacity: arrival, transform: arrival })),
              alignSelf: own ? "flex-end" : "flex-start",
              maxWidth: { xs: "88%", sm: 460 },
              mt: message.gap,
              [own ? "mr" : "ml"]: message.inset,
            }}
          >
            <Box
              style={{ transform: resolved && becomes ? transforms[becomes] : "none" }}
              sx={{
                display: "flex",
                flexDirection: own ? "row-reverse" : "row",
                alignItems: "flex-end",
                gap: 1,
                opacity: resolved ? 0 : 1,
                ...(staged && cssTransition(messageTransition(message, resolved))),
              }}
            >
              <SiblingAvatar sibling={sender} />
              <Typography
                component="div"
                sx={{
                  position: "relative",
                  px: 1.5,
                  py: 1,
                  // Squared off next to its sender.
                  borderRadius: own ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  bgcolor: sender.color.bg,
                  color: sender.color.text,
                  lineHeight: 1.4,
                  [smallPhone]: { fontSize: 14 },
                }}
              >
                <Typography component="div" variant="caption">
                  <Box component="span" sx={{ fontWeight: 600 }}>
                    {firstName(sender.fullName)}
                  </Box>
                  <Box component="span" sx={visuallyHidden}>
                    {", "}
                  </Box>
                  <Box component="time" dateTime={message.dateTime} sx={{ ml: 0.75 }}>
                    {message.time}
                  </Box>
                  <Box component="span" sx={visuallyHidden}>
                    {": "}
                  </Box>
                </Typography>
                <div
                  ref={(element) => {
                    if (becomes) travelRefs.current[becomes].from = element;
                  }}
                >
                  {message.text}
                </div>
              </Typography>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

function messageTransition(message: Message, resolved: boolean): Parameters<typeof cssTransition>[0] {
  const { fast, base, slow } = motionDuration;
  // The noise goes first, and comes back last.
  if (!message.becomes) return { opacity: resolved ? [base] : [base, slow] };
  const offset = KEPT.indexOf(message) * chatTimeline.stagger;
  return {
    transform: [slow, chatTimeline.depart + offset],
    opacity: [fast, resolved ? chatTimeline.land + offset : offset],
  };
}
