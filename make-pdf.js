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

// 最終的に結合するPDF
const outputFile = path.join(__dirname, 'portfolio.pdf');

async function createPDF()
{
    // PDF保存用フォルダが存在しない場合は作成
    if (!fs.existsSync(outputDir))
    {
        fs.mkdirSync(outputDir);
    }

    // Chromiumを起動
    const browser = await chromium.launch();

    // 作成したPDFのファイルパスを保存する配列
    const pdfFiles = [];

    try
    {
        // pagesに登録したHTMLを順番にPDF化
        for (let i = 0; i < pages.length; i++)
        {
            const pageName = pages[i];

            // HTMLのURLを作成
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
                // HTMLページを開く
                await page.goto(url, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });

                // 画像の読み込みが完了するまで待機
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

                // フォントの読み込みが完了するまで待機
                await page.evaluate(async () => {
                    await document.fonts.ready;
                });

                // PDF出力用のCSSを追加
                await page.addStyleTag({
                    content: `
                        @media print {

                            /* サイドメニューなどを非表示 */
                            #side-menu,
                            #overlay,
                            #menu-btn {
                                display: none !important;
                            }

                            /* ヘッダーとコンテンツの幅 */
                            #header-container,
                            #content-wrapper {
                                width: 100% !important;
                                max-width: none !important;
                                margin: 0 auto !important;
                                box-sizing: border-box !important;
                            }

                            /* コンテンツの余白 */
                            #inner {
                                width: 100% !important;
                                max-width: none !important;
                                padding: 20px 5px !important;
                                margin: 0 auto !important;
                                box-sizing: border-box !important;
                            }

                            /* メインコンテンツ */
                            main {
                                width: 100% !important;
                                max-width: none !important;
                                box-sizing: border-box !important;
                            }

                            /* 左側の余白を調整 */
                            .sakuhin,
                            .github-title,
                            .kikakusyo {
                                margin-left: 0 !important;
                            }

                            .kikakusyo {
                                display: block !important;
                                width: fit-content !important;
                                margin: 20px auto !important;
                            }

                            /* 背景色や文字色を印刷に反映 */
                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                            }

                            /* 見出しがページをまたがないようにする */
                            h1, h2, h3, h4 {
                                break-after: avoid !important;
                                page-break-after: avoid !important;
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* 画像や動画が途中で分割されないようにする */
                            img, video, iframe, figure {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                                max-width: 100% !important;
                            }

                            /* 表などが途中で分割されないようにする */
                            table, pre, blockquote {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* 段落の改ページ調整 */
                            p {
                                orphans: 3;
                                widows: 3;
                            }

                            li {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* 概要部分 */
                            .overview-box {
                                flex-wrap: wrap !important;
                            }

                            .overview-box img {
                                max-width: 100% !important;
                                height: auto !important;
                            }

                            /* 動画の横幅 */
                            .Amnesia_Labyrinth-video,
                            .panch-movie iframe,
                            .enemy-movie iframe {
                                max-width: 100% !important;
                            }

                            /* GitHub関連の表示 */
                            .github-box,
                            .sorce {
                                text-align: center !important;
                            }

                            /* ===========================
                               トップページの作品一覧
                            =========================== */

                            /* 作品を横並びにする */
                            .game-list {
                                display: flex !important;
                                flex-wrap: wrap !important;
                                gap: 40px !important;
                                justify-content: flex-start !important;
                            }

                            /* 1作品の横幅 */
                            .game-card {
                                width: 500px !important;
                                flex: 0 0 500px !important;
                                box-sizing: border-box !important;
                            }

                            /* 作品画像 */
                            .game-card img {
                                width: 100% !important;
                                height: auto !important;
                                border-radius: 8px !important;
                            }
                        }
                    `
                });

                // iframeを動画へのリンクに置き換える
                await page.evaluate(() => {
                    const iframes = document.querySelectorAll('iframe');

                    iframes.forEach(iframe => {
                        const link = document.createElement('a');

                        link.href = iframe.src;
                        link.textContent = '動画を見る';

                        iframe.replaceWith(link);
                    });
                });

                // PDFの保存先とファイル名を作成
                const pdfPath = path.join(
                    outputDir,
                    `${String(i + 1).padStart(2, '0')}.pdf`
                );

                // PDFを出力
                await page.pdf({
                    path: pdfPath,
                    format: 'A4',

                    // index.htmlだけ横向きにする
                    landscape: pageName === 'index.html',

                    printBackground: true,
                    preferCSSPageSize: false,

                    margin: {
                        top: '5mm',
                        bottom: '5mm',
                        left: '5mm',
                        right: '5mm'
                    }
                });

                // 作成したPDFのパスを配列に追加
                pdfFiles.push(pdfPath);

                console.log(`${pageName} のPDF化が完了しました。`);
            }
            finally
            {
                // ページを閉じる
                await page.close();
            }
        }

        // 結合後のPDFを作成
        const mergedPDF = await PDFDocument.create();

        // 作成したPDFを順番に結合
        for (const pdfFile of pdfFiles)
        {
            // PDFファイルを読み込む
            const pdfBytes = fs.readFileSync(pdfFile);

            const pdf = await PDFDocument.load(pdfBytes);

            // PDF内の全ページを取得
            const copiedPages = await mergedPDF.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            // 取得したページを結合先に追加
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
        // ブラウザを閉じる
        await browser.close();
    }
}

// PDF作成処理を実行
createPDF().catch(error => {
    console.error('PDF作成中にエラーが発生しました。', error);
    process.exit(1);
});