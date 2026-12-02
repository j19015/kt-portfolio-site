"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { getData } from "@/lib/career";
import { UI } from "@/lib/i18n";

export default function Next() {
  const { locale } = useLocale();
  const data = getData(locale);
  const items = data.nextItems;
  const lead = UI[locale].nextLead;

  return (
    <Section id="next" label="What's Next">
      {/* 3本の柱を貫く一行。ここだけ大きく組んで、このセクションの結論にする */}
      <p className="max-w-[22em] font-display text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.35] font-semibold tracking-[-0.01em] text-balance text-ink">
        {lead.pre}
        {lead.em}
        {lead.post}
      </p>

      {/* 3本は優先順位のない並びなので、番号は振らない */}
      <ul className="mt-12 grid max-w-4xl gap-x-10 md:grid-cols-3">
        {items.map((item) => (
          <li key={item.no} className="border-t-2 border-lamp/60 pt-5 pb-8">
            <h3 className="text-[17px] leading-snug font-semibold text-ink">
              {item.title}
            </h3>
            <p className="mt-3 text-[15px] leading-[1.9] text-ink/80">
              {item.body}
            </p>
          </li>
        ))}
      </ul>

      {data.profile.next && (
        <p className="mt-6 max-w-[40em] rounded-2xl bg-night-2/80 p-6 text-[15px] leading-[1.95] text-ink/85 md:p-8">
          {data.profile.next}
        </p>
      )}
    </Section>
  );
}
