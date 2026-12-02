"use client";

import Section, { Reveal } from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { getData } from "@/lib/career";
import { UI } from "@/lib/i18n";

/** 柱の下に並べる箇条書き。見出しと行頭の線を Skills と揃えた細い体裁にする */
function Notes({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="font-mono text-[10px] tracking-[0.28em] text-ember/85">
        {label}
      </h3>
      <span className="mt-3 mb-5 block h-px w-full bg-line" />
      <ul className="space-y-3.5">
        {items.map((item) => (
          <li
            key={item}
            className="flex gap-3 text-[13px] leading-[1.95] text-ink/70"
          >
            <span
              aria-hidden
              className="mt-[0.95em] block h-px w-2.5 shrink-0 bg-faint"
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 開発で大事にしていること。
 * About が「何者か」、Career が「何をしてきたか」なので、その間に
 * 「どう作るか・一緒に働くとどうか」を置いて経歴の読み方を先に渡す。
 */
export default function Principles() {
  const { locale } = useLocale();
  const { items, practices, workingStyle } = getData(locale).principles;
  const t = UI[locale];

  if (!items.length) return null;

  return (
    <Section id="principles" index="02" label="Principles">
      {/* Next と同じ罫線グリッド。4本なので2列で正方形に近く収める */}
      <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
        {items.map((item, i) => (
          <li key={item.no} className="bg-abyss/70 backdrop-blur-sm">
            <Reveal delay={(i % 2) * 0.09}>
              <article className="group relative flex h-full flex-col p-7 transition-colors duration-500 hover:bg-surface/50 md:p-8">
                <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-ember/70 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />

                <span className="font-display text-[2.4rem] leading-none font-medium text-line transition-colors duration-500 group-hover:text-ember/45">
                  {item.no}
                </span>

                <h3 className="mt-6 font-display text-[1.02rem] leading-snug font-medium tracking-tight text-ink">
                  {item.title}
                </h3>

                <p className="mt-4 flex-1 text-[13px] leading-[1.95] text-ink/65">
                  {item.body}
                </p>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-12 md:grid-cols-[1.35fr_1fr] md:gap-16">
        <Reveal>
          <Notes label={t.practicesLabel} items={practices} />
        </Reveal>
        <Reveal delay={0.12}>
          <Notes label={t.workingStyleLabel} items={workingStyle} />
        </Reveal>
      </div>
    </Section>
  );
}
