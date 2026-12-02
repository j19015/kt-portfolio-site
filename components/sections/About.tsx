"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { getData, fmt } from "@/lib/career";
import { UI } from "@/lib/i18n";

/**
 * 項目名と中身の1行。広い画面では項目名を左の細い列に置いて、
 * 中身の頭を縦に揃える（以前は小さな大文字ラベルが中身の上に乗っていて、
 * 似た見た目の塊が縦に続き、どこに何があるか探しにくかった）。
 */
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5 border-t border-line py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-[13px] text-faint sm:pt-px">{label}</dt>
      <dd className="space-y-2 text-[15px] leading-[1.8] text-ink">{children}</dd>
    </div>
  );
}

/** 名称と年月を並べる1行。資格・受賞で共通 */
function DatedRow({ name, date }: { name: string; date: string | null }) {
  return (
    <p className="flex items-baseline justify-between gap-4">
      <span>{name}</span>
      {date && (
        <span className="tnum shrink-0 text-[13px] text-faint">
          {date.replace("-", ".")}
        </span>
      )}
    </p>
  );
}

export default function About() {
  const { locale } = useLocale();
  const data = getData(locale);
  const t = UI[locale];
  // 英語版では英字表記を主にして、日本語表記を副えに回す
  const name = t.name(data.profile.nameJa, data.profile.nameEn);

  return (
    <Section id="about" label="About">
      <p className="max-w-[38em] text-[clamp(1.05rem,1.5vw,1.2rem)] leading-[2] text-ink">
        {data.profile.summary}
      </p>

      <dl className="mt-14 max-w-3xl border-b border-line">
        <Field label="Name">
          {name.primary}
          <span className="ml-3 text-muted">{name.secondary}</span>
        </Field>

        <Field label="Based in">{data.profile.location}</Field>

        {data.profile.offHours?.length ? (
          <Field label="Off hours">
            {data.profile.offHours.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </Field>
        ) : null}

        {data.profile.wantToTry?.length ? (
          <Field label="Want to try">
            {data.profile.wantToTry.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </Field>
        ) : null}

        {data.education.length ? (
          <Field label="Education">
            {data.education.map((e) => (
              <div key={e.school}>
                <p>
                  {e.school}
                  {e.note && (
                    <span className="text-muted">{t.paren(e.note)}</span>
                  )}
                </p>
                <p className="tnum text-[13px] text-faint">
                  {fmt(e.start, locale)} – {fmt(e.end, locale)}
                </p>
              </div>
            ))}
          </Field>
        ) : null}

        <Field label="Certifications">
          {data.certifications.map((c) => (
            <DatedRow key={c.name} name={c.name} date={c.date} />
          ))}
        </Field>

        {data.awards.length ? (
          <Field label="Awards">
            {data.awards.map((a) => (
              <DatedRow key={a.name} name={a.name} date={a.date} />
            ))}
          </Field>
        ) : null}
      </dl>
    </Section>
  );
}
