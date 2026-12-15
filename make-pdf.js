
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


// PDF用CSS
const pdfCSS = `
    /* 日本語フォント */
    body {
        font-family: "Noto Sans CJK JP", "Noto Sans JP", sans-serif !important;
    }

    @media print {

        /* 背景色をPDFに反映 */
        * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }

        /* サイドメニューなどを非表示 */
        #side-menu,
        #overlay,
        #menu-btn {
            display: none !important;
        }

        /* コンテンツ全体の幅を調整 */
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
        }

        h1 {
            font-size: 30px !important;
            line-height: 1.3 !important;
        }

        h2 {
            font-size: 25px !important;
            margin-top: 25px !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
        }

        h3 {
            font-size: 20px !important;
            margin-top: 20px !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
        }

        h4 {
            font-size: 16px !important;
        }

        p {
            orphans: 3;
            widows: 3;
        }

        /* 概要画像と説明を横並び */
        .overview-box {
            display: flex !important;
            flex-wrap: nowrap !important;
            align-items: flex-start !important;
            gap: 20px !important;
        }

        .overview-box img {
            width: 48% !important;
            max-width: 48% !important;
            height: auto !important;
            object-fit: contain !important;
        }

        .overview-text {
            flex: 1 1 0 !important;
            min-width: 0 !important;
        }

        .overview-text p {
            overflow-wrap: anywhere !important;
        }

        /* 大きな左余白を解除 */
        .kikakusyo,
        .github-title,
        .sakuhin,
        .sotsuron {
            margin-left: 0 !important;
        }

        /* 企画書ボタン */
        .kikakusyo {
            display: inline-block !important;
            margin: 15px 0 !important;
        }

        /* 作品リンク */
        .github-box,
        .sorce {
            text-align: center !important;
        }

        .github-box a,
        .sorce a {
            margin: 10px !important;
        }

        /* GitHubコードリンク */
        .github-code-links {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            gap: 10px !important;
            margin: 20px 0 30px !important;
        }

        .github-code-link {
            display: inline-block !important;
        }

        /* 動画・画像のはみ出し防止 */
        img,
        video,
        iframe {
            max-width: 100% !important;
        }

        /* はらぺこスライム：動画グリッド */
        .movie-grid {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 20px !important;
        }

        .movie-item {
            min-width: 0 !important;
        }

        /* はらぺこスライム：箱の画像 */
        .box-images {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 20px !important;
        }

        .box-image-item {
            min-width: 0 !important;
        }

        /* ゴエポン：巡回ルートの動画と画像 */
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
            margin: 10px 0 30px !important;
            text-align: center !important;
        }

        /* ゴエポン：Python画像 */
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

        /* 個人制作：動画のリンク */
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
        }

        /* Amnesia：ファイル画像 */
        .file-image-item {
            margin: 30px auto !important;
            max-width: 100% !important;
        }

        /* 卒業論文リンク */
        .sotsuron {
            display: inline-block !important;
            margin: 30px 0 !important;
        }

        /* 動画リンクの見た目 */
        .pdf-video-link {
            display: block !important;
            width: fit-content !important;
            max-width: 100% !important;
            margin: 15px auto !important;
            padding: 12px 28px !important;
            box-sizing: border-box !important;
            background-color: #214555 !important;
            color: #ffffff !important;
            text-decoration: none !important;
            font-weight: bold !important;
            border-radius: 8px !important;
            text-align: center !important;
        }

        /* ページ途中で分割したくない要素 */
        .overview-box,
        .github-code-links,
        .file-image-item,
        .movie-item {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
        }
    }
`;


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

                // 画像の読み込み完了を待つ
                await page.evaluate(async function()
                {
                    const images = Array.from(document.images);

                    await Promise.all(
                        images.map(function(img)
                        {
                            if (img.complete)
                            {
                                return Promise.resolve();
                            }

                            return new Promise(function(resolve)
                            {
                                img.addEventListener('load', resolve, { once: true });
                                img.addEventListener('error', resolve, { once: true });
                            });
                        })
                    );
                });

                // PDF用CSSを追加
                await page.addStyleTag({
                    content: pdfCSS
                });

                // フォントの読み込み完了を待つ
                await page.evaluate(async function()
                {
                    await document.fonts.ready;
                });

                // iframeを動画リンクに置き換える
                await page.evaluate(function()
                {
                    const iframes = document.querySelectorAll('iframe');

                    iframes.forEach(function(iframe)
                    {
                        const videoURL = iframe.src;

                        if (!videoURL)
                        {
                            return;
                        }

                        const link = document.createElement('a');

                        link.href = videoURL;
                        link.textContent = '動画を見る';
                        link.target = '_blank';
                        link.rel = 'noopener noreferrer';
                        link.className = 'pdf-video-link';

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
            const pdfBytes = fs.readFileSync(pdfFile);

            const pdf = await PDFDocument.load(pdfBytes);

            const copiedPages = await mergedPDF.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            copiedPages.forEach(function(page)
            {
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
createPDF().catch(function(error)
{
    console.error('PDF作成中にエラーが発生しました。', error);
    process.exit(1);
});
