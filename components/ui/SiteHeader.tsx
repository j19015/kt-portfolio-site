"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LOCALES, UI } from "@/lib/i18n";
import { SECTIONS, SITE } from "@/lib/site";
import { scrollToSection } from "@/lib/scroll";
import { useHideOnScroll } from "@/components/ui/useHideOnScroll";

/** ヒーロー（Index）はナビに出さない。名前のリンクがその役を持つ */
const NAV = SECTIONS.filter((s) => s.id !== "hero");

/**
 * 上端の細いヘッダー。名前・節へのリンク・言語切り替えを1本にまとめる。
 *
 * 以前は右端の短い線だけのナビで、ホバーするまで節の名前が見えなかった。
 * 読み進めている間は引っ込め、上へ戻したときにだけ出す（#5 の方針を引き継ぐ）。
 * md 未満は節の一覧を Menu から開く。
 */
export default function SiteHeader() {
  const { locale } = useLocale();
  const t = UI[locale];
  const [active, setActive] = useState<string>("hero");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const hidden = useHideOnScroll();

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

    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded focus:bg-lamp focus:px-3 focus:py-2 focus:text-sm focus:text-night"
      >
        {t.skipToContent}
      </a>

      <header
        data-site-header
        className={`fixed inset-x-0 top-0 z-40 transition-[translate,background-color,border-color] duration-500 ease-out-expo ${
          hidden && !menuOpen
            ? "-translate-y-full focus-within:translate-y-0"
            : ""
        } ${
          scrolled
            ? "border-b border-line/70 bg-night/80 backdrop-blur-md"
            : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 md:px-10">
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            className="cursor-pointer font-display text-[15px] font-semibold tracking-tight text-ink"
          >
            {SITE.nameEn.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>

          <nav aria-label={t.navLabel} className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((s) => {
                const on = active === s.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(s.id)}
                      aria-current={on ? "true" : undefined}
                      className={`relative cursor-pointer rounded-full px-3 py-1.5 font-display text-[14px] transition-colors duration-300 ${
                        on ? "text-lamp" : "text-muted hover:text-ink"
                      }`}
                    >
                      {s.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-3 lg:ml-2">
            <LangSwitch />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-night/60 px-3.5 py-1.5 text-[13px] text-ink lg:hidden"
            >
              <span aria-hidden className="flex flex-col gap-[4px]">
                <span className="block h-px w-3.5 bg-current" />
                <span className="block h-px w-3.5 bg-current" />
              </span>
              Menu
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <MobileMenu active={active} onClose={closeMenu} />
      )}
    </>
  );
}

/** 日本語 / 英語の切り替え。今の言語を塗りつぶしで示す */
function LangSwitch() {
  const { locale, setLocale } = useLocale();
  return (
    <div
      role="group"
      aria-label={UI[locale].langLabel}
      className="flex items-center rounded-full border border-line bg-night/60 p-0.5"
    >
      {LOCALES.map((l) => {
        const on = l === locale;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            onClick={() => setLocale(l)}
            aria-pressed={on}
            className={`cursor-pointer rounded-full px-2.5 py-1 font-display text-[12px] font-medium transition-colors duration-300 ${
              on ? "bg-ink text-night" : "text-muted hover:text-ink"
            }`}
          >
            {l === "ja" ? "JA" : "EN"}
          </button>
        );
      })}
    </div>
  );
}

/** 狭い画面向けの節メニュー。全画面の一覧を開く */
function MobileMenu({
  active,
  onClose,
}: {
  active: string;
  onClose: () => void;
}) {
  const { locale } = useLocale();
  const firstLinkRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    firstLinkRef.current?.focus();
    // 開いている間は背面のページを動かさない
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      // 閉じたら開いたボタンへフォーカスを戻す
      opener?.focus();
    };
  }, [onClose]);

  const go = (id: string) => {
    onClose();
    // overflow を戻してからでないとスクロールできないので、1フレーム待つ
    requestAnimationFrame(() => scrollToSection(id));
  };

  const notes = UI[locale].sectionNote;

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={UI[locale].navLabel}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-night/97 px-5 pt-4 pb-10 backdrop-blur-md"
    >
      <div className="flex h-8 items-center justify-end">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-line px-3.5 py-1.5 text-[13px] text-ink"
        >
          Close
        </button>
      </div>
      <nav aria-label={UI[locale].navLabel} className="mt-8">
        <ul>
          {NAV.map((s, i) => {
            const on = active === s.id;
            return (
              <li key={s.id}>
                <button
                  ref={i === 0 ? firstLinkRef : undefined}
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={on ? "true" : undefined}
                  className="flex w-full cursor-pointer items-baseline justify-between gap-4 border-b border-line py-4 text-left"
                >
                  <span
                    className={`font-display text-[1.75rem] leading-none font-medium tracking-tight ${
                      on ? "text-lamp" : "text-ink"
                    }`}
                  >
                    {s.label}
                  </span>
                  {notes[s.id] && (
                    <span className="text-[13px] text-faint">{notes[s.id]}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
