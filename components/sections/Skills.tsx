"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { getData } from "@/lib/career";
import { TECH_ICONS } from "@/lib/tech-icons";

/**
 * アイコンの有無にかかわらず同じ幅の箱を置いて行頭を揃える。
 * 高さを 1lh にしてあるので、狭い画面でラベルが折り返しても1行目に揃ったままになる。
 */
const GLYPH_BOX = "flex h-[1lh] w-4 shrink-0 items-center justify-center";

function SkillGlyph({ name }: { name: string }) {
  const icon = TECH_ICONS[name];

  // ロゴが存在しない技術（AWS CDK / Auth.js / AutoGen など）。
  // 箱は残して小さな点だけ置く。欠けが穴に見えず、箇条書きの中黒として読める
  if (!icon) {
    return (
      <span aria-hidden className={GLYPH_BOX}>
        <span className="size-[3px] rounded-full bg-faint" />
      </span>
    );
  }

  return (
    <span aria-hidden className={GLYPH_BOX}>
      <svg
        viewBox="0 0 24 24"
        className="size-[15px] fill-current text-moon/70 transition-colors duration-300 group-hover/skill:text-[var(--brand)]"
      >
        <path d={icon.path} />
      </svg>
    </span>
  );
}

/**
 * 分類を左、項目を右に置いた表の形にする。
 * 以前は10個の分類を3列の格子に流していて、分類名（小さな大文字）が
 * 目に入りにくく、どこからどこまでが同じ分類か追いにくかった。
 */
export default function Skills() {
  // 分類名も項目名も英語なので、いまのところ日英で中身は変わらない
  const { locale } = useLocale();

  return (
    <Section id="skills" label="Skills">
      <dl className="max-w-4xl border-b border-line">
        {getData(locale).skills.map((group) => (
          <div
            key={group.category}
            className="grid gap-3 border-t border-line py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
          >
            <dt className="font-display text-[15px] font-semibold text-ink sm:pt-px">
              {group.category}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    // ブランド色が出るのはホバーした一項目だけ。既定は単色に揃えてトーンを保つ
                    style={
                      {
                        "--brand": TECH_ICONS[item]?.color,
                      } as React.CSSProperties
                    }
                    className="group/skill flex items-start gap-2 text-[14.5px] text-ink/85"
                  >
                    <SkillGlyph name={item} />
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
