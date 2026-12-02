"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { getData } from "@/lib/career";
import { UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export default function Contact() {
  const { locale } = useLocale();
  const data = getData(locale);

  return (
    <Section id="contact" label="Contact" className="pb-16 md:pb-20">
      <p className="max-w-[32em] text-[clamp(1.05rem,1.5vw,1.2rem)] leading-[1.9] text-ink">
        {UI[locale].contactLead}
      </p>

      <ul className="mt-10 max-w-4xl border-b border-line">
        {data.links.map((link) => (
          <li key={link.label}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer noopener"
              className="group flex items-baseline justify-between gap-6 border-t border-line py-5"
            >
              <span className="font-display text-[clamp(1.5rem,3.4vw,2.4rem)] leading-none font-semibold tracking-[-0.02em] text-ink transition-colors duration-300 group-hover:text-lamp">
                {link.label}
              </span>
              <span className="flex min-w-0 items-baseline gap-3 text-[14px] text-faint">
                <span className="hidden truncate sm:block">
                  {link.url.replace(/^https?:\/\/(www\.)?/, "")}
                </span>
                <span
                  aria-hidden
                  className="text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lamp"
                >
                  ↗
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <footer className="mt-24 flex flex-col gap-2 text-[13px] text-faint sm:flex-row sm:justify-between">
        <span>
          © {new Date().getFullYear()} {SITE.nameEn}
        </span>
        <span>Built with Next.js and React Three Fiber</span>
      </footer>
    </Section>
  );
}
