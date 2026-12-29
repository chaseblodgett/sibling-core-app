import { Avatar } from "@mui/material";
import type { SiblingWithColor } from "./marshShared";

interface SiblingAvatarProps {
  sibling: SiblingWithColor;
  /** Set when no name is written next to the avatar. */
  labelled?: boolean;
}

// Uses the garden palette's background/text pair directly, because
// FamilyAvatar's white-on-border-colour styling is below AA; the
// family's own avatar reaches AA with its `highContrast` prop instead.
export function SiblingAvatar({ sibling, labelled = false }: SiblingAvatarProps) {
  return (
    <Avatar
      {...(labelled ? { role: "img", "aria-label": sibling.fullName } : { "aria-hidden": true })}
      sx={{ width: 28, height: 28, bgcolor: sibling.color.bg, color: sibling.color.text, fontSize: 13, fontWeight: 600 }}
    >
      {sibling.fullName.charAt(0)}
    </Avatar>
  );
}
