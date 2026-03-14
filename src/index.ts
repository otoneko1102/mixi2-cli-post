import 'dotenv/config';
import consola from 'consola';
import { Command } from 'commander';
import { OAuth2Authenticator, Client } from 'mixi2-js';
import { tokenUrl, apiAddress } from 'mixi2-js/helpers';

const { CLIENT_ID, CLIENT_SECRET, AUTH_KEY } = process.env;

if (!CLIENT_ID || !CLIENT_SECRET) {
  consola.error('必要な環境変数が設定されていません。.env.example を参考に .env を作成してください。\n`cp .env.example .env`');
  process.exit(1);
}

const program = new Command();

program
  .name('mixi2-post')
  .description('mixi2にテキストを投稿するツール')
  .argument('[text...]', '投稿するテキスト（省略時は入力プロンプトを表示）')
  .parse(process.argv);

async function main() {
  // 引数からテキストを取得（複数の引数をスペースで結合）
  let rawText = program.args.join(' ');

  // テキストが空の場合、consolaを使って質問する
  if (!rawText) {
    rawText = await consola.prompt('投稿するテキストを入力してください:', {
      type: 'text',
      placeholder: 'こんにちは！',
    });

    // キャンセル（Ctrl+Cなど）された場合の処理
    if (!rawText || typeof rawText !== 'string') {
      consola.warn('投稿をキャンセルしました。');
      return;
    }
  }

  // \\n を実際の改行に変換
  const text = rawText.replace(/\\n/g, '\n');

  const authenticator = new OAuth2Authenticator({
    clientId: CLIENT_ID as string,
    clientSecret: CLIENT_SECRET as string,
    tokenUrl,
  });

  const client = new Client({
    apiAddress,
    authenticator,
    authKey: AUTH_KEY,
  });

  consola.info(`📢 投稿中... (${text.length} 文字)`);
  consola.info(`   テキスト:\n${text}`);

  try {
    const post = await client.createPost({ text });
    consola.success(`✅ 投稿完了! (postId: ${post.postId})`);
  } finally {
    client.close();
  }

  process.exit(0);
}

main().catch((err) => {
  consola.error('エラーが発生しました:', err);
  process.exit(1);
});
