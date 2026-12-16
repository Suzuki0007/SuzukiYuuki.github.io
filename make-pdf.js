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


// ========================================
// トップページを複数ページに分割する処理
// ========================================

async function splitIndexPage(page)
{
    await page.evaluate(() =>
    {
        const inner = document.querySelector('#inner');

        if (!inner)
        {
            return;
        }

        // 元のHTML要素を取得
        const children = Array.from(inner.children);

        // ゲーム作品の見出しを取得
        const gameTitle = children.find(element =>
            element.classList.contains('game-sakuhinn')
        );

        // ゲーム作品一覧を取得
        const gameList = children.find(element =>
            element.classList.contains('game-list')
        );

        if (!gameTitle || !gameList)
        {
            return;
        }

        // PDF用ページを作成する関数
        function createPDFPage()
        {
            const div = document.createElement('div');

            div.className = 'pdf-index-page';

            return div;
        }

        // PDF用ページを保存する配列
        const pdfPages = [];

        // ========================================
        // 1ページ目：プロフィール
        // ========================================

        const profilePage = createPDFPage();

        // 学歴・職歴を除外するためのフラグ
        let skipSection = false;

        for (const element of children)
        {
            // ゲーム作品以降は処理しない
            if (element === gameTitle)
            {
                break;
            }

            // h4の見出しを確認
            if (element.tagName === 'H4')
            {
                const heading = element.textContent.trim();

                // 学歴・職歴は除外
                if (heading === '学歴' || heading === '職歴')
                {
                    skipSection = true;
                }

                // 使用言語から再び表示する
                if (heading === '使用言語')
                {
                    skipSection = false;
                }
            }

            // 学歴・職歴以外の要素を追加
            if (!skipSection)
            {
                profilePage.appendChild(element);
            }
        }

        // 学校住所はPDFでは非表示
        const schoolAddress = profilePage.querySelector('.school-address');

        if (schoolAddress)
        {
            schoolAddress.remove();
        }

        pdfPages.push(profilePage);


        // ========================================
        // 2ページ目以降：ゲーム作品
        // ========================================

        const gameCards = Array.from(
            gameList.querySelectorAll('.game-card')
        );

        // 2作品ずつページに配置
        const cardsPerPage = 2;

        for (let i = 0; i < gameCards.length; i += cardsPerPage)
        {
            const gamePage = createPDFPage();

            // ゲーム作品の見出し
            const title = document.createElement('h2');

            title.textContent = 'ゲーム製作作品';
            title.className = 'game-sakuhinn';

            gamePage.appendChild(title);

            // 作品一覧
            const list = document.createElement('div');

            list.className = 'game-list';

            // 2作品を追加
            for (
                let j = i;
                j < i + cardsPerPage && j < gameCards.length;
                j++
            )
            {
                list.appendChild(gameCards[j]);
            }

            gamePage.appendChild(list);

            pdfPages.push(gamePage);
        }

        // 元のHTMLを空にする
        inner.innerHTML = '';

        // 分割したページを追加
        for (const pdfPage of pdfPages)
        {
            inner.appendChild(pdfPage);
        }
    });

    // PDF用CSS
    await page.addStyleTag({
        content: `

            /* ========================================
               PDFページの基本設定
            ======================================== */

            .pdf-index-page {
                width: 100% !important;
                min-height: 185mm !important;
                box-sizing: border-box !important;
                padding: 5px 10px !important;

                break-after: page !important;
                page-break-after: always !important;
            }

            .pdf-index-page:last-child {
                break-after: auto !important;
                page-break-after: auto !important;
            }


            /* ========================================
               プロフィールページ
            ======================================== */

            .pdf-index-page h2 {
                margin-top: 10px !important;
                margin-bottom: 15px !important;
                font-size: 25px !important;
            }

            .pdf-index-page h3 {
                margin-top: 15px !important;
                margin-bottom: 10px !important;
            }

            .pdf-index-page h4 {
                margin-top: 10px !important;
                margin-bottom: 5px !important;
            }

            .pdf-index-page p {
                line-height: 1.5 !important;
            }

            .pdf-index-page .profile-container {
                display: flex !important;
                justify-content: space-between !important;
                align-items: flex-start !important;
                gap: 30px !important;
            }

            .pdf-index-page .profile-text {
                flex: 1 !important;
            }

            .pdf-index-page .profile-image img {
                width: 200px !important;
                height: 280px !important;
                object-fit: cover !important;
                margin-top: 0 !important;
            }


            /* ========================================
               ゲーム作品一覧
            ======================================== */

            .pdf-index-page .game-sakuhinn {
                margin-top: 5px !important;
                margin-bottom: 15px !important;
                font-size: 25px !important;
            }

            /* 2作品を横並び */
            .pdf-index-page .game-list {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;

                column-gap: 24px !important;
                row-gap: 20px !important;

                width: 100% !important;
                margin: 0 auto !important;
                padding: 0 !important;
            }

            /* 各作品 */
            .pdf-index-page .game-card {
                width: 100% !important;
                min-width: 0 !important;

                margin: 0 !important;
                padding: 0 10px 15px !important;

                box-sizing: border-box !important;
                text-align: center !important;

                break-inside: avoid !important;
                page-break-inside: avoid !important;
            }

            /* 作品画像 */
            .pdf-index-page .game-card > img {
                display: block !important;

                width: 100% !important;
                height: 175px !important;

                object-fit: cover !important;

                margin: 0 auto 18px !important;

                border-radius: 8px !important;
            }

            /* 作品タイトル */
            .pdf-index-page .game-card .game-title {
                margin: 0 0 18px !important;
                padding: 0 !important;

                text-align: center !important;
            }

            .pdf-index-page .game-card .game-title span {
                display: block !important;

                margin: 0 !important;
                padding: 0 !important;

                text-align: center !important;
            }

            /* 各項目の見出し */
            .pdf-index-page .game-card h4 {
                margin: 12px 0 5px !important;
                padding: 0 !important;

                text-align: center !important;
            }

            /* 各項目の説明 */
            .pdf-index-page .game-card p {
                margin: 0 0 10px !important;
                padding: 0 !important;

                text-align: center !important;

                overflow-wrap: anywhere !important;
            }

            /* 詳細ボタン */
            .pdf-index-page .game-card a {
                display: block !important;

                width: 55% !important;

                margin: 20px auto 0 !important;
                padding: 8px 5px !important;

                box-sizing: border-box !important;

                text-align: center !important;
            }

            /* 元のCSSの余白を解除 */
            .pdf-index-page .game-card * {
                max-width: 100%;
            }

            .pdf-index-page .game-card h5,
            .pdf-index-page .game-card h4,
            .pdf-index-page .game-card p {
                margin-left: 0 !important;
                margin-right: 0 !important;
            }

        `
    });
}


