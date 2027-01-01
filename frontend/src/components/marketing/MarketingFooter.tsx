import { Box, Container, Divider, Link, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { DEMO_LOADING_LABEL, useStartDemo } from "../../hooks/useStartDemo";
import { Logo } from "../Logo";
import { OpensInNewTab } from "./OpensInNewTab";
import { sectionLinkProps } from "./sectionLink";
import { GITHUB_URL, LINKEDIN_URL } from "./siteLinks";

const DEMO_LABEL = "Try the demo";

const linkSx = {
  color: "text.secondary", // quieter than the theme's own link-blue
  fontFamily: "inherit", // a <button> has its own UA default, unlike an anchor
  fontSize: 14,
  fontWeight: 500,
  lineHeight: "inherit", // same reason as fontFamily
  "&:focus-visible": { textDecoration: "underline" },
};

// Same height on every row, so columns of a different shape still line up.
const rowSx = { display: "flex", alignItems: "center", minHeight: { xs: 44, md: 28 } };

interface MarketingFooterProps {
  signedIn: boolean;
}

/**
 * Logo and tagline beside three link columns, a hairline, then the
 * copyright line. No top border on `/`, where it continues `GardenHills`'
 * front hill; a `divider` border everywhere else.
 */
export function MarketingFooter({ signedIn }: MarketingFooterProps) {
  const onHome = useLocation().pathname === "/";

  return (
    <Box
      component="footer"
      sx={{ bgcolor: "background.paper", ...(!onHome && { borderTop: 1, borderColor: "divider" }), py: 8 }}
    >
      <Container sx={{ maxWidth: 1200 }}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, justifyContent: "space-between", gap: { xs: 5, md: 6 } }}>
          <Box sx={{ maxWidth: 260 }}>
            <Logo size={28} />
            <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 14, textWrap: "pretty" }}>
              So no one sibling carries it all.
            </Typography>
          </Box>

          <Box
            component="nav"
            aria-label="Footer"
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))" },
              columnGap: { xs: 4, sm: 6 },
              rowGap: 4,
              width: "100%",
              maxWidth: { md: 640 },
            }}
          >
            <FooterColumn heading="Product">
              <FooterLink {...sectionLinkProps("features", onHome)}>Features</FooterLink>
              <DemoLinkItem signedIn={signedIn} />
              <FooterLink {...sectionLinkProps("faq", onHome)}>FAQ</FooterLink>
            </FooterColumn>

            <FooterColumn heading="Company">
              <FooterLink component={RouterLink} to="/about">
                About
              </FooterLink>
              <Box component="li" sx={rowSx}>
                <Typography sx={{ color: "text.secondary", fontSize: 14 }}>Built by Chase Blodgett</Typography>
              </Box>
              <Box component="li" sx={{ display: "flex", gap: 3 }}>
                <ExternalFooterLink href={GITHUB_URL}>GitHub</ExternalFooterLink>
                <ExternalFooterLink href={LINKEDIN_URL}>LinkedIn</ExternalFooterLink>
              </Box>
            </FooterColumn>

            <FooterColumn heading="Legal" inlineOnPhones>
              <FooterLink component={RouterLink} to="/privacy">
                Privacy
              </FooterLink>
              <FooterLink component={RouterLink} to="/terms">
                Terms
              </FooterLink>
            </FooterColumn>
          </Box>
        </Box>

        <Divider sx={{ mt: { xs: 5, md: 6 }, mb: 3 }} />
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          © 2026 Caretree
        </Typography>
      </Container>
    </Box>
  );
}

interface FooterColumnProps {
  heading: string;
  children: ReactNode;
  /** Below `sm`, a full-width row with the heading and links on one line. */
  inlineOnPhones?: boolean;
}

function FooterColumn({ heading, children, inlineOnPhones }: FooterColumnProps) {
  const inlineSx = inlineOnPhones && { display: { xs: "flex", sm: "block" }, alignItems: "baseline", columnGap: 3 };

  return (
    <Box sx={{ gridColumn: inlineOnPhones ? { xs: "1 / -1", sm: "auto" } : undefined, ...inlineSx }}>
      <Typography
        variant="overline"
        sx={{
          display: "block",
          color: "text.primary",
          fontWeight: 600,
          lineHeight: 1.4,
          mb: inlineOnPhones ? { xs: 0, sm: 1 } : 1,
        }}
      >
        {heading}
      </Typography>
      <Box component="ul" role="list" sx={{ listStyle: "none", m: 0, p: 0, ...inlineSx }}>
        {children}
      </Box>
    </Box>
  );
}

// The only two shapes a footer link is ever called with: a plain `href`,
// or `sectionLinkProps`'/a route's `component={RouterLink} to=`.
type FooterLinkProps = { children: ReactNode } & ({ href: string } | { component: typeof RouterLink; to: string });

function FooterLink(props: FooterLinkProps) {
  return (
    <Box component="li">
      <Link underline="hover" sx={{ ...rowSx, ...linkSx }} {...props} />
    </Box>
  );
}

function ExternalFooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ ...rowSx, ...linkSx }}>
      {children}
      <OpensInNewTab />
    </Link>
  );
}

function DemoLinkItem({ signedIn }: { signedIn: boolean }) {
  const { loading: authLoading } = useAuth();
  const { start, loading } = useStartDemo();

  if (signedIn) return null; // no demo link once signed in, as in the hero

  return (
    // Hidden, not omitted, while auth settles, so it can't pop in afterward.
    <Box component="li" sx={{ visibility: authLoading ? "hidden" : undefined }}>
      {/* A real button: it starts the demo rather than navigating. */}
      <Box
        component="button"
        type="button"
        onClick={loading ? undefined : start}
        aria-disabled={loading}
        sx={{
          ...rowSx,
          ...linkSx,
          width: "100%",
          bgcolor: "transparent",
          border: "none",
          p: 0,
          m: 0,
          textAlign: "left",
          cursor: loading ? "default" : "pointer",
          // Wraps inside its own 44px row on phones; from md, where rows
          // are already shorter, it runs into the column gap instead.
          whiteSpace: { xs: "normal", md: "nowrap" },
          "&:hover": { textDecoration: loading ? "none" : "underline" },
        }}
      >
        {loading ? DEMO_LOADING_LABEL : DEMO_LABEL}
      </Box>
    </Box>
  );
}
