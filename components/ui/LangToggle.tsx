"use client";

import { motion } from "motion/react";
import { useLocale } from "@/components/LocaleProvider";
import { LOCALES, UI } from "@/lib/i18n";
import { useHideOnScroll } from "@/components/ui/useHideOnScroll";

/**
 * 日本語 / 英語の切り替え。
 *
 * このサイトにはヘッダーが無いので、よくあるサイトと同じ「右上」に小さく置く。
 * 右端のマージンは SideNav と揃えてあり、画面右辺に沿った縦の関係になる。
 * SideNav が md 未満で消えるのに対し、こちらは全画面幅で出す。
 * 常に出していると本文に重なるので、下へ読み進めている間は引っ込める（#5）。
 */
export default function LangToggle() {
  const { locale, setLocale } = useLocale();
  const hidden = useHideOnScroll();

  return (
    // スクロールでの出入りは外側の div（CSS）、初回の登場は内側の motion.div。
    // 役割を分けておくと、片方の調整がもう片方の動きに影響しない
    <div
      className={`fixed top-5 right-5 z-40 transition-[translate,opacity] duration-500 ease-out-expo lg:right-8 ${
        // キーボードで入ってきたときは隠れたままにしない
        hidden
          ? "pointer-events-none -translate-y-16 opacity-0 focus-within:pointer-events-auto focus-within:translate-y-0 focus-within:opacity-100"
          : ""
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1.6 }}
        role="group"
        aria-label={UI[locale].langLabel}
        className="flex items-center gap-2.5 rounded-full border border-line bg-abyss/70 px-3 py-1.5 backdrop-blur-md"
      >
        {LOCALES.map((l, i) => {
          const on = l === locale;
          return (
            <div key={l} className="flex items-center gap-2.5">
              {i > 0 && <span aria-hidden className="h-2.5 w-px bg-line" />}
              <button
                type="button"
                lang={l}
                onClick={() => setLocale(l)}
                aria-current={on ? "true" : undefined}
                className={`cursor-pointer font-mono text-[10px] tracking-[0.18em] uppercase transition-colors duration-300 ${
                  on ? "text-ember" : "text-faint hover:text-ink"
                }`}
              >
                {l}
              </button>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
