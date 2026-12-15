// playwrightとはブラウザの操作を自動化できるライブラリ
// pdf-libとはPDFファイルを操作するためのライブラリ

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

// PDFの保存先
const outputDir = path.join(__dirname, 'pdf-pages');
const outputFile = path.join(__dirname, 'portfolio.pdf');

// PDFを作成する関数
async function createPDF()
{
    // 保存先フォルダが存在しない場合は作成する
    if (!fs.existsSync(outputDir))
    {
        fs.mkdirSync(outputDir);
    }

    // ブラウザを起動する
    const browser = await chromium.launch();

    // 作成したPDFのパスを保存する配列
    const pdfFiles = [];

    try
    {
        // HTMLを1ページずつPDF化する
        for (let i = 0; i < pages.length; i++)
        {
            const pageName = pages[i];
            const url = BASE_URL + pageName;

            console.log(`${pageName} をPDF化しています...`);

            // ブラウザのページを作成する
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

                // 画像の読み込みが終わるまで待機する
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

                // PDF出力用のCSSを追加する
                await page.addStyleTag({
                    content: `
                        @media print {

                            /* メニューなどを非表示にする */
                            #side-menu,
                            #overlay,
                            #menu-btn {
                                display: none !important;
                            }

                            /* ヘッダーとコンテンツの横幅を広げる */
                            #header-container,
                            #content-wrapper {
                                width: 100% !important;
                                max-width: none !important;
                                margin: 0 auto !important;
                                box-sizing: border-box !important;
                            }

                            /* サイドメニュー用の左余白をなくす */
                            #inner {
                                width: 100% !important;
                                max-width: none !important;
                                padding: 20px 5px !important;
                                margin: 0 auto !important;
                                box-sizing: border-box !important;
                            }

                            /* 本文の横幅を広げる */
                            main {
                                width: 100% !important;
                                max-width: none !important;
                                box-sizing: border-box !important;
                            }

                            /* 左側に大きな余白を設定している要素を調整 */
                            .sakuhin,
                            .github-title,
                            .kikakusyo {
                                margin-left: 0 !important;
                            }

                            /* 企画書ボタンを中央に配置 */
                            .kikakusyo {
                                display: block !important;
                                width: fit-content !important;
                                margin: 20px auto !important;
                            }

                            /* 背景色をPDFにも反映する */
                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                            }

                            /* 見出しの分割を防ぐ */
                            h1, h2, h3, h4 {
                                break-after: avoid !important;
                                page-break-after: avoid !important;
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* 画像や動画の途中で分割しない */
                            img, video, iframe, figure {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                                max-width: 100% !important;
                            }

                            /* 表などの途中で分割しない */
                            table, pre, blockquote {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* 段落の不自然な分割を防ぐ */
                            p {
                                orphans: 3;
                                widows: 3;
                            }

                            /* リストの途中で分割しない */
                            li {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            /* 概要画像と文章の幅を調整 */
                            .overview-box {
                                flex-wrap: wrap !important;
                            }

                            .overview-box img {
                                max-width: 100% !important;
                                height: auto !important;
                            }

                            /* 動画の横幅を調整 */
                            .Amnesia_Labyrinth-video,
                            .panch-movie iframe,
                            .enemy-movie iframe {
                                max-width: 100% !important;
                            }

                            /* GitHubリンクなどの配置 */
                            .github-box,
                            .sorce {
                                text-align: center !important;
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

                // PDFの保存先とファイル名を指定する
                const pdfPath = path.join(
                    outputDir,
                    `${String(i + 1).padStart(2, '0')}.pdf`
                );

                // PDFを作成する
                await page.pdf({
                    path: pdfPath,
                    format: 'A4',
                    printBackground: true,
                    preferCSSPageSize: false,

                    // PDFの余白を5mmにする
                    margin: {
                        top: '5mm',
                        bottom: '5mm',
                        left: '5mm',
                        right: '5mm'
                    }
                });

                // 作成したPDFのパスを配列に追加する
                pdfFiles.push(pdfPath);

                console.log(`${pageName} のPDF化が完了しました。`);
            }
            finally
            {
                // ページを閉じる
                await page.close();
            }
        }

        // 複数のPDFを結合するためのPDFを作成する
        const mergedPDF = await PDFDocument.create();

        // 作成したPDFを順番に結合する
        for (const pdfFile of pdfFiles)
        {
            // PDFファイルを読み込む
            const pdfBytes = fs.readFileSync(pdfFile);
            const pdf = await PDFDocument.load(pdfBytes);

            // PDF内の全ページを取得する
            const copiedPages = await mergedPDF.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            // 取得したページを結合先に追加する
            copiedPages.forEach(page => {
                mergedPDF.addPage(page);
            });
        }

        // 結合したPDFを保存する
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

// エラーが発生した場合の処理
createPDF().catch(error => {
    console.error('PDF作成中にエラーが発生しました。', error);
    process.exit(1);
});