"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import {
  getData,
  fmt,
  formatDuration,
  groupByCompany,
  type Employment,
  type CareerEntry,
} from "@/lib/career";
import { UI } from "@/lib/i18n";

/**
 * 経歴の目印。3Dの床に落ちている窓明かり（経歴1件につき1枚）と同じ四角にして、
 * 背景の演出と本文の対応が分かるようにする。今いる会社だけ灯りがついている。
 */
function Window({ lit }: { lit: boolean }) {
  return (
    <span
      aria-hidden
      className={`absolute top-[0.45em] -left-[6.5px] block size-3 rounded-[2px] ${
        lit
          ? "bg-lamp shadow-[0_0_14px_3px_rgb(243_181_98/0.45)]"
          : "border border-lamp/45 bg-night"
      }`}
    />
  );
}

/** 稼働中の印。脈打つアニメーションはやめ、点と文字だけにした */
function ActiveBadge() {
  const { locale } = useLocale();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-active/12 px-2.5 py-0.5 text-[12px] font-medium text-active">
      <span aria-hidden className="size-1.5 rounded-full bg-active" />
      {UI[locale].active}
    </span>
  );
}

/** 技術スタックのタグ列 */
function Stack({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5">
      {items.map((s) => (
        <li
          key={s}
          className="rounded-md bg-surface/80 px-2 py-0.5 text-[12.5px] text-muted"
        >
          {s}
        </li>
      ))}
    </ul>
  );
}

/** 期間の表記。「開始 – 終了」と在籍期間 */
function Period({
  start,
  end,
  className = "",
}: {
  start: string;
  end: string | null;
  className?: string;
}) {
  const { locale } = useLocale();
  return (
    <p className={`tnum text-[13px] leading-relaxed text-faint ${className}`}>
      <span className="text-muted">
        {fmt(start, locale)}
        {/* 開始と終了が同じ月なら重ねて出さない */}
        {start !== end && <> – {fmt(end, locale)}</>}
      </span>
      <span className="ml-2">{formatDuration(start, end, locale)}</span>
    </p>
  );
}

/**
 * 会社1社ぶん。担当プロダクトが複数あれば、会社を見出しにしてその下に並べる。
 *
 * 以前は担当プロダクトごとに1件として並べていたが、同じ会社名が縦に3回続き
 * 「3社在籍した」ようにも読めてしまっていた。
 */
function CompanyBlock({
  group,
}: {
  group: ReturnType<typeof groupByCompany>[number];
}) {
  const { locale } = useLocale();
  const active = group.end === null;
  const multi = group.items.length > 1;

  return (
    <article className="relative pl-7 md:pl-9">
      <Window lit={active} />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h4 className="font-display text-[clamp(1.2rem,2vw,1.5rem)] leading-tight font-semibold tracking-tight text-ink">
          {group.company}
        </h4>
        {active && <ActiveBadge />}
      </div>
      <Period start={group.start} end={group.end} className="mt-1.5" />

      {multi ? (
        /* 担当プロダクトが複数。会社の下に時系列で並べる */
        <ol className="mt-6 space-y-8">
          {group.items.map((item) => (
            <li key={item.start} className="rounded-xl bg-night-2/70 p-5 md:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h5 className="text-[16px] font-semibold text-lamp">
                  {item.product ?? group.company}
                </h5>
                <span className="tnum text-[13px] text-faint">
                  {fmt(item.start, locale)} – {fmt(item.end, locale)}
                </span>
              </div>
              <p className="mt-3 text-[15px] leading-[1.9] text-ink/85">
                {item.description}
              </p>
              <Stack items={item.stack} />
            </li>
          ))}
        </ol>
      ) : (
        <>
          {group.items[0].product && (
            <p className="mt-3 text-[16px] font-semibold text-lamp">
              {group.items[0].product}
            </p>
          )}
          <p className="mt-3 text-[15px] leading-[1.9] text-ink/85">
            {group.items[0].description}
          </p>
          <Stack items={group.items[0].stack} />
        </>
      )}
    </article>
  );
}

/** 雇用形態ごとの塊。見出しに件数を出す */
function Group({
  label,
  sub,
  entries,
}: {
  label: string;
  sub: string;
  entries: CareerEntry[];
}) {
  const { locale } = useLocale();
  if (entries.length === 0) return null;

  return (
    <div className="mb-16 last:mb-0">
      <div className="mb-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-[1.15rem] font-semibold text-ink">{label}</h3>
        {/* 英語では見出しそのものが Full-time / Contract なのでサブラベルは出ない */}
        {sub && <span className="font-display text-[14px] text-faint">{sub}</span>}
        <span className="tnum ml-auto text-[13px] text-faint">
          {UI[locale].count(entries.length)}
        </span>
      </div>
      <ol>
        {groupByCompany(entries).map((g) => (
          // 縦線は li に引き、最後の1社だけ下の余白を詰めて線を止める
          <li
            key={`${g.company}-${g.start}`}
            className="border-l border-line pb-14 last:pb-1"
          >
            <CompanyBlock group={g} />
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Career() {
  const { locale } = useLocale();
  const t = UI[locale];

  // 雇用形態が時系列で混ざると、どれが本業か読み取れない。
  // 形態ごとに分けたうえで、それぞれを新しい順に並べる。
  // 該当が無い形態は Group 側で描画されない
  const entries = getData(locale).career;
  const by = (...kinds: Employment[]) =>
    entries.filter((e) => kinds.includes(e.employment));

  // データは4値で正確に持ちつつ、表示は3グループに束ねる。
  // アルバイトとインターンは各1件しかなく、独立した見出しにすると
  // 1件だけのセクションが並んで間延びする。
  // 職務経歴書の原典も、この2件を「その他の経歴」でまとめている
  return (
    <Section id="career" label="Career">
      <div className="max-w-3xl">
        <Group label={t.fulltime.label} sub={t.fulltime.sub} entries={by("fulltime")} />
        <Group label={t.contract.label} sub={t.contract.sub} entries={by("contract")} />
        <Group label={t.other.label} sub={t.other.sub} entries={by("parttime", "intern")} />
      </div>
    </Section>
  );
}
