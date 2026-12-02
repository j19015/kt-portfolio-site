"use client";

import { useEffect, useState } from "react";

/**
 * 下へスクロール中は true、上へ戻したとき・ページ上端付近では false を返す。
 *
 * 右上の言語切り替えやスマホの Menu ボタンは常に固定表示だと本文に重なる（#5）。
 * 読み進めている間は引っ込め、戻ろうとしたときにだけ出す。
 * Lenis もネイティブのスクロール位置を動かすので、window の scroll で拾える。
 */
export function useHideOnScroll({ threshold = 160, delta = 6 } = {}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const diff = y - last;
        // 細かな揺れ（慣性の終わり際など）では切り替えない
        if (Math.abs(diff) < delta) return;
        setHidden(y > threshold && diff > 0);
        last = y;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [threshold, delta]);

  return hidden;
}
