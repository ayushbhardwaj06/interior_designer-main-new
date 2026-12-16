import React from "react";

export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="w-full px-4 py-10">
      <div className="container mx-auto ">
        <p className="flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.3em] text-muted-foreground">
          <span className="h-px w-8 bg-brass" aria-hidden="true" />
          {eyebrow}
        </p>

        <h1 className="mt-6 font-display text-4xl leading-[1.05] tracking-[-0.02em] text-balance sm:text-5xl">
          {title}
        </h1>

        <p className="mt-4 text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Last updated — {updated}
        </p>

        <div className="mt-8 border-t border-border pt-8 text-base leading-7 text-muted-foreground text-pretty">
          {intro}
        </div>

        <div className="mt-12 flex flex-col">{children}</div>
      </div>
    </section>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-28 border-t border-border py-8 first:border-t-0 first:pt-0"
    >
      <h2
        id={`${id}-heading`}
        className="font-display text-xl tracking-[-0.01em] text-foreground sm:text-2xl"
      >
        {title}
      </h2>

      <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-brass">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function LegalNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-l-2 border-brass/40 pl-4 text-sm italic text-muted-foreground">
      {children}
    </p>
  );
}
