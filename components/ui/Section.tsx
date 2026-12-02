"use client";

import { useLocale } from "@/components/LocaleProvider";
import { UI } from "@/lib/i18n";

/**
 * 全セクション共通の枠。
 *
 * 広い画面では見出しを左の列に置き、セクションを読み進める間も残す（sticky）。
 * 本文は右の列にまとめて、1行の長さを日本語で40字前後に収める。
 *
 * 背面の3Dは本文の下では暗幕で沈める（globals.css の .section-scrim）。
 * 以前は暗幕が薄く、スマホでは猫の粒子が本文の上を横切って読めなかった。
 * 狭い画面ほど暗幕を濃くし、3Dが見えるのはセクションの継ぎ目と、広い画面の右側だけにする。
 */
export default function Section({
  id,
  label,
  children,
  className = "",
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { locale } = useLocale();
  const note = UI[locale].sectionNote[id];
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`relative py-24 md:py-32 ${className}`}
    >
      <div aria-hidden className="section-scrim pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-5 md:px-10 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:gap-16">
        <header className="lg:sticky lg:top-24 lg:self-start">
          <h2
            id={headingId}
            className="font-display text-[clamp(2.25rem,5vw,3.25rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-ink"
          >
            {label}
          </h2>
          {note && <p className="mt-3 text-[14px] text-muted">{note}</p>}
        </header>

        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
