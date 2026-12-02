"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useLocale } from "@/components/LocaleProvider";
import { UI } from "@/lib/i18n";
import { SECTIONS } from "@/lib/site";
import { scrollToSection } from "@/lib/scroll";
import { useHideOnScroll } from "@/components/ui/useHideOnScroll";

/**
 * 右端の縦ナビ。現在地の表示とジャンプを兼ねる。
 * 画面の大半を3Dに使うので、ナビは細く小さく置く。
 *
 * md 未満は縦ナビを出す幅が無いので、代わりに左上の Menu ボタンから
 * 節の一覧を開けるようにする（#5）。現在地の判定は両方で共有する。
 */
export default function SideNav() {
  const { locale } = useLocale();
  const [active, setActive] = useState<string>("hero");

  useEffect(() => {
    // 画面の上下中央あたりに来たセクションを「現在地」とみなす
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.2, 0.6, 1] },
    );

    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <MobileMenu active={active} />
      <motion.nav
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 1.8 }}
        aria-label={UI[locale].navLabel}
        className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 md:block lg:right-8"
      >
        <ul className="flex flex-col items-end gap-1">
          {SECTIONS.map((s) => {
            const on = active === s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  aria-current={on ? "true" : undefined}
                  className="group flex cursor-pointer items-center gap-2.5 py-1.5"
                >
                  <span
                    className={`font-mono text-[9px] tracking-[0.2em] uppercase transition-all duration-500 ${
                      on
                        ? "text-ember opacity-100"
                        : "text-muted opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {s.label}
                  </span>
                  <span
                    className={`block h-px transition-all duration-500 ${
                      on
                        ? "w-7 bg-ember"
                        : "w-3.5 bg-faint group-hover:w-5 group-hover:bg-muted"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </motion.nav>
    </>
  );
}

/**
 * スマホ用の節メニュー。左上のボタンで全画面の一覧を開く。
 * 番号は各セクション見出しの番号（Hero を 00 として並び順）と一致する。
 */
function MobileMenu({ active }: { active: string }) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const hidden = useHideOnScroll();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = buttonRef.current;
    firstLinkRef.current?.focus();
    // 開いている間は背面のページを動かさない
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      // 閉じたら開いたボタンへフォーカスを戻す
      opener?.focus();
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // overflow を戻してからでないとスクロールできないので、1フレーム待つ
    requestAnimationFrame(() => scrollToSection(id));
  };

  return (
    <div className="md:hidden">
      {/* スクロールでの出入りは外側の div、初回の登場は内側の motion.div（LangToggle と同じ） */}
      <div
        className={`fixed top-5 left-5 z-40 transition-[translate,opacity] duration-500 ease-out-expo ${
          hidden && !open
            ? "pointer-events-none -translate-y-16 opacity-0 focus-within:pointer-events-auto focus-within:translate-y-0 focus-within:opacity-100"
            : ""
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.6 }}
        >
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-abyss/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-ink/80 uppercase backdrop-blur-md"
          >
            <span aria-hidden className="flex flex-col gap-[3px]">
              <span className="block h-px w-3 bg-current" />
              <span className="block h-px w-3 bg-current" />
            </span>
            Menu
          </button>
        </motion.div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={UI[locale].navLabel}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-void/95 px-6 pt-5 pb-10 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="self-start cursor-pointer rounded-full border border-line px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-ink/80 uppercase"
          >
            Close
          </button>
          <nav aria-label={UI[locale].navLabel} className="mt-12">
            <ul className="space-y-1">
              {SECTIONS.map((s, i) => {
                const on = active === s.id;
                return (
                  <li key={s.id}>
                    <button
                      ref={i === 0 ? firstLinkRef : undefined}
                      type="button"
                      onClick={() => go(s.id)}
                      aria-current={on ? "true" : undefined}
                      className="flex w-full cursor-pointer items-baseline gap-4 border-b border-line py-4 text-left"
                    >
                      <span className="w-6 font-mono text-[10px] tracking-[0.2em] text-ember">
                        {String(i).padStart(2, "0")}
                      </span>
                      <span
                        className={`font-display text-2xl tracking-tight ${
                          on ? "text-ember" : "text-ink"
                        }`}
                      >
                        {s.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
