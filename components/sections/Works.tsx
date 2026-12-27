"use client";

import Image from "next/image";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import worksConfig from "@/data/works-config.json";
import worksEn from "@/data/works-config.en.json";
import { REPOS } from "@/lib/feeds";
import { UI, type Locale } from "@/lib/i18n";

/**
 * 作品カードに載せる情報。
 * GitHub APIから機械的に取れるのは更新日ぐらいなので、
 * サムネイル・技術スタック・工夫した点は data/works-config.json に手で書いている。
 */
type WorkMeta = {
  label: string;
  homepage: string;
  repo: string;
  thumbnail: string;
  thumbnailAlt: string;
  role: string;
  description: string;
  notes: string[];
  stack: string[];
};

const OVERRIDES = worksConfig.overrides as Record<string, WorkMeta>;

/** 英語の上書き。訳が無い作品は日本語のまま出る */
const OVERRIDES_EN = worksEn as Record<string, Partial<WorkMeta>>;

/**
 * 表示順は works-config.json の feature がそのまま決める。
 * GitHubの取得に失敗してもセクションごと消えないよう、
 * カードの本体は設定ファイルだけで組み立てて、更新日だけを任意で足す。
 */
function build(locale: Locale) {
  return worksConfig.feature.flatMap((name) => {
    const meta = OVERRIDES[name];
    if (!meta) return [];
    const t = locale === "en" ? OVERRIDES_EN[name] : undefined;
    const repo = REPOS.find((r) => r.name === name);
    return [{ name, ...meta, ...t, updatedAt: repo?.updatedAt ?? null }];
  });
}

const cache = new Map<Locale, ReturnType<typeof build>>();

function works(locale: Locale) {
  let w = cache.get(locale);
  if (!w) {
    w = build(locale);
    cache.set(locale, w);
  }
  return w;
}

const host = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function Works() {
  const { locale } = useLocale();
  const t = UI[locale];
  const WORKS = works(locale);

  if (WORKS.length === 0) return null;

  return (
    <Section id="works" label="Works">
      <ul className="flex max-w-5xl flex-col gap-8">
        {WORKS.map((work) => (
          <li key={work.name}>
            <article className="group relative grid overflow-hidden rounded-2xl bg-night-2 ring-1 ring-line transition-[box-shadow] duration-300 hover:ring-lamp/50 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              {/* サムネイルは 1200×960（5:4）で撮ってあり、枠も常に 5:4 にして全体を見せる。
                  md以上ではカードの高さが説明文で決まり画像枠より縦長になるので、
                  枠をテキスト側の高さに合わせて伸ばすと object-cover で左右が大きく切れる。
                  そのため md:self-start で上に寄せ、下の余白はカードの背景色のままにしている。
                  以前は背景になじませるため暗く沈めていたが、作品が見えにくいだけだったのでやめた */}
              <figure className="relative aspect-[5/4] overflow-hidden bg-surface md:self-start">
                <Image
                  src={work.thumbnail}
                  alt={work.thumbnailAlt}
                  width={1200}
                  height={960}
                  sizes="(min-width: 768px) 420px, 100vw"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </figure>

              <div className="flex flex-col p-6 md:p-8">
                <p className="text-[13px] text-faint">{work.role}</p>

                <h3 className="mt-2 font-display text-[1.6rem] leading-tight font-semibold tracking-tight text-ink">
                  {/* カード全面をこのリンクの当たり判定にする（中のリポジトリへのリンクだけ上に出す） */}
                  <a
                    href={work.homepage}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="transition-colors duration-300 after:absolute after:inset-0 after:content-[''] group-hover:text-lamp"
                  >
                    {work.label}
                  </a>
                </h3>

                <p className="mt-4 text-[15px] leading-[1.85] text-ink/85">
                  {work.description}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {work.notes.map((note) => (
                    <li
                      key={note}
                      className="flex gap-3 text-[14px] leading-[1.8] text-muted"
                    >
                      <span
                        aria-hidden
                        className="mt-[0.75em] block size-[5px] shrink-0 rounded-full bg-lamp/70"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-6 flex flex-wrap gap-1.5">
                  {work.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md bg-surface px-2 py-0.5 text-[12.5px] text-muted"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px]">
                  <span className="font-medium text-lamp">
                    {t.visitSite}
                    <span className="ml-1 text-faint">{host(work.homepage)}</span>
                    <span aria-hidden className="ml-1">↗</span>
                  </span>
                  {/* 非公開リポジトリのときはリンクを出さない */}
                  {work.repo && (
                    <a
                      href={work.repo}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="relative z-10 text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-lamp"
                    >
                      {t.repository}
                      <span aria-hidden className="ml-1 inline-block">↗</span>
                    </a>
                  )}
                  {work.updatedAt && (
                    <span className="tnum text-[13px] text-faint sm:ml-auto">
                      {t.updated} {work.updatedAt.replace(/-/g, ".")}
                    </span>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <a
        href="https://github.com/j19015"
        target="_blank"
        rel="noreferrer noopener"
        className="mt-10 inline-block text-[15px] font-medium text-ink underline decoration-lamp/60 underline-offset-[6px] transition-colors hover:text-lamp"
      >
        {t.allOnGithub}
        <span aria-hidden className="ml-1 inline-block">↗</span>
      </a>
    </Section>
  );
}
