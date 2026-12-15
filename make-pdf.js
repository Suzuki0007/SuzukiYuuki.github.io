
// Playwright：ブラウザを自動操作するライブラリ
// pdf-lib：PDFを結合するライブラリ

const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

// GitHub PagesのURL
const BASE_URL = 'https://suzuki0007.github.io/SuzukiYuuki.github.io/';

// PDF化するページ
const pages = [
    'index.html',
    'goepon.html',
    'magneticjumper.html',
    'harapeko.html',
    'Amnesia_Labyrinth.html',
    'kojin1.html',
    'kojin2.html',
    'kojin3.html',
    'sotsuron.html'
];

// PDF保存先
const OUTPUT_DIR = path.join(__dirname, 'pdf-pages');

// 結合後のPDF
const OUTPUT_FILE = path.join(__dirname, 'portfolio.pdf');

// PDF用CSS
const pdfCSS = `
    @page {
        size: A4 portrait;
    }

    html {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    body {
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        font-family: "Noto Sans CJK JP", "Noto Sans JP", sans-serif !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    /* サイドメニューなどを非表示 */
    #side-menu,
    #overlay,
    #menu-btn {
        display: none !important;
    }

    /* ページ全体の幅を調整 */
    #outer,
    #header-container,
    #content-wrapper,
    main {
        width: 100% !important;
        max-width: none !important;
        margin: 0 auto !important;
    }

    #header-container {
        box-sizing: border-box !important;
    }

    #content-wrapper {
        box-sizing: border-box !important;
    }

    #inner {
        width: 100% !important;
        max-width: none !important;
        box-sizing: border-box !important;
        padding: 20px 0 !important;
        margin: 0 auto !important;
    }

    /* 概要欄：画像と説明を横並び */
    .overview-box {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        align-items: flex-start !important;
        gap: 30px !important;
        width: 100% !important;
        box-sizing: border-box !important;
    }

    .overview-box img {
        width: 48% !important;
        max-width: 48% !important;
        height: auto !important;
        object-fit: contain !important;
        flex-shrink: 0 !important;
    }

    .overview-text {
        flex: 1 !important;
        min-width: 0 !important;
    }

    /* 動画を置き換えたリンク */
    .pdf-video-link {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
        width: fit-content !important;
        height: auto !important;
        min-height: 0 !important;
        max-width: 100% !important;
        margin: 30px auto !important;
        padding: 12px 24px !important;
        border: 2px solid #555 !important;
        border-radius: 6px !important;
        background: #f2f2f2 !important;
        color: #222 !important;
        font-size: 16px !important;
        font-weight: bold !important;
        text-decoration: none !important;
        text-align: center !important;
    }

    /* 動画のキャプション */
    .ensyutsu-tag,
    .kaiten-tag,
    .dasshu-tag,
    .hasshadai-tag,
    .henshin-tag,
    .jyunkai-tag,
    .idousyori-tag {
        text-align: center !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
    }

    /* 動画周辺の配置 */
    .ensyutsu-movie,
    .kaiten-movie,
    .dasshu-movie,
    .hasshadai-movie,
    .attack-movie,
    .aabb-movie,
    .target-movie,
    .shader-movie,
    .hitcamera-movie,
    .effect-movie,
    .komando-movie,
    .panch-movie,
    .enemy-movie {
        text-align: center !important;
        margin-left: auto !important;
        margin-right: auto !important;
    }

    /* Magnetic Jumperの動画リンク */
    .magneticjumper-video {
        margin-left: auto !important;
        margin-right: auto !important;
    }

    /* Magnetic Jumperの説明文 */
    .apile-text {
        width: 100% !important;
        box-sizing: border-box !important;
    }

    .apile-text p {
        margin-left: 0 !important;
        margin-right: 0 !important;
    }

    /* 企画書リンク */
    .kikakusyo {
        display: block !important;
        width: fit-content !important;
        margin: 30px auto !important;
    }

    /* GitHub関連 */
    .github-title {
        margin-left: 0 !important;
        text-align: center !important;
    }

    .github-box {
        text-align: center !important;
        margin-left: auto !important;
        margin-right: auto !important;
    }

    .sakuhin {
        margin-left: 0 !important;
        text-align: center !important;
    }

    .sorce {
        text-align: center !important;
        margin-left: auto !important;
        margin-right: auto !important;
    }

    .github-code-links {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 10px !important;
    }

    /* Harapekoの動画配置 */
    .movie-grid {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 20px !important;
        width: 100% !important;
    }

    .movie-item {
        min-width: 0 !important;
        text-align: center !important;
    }

    /* Harapekoの画像配置 */
    .box-images {
        display: grid !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: 15px !important;
        width: 100% !important;
    }

    .box-image-item {
        min-width: 0 !important;
        text-align: center !important;
    }

    .box-image-item img {
        width: 100% !important;
        height: auto !important;
    }

    /* Goeponの敵巡回ルート */
    .jyunkai-content {
        display: flex !important;
        flex-direction: row !important;
        align-items: flex-start !important;
        gap: 20px !important;
    }

    .jyunkai-content .movie-area,
    .jyunkai-content .image-area {
        flex: 1 !important;
        min-width: 0 !important;
    }

    .jyunkai-image {
        width: 100% !important;
        height: auto !important;
    }

    /* Amnesia Labyrinthなどの画像 */
    .file-image-item {
        width: 400px !important;
        max-width: 100% !important;
        margin: 20px auto !important;
        text-align: center !important;
    }

    .file-image-item img {
        width: 100% !important;
        height: auto !important;
    }

    /* 卒業論文のリンク */
    .sotsuron {
        display: block !important;
        width: fit-content !important;
        margin: 30px auto !important;
    }

    /* リンクの文字切れを防ぐ */
    a {
        overflow-wrap: anywhere !important;
    }
`;

