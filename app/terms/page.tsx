import { LegalList, LegalNote, LegalPage, LegalSection } from "@/components/layout/LegalPage";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Service",
  description:
    "The terms that govern your use of the Kalptaru Design Studio website and the basis on which we provide interior design and space planning services.",
};

const linkClass =
  "text-foreground underline decoration-brass underline-offset-4 transition-colors hover:text-brass";

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal — Terms"
      title="Terms of Service"
      updated="8 December 2026"
      intro={
        <p>
          These terms govern your use of this website and set out the general
          basis on which Kalptaru Design Studio (“the Studio”, “we”, “us”)
          provides interior design, space planning, and related services. By
          browsing this site or engaging us for a project, you accept these
          terms. An individual project is always governed by its own written
          quotation or agreement, which takes precedence if it differs from this
          page.
        </p>
      }
    >
      <LegalSection id="about" title="About the studio">
        <p>
          Kalptaru Design Studio provides interior design and space planning for
          residential and commercial spaces, including design development,
          modular kitchen and furniture design, renovation and remodelling, and
          coordination through execution. Services are provided from our base in
          Ghaziabad, Uttar Pradesh.
        </p>
      </LegalSection>

      <LegalSection id="website-use" title="Using this website">
        <p>You agree not to:</p>
        <LegalList
          items={[
            "Use the site for any unlawful purpose, or in a way that could damage or overload it.",
            "Attempt to gain unauthorised access to any account, server, or database.",
            "Scrape, copy, or republish the Studio’s content, drawings, or photographs without written permission.",
            "Upload code, files, or material intended to disrupt the site or any other user’s use of it.",
          ]}
        />
        <p>
          Content on this site is provided for general information and as a
          showcase of our work. It does not constitute a professional
          undertaking for any particular project until confirmed in writing.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="Accounts">
        <p>
          Some areas of the site may require an account. You are responsible for
          keeping your sign-in credentials confidential and for activity under
          your account. If you believe your account has been compromised,
          contact us immediately.
        </p>
      </LegalSection>

      <LegalSection id="engagements" title="Project engagements and quotations">
        <p>
          Enquiries sent through this site, by phone, or by social media do not
          create a contract. A project begins only when both parties accept a
          written scope and fee proposal.
        </p>
        <LegalList
          items={[
            "Scope, timelines, and the number of revision rounds are fixed in the proposal.",
            "Area, site conditions, and statutory approvals are as agreed at the time of quotation; later changes may require a revised fee.",
            "Design work proceeds against the agreed payment milestones, and deliverables are released as those milestones are met.",
            "Any separate services such as civil, plumbing, or electrical execution may be arranged by a contractor of your choosing; unless we expressly accept responsibility in writing, we do not warrant third-party workmanship or materials.",
          ]}
        />
      </LegalSection>

      <LegalSection id="client-input" title="Information and access you provide">
        <p>
          Timely, accurate information keeps a project on schedule. You agree to
          provide site access, measurements, society or municipal approvals, and
          any feedback requested, and to ensure that anything you supply does
          not infringe another person’s rights.
        </p>
      </LegalSection>

      <LegalSection id="ip" title="Intellectual property">
        <p>
          All drawings, renders, mood boards, specifications, and images on this
          site remain the intellectual property of Kalptaru Design Studio unless
          a written agreement assigns them to you. Where a project agreement does
          assign deliverables, it also typically reserves our right to photograph
          the completed space and present it in our portfolio.
        </p>
        <p>
          You may not reproduce our drawings or photographic work commercially,
          or represent it as your own, without written permission.
        </p>
      </LegalSection>

      <LegalSection id="fees" title="Fees and payment">
        <LegalList
          items={[
            "Fees are quoted in Indian Rupees and are exclusive of applicable taxes unless stated otherwise.",
            "Amounts stated in a proposal are valid only for the period noted in it.",
            "Invoices are payable within the period stated on the invoice; work may pause while an invoice is overdue.",
            "Once design work has been delivered, completed stages are not refundable, as they represent work already performed.",
          ]}
        />
      </LegalSection>

      <LegalSection id="cancellation" title="Cancellation and changes">
        <p>
          You may stop a project at any time by written notice. You remain liable
          for work completed and for committed third-party costs up to that date.
          If we need to change a schedule or scope, we will tell you in writing
          before proceeding.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="Limitations">
        <p>
          The website and its content are provided “as is”. To the fullest extent
          permitted by law, the Studio is not liable for indirect or
          consequential loss, or for any loss arising from site conditions,
          statutory delays, or third-party contractors instructed directly by
          you.
        </p>
        <p>
          Where liability does arise, our total liability in connection with a
          project is limited to the professional fees actually paid to us for
          that project, except in cases of fraud, wilful misconduct, or liability
          that cannot be excluded by law.
        </p>
        <LegalNote>
          Nothing in these terms limits your rights under applicable Indian
          consumer protection law.
        </LegalNote>
      </LegalSection>

      <LegalSection id="third-party" title="Links to other sites">
        <p>
          We link to services such as Instagram and Google Maps for convenience.
          We do not control those sites and are not responsible for their content
          or practices.
        </p>
      </LegalSection>

      <LegalSection id="privacy" title="Privacy">
        <p>
          How we handle the information you share is described in our{" "}
          <Link href="/privacy" className={linkClass}>
            Privacy Policy
          </Link>
          , which forms part of these terms.
        </p>
      </LegalSection>

      <LegalSection id="law" title="Governing law">
        <p>
          These terms are governed by the laws of India. Disputes are subject to
          the exclusive jurisdiction of the courts at Ghaziabad, Uttar Pradesh.
          Before starting formal proceedings, both parties agree to attempt to
          resolve the matter in good faith through discussion.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes to these terms">
        <p>
          We may revise these terms as our services or the law change. The
          revision date at the top of this page shows the current version, and
          your continued use of the site after a revision constitutes acceptance
          of it.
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
          Questions about these terms?{" "}
          <Link href="/contact" className={linkClass}>
            Reach us through the contact page
          </Link>
          .
        </p>
      </LegalSection>

      <LegalNote>
        These terms are written for a design consultancy and are not legal
        advice. Have them reviewed by a qualified adviser before relying on them
        for a live engagement.
      </LegalNote>
    </LegalPage>
  );
}
