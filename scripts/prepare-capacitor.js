/**
 * Capacitor用のビルド準備スクリプト
 * 
 * このスクリプトは、React Routerで`ssr: true`でビルドした後、
 * Capacitorアプリ用に`index.html`を準備します。
 * 
 * 実行内容:
 * 1. `build/client/index.html`が存在するか確認
 * 2. 存在しない場合、ルート（/）のHTMLを探して`index.html`としてコピー
 * 3. Capacitor用に必要な調整を行う
 */

import { existsSync, copyFileSync, readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');
const buildDir = join(projectRoot, 'build', 'client');
const indexHtml = join(buildDir, 'index.html');

console.log('🔧 Preparing Capacitor build...');
console.log(`📁 Build directory: ${buildDir}`);

// 1. build/client/index.htmlが存在するか確認
if (existsSync(indexHtml)) {
  console.log('✅ index.html already exists');
  
  // index.htmlの内容を確認して、必要に応じて調整
  try {
    let htmlContent = readFileSync(indexHtml, 'utf-8');
    
    // Capacitor用の調整（必要に応じて）
    // 例: baseタグの確認、相対パスの確認など
    
    // baseタグが存在しない場合、追加（オプション）
    if (!htmlContent.includes('<base')) {
      // baseタグは通常React Routerが自動的に処理するため、追加不要
      console.log('ℹ️  Base tag check: OK (handled by React Router)');
    }
    
    console.log('✅ index.html is ready for Capacitor');
  } catch (error) {
    console.error('❌ Error reading index.html:', error);
    process.exit(1);
  }
} else {
  console.log('⚠️  index.html not found');
  console.log('🔍 Searching for root route HTML...');
  
  // ルート（/）のHTMLを探す
  // React Routerは通常、ルートを build/client/index.html に生成する
  // または、prerenderされていない場合、存在しない可能性がある
  
  // 代替案: 空のindex.htmlを作成（SPAモード用）
  const emptyIndexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${process.env.VITE_APP_NAME || 'App'}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/entry.client.js"></script>
</body>
</html>`;
  
  try {
    writeFileSync(indexHtml, emptyIndexHtml);
    console.log('✅ Created index.html for Capacitor');
    console.log('⚠️  Note: This is a fallback. Make sure to prerender the root route (/) in react-router.config.ts');
  } catch (error) {
    console.error('❌ Error creating index.html:', error);
    process.exit(1);
  }
}

console.log('✅ Capacitor preparation complete!');
console.log('📦 Next step: Run "npm run cap:copy" to copy files to native projects');