async function main() {

    // PDF保存用フォルダを作成
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // ブラウザを起動
    const browser = await chromium.launch({
        headless: true
    });

    try {

        // 各ページをPDF化
        for (let i = 0; i < pages.length; i++) {

            const pageName = pages[i];

            const page = await browser.newPage({
                viewport: {
                    width: 1440,
                    height: 1000
                }
            });

            try {

                const url = BASE_URL + pageName;

                console.log('PDF作成中：' + pageName);

                // ページを開く
                await page.goto(url, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });

                // フォントと画像の読み込みを待つ
                await page.evaluate(async function () {

                    await document.fonts.ready;

                    const images = Array.from(document.images);

                    await Promise.all(images.map(function (img) {

                        if (img.complete) {
                            return Promise.resolve();
                        }

                        return new Promise(function (resolve) {

                            img.addEventListener('load', resolve, {
                                once: true
                            });

                            img.addEventListener('error', resolve, {
                                once: true
                            });

                            // 読み込みが終わらない場合のタイムアウト
                            setTimeout(resolve, 10000);
                        });
                    }));
                });

                // PDF用CSSを適用
                await page.addStyleTag({
                    content: pdfCSS
                });

                // iframeをクリックできるリンクに置き換える
                await page.evaluate(function () {

                    const iframes = document.querySelectorAll('iframe');

                    iframes.forEach(function (iframe) {

                        const link = document.createElement('a');

                        // iframeのURLをリンク先にする
                        link.href = iframe.src;
                        link.target = '_blank';

                        // 元のクラス名を引き継ぐ
                        link.className = iframe.className + ' pdf-video-link';

                        // リンクの表示文字
                        link.textContent = '動画を見る';

                        // iframeとリンクを置き換える
                        iframe.parentNode.replaceChild(link, iframe);
                    });
                });

                // A4縦向きでPDFとして保存
                const outputPath = path.join(
                    OUTPUT_DIR,
                    String(i + 1).padStart(2, '0') + '.pdf'
                );

                await page.pdf({
                    path: outputPath,
                    format: 'A4',
                    landscape: false,
                    printBackground: true,
                    preferCSSPageSize: false,
                    margin: {
                        top: '5mm',
                        bottom: '5mm',
                        left: '5mm',
                        right: '5mm'
                    }
                });

                console.log('作成完了：' + outputPath);

            } finally {

                // ページを閉じる
                await page.close();
            }
        }

    } finally {

        // ブラウザを閉じる
        await browser.close();
    }

    // PDFを結合
    console.log('PDFを結合しています...');

    const mergedPdf = await PDFDocument.create();

    for (let i = 0; i < pages.length; i++) {

        const pdfPath = path.join(
            OUTPUT_DIR,
            String(i + 1).padStart(2, '0') + '.pdf'
        );

        const pdfBytes = fs.readFileSync(pdfPath);

        const pdf = await PDFDocument.load(pdfBytes);

        const copiedPages = await mergedPdf.copyPages(
            pdf,
            pdf.getPageIndices()
        );

        for (const copiedPage of copiedPages) {
            mergedPdf.addPage(copiedPage);
        }
    }

    // 結合したPDFを保存
    const mergedBytes = await mergedPdf.save();

    fs.writeFileSync(OUTPUT_FILE, mergedBytes);

    console.log('すべてのPDFを結合しました：' + OUTPUT_FILE);
}

// エラー処理
main().catch(function (error) {

    console.error('PDF作成中にエラーが発生しました：', error);

    process.exit(1);
});
