"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// WebGLはSSRできないのでクライアント限定で読み込む。
// Server Component から直接 ssr:false は指定できないため、この薄いラッパを噛ませる
const Scene = dynamic(() => import("./Scene"), { ssr: false });

/**
 * 3Dの読み込みは、文字が描画されてブラウザの手が空いてから始める。
 * three.js の解析とシェーダーのコンパイルは重く、先にやると本文の表示が遅れる。
 *
 * 視差効果を減らす設定の人には3Dを出さず、窓明かりだけの静止した背景にする。
 * 猫が歩き続けるのは、本人が操作していない動きそのものなので。
 */
export default function SceneMount() {
  const [mode, setMode] = useState<"pending" | "scene" | "still">("pending");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMode("still");
      return;
    }
    const start = () => setMode("scene");
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 300);
    return () => clearTimeout(id);
  }, []);

  if (mode === "still") return <div className="night-still" aria-hidden="true" />;
  if (mode === "scene") return <Scene />;
  return null;
}
