// eslint-config-next 16 から flat config を直接書き出すようになったので、FlatCompat を通さずに読み込む。
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // eslint-plugin-react-hooks 7 で増えたルール。three.js の材質を毎フレーム書き換える処理や、
      // 画面の条件を読んで state に入れる useEffect が引っかかる。動きは今のままで問題ないので警告にとどめる。
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;
