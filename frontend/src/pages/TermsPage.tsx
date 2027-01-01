// Not reviewed by a lawyer. Get that done before real families rely on it.
import { Typography } from "@mui/material";
import { MarketingLayout } from "../components/marketing/MarketingLayout";
import { ProsePage, ProseSection, proseBodySx } from "../components/marketing/ProsePage";
import { useDocumentMeta } from "../hooks/useDocumentMeta";

export function TermsPage() {
  useDocumentMeta({
    title: "Terms",
    description:
      "Caretree's terms in plain language: a free project run by one person, not a medical record or an emergency service. What your family adds stays yours.",
  });

  return (
    <MarketingLayout>
      <ProsePage
        title="Terms, in plain language"
        intro="Caretree is a free project built and run by one person, Chase Blodgett. Using it means you're okay with what's on this page."
        updated={{ label: "January 1, 2027", dateTime: "2027-01-01" }}
      >
        <ProseSection title="What Caretree is">
          <Typography sx={proseBodySx}>
            A shared place for a family to keep track of a parent's care: tasks, expenses, documents, and key info.
            It's free, and there's no paid tier today.
          </Typography>
        </ProseSection>

        <ProseSection title="What it isn't">
          <Typography sx={proseBodySx}>
            It isn't a medical record, medical advice, or an emergency service. Keep using your parent's actual
            doctors and records. In an emergency, call your local emergency number.
          </Typography>
        </ProseSection>

        <ProseSection title="Your account">
          <Typography sx={proseBodySx}>
            Use a real email address and keep your password to yourself. You're responsible for who you give your
            invite code to.
          </Typography>
        </ProseSection>

        <ProseSection title="What you add is yours">
          <Typography sx={proseBodySx}>
            You keep ownership of everything your family puts in. Caretree stores it, shows it to your family, and
            puts some of it in the emails it sends, and that's all. Only add information you have the right to
            share, especially about your parent.
          </Typography>
        </ProseSection>

        <ProseSection title="Fair use">
          <Typography sx={proseBodySx}>
            Don't use Caretree to break the law, to get into a family that isn't yours, or to disrupt it for other
            people. I can remove an account that does.
          </Typography>
        </ProseSection>

        <ProseSection title="Money">
          <Typography sx={proseBodySx}>
            Balances are arithmetic on what your family typed in. Caretree doesn't move money, and settling up
            happens between you.
          </Typography>
        </ProseSection>

        <ProseSection title="No warranty">
          <Typography sx={proseBodySx}>
            Caretree is an early, portfolio-stage project, offered as is. It may have bugs, go down, change, or shut
            down. As far as the law allows, there's no warranty and no liability for losses that come from using it.
            Keep your own copy of anything you can't afford to lose.
          </Typography>
        </ProseSection>

        <ProseSection title="Changes">
          <Typography sx={proseBodySx}>
            If these terms change, this page changes, along with the date at the top.
          </Typography>
        </ProseSection>
      </ProsePage>
    </MarketingLayout>
  );
}
