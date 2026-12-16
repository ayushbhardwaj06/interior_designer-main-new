import { LegalList, LegalNote, LegalPage, LegalSection } from "@/components/layout/LegalPage";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy",
  description:
    "How Kalptaru Design Studio collects, uses, stores, and protects the information you share with us through our website and studio engagements.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Legal — Privacy"
      title="Privacy Policy"
      updated="8 December 2026"
      intro={
        <p>
          Kalptaru Design Studio (“the Studio”, “we”, “us”) values the trust you
          place in us when you share information about yourself and your home.
          This policy explains what we collect through this website, why we
          collect it, how long we keep it, and the choices you have. It applies to
          this website and to enquiries you send us through it.
        </p>
      }
    >
      <LegalSection id="information-we-collect" title="Information we collect">
        <p>We collect only what we need to respond to you and run the Studio:</p>
        <LegalList
          items={[
            <>
              <strong className="font-medium text-foreground">Enquiry details</strong> —
              your name, email address, phone number, project location, and any
              message or reference images you send us.
            </>,
            <>
              <strong className="font-medium text-foreground">Account details</strong> —
              if you create an account, we store your name, email address, a
              hashed password, and (where you choose social sign-in) your Google
              account identifier.
            </>,
            <>
              <strong className="font-medium text-foreground">Technical data</strong> —
              IP address, browser type, and pages visited, collected through
              standard server logs and cookies.
            </>,
          ]}
        />
        <p>
          We do not ask for and do not knowingly store payment card numbers,
          government identifiers, or any sensitive personal data through this
          website.
        </p>
      </LegalSection>

      <LegalSection id="how-we-use-it" title="How we use your information">
        <LegalList
          items={[
            "To respond to your enquiry and prepare a scope, quotation, or appointment.",
            "To communicate with you about a project you have engaged us for.",
            "To operate your account and keep the website secure.",
            "To meet our legal, tax, and accounting obligations.",
            "To improve the website by understanding which pages are used.",
          ]}
        />
        <p>
          We do not sell your personal data, and we do not use it for
          advertising or share it with marketing networks.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies and similar technologies">
        <p>
          This website uses a small number of cookies that are necessary for it
          to work. We do not run third-party advertising or analytics trackers.
        </p>
        <LegalList
          items={[
            <>
              <strong className="font-medium text-foreground">Session cookies</strong> —
              set when you sign in, so the website knows who you are. These expire
              when your session ends.
            </>,
            <>
              <strong className="font-medium text-foreground">Preference storage</strong> —
              remembers your chosen colour theme.
            </>,
          ]}
        />
        <p>
          You can clear or block cookies in your browser settings. Blocking
          session cookies will prevent you from signing in, but you can still
          browse the public pages.
        </p>
      </LegalSection>

      <LegalSection id="sharing" title="Who we share it with">
        <p>
          Your information is handled by a limited set of service providers who
          process it on our behalf under contractual confidentiality terms:
        </p>
        <LegalList
          items={[
            "A managed PostgreSQL database provider that hosts our application data.",
            "A hosting and deployment provider that serves this website.",
            "A social sign-in provider, only if you choose to sign in with Google.",
            "Professional advisers, where required for a legal or tax matter.",
          ]}
        />
        <p>
          We may also disclose information where the law requires it, or to
          establish or defend a legal claim.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="How long we keep it">
        <LegalList
          items={[
            "Enquiries that do not become projects — up to 24 months, then deleted.",
            "Project records — for the duration of the project and the period required by applicable law afterwards.",
            "Account records — until you ask us to delete the account.",
            "Server logs — short periods, for security and troubleshooting.",
          ]}
        />
      </LegalSection>

      <LegalSection id="security" title="How we protect it">
        <p>
          Data is transmitted over encrypted connections and stored in an
          encrypted managed database. Passwords are stored only as one-way
          hashes. Access to project and account data is limited to Studio staff
          who need it. No system is entirely secure, so if we become aware of a
          breach affecting your data, we will notify you and the relevant
          authority as required.
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title="Your rights and choices">
        <p>
          Under India’s Digital Personal Data Protection Act, 2023, and similar
          laws where they apply, you may:
        </p>
        <LegalList
          items={[
            "Ask for a copy of the personal data we hold about you.",
            "Ask us to correct information that is inaccurate or incomplete.",
            "Ask us to delete your data, where we are not required to keep it.",
            "Withdraw consent for future use, or object to a particular use.",
            "Nominate another person to exercise these rights on your behalf.",
          ]}
        />
        <p>
          To exercise any of these,{" "}
          <Link
            href="/contact"
            className="text-foreground underline decoration-brass underline-offset-4 transition-colors hover:text-brass"
          >
            contact the studio
          </Link>
          . We respond within a reasonable period and may need to confirm your
          identity first.
        </p>
      </LegalSection>

      <LegalSection id="children" title="Children">
        <p>
          This website is intended for adults arranging design services. We do
          not knowingly collect data from anyone under 18. If you believe a
          child has provided us with personal data, contact us and we will delete
          it.
        </p>
      </LegalSection>

      <LegalSection id="links" title="Other websites">
        <p>
          Our pages may link to third-party sites such as Instagram or Google
          Maps. We are not responsible for how those sites handle your data;
          please review their own privacy policies.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to this policy">
        <p>
          We may update this policy as the Studio or the law changes. The
          revision date at the top of this page always reflects the current
          version, and material changes will be communicated to registered
          account holders.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="Contact us">
        <p>
          Kalptaru Design Studio
          <br />
          2nd Floor, Nehru Housing Society, Plot No. 71, Ambedkar Road, Kalka
          Garhi, Naya Ganj, Ghaziabad, Uttar Pradesh 201001
        </p>
        <p>
          For any privacy question or request,{" "}
          <Link
            href="/contact"
            className="text-foreground underline decoration-brass underline-offset-4 transition-colors hover:text-brass"
          >
            reach us through the contact page
          </Link>
          . Related reading:{" "}
          <Link
            href="/terms"
            className="text-foreground underline decoration-brass underline-offset-4 transition-colors hover:text-brass"
          >
            Terms of Service
          </Link>
          .
        </p>
      </LegalSection>

      <LegalNote>
        This policy describes how the Studio handles information in practice. It
        is not legal advice, and it should be reviewed by a qualified adviser
        before you rely on it for a live engagement.
      </LegalNote>
    </LegalPage>
  );
}
