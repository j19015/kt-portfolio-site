"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useLocale } from "@/components/LocaleProvider";
import { UI } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/**
 * ファーストビュー。
 *
 * 以前は名前を画面中央に置いていて、右から歩いてくる猫と文字が重なっていた。
 * 文字は左下に寄せ、右側を猫の歩く道として空ける。
 * 動きはこの名前の出だし1回だけにして、ほかのセクションは静かに置く。
 */
export default function Hero() {
  const { locale } = useLocale();
  const t = UI[locale];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // 3Dが奥へ進むのに合わせて、文字は少し沈みながら消える
  const y = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const [first, ...rest] = SITE.nameEn.split(" ");

  return (
    <section
      ref={ref}
      id="hero"
      aria-labelledby="hero-name"
      className="relative flex min-h-[100svh] flex-col justify-end pt-28 pb-14 md:pb-20"
    >
      {/* 左下から暗くして文字を浮かせる。右上は3Dを素通しにする */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgb(11 15 28 / 0.94) 0%, rgb(11 15 28 / 0.6) 40%, rgb(11 15 28 / 0) 72%), linear-gradient(to right, rgb(11 15 28 / 0.65) 0%, rgb(11 15 28 / 0) 60%)",
        }}
      />

      <motion.div
        style={{ y, opacity }}
        className="relative mx-auto w-full max-w-7xl px-5 md:px-10"
      >
        <h1
          id="hero-name"
          className="font-display text-[clamp(3.5rem,13.5vw,11rem)] leading-[0.84] font-semibold tracking-[-0.045em] text-ink"
        >
          {[first, rest.join(" ")].map((word, i) => (
            <span key={word} className="block overflow-hidden pb-[0.07em]">
              {/* JS を待たずに動き出すよう CSS で動かす（globals.css の .hero-rise）。
                  Motion の initial にすると、読み込みが遅い端末では文字が出るまで数秒かかっていた */}
              <span
                className="hero-rise block"
                style={{ animationDelay: `${0.1 + i * 0.1}s` }}
              >
                {word}
              </span>
            </span>
          ))}
        </h1>

        <div
          className="mt-8 grid gap-7 md:mt-12 md:grid-cols-[minmax(0,18rem)_minmax(0,30rem)] md:items-start md:gap-16"
        >
          <div className="text-[15px] leading-relaxed">
            <p className="text-ink">{SITE.nameJa}</p>
            <p className="font-display text-[17px] font-medium text-lamp">
              {SITE.role}
            </p>
            <p className="text-muted">{SITE.location}</p>
          </div>

          <p className="text-[clamp(1.05rem,1.7vw,1.25rem)] leading-[1.8] text-balance text-ink/90">
            {t.tagline}
          </p>
        </div>
      </motion.div>
    </section>
  );
}
