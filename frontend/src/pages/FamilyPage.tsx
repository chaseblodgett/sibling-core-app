import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError } from "../api/client";
import { familyApi } from "../api/family";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { FamilySection } from "../components/FamilySection";
import { FormDialog } from "../components/FormDialog";
import { SkeletonTaskRow } from "../components/SkeletonTaskRow";
import { useAuth } from "../context/AuthContext";
import { useFamilies } from "../context/FamilyContext";
import { useNotify } from "../context/NotificationContext";
import { useConfirm } from "../hooks/useConfirm";
import { familyColorMap } from "../utils/familyColor";
import type { FamilyColor } from "../utils/familyColor";
import { initials } from "../utils/name";
import type { Family, FamilyInvite, Member } from "../types";

export function FamilyPage() {
  const theme = useTheme();
  const { families, loading: familiesLoading, reload } = useFamilies();
  const notify = useNotify();

  const [createName, setCreateName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [onboardSubmitting, setOnboardSubmitting] = useState(false);
  const [onboardError, setOnboardError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setOnboardError(null);
    setOnboardSubmitting(true);
    try {
      await familyApi.create(createName);
      notify(`${createName} is ready to go.`);
      setCreateName("");
      await reload();
    } catch (err) {
      setOnboardError(err instanceof ApiError ? err.message : "Couldn't create the family.");
    } finally {
      setOnboardSubmitting(false);
    }
  }

  async function handleJoin(e: FormEvent) {
    e.preventDefault();
    setOnboardError(null);
    setOnboardSubmitting(true);
    try {
      await familyApi.join(joinCode);
      notify("You're in!");
      setJoinCode("");
      await reload();
    } catch (err) {
      setOnboardError(err instanceof ApiError ? err.message : "Couldn't join with that invite code.");
    } finally {
      setOnboardSubmitting(false);
    }
  }

  if (familiesLoading) {
    return (
      <>
        <Skeleton variant="text" width={120} height={40} />
        <Grid container spacing={2} sx={{ mb: 2, mt: 0.5 }}>
          {[0, 1].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6 }}>
              <Paper sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <Box>
                    <Skeleton variant="text" width={140} height={28} />
                    <Skeleton variant="text" width="80%" height={20} />
                  </Box>
                  <Skeleton variant="rounded" width="100%" height={56} />
                  <Skeleton variant="rounded" width={140} height={36} />
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
        <Paper sx={{ overflow: "hidden" }}>
          <Box sx={{ px: 3, py: 1.5 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <Skeleton variant="circular" width={28} height={28} />
              <Skeleton variant="text" width={160} height={24} />
            </Stack>
          </Box>
          <List disablePadding>
            {[0, 1].map((j) => (
              <SkeletonTaskRow key={j} />
            ))}
          </List>
        </Paper>
      </>
    );
  }

  const colors = familyColorMap(families, theme.palette.mode);

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Family
      </Typography>

      {onboardError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {onboardError}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2} component="form" onSubmit={handleCreate}>
              <Box>
                <Typography variant="h6" component="h2">
                  Create a family
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Start a new family and invite siblings to join.
                </Typography>
              </Box>
              <TextField
                label="Family name"
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                required
                fullWidth
              />
              <Button type="submit" variant="contained" disabled={onboardSubmitting}>
                Create family
              </Button>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2} component="form" onSubmit={handleJoin}>
              <Box>
                <Typography variant="h6" component="h2">
                  Join a family
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Already have an invite code from a sibling?
                </Typography>
              </Box>
              <TextField
                label="Invite code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                required
                fullWidth
              />
              <Button type="submit" variant="outlined" disabled={onboardSubmitting}>
                Join family
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {families.length === 0 ? (
        <Alert severity="info">You're not part of any family yet — create or join one above.</Alert>
      ) : (
        <Stack spacing={3}>
          {families.map((family) => (
            <FamilyCard key={family.id} family={family} color={colors.get(family.id)!} />
          ))}
        </Stack>
      )}
    </>
  );
}

