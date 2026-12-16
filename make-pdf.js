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
// index.html専用のPDF分割処理
// ========================================

async function splitIndexPage(page)
{
    await page.evaluate(() => {

        // コンテンツ全体を取得
        const inner = document.getElementById('inner');

        if (!inner)
        {
            throw new Error('inner要素が見つかりません。');
        }

        // inner直下の要素を取得
        const children = Array.from(inner.children);

        // 作品一覧の見出しを探す
        const gameTitle = children.find(element => {
            return element.classList.contains('game-sakuhinn');
        });

        // 作品一覧を探す
        const gameList = children.find(element => {
            return element.classList.contains('game-list');
        });

        if (!gameTitle || !gameList)
        {
            throw new Error('作品一覧が見つかりません。');
        }

        // 自己紹介から作品一覧までの要素を取得
        const profileElements = children.slice(
            0,
            children.indexOf(gameTitle)
        );

        // 作品カードを取得
        const gameCards = Array.from(
            gameList.querySelectorAll('.game-card')
        );

        // 学歴・職歴を除外したプロフィール要素を保存する配列
        const filteredProfile = [];

        // 学歴・職歴を除外するかどうか
        let skipSection = false;

        // プロフィールの要素を順番に確認
        profileElements.forEach(element => {

            // 見出しがh4の場合
            if (element.tagName === 'H4')
            {
                const title = element.textContent.trim();

                // 学歴・職歴を除外する
                if (title === '学歴' || title === '職歴')
                {
                    skipSection = true;
                    return;
                }

                // 使用言語・開発環境から再び表示する
                if (title === '使用言語' || title === '開発環境')
                {
                    skipSection = false;
                }
            }

            // 除外対象でなければ配列に追加
            if (!skipSection)
            {
                filteredProfile.push(element);
            }
        });


        // PDF用ページを作成する関数
        function createPDFPage()
        {
            const div = document.createElement('div');

            div.className = 'pdf-index-page';

            return div;
        }


        // ========================================
        // 1ページ目：プロフィール
        // ========================================

        const profilePage = createPDFPage();

        // プロフィール要素を追加
        filteredProfile.forEach(element => {
            profilePage.appendChild(element);
        });


        // ========================================
        // 2ページ目以降：作品紹介
        // ========================================

        // 元の作品一覧を削除
        gameTitle.remove();
        gameList.remove();

        // 作品ページを保存する配列
        const gamePages = [];

        // 2作品ずつページを作成
        for (let i = 0; i < gameCards.length; i += 2)
        {
            // 新しいページを作成
            const pageDiv = createPDFPage();

            // 作品一覧の見出し
            const title = document.createElement('h2');

            title.textContent = 'ゲーム製作作品';

            pageDiv.appendChild(title);

            // 作品カードをまとめる要素
            const cardContainer = document.createElement('div');

            cardContainer.className = 'pdf-game-list';

            // 2作品ずつ追加
            for (let j = i; j < i + 2 && j < gameCards.length; j++)
            {
                cardContainer.appendChild(gameCards[j]);
            }

            pageDiv.appendChild(cardContainer);

            // 作成したページを配列に追加
            gamePages.push(pageDiv);
        }


        // ========================================
        // ページをinnerに追加
        // ========================================

        // 元の内容を削除
        inner.innerHTML = '';

        // プロフィールページを追加
        inner.appendChild(profilePage);

        // 作品ページを追加
        gamePages.forEach(gamePage => {
            inner.appendChild(gamePage);
        });

    });


    // ========================================
    // index.html専用CSS
    // ========================================

    await page.addStyleTag({
        content: `

            /* PDFページの基本設定 */
            .pdf-index-page {
                width: 100%;
                min-height: 185mm;
                box-sizing: border-box;
                padding: 5mm;

                page-break-after: always;
                break-after: page;
            }

            /* 最後のページは改ページしない */
            .pdf-index-page:last-child {
                page-break-after: auto;
                break-after: auto;
            }


            /* ========================================
               プロフィール
            ======================================== */

            .profile-container {
                display: flex !important;
                justify-content: space-between !important;
                align-items: flex-start !important;
                gap: 30px !important;
            }

            .profile-text {
                flex: 1 !important;
            }

            .profile-image img {
                width: 200px !important;
                height: auto !important;
                margin-top: 0 !important;
            }

            /* 学校住所はPDFに表示しない */
            .school-address {
                display: none !important;
            }


            /* ========================================
               作品紹介
            ======================================== */

            .pdf-game-list {
                display: grid !important;
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                gap: 25px !important;
                align-items: start !important;
            }

            .pdf-game-list .game-card {
                width: 100% !important;
                box-sizing: border-box !important;
                padding: 10px !important;
                margin: 0 !important;

                break-inside: avoid !important;
                page-break-inside: avoid !important;
            }

            .pdf-game-list .game-card img {
                width: 100% !important;
                max-width: 100% !important;
                height: 180px !important;
                object-fit: contain !important;
            }

            /* 作品情報の左余白を解除 */
            .pdf-game-list .game-card h4,
            .pdf-game-list .game-card p,
            .pdf-game-list .game-card h5,
            .pdf-game-list .game-card a {
                margin-left: 0 !important;
            }

            .pdf-game-list .game-card h4 {
                margin-top: 8px !important;
                margin-bottom: 0 !important;
            }

            .pdf-game-list .game-card p {
                margin-top: 0 !important;
                margin-bottom: 8px !important;
            }

            .pdf-game-list .game-title {
                text-align: center !important;
            }

            .pdf-game-list .game-title span {
                margin-left: 0 !important;
            }

            .pdf-game-list .game-card a {
                display: inline-block !important;
                margin-top: 10px !important;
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


                // ========================================
                // 画像の読み込みを待つ
                // ========================================

                await page.evaluate(async () => {

                    const images = Array.from(document.images);

                    await Promise.all(
                        images.map(img => {

                            if (img.complete)
                            {
                                return Promise.resolve();
                            }

                            return new Promise(resolve => {

                                img.addEventListener(
                                    'load',
                                    resolve,
                                    { once: true }
                                );

                                img.addEventListener(
                                    'error',
                                    resolve,
                                    { once: true }
                                );

                            });

                        })
                    );

                });


                // ========================================
                // index.htmlだけページを分割する
                // ========================================

                if (pageName === 'index.html')
                {
                    await splitIndexPage(page);
                }


                // ========================================
                // PDF出力用CSS
                // ========================================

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
                                padding: 15px 5px !important;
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


                            /* ========================================
                               作品概要
                            ======================================== */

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


                            /* ========================================
                               左側の大きな余白を解除
                            ======================================== */

                            .kikakusyo,
                            .github-title,
                            .sakuhin {
                                margin-left: 0 !important;
                            }

                            .kikakusyo {
                                display: inline-block !important;
                                margin: 15px 0 !important;
                            }


                            /* ========================================
                               画像・動画
                            ======================================== */

                            img,
                            video,
                            iframe {
                                max-width: 100% !important;
                            }


                            /* ========================================
                               巡回ルートの動画と画像
                            ======================================== */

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


                            /* ========================================
                               Python画像
                            ======================================== */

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


                            /* ========================================
                               GitHub関連
                            ======================================== */

                            .github-box,
                            .sorce {
                                text-align: center !important;
                            }


                            /* ========================================
                               ページ途中で分割しない
                            ======================================== */

                            h1,
                            h2,
                            h3,
                            h4,
                            img,
                            figure,
                            table,
                            .overview-box,
                            .jyunkai-content,
                            .github-code-links {
                                break-inside: avoid !important;
                                page-break-inside: avoid !important;
                            }


                            /* 段落の改ページ調整 */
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


                // ========================================
                // フォントの読み込み完了を待つ
                // ========================================

                await page.evaluate(async () => {
                    await document.fonts.ready;
                });


                // ========================================
                // iframeを動画ページへのリンクに置き換える
                // ========================================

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


                // ========================================
                // PDFファイル名を作成
                // ========================================

                const pdfPath = path.join(
                    outputDir,
                    `${String(i + 1).padStart(2, '0')}.pdf`
                );


                // ========================================
                // PDFを出力
                // ========================================

                await page.pdf({

                    path: pdfPath,

                    // 用紙サイズ
                    format: 'A4',

                    // 全ページ横向き
                    landscape: true,

                    // 背景色を出力
                    printBackground: true,

                    preferCSSPageSize: false,

                    // 余白
                    margin: {
                        top: '5mm',
                        bottom: '5mm',
                        left: '5mm',
                        right: '5mm'
                    }

                });


                // 作成したPDFを配列に追加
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

        // 結合後のPDFを作成
        const mergedPDF = await PDFDocument.create();

        // 個別PDFを順番に結合
        for (const pdfFile of pdfFiles)
        {
            // PDFファイルを読み込む
            const pdfBytes = fs.readFileSync(pdfFile);

            const pdf = await PDFDocument.load(pdfBytes);

            // PDFのページを取得
            const copiedPages = await mergedPDF.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            // ページを追加
            copiedPages.forEach(page => {
                mergedPDF.addPage(page);
            });

        }


        // ========================================
        // 結合したPDFを保存
        // ========================================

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

createPDF().catch(error => {

    console.error('PDF作成中にエラーが発生しました。', error);

    process.exit(1);

});