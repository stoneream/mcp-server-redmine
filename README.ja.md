# Redmine MCP Server

Model Context Protocol (MCP) に対応した Redmine サーバーの実装です。Redmine の REST API と連携して、チケット情報やプロジェクト情報を LLM に提供します。

## 機能

Redmine REST API の Stable なリソースに対応しています：

- Issues (1.0~) - チケット
- Projects (1.0~) - プロジェクト
- Users (1.1~) - ユーザー
- Time Entries (1.1~) - 作業時間

### ツール

#### チケット関連

- チケット検索
  - プロジェクト、ステータス、担当者などでの絞り込み
  - キーワード検索
  - カスタムフィールド対応
- チケット作成・更新
  - トラッカー、ステータス、優先度の設定
  - カスタムフィールドの設定
  - コメントの追加
- チケット削除

#### プロジェクト関連

- プロジェクト検索
  - アクティブ/アーカイブ/クローズド状態での絞り込み
  - キーワード検索
- プロジェクト詳細取得
  - トラッカー、カテゴリなどの情報を含む
- プロジェクト作成・更新
  - モジュールやトラッカーの設定
  - メンバー継承設定
- プロジェクトのアーカイブ/アンアーカイブ
- プロジェクト削除

#### 作業時間関連

- 作業時間の記録検索
  - プロジェクト、ユーザー、期間での絞り込み
- 作業時間の詳細取得
- 作業時間の記録・更新
  - プロジェクトまたはチケットへの記録
  - 作業分類の指定
  - カスタムフィールド対応
- 作業時間の削除

### チケット番号の表記

Redmine のチケットと GitHub の Issue・PR はどちらも `#123` と書くため、素の `#123` ではどちらを指すのか区別できません。そこで次のようにしています。

- チケットとプロジェクトの出力に、Redmine 上の URL（`<url>`）を含めます。
- 接続時に MCP の `instructions` として、ユーザーへの返答では Redmine のチケットを `Redmine #123` か URL へのリンクで書き、素の `#123` を使わないよう指示します。Redmine のチケット本文や注記の中では、Redmine 自身のリンク記法なので `#123` のままにします。

## Claude での利用

まず、このリポジトリを clone してビルドします（[ビルド](#ビルド)を参照）。

```bash
git clone https://github.com/stoneream/mcp-server-redmine.git
cd mcp-server-redmine
pnpm install
pnpm build
```

次に、ビルドしたファイルを `node` で起動するよう Claude を設定します。

```json
{
  "mcp-server-redmine": {
    "command": "node",
    "args": ["/path/to/mcp-server-redmine/dist/index.js"],
    "env": {
      "REDMINE_HOST": "https://your-redmine.example.com",
      "REDMINE_API_KEY": "your-api-key-here"
    }
  }
}
```

### 設定項目の説明

- `command`: `node`（Node.js 22 以降）
- `args`: clone したリポジトリ内の `dist/index.js` の絶対パス
- `env`: 環境変数の設定
  - `REDMINE_HOST`: Redmine サーバーの URL
  - `REDMINE_API_KEY`: Redmine で取得した API キー

## セットアップ

### API キーの取得

1. Redmine の管理者設定で RESTAPI を有効化
2. ユーザー設定ページから API キーを取得

### 環境変数の設定

以下の環境変数を設定してください：

- `REDMINE_API_KEY`: Redmine のユーザー設定で取得した API キー
- `REDMINE_HOST`: Redmine サーバーの URL（例：`https://redmine.example.com`）

## テストについて

### ユニットテスト

```bash
# テストの実行
pnpm test
```

データの安全性のため、GET 操作のみをテスト対象としています。

### インスペクタによるテスト

[MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)を使用して動作確認を行うことができます：

```bash
# ビルド
pnpm build

# 実行権限の付与（重要）
chmod +x dist/index.js

# インスペクタの起動
pnpm dlx @modelcontextprotocol/inspector dist/index.js
```

## 権限について

一部の機能は管理者権限が必要です：

### ユーザー関連

- `list_users`: 管理者権限必須
- `create_user`: 管理者権限必須
- `update_user`: 管理者権限必須
- `delete_user`: 管理者権限必須

各ユーザーの権限レベルによって、取得できる情報が異なります。詳細は[Redmine API のドキュメント](https://www.redmine.org/projects/redmine/wiki/Rest_Users)を参照してください。

## 開発

### 必要な環境

- [mise](https://mise.jdx.dev/)

Node.js と pnpm のバージョンは `mise.toml` で固定しています。次のコマンドでインストールできます。

```bash
mise install
```

### 使用ライブラリ

- `@modelcontextprotocol/sdk`: MCP SDK
- `zod`: スキーマ検証
- `typescript`: 型システム

### ディレクトリ構造

```
.
├── src/
│   ├── tools/            # ツール定義
│   │   ├── issues.ts
│   │   ├── projects.ts
│   │   ├── time_entries.ts
│   │   └── index.ts
│   ├── formatters/       # フォーマッター
│   │   ├── issues.ts
│   │   ├── projects.ts
│   │   ├── time_entries.ts
│   │   └── index.ts
│   ├── lib/             # 共通ライブラリ
│   │   ├── client.ts     # Redmine APIクライアント
│   │   ├── config.ts     # 設定管理
│   │   └── types.ts      # 型定義
│   ├── handlers.ts       # リクエストハンドラー
│   └── index.ts         # エントリーポイント
├── docs/
│   └── adr/             # アーキテクチャ決定記録
├── package.json         # プロジェクト設定
├── tsconfig.json        # TypeScript設定
├── tsconfig.build.json  # ビルド用設定（__tests__を除外）
└── README.ja.md         # ドキュメント
```

### ビルド

```bash
# Node.js と pnpm のインストール
mise install

# 依存パッケージのインストール
pnpm install

# ビルド
pnpm build

# 開発サーバーの起動
pnpm dev
```

### チェック

CI（`.github/workflows/ci.yml`）は、プルリクエストと `main` への push のたびに以下を実行します。push 前にローカルでも実行してください。

```bash
# フォーマットの確認（修正は pnpm format）
pnpm format:check

# Lint
pnpm lint

# 型チェック（テストファイルを含む）
pnpm typecheck

# テストの実行
pnpm test
```

### アーキテクチャ決定記録

プロジェクトの主要な設計判断は `docs/adr` に記録されています。新しい機能の追加や変更を行う際は、これらのドキュメントを参照してください。

## ライセンス

MIT

## 関連プロジェクト

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Redmine](https://www.redmine.org/)