function FamilyCard({ family, color }: { family: Family; color: FamilyColor }) {
  const { user } = useAuth();
  const { reload } = useFamilies();
  const notify = useNotify();
  const { state: confirmState, confirm, close: closeConfirm, handleConfirm } = useConfirm();

  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(family.name);
  const [renameSaving, setRenameSaving] = useState(false);

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [sentInvites, setSentInvites] = useState<FamilyInvite[]>([]);
  const [copied, setCopied] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMembers(await familyApi.listMembers(family.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load members.");
    } finally {
      setLoading(false);
    }
  }, [family.id]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInviteSubmitting(true);
    try {
      const invite = await familyApi.invite(family.id, inviteEmail);
      setSentInvites((prev) => [invite, ...prev]);
      notify(`Invite sent to ${inviteEmail}.`);
      setInviteEmail("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send that invite.");
    } finally {
      setInviteSubmitting(false);
    }
  }

  function confirmRemove(member: Member) {
    confirm({
      title: "Remove member?",
      message: `Remove ${member.full_name || member.email} from ${family.name}? They'll need a new invite to rejoin.`,
      confirmLabel: "Remove",
      destructive: true,
      onConfirm: () => handleRemove(member.id),
    });
  }

  async function handleRemove(memberId: string) {
    setError(null);
    try {
      await familyApi.removeMember(family.id, memberId);
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      notify("Member removed.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't remove that member.");
    }
  }

  async function handleChangeRole(member: Member, role: Member["role"]) {
    setError(null);
    try {
      const updated = await familyApi.updateMemberRole(family.id, member.id, role);
      setMembers((prev) => prev.map((m) => (m.id === member.id ? updated : m)));
      notify(
        role === "viewer"
          ? `${member.full_name || member.email} can now see this family but not change anything.`
          : `${member.full_name || member.email} can now edit this family again.`,
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't change that member's role.");
    }
  }

  function openRename() {
    setNewName(family.name);
    setRenaming(true);
  }

  async function handleSaveRename() {
    if (!newName.trim()) {
      notify("Family name is required.", "error");
      return;
    }
    setRenameSaving(true);
    try {
      await familyApi.rename(family.id, newName);
      notify("Family renamed.");
      setRenaming(false);
      await reload();
    } catch (err) {
      notify(err instanceof ApiError ? err.message : "Couldn't rename that family.", "error");
    } finally {
      setRenameSaving(false);
    }
  }

  function handleCopyInviteCode() {
    navigator.clipboard.writeText(family.invite_code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const isOwner = members.find((m) => m.user_id === user?.id)?.role === "owner";

  return (
    <FamilySection
      family={family}
      color={color}
      action={
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Typography variant="body2" sx={{ color: color.text }}>
            {loading ? "Loading…" : `${members.length} ${members.length === 1 ? "member" : "members"}`}
          </Typography>
          {isOwner && <Chip label="Owner" size="small" sx={{ bgcolor: color.border, color: "#fff" }} />}
          {isOwner && (
            <Tooltip title="Rename family">
              <IconButton size="small" aria-label="Rename family" onClick={openRename} sx={{ color: color.text }}>
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      }
    >
      <Box sx={{ p: 3 }}>
        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={loadMembers}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        <TextField
          label="Invite code"
          value={family.invite_code}
          fullWidth
          slotProps={{
            input: {
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  <Tooltip title="Copy invite code">
                    <IconButton onClick={handleCopyInviteCode} edge="end" aria-label="Copy invite code">
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              ),
            },
          }}
          helperText={copied ? "Copied to clipboard" : "Share this code so a sibling can join"}
        />

        {isOwner && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" gutterBottom>
              Invite by email
            </Typography>
            <Stack direction="row" spacing={2} component="form" onSubmit={handleInvite}>
              <TextField
                label="Email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
                fullWidth
                size="small"
              />
              <Button type="submit" variant="contained" disabled={inviteSubmitting}>
                Send invite
              </Button>
            </Stack>
            {sentInvites.length > 0 && (
              <List dense sx={{ mt: 1 }}>
                {sentInvites.map((invite) => (
                  <ListItem key={invite.id} disableGutters>
                    <ListItemText primary={invite.email} secondary="Invited — share the code above with them too" />
                  </ListItem>
                ))}
              </List>
            )}
          </>
        )}
      </Box>

      <Divider />
      <List>
        {members.map((member) => (
          <ListItem
            key={member.id}
            secondaryAction={
              isOwner &&
              member.user_id !== user?.id && (
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Select
                    size="small"
                    value={member.role === "owner" ? "member" : member.role}
                    onChange={(e) => handleChangeRole(member, e.target.value as Member["role"])}
                    sx={{ minWidth: 110 }}
                  >
                    <MenuItem value="member">Member</MenuItem>
                    <MenuItem value="viewer">Viewer</MenuItem>
                  </Select>
                  <Tooltip title="Remove member">
                    <IconButton edge="end" aria-label="Remove member" onClick={() => confirmRemove(member)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              )
            }
          >
            <ListItemAvatar>
              <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: "action.selected", color: "text.primary" }}>
                {initials(member.full_name || member.email)}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={member.full_name || member.email}
              secondary={member.role === "owner" ? "Owner" : member.role === "viewer" ? "Viewer (read-only)" : "Member"}
            />
          </ListItem>
        ))}
      </List>
      {confirmState && (
        <ConfirmDialog
          open
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          destructive={confirmState.destructive}
          onConfirm={handleConfirm}
          onCancel={closeConfirm}
        />
      )}

      {renaming && (
        <FormDialog
          open
          title="Rename family"
          onClose={() => setRenaming(false)}
          onSave={handleSaveRename}
          saving={renameSaving}
        >
          <TextField
            label="Family name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            fullWidth
            autoFocus
          />
        </FormDialog>
      )}
    </FamilySection>
  );
}
