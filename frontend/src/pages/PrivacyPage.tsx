// Not reviewed by a lawyer. Get that done before real families rely on it.
import { Box, Link, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { MarketingLayout } from "../components/marketing/MarketingLayout";
import { ProsePage, ProseSection, proseBodySx } from "../components/marketing/ProsePage";
import { DELETION_CONTACT_URL } from "../components/marketing/siteLinks";
import { visuallyHidden } from "../components/marketing/visuallyHidden";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

// The bold lead that opens each item of "What Caretree stores".
function Lead({ children }: { children: ReactNode }) {
  return (
    <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>
      {children}
    </Box>
  );
}

export function PrivacyPage() {
  useDocumentTitle("Privacy");

  return (
    <MarketingLayout>
      <ProsePage
        title="Privacy, in plain language"
        intro="Caretree holds things that matter: a parent's medications, who paid for what, a scan of an insurance card. This page says what's kept, where it lives, and who can see it."
        updated={{ label: "December 30, 2026", dateTime: "2026-12-30" }}
      >
        <ProseSection title="What Caretree stores">
          <Box component="ul" sx={{ ...proseBodySx, pl: 3, m: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <li>
              <Lead>Your account.</Lead> Your name, your email, and a scrambled (hashed) version of your password,
              never the password itself. If you sign in with Google, the ID Google gives your account instead of a
              password.
            </li>
            <li>
              <Lead>What your family adds.</Lead> Parents and their key info (doctor, medications, allergies,
              insurance, emergency contact), tasks and notes, expenses and who owes what, and documents.
            </li>
            <li>
              <Lead>A record of activity.</Lead> Who added, changed, or finished what, so your family can see it. An
              entry keeps the name of the thing even after the thing is deleted.
            </li>
            <li>
              <Lead>Email addresses you invite.</Lead> If you invite a sibling by email, their address is saved with
              your family.
            </li>
          </Box>
        </ProseSection>

        <ProseSection title="Where it lives">
          <Typography sx={proseBodySx}>
            Everything except files is in a Postgres database hosted by Supabase. Files are in Supabase's private
            storage. There are no public links to them: each download goes through Caretree's own server, which first
            checks that you belong to that family.
          </Typography>
        </ProseSection>

        <ProseSection title="Who can see it">
          <Typography sx={proseBodySx}>
            Only people who've joined your family. Joining takes your invite code and nothing else, so anyone you
            give it to can get in, and so can anyone they pass it to. Viewers can see everything and change nothing.
            I run the servers and the database, so I'm technically able to see what's stored too.
          </Typography>
        </ProseSection>

        <ProseSection title="The demo">
          <Typography sx={proseBodySx}>
            Each demo is its own sample family with made-up people, separate from every real family. It expires after
            24 hours, and the sample family, its files, and its accounts are deleted soon after. Please don't put
            real medical details in it.
          </Typography>
        </ProseSection>

        <ProseSection title="Emails">
          <Typography sx={proseBodySx}>
            Caretree sends family invites, a note when a task is assigned to you, and a digest if you ask for one.
            The digest is off until you turn it on. It lists recent activity, which can include task titles, expense
            descriptions, and document names. Change or turn off both the task emails and the digest in Settings.
            Email is delivered by a service called Resend.
          </Typography>
        </ProseSection>

        <ProseSection title="Ads and tracking">
          <Typography sx={proseBodySx}>
            None. No ads, no analytics, no tracking scripts, and nothing about your family is ever sold. Caretree
            does load its fonts and its "Sign in with Google" button from Google, so Google can see that your browser
            asked for them. Your browser also remembers that you're signed in and a few display choices, like dark
            mode.
          </Typography>
        </ProseSection>

        <ProseSection title="Taking a copy">
          <Typography sx={proseBodySx}>
            Export your family's tasks and expenses as CSV files from the Tasks and Expenses pages. Documents can be
            downloaded one at a time.
          </Typography>
        </ProseSection>

        <ProseSection title="Deleting things">
          <Typography sx={proseBodySx}>
            You can delete tasks, expenses, and documents yourself, and a family's owner can delete a parent's
            profile. There's no button yet for deleting a whole family or your account. To have either one deleted,{" "}
            <Link href={DELETION_CONTACT_URL} target="_blank" rel="noopener noreferrer" underline="always">
              message me on LinkedIn
              <Box component="span" sx={visuallyHidden}>
                {" "}
                (opens in new tab)
              </Box>
            </Link>{" "}
            and I'll do it by hand.
          </Typography>
        </ProseSection>
      </ProsePage>
    </MarketingLayout>
  );
}
