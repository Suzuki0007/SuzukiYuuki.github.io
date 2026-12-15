// Playwright：ブラウザの操作を自動化するライブラリ
const { chromium } = require('playwright');

// pdf-lib：PDFファイルを操作するライブラリ
const { PDFDocument } = require('pdf-lib');

// ファイル操作用のライブラリ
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

// PDFの保存先
const outputDir = path.join(__dirname, 'pdf-pages');

// 結合後のPDF
const outputFile = path.join(__dirname, 'portfolio.pdf');

async function createPDF()
{
    // 保存先フォルダがなければ作成
    if (!fs.existsSync(outputDir))
    {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Chromiumを起動
    const browser = await chromium.launch();

    // 作成したPDFのパスを保存する配列
    const pdfFiles = [];

    try
    {
        // HTMLを順番にPDF化
        for (let i = 0; i < pages.length; i++)
        {
            const pageName = pages[i];
            const url = BASE_URL + pageName;

            console.log(`${pageName} をPDF化しています...`);

            // ブラウザのページを作成
            const page = await browser.newPage({
                viewport: {
                    width: 1440,
                    height: 1000
                }
            });

            try
            {
                // HTMLを開く
                await page.goto(url, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });

                // 画像の読み込みが完了するまで待つ
                await page.evaluate(async () => {
                    const images = Array.from(document.images);

                    await Promise.all(
                        images.map(img => {
                            if (img.complete)
                            {
                                return Promise.resolve();
                            }

                            return new Promise(resolve => {
                                img.addEventListener('load', resolve, { once: true });
                                img.addEventListener('error', resolve, { once: true });
                            });
                        })
                    );
                });

                // PDF出力用CSSを追加
                await page.addStyleTag({
                    content: `
                        /* ===========================
                           フォント
                        =========================== */

                        body,
                        button,
                        input,
                        textarea {
                            font-family:
                                "Noto Sans CJK JP",
                                "Noto Sans JP",
                                sans-serif !important;
                        }

                        /* ===========================
                           PDF共通設定
                        =========================== */

                        @media print {

                            /* サイドメニューなどを非表示 */
                            #side-menu,
                            #overlay,
                            #menu-btn {
                                display: none !important;
                            }

                            /* コンテンツ全体を用紙幅に合わせる */
                            #outer,
                            #header-container,
                            #content-wrapper,
                            #inner,
                            main {
                                width: 100% !important;
                                max-width: none !important;
                                margin: 0 auto !important;
                                box-sizing: border-box !important;
                            }

                            /* コンテンツの余白 */
                            #inner {
                                padding: 15px 10px !important;
                            }

                            /* ヘッダー */
                            #head-inner {
                                padding: 15px 10px !important;
                                text-align: center !important;
                            }

                            /* ===========================
                               文字サイズ
                            =========================== */

                            h1 {
                                font-size: 30px !important;
                                line-height: 1.3 !important;
                            }

                            h2 {
                                font-size: 25px !important;
                                break-after: avoid !important;
                                page-break-after: avoid !important;
                            }

                            h3 {
                                font-size: 20px !important;
                                break-after: avoid !important;
                                page-break-after: avoid !important;
                            }

                            h4 {
                                font-size: 16px !important;
                            }

                            p,
                            li {
                                line-height: 1.6 !important;
                            }

                            /* ===========================
                               概要
                               全作品共通
                            =========================== */

                            .overview-box {
                                display: flex !important;
                                flex-direction: row !important;
                                flex-wrap: nowrap !important;
                                align-items: flex-start !important;
                                gap: 20px !important;
                                width: 100% !important;
                                margin-top: 20px !important;
                            }

                            .overview-box img {
                                width: 48% !important;
                                max-width: 48% !important;
                                height: auto !important;
                                object-fit: contain !important;
                                flex-shrink: 0 !important;
                            }

                            .overview-text {
                                flex: 1 1 0 !important;
                                min-width: 0 !important;
                            }

                            .overview-text p {
                                overflow-wrap: anywhere !important;
                            }

                            /* ===========================
                               左側の余白を解除
                            =========================== */

                            .kikakusyo,
                            .github-title,
                            .sakuhin {
                                margin-left: 0 !important;
                            }

                            .kikakusyo {
                                display: inline-block !important;
                                margin: 15px 0 !important;
                            }

                            /* ===========================
                               画像・動画
                            =========================== */

                            img,
                            video,
                            iframe {
                                max-width: 100% !important;
                            }

                            img {
                                height: auto;
                            }

                            /* ===========================
                               プロフィール
                            =========================== */

                            .profile-container {
                                display: flex !important;
                                flex-wrap: wrap !important;
                                align-items: flex-start !important;
                                gap: 20px !important;
                            }

                            .profile-text {
                                flex: 1 1 0 !important;
                                min-width: 0 !important;
                            }

                            .profile-image {
                                max-width: 35% !important;
                            }

                            .profile-image img {
                                max-width: 100% !important;
                                height: auto !important;
                            }

                            /* ===========================
                               動画グリッド
                            =========================== */

                            .movie-grid {
                                display: grid !important;
                                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                                gap: 20px !important;
                                width: 100% !important;
                            }

                            .movie-item {
                                min-width: 0 !important;
                            }

                            .movie-item iframe {
                                width: 100% !important;
                                max-width: 100% !important;
                            }

                            /* ===========================
                               巡回ルート
                            =========================== */

                            .jyunkai-content {
                                display: flex !important;
                                flex-wrap: wrap !important;
                                gap: 20px !important;
                                align-items: flex-start !important;
                            }

                            .movie-area,
                            .image-area {
                                max-width: 100% !important;
                            }

                            .jyunkai-movie {
                                width: 600px !important;
                                max-width: 100% !important;
                                height: 300px !important;
                            }

                            .jyunkai-image {
                                width: 400px !important;
                                max-width: 100% !important;
                                height: auto !important;
                            }

                            .jyunkai-tag {
                                margin: 10px 0 30px 0 !important;
                                text-align: center !important;
                            }

                            /* ===========================
                               Python画像
                            =========================== */

                            .python-image-container {
                                display: flex !important;
                                flex-wrap: wrap !important;
                                justify-content: center !important;
                                gap: 15px !important;
                            }

                            .python-image-item img,
                            .python-image-item-nai img {
                                max-width: 100% !important;
                                height: auto !important;
                            }

                            /* ===========================
                               ファイル画像
                            =========================== */

                            .file-image-item {
                                max-width: 400px !important;
                                width: 100% !important;
                                margin: 30px auto !important;
                                text-align: center !important;
                            }

                            .file-image-item img {
                                width: 100% !important;
                                height: auto !important;
                            }

                            /* ===========================
                               GitHub関連
                            =========================== */

                            .github-box,
                            .sorce {
                                text-align: center !important;
                            }

                            .github-code-links {
                                display: flex !important;
                                flex-direction: column !important;
                                align-items: center !important;
                                gap: 10px !important;
                            }

                            /* ===========================
                               ページ分割の調整
                            =========================== */

                            h1,
                            h2,
                            h3,
                            h4,
                            img,
                            figure,
                            table,
                            .overview-box,
                            .jyunkai-content,
                            .github-code-links,
                            .movie-item {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            h1,
                            h2,
                            h3,
                            h4 {
                                break-after: avoid !important;
                                page-break-after: avoid !important;
                            }

                            p {
                                orphans: 3;
                                widows: 3;
                            }

                            li {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* ===========================
                               背景色
                            =========================== */

                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                            }
                        }
                    `
                });

                // フォントの読み込み完了を待つ
                await page.evaluate(async () => {
                    await document.fonts.ready;
                });

                // iframeを動画ページへのリンクに置き換える
                await page.evaluate(() => {
                    const iframes = document.querySelectorAll('iframe');

                    iframes.forEach(iframe => {
                        const link = document.createElement('a');

                        link.href = iframe.src;
                        link.textContent = '動画を見る';
                        link.target = '_blank';

                        iframe.replaceWith(link);
                    });
                });

                // PDFファイル名を作成
                const pdfPath = path.join(
                    outputDir,
                    `${String(i + 1).padStart(2, '0')}.pdf`
                );

                // PDFを出力
                await page.pdf({
                    path: pdfPath,
                    format: 'A4',

                    // トップページとゴエポンは横向き
                    // それ以外のページは縦向き
                    landscape: pageName === 'index.html' ||
                               pageName === 'goepon.html',

                    printBackground: true,
                    preferCSSPageSize: false,

                    margin: {
                        top: '5mm',
                        bottom: '5mm',
                        left: '5mm',
                        right: '5mm'
                    }
                });

                // 作成したPDFのパスを追加
                pdfFiles.push(pdfPath);

                console.log(`${pageName} のPDF化が完了しました。`);
            }
            finally
            {
                // 使用したページを閉じる
                await page.close();
            }
        }

        // 結合後のPDFを作成
        const mergedPDF = await PDFDocument.create();

        // 個別PDFを順番に結合
        for (const pdfFile of pdfFiles)
        {
            // PDFファイルを読み込む
            const pdfBytes = fs.readFileSync(pdfFile);
            const pdf = await PDFDocument.load(pdfBytes);

            // PDF内のページを取得
            const copiedPages = await mergedPDF.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            // ページを追加
            copiedPages.forEach(page => {
                mergedPDF.addPage(page);
            });
        }

        // 結合したPDFを保存
        const mergedBytes = await mergedPDF.save();

        fs.writeFileSync(outputFile, mergedBytes);

        console.log('PDFの作成が完了しました！');
        console.log(`保存先：${outputFile}`);
    }
    finally
    {
        // Chromiumを終了
        await browser.close();
    }
}

// PDF作成処理を実行
createPDF().catch(error => {
    console.error('PDF作成中にエラーが発生しました。', error);
    process.exit(1);
});