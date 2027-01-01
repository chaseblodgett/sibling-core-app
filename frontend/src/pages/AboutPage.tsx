import { Box, Button, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { ArchitectureDiagram } from "../components/marketing/ArchitectureDiagram";
import { MarketingLayout } from "../components/marketing/MarketingLayout";
import { OpensInNewTab } from "../components/marketing/OpensInNewTab";
import { Lead, ProseColumn, ProseList, ProsePage, ProseSection, proseBodySx } from "../components/marketing/ProsePage";
import { GITHUB_URL, LINKEDIN_URL } from "../components/marketing/siteLinks";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

// Chase: replace all three with your own story before this page ships.
const STORY_PLACEHOLDERS = [
  "[Your story: the moment you saw a family, yours or another, trying to coordinate care and dropping something]",
  "[Your story: what people were using instead, and where it broke]",
  "[Your story: why you decided to build this]",
];

export function AboutPage() {
  useDocumentMeta({
    title: "About",
    description:
      "Why Caretree exists, who it's for, and how it's built: a React app talking to a Go API, with Postgres and private file storage on Supabase.",
  });

  return (
    <MarketingLayout>
      <ProsePage title="Why I built Caretree">
        <ProseColumn>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 4 }}>
            {STORY_PLACEHOLDERS.map((placeholder) => (
              <Typography
                key={placeholder}
                sx={{ ...proseBodySx, p: 2.5, border: "1px dashed", borderColor: "text.secondary", borderRadius: 1 }}
              >
                {placeholder}
              </Typography>
            ))}
          </Box>
          <Typography sx={proseBodySx}>
            Caretree isn't a hospital portal or a tool for professional caregivers. It's for the family doing this
            themselves, usually from different cities and around jobs, where the work tends to land on whichever
            sibling picks up the phone. It puts the tasks, the money, and the paperwork in one place everyone can see.
          </Typography>
        </ProseColumn>

        <ProseSection title="How it's built">
          <Typography sx={proseBodySx}>
            For the technically curious: Caretree is a React single-page app talking to a Go API, with Postgres and
            private file storage behind it.
          </Typography>
        </ProseSection>

        <ArchitectureDiagram />

        <ProseColumn>
          <ProseList>
            <li>
              <Lead>Frontend.</Lead> React 19, TypeScript, and MUI, with a custom theme in light and dark.
            </li>
            <li>
              <Lead>API.</Lead> Go with Echo, in three layers: handlers for HTTP, services for the rules, repositories
              for SQL. Services are unit-tested against mocked repositories.
            </li>
            <li>
              <Lead>Data.</Lead> Postgres and private file storage, both on Supabase. The browser never talks to either
              one directly.
            </li>
            <li>
              <Lead>Sign-in.</Lead> Email and password, or Google. The API issues its own signed tokens, so Supabase
              Auth isn't involved.
            </li>
            <li>
              <Lead>The live demo.</Lead> Every visitor gets a freshly seeded family. A background job in the API
              clears it out after 24 hours.
            </li>
            <li>
              <Lead>The digest.</Lead> Another background job gathers each person's recent family activity into a daily
              or weekly email. If nothing happened, nothing is sent.
            </li>
          </ProseList>

          <Box sx={{ mt: 5, display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5 }}>
            <ExternalButton href={GITHUB_URL}>See the code on GitHub</ExternalButton>
            <ExternalButton href={LINKEDIN_URL}>Connect on LinkedIn</ExternalButton>
          </Box>
        </ProseColumn>
      </ProsePage>
    </MarketingLayout>
  );
}

function ExternalButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      variant="outlined"
      size="large"
      sx={{ minHeight: 44 }}
    >
      {children}
      <OpensInNewTab />
    </Button>
  );
}
