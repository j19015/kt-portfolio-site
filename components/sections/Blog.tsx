"use client";

import Section from "@/components/ui/Section";
import { useLocale } from "@/components/LocaleProvider";
import { POSTS, parsePostTitle } from "@/lib/feeds";
import { UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export default function Blog() {
  const { locale } = useLocale();
  if (POSTS.length === 0) return null;

  return (
    <Section id="blog" label="Writing">
      <ul className="max-w-4xl border-b border-line">
        {POSTS.map((post) => {
          const { category, title, subtitle } = parsePostTitle(post.title);
          return (
            <li key={post.url}>
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer noopener"
                className="group grid gap-1.5 border-t border-line py-6 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6"
              >
                <time className="tnum pt-0.5 text-[13px] text-faint">
                  {post.date?.replace(/-/g, ".")}
                </time>

                <div>
                  <h3 className="text-[16.5px] leading-[1.6] font-semibold text-ink transition-colors group-hover:text-lamp">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-1 text-[14px] leading-relaxed text-muted">
                      {subtitle}
                    </p>
                  )}
                  <p className="mt-2 text-[13px] text-moon/80">
                    {category ? `${post.source} · ${category}` : post.source}
                  </p>
                </div>
              </a>
            </li>
          );
        })}
      </ul>

      <a
        href={SITE.links.blog}
        target="_blank"
        rel="noreferrer noopener"
        className="mt-10 inline-block text-[15px] font-medium text-ink underline decoration-lamp/60 underline-offset-[6px] transition-colors hover:text-lamp"
      >
        {UI[locale].readMore}
        <span aria-hidden className="ml-1 inline-block">↗</span>
      </a>
    </Section>
  );
}
