import Link from "next/link";
import {
  PiArrowUpRight,
  PiInstagramLogo,
  PiMapPinLine,
} from "react-icons/pi";

const MAPS_URL = "https://maps.app.goo.gl/CFQ6UmafVDiCGAXQ6";
const INSTAGRAM_URL =
  "https://www.instagram.com/kalptarudesignstudio.kds/";

const nextSteps = [
  {
    title: "We read your brief",
    description:
      "Tell us where the space is and what you have in mind. Your note comes straight to the studio.",
  },
  {
    title: "We arrange a first conversation",
    description:
      "A short call or meeting to talk through scope, timeline and budget.",
  },
  {
    title: "We visit the space",
    description:
      "We see the room in person before the work is drawn up.",
  },
];

export default function ContactDetails() {
  return (
    <section aria-labelledby="studio-details-heading" className="flex flex-col gap-10">
      <div>
        <h2
          id="studio-details-heading"
          className="font-display text-2xl tracking-[-0.01em] text-ink"
        >
          The studio
        </h2>

        <address className="mt-4 not-italic">
          <Link
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 text-sm leading-7 text-ink-soft transition-colors hover:text-ink"
          >
            <PiMapPinLine
              className="mt-1.5 size-4 shrink-0 text-brass"
              aria-hidden="true"
            />
            <span>
              2nd Floor, Nehru Housing Society, Plot No. 71, Ambedkar Road,
              Kalka Garhi, Naya Ganj, Ghaziabad, Uttar Pradesh 201001
            </span>
          </Link>
        </address>

        <Link
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink"
        >
          <PiInstagramLogo className="size-4 text-brass" aria-hidden="true" />
          <span>@kalptarudesignstudio.kds</span>
          <PiArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="border-t border-ink/10 pt-8">
        <h2 className="font-display text-2xl tracking-[-0.01em] text-ink">
          What happens next
        </h2>

        <ol className="mt-5 flex flex-col gap-5">
          {nextSteps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                className="pt-1 text-[0.6875rem] tracking-[0.2em] text-brass"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-sm font-medium text-ink">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-ink-soft">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
