"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { getData } from "@/lib/career";
import { UI } from "@/lib/i18n";

/** 柱の下に並べる箇条書き */
function Notes({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-[15px] font-semibold text-ink">{label}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li
            key={item}
            className="flex gap-3 text-[15px] leading-[1.85] text-ink/85"
          >
            <span
              aria-hidden
              className="mt-[0.8em] block size-[5px] shrink-0 rounded-full bg-lamp/70"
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
 *
 * 4本の柱は順番のある手順ではないので、番号は振らない。
 * 箱で囲むのもやめ、見出しと本文の組を罫線で区切るだけにした。
 */
export default function Principles() {
  const { locale } = useLocale();
  const { items, practices, workingStyle } = getData(locale).principles;
  const t = UI[locale];

  if (!items.length) return null;

  return (
    <Section id="principles" label="Principles">
      <ul className="grid max-w-4xl gap-x-12 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.no} className="border-t border-line py-7">
            <h3 className="text-[clamp(1.1rem,1.6vw,1.3rem)] leading-snug font-semibold text-ink">
              {item.title}
            </h3>
            <p className="mt-3 text-[15px] leading-[1.9] text-ink/80">
              {item.body}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-12 grid max-w-4xl gap-12 rounded-2xl bg-night-2/80 p-6 md:grid-cols-2 md:p-9">
        <Notes label={t.practicesLabel} items={practices} />
        <Notes label={t.workingStyleLabel} items={workingStyle} />
      </div>
    </Section>
  );
}
