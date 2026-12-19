// eslint.config.js
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // プロジェクトのルートにある src ディレクトリ内のファイルを対象とする
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    rules: {
      // `const { id: _, ...rest } = obj` のように、残余プロパティを取るために
      // 取り出した変数は未使用でも許可する
      "@typescript-eslint/no-unused-vars": [
        "error",
        { ignoreRestSiblings: true },
      ],
    },
  },
  // フォーマットは Prettier に任せるため、競合する ESLint ルールを無効化する（最後に置く）
  prettier,
];
