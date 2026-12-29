import { Avatar } from "@mui/material";
import type { FamilyColor } from "../utils/familyColor";

interface FamilyAvatarProps {
  name: string;
  color: FamilyColor;
  size?: number;
  /** Uses the family's text and background colours, a pair that passes AA. */
  highContrast?: boolean;
}

export function FamilyAvatar({ name, color, size = 32, highContrast = false }: FamilyAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <Avatar
      sx={{
        bgcolor: highContrast ? color.text : color.border,
        color: highContrast ? color.bg : "#fff",
        width: size,
        height: size,
        fontSize: Math.round(size * 0.45),
        fontWeight: 600,
      }}
    >
      {initial}
    </Avatar>
  );
}
