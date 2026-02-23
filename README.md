# ⚡ LIFE OS

> Personal Life Dashboard — ToDo / 家計 / 習慣トラッカー / 投資ポートフォリオ / AI週次レポート

## 機能

| タブ | 内容 |
|---|---|
| ✓ ToDo | カテゴリ・優先度管理、進捗トラッキング |
| ¥ 家計 | 収支記録、NISA累計、カテゴリ別グラフ |
| 🔥 習慣 | ヒートマップ、ストリーク、達成率 |
| 📈 投資 | ポートフォリオ損益管理、配分グラフ |
| 🤖 AIレポート | Claude APIによる週次分析レポート |

## 技術スタック

- React 18 + Vite
- Recharts（グラフ）
- localStorage（データ永続化）
- Anthropic Claude API（AIレポート）

## セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev

# ビルド
npm run build
```

## デプロイ

[Vercel](https://vercel.com) にGitHubリポジトリを連携するだけで自動デプロイされます。

## データ管理

全データはブラウザの `localStorage` に保存されます。  
データをエクスポートしたい場合はブラウザのDevTools → Application → Local Storageから確認できます。