// ========================================
// PDF作成処理
// ========================================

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
                await page.evaluate(async () =>
                {
                    const images = Array.from(document.images);

                    await Promise.all(
                        images.map(img =>
                        {
                            if (img.complete)
                            {
                                return Promise.resolve();
                            }

                            return new Promise(resolve =>
                            {
                                img.addEventListener('load', resolve, {
                                    once: true
                                });

                                img.addEventListener('error', resolve, {
                                    once: true
                                });
                            });
                        })
                    );
                });

                // トップページだけ分割する
                if (pageName === 'index.html')
                {
                    await splitIndexPage(page);
                }

                // PDF出力用CSSを追加
                await page.addStyleTag({
                    content: `

                        /* 日本語フォント */
                        body {
                            font-family:
                                "Noto Sans CJK JP",
                                "Noto Sans JP",
                                sans-serif !important;
                        }

                        @media print {

                            /* サイドメニューなどを非表示 */
                            #side-menu,
                            #overlay,
                            #menu-btn {
                                display: none !important;
                            }

                            /* コンテンツ全体を用紙幅に合わせる */
                            #header-container,
                            #content-wrapper,
                            #inner,
                            main {
                                width: 100% !important;
                                max-width: none !important;
                                margin: 0 auto !important;
                                box-sizing: border-box !important;
                            }

                            #inner {
                                padding: 5px !important;
                            }

                            /* ヘッダー */
                            #head-inner {
                                padding: 10px !important;
                            }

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

                            /* 概要：画像と説明を横並び */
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
                            .sakuhin {
                                margin-left: 0 !important;
                            }

                            .kikakusyo {
                                display: inline-block !important;
                                margin: 15px 0 !important;
                            }

                            /* 動画・画像が横にはみ出さないようにする */
                            img,
                            video,
                            iframe {
                                max-width: 100% !important;
                            }

                            /* 巡回ルートの動画と画像 */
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

                            /* Python画像 */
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

                            /* GitHub関連の表示 */
                            .github-box,
                            .sorce {
                                text-align: center !important;
                            }

                            /* ページ途中で分割しない */
                            h1, h2, h3, h4,
                            img, figure, table,
                            .overview-box,
                            .jyunkai-content,
                            .github-code-links {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }

                            p {
                                orphans: 3;
                                widows: 3;
                            }

                            /* 背景色をPDFに反映 */
                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                            }
                        }
                    `
                });

                // フォントの読み込み完了を待つ
                await page.evaluate(async () =>
                {
                    await document.fonts.ready;
                });

                // iframeを動画ページへのリンクに置き換える
                await page.evaluate(() =>
                {
                    const iframes = document.querySelectorAll('iframe');

                    iframes.forEach(iframe =>
                    {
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

                    // すべて横向き
                    landscape: true,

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

        // ========================================
        // PDFを結合
        // ========================================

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

            copiedPages.forEach(page =>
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


// ========================================
// PDF作成処理を実行
// ========================================

createPDF().catch(error =>
{
    console.error('PDF作成中にエラーが発生しました。', error);

    process.exit(1);
});