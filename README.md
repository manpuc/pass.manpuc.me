# pass.manpuc.me

セキュアでオフライン重視のパスワード / パスフレーズ生成ツール（PWA）。
すべての処理はクライアントサイドのブラウザ内で行われ、サーバーにデータが送信されることはありません。

## 🛠 Technology Stack

### Core
- **Framework**: [Astro 6](https://astro.build/)
- **Language**: TypeScript
- **Runtime**: Node.js (>=22.12.0)

### Frontend & Styling
- **Styling**: Vanilla CSS (Notion-inspired Design)
- **Icons**: Lucide Icons (Inline SVGs)
- **Typography**: Inter (Google Fonts)

### Features & Security
- **Secure Random**: [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- **Passphrase**: BIP39 English Wordlist
- **PWA**: [@vite-pwa/astro](https://vite-pwa-org.netlify.app/frameworks/astro.html) (Workbox)
- **i18n**: 日本語 / English 対応

### Deployment & CI/CD
- **Platform**: [Vercel](https://vercel.com/)
- **Sitemap**: @astrojs/sitemap

## 🔒 Security Policy

このアプリは、ユーザーのプライバシーを最優先に設計されています。
- **完全オフライン動作**: PWA としてインストール可能で、オフライン環境でも全ての機能を利用できます。
- **データ送信なし**: 生成されたパスワードや設定が外部サーバーに送信されることは一切ありません。
- **暗号学的乱数**: `window.crypto.getRandomValues()` を使用し、安全性の高い乱数を生成します。

---

## 📄 License

このプロジェクトは [MIT License](LICENSE) の下で公開されています。

---

Developed with ❤️ by [manpuc](https://www.manpuc.me/)
