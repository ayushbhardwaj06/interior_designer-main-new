import { ContactTable } from "./contact-table";

export default function ContactDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Contacts
        </h1>
        <p className="text-sm text-ink-soft">
          Enquiries from the studio website, newest first.
        </p>
      </div>
      <ContactTable />
    </div>
  );
}
