import type { Metadata } from "next";
import localFont from "next/font/local";
import { INDEXABLE, SITE } from "@/lib/site";
import "./globals.css";

// self-host。ビルド時に外部へ取りに行かないのでCI/CDが落ちない
// Bricolage Grotesque（OFL）。Latin だけに絞って同梱している（opsz / wght の可変）。
// 大きく組むと字幅が詰まって表情が出るので、名前や見出しに使う
const display = localFont({
  src: "../public/fonts/BricolageGrotesque.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "300 700",
});

// 英語版で開いたとき、日本語の初期HTMLが一瞬見えるのを防ぐ。
// 描画前に同期で走らせる必要があるので、インラインのまま置く。
// JS が動かなかったときに隠れたままにならないよう、3秒で必ず外す
const langScript = `try{var q=new URLSearchParams(location.search).get("lang");var s=localStorage.getItem("portfolio.locale");if(q==="en"||(q!=="ja"&&s==="en")){var d=document.documentElement;d.classList.add("lang-pending");setTimeout(function(){d.classList.remove("lang-pending")},3000)}}catch(e){}`;

// 日本語はOS標準に任せる（ヒラギノ/游ゴシック/Noto）。数MBの配信を避ける
const bodyStack =
  '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.nameEn} — ${SITE.role}`,
    template: `%s — ${SITE.nameEn}`,
  },
  description: SITE.description,
  openGraph: {
    title: `${SITE.nameEn} — ${SITE.role}`,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.nameEn,
    locale: "ja_JP",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: INDEXABLE
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={display.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body style={{ ["--font-body" as string]: bodyStack }}>{children}</body>
    </html>
  );
}
