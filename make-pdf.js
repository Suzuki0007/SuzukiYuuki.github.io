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
    'kojinUnity.html',
    'sotsuron.html'
];

// PDF保存先
const OUTPUT_DIR = path.join(__dirname, 'pdf-pages');

// 結合後のPDF
const OUTPUT_FILE = path.join(__dirname, 'portfolio.pdf');

// PDF用CSS
const pdfCSS = `
    @page {
        size: A4 landscape;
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

    /* ページ全体 */
    #outer,
    #header-container,
    #content-wrapper,
    main {
        width: 100% !important;
        max-width: none !important;
        margin: 0 auto !important;
    }

    #header-container,
    #content-wrapper {
        box-sizing: border-box !important;
    }

    #inner {
        width: 100% !important;
        max-width: none !important;
        box-sizing: border-box !important;
        padding: 15px 20px !important;
        margin: 0 auto !important;
    }

    /* 概要欄 */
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

    /* 動画リンク */
    .pdf-video-link {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
        width: fit-content !important;
        height: auto !important;
        min-height: 0 !important;
        max-width: 100% !important;
        margin: 25px auto !important;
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

    /* 動画キャプション */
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

    /* 動画周辺 */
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

    .magneticjumper-video {
        margin-left: auto !important;
        margin-right: auto !important;
    }

    /* アピールポイント */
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
        margin: 25px auto !important;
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

    /* 画像 */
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

    /* 卒業論文 */
    .sotsuron {
        display: block !important;
        width: fit-content !important;
        margin: 30px auto !important;
    }

    a {
        overflow-wrap: anywhere !important;
    }

    /* =================================
       index.html専用
    ================================= */

   /* index.htmlのページ設定 */
    #inner {
        display: block !important;
    }

    /* プロフィールページ */
    .index-profile-page {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        box-sizing: border-box !important;
        overflow: visible !important;
        padding: 5mm 8mm !important;

        page-break-after: always !important;
        break-after: page !important;
    }

    /* ゲーム作品ページ */
    .index-games-page {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        box-sizing: border-box !important;
        overflow: visible !important;
        padding: 5mm 8mm !important;

        page-break-before: auto !important;
        break-before: auto !important;

        page-break-after: auto !important;
        break-after: auto !important;
    }
    .index-profile-page h2,
    .index-games-page h2 {
        font-size: 28px !important;
        margin-bottom: 8px !important;
    }

    .index-profile-page h3 {
        font-size: 22px !important;
    }

    .index-profile-page h4 {
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
    }

    .index-profile-page .profile-container {
        margin-top: 0 !important;
    }

    .index-profile-page p {
        font-size: 12px !important;
        line-height: 1.4 !important;
        margin: 3px 0 !important;
    }

    /* プロフィール画像と基本情報 */
    .index-profile-page .profile-container {
        display: flex !important;
        align-items: flex-start !important;
        gap: 25px !important;
    }

    .index-profile-page .profile-text {
        flex: 1 !important;
    }

    .index-profile-page .profile-image img {
        width: 150px !important;
        height: 190px !important;
        object-fit: cover !important;
        margin: 0 !important;
    }

    .index-profile-page .school-address {
        margin: 3px 0 !important;
        font-size: 11px !important;
    }

    .index-profile-page .indent {
        margin-left: 30px !important;
    }

    /* =================================
    ゲーム作品一覧
    ================================= */

    /* 作品を左右2列に配置 */
    .index-games-page .game-list {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        column-gap: 8mm !important;
        row-gap: 5mm !important;
        width: 100% !important;
        margin: 0 auto !important;
        padding: 0 !important;
        align-items: start !important;
    }

    /* 各作品カード */
    .index-games-page .game-card {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;

        width: 100% !important;
        min-width: 0 !important;

        margin: 0 !important;
        padding: 0 3mm !important;

        box-sizing: border-box !important;
        text-align: center !important;

        gap: 0 !important;

        break-inside: avoid !important;
        page-break-inside: avoid !important;
    }

    /* 作品画像 */
    .index-games-page .game-card img {
        display: block !important;

        width: 100% !important;
        height: 70mm !important;

        /* 画像全体を表示する */
        object-fit: contain !important;

        margin: 0 auto 3mm !important;
        padding: 0 !important;

        border-radius: 2mm !important;
    }

    /* 制作時期 */
    .index-games-page .game-title {
        width: 100% !important;

        font-size: 15px !important;
        line-height: 1.4 !important;
        font-weight: bold !important;

        text-align: center !important;

        margin: 2mm 0 !important;
        padding: 0 !important;
    }

    /* 制作時期のspan */
    .index-games-page .game-title span {
        display: block !important;

        margin: 0 !important;
        padding: 0 !important;

        text-align: center !important;
    }

    /* 作品名 */
    .index-games-page .game-card h3 {
        width: 100% !important;

        font-size: 16px !important;
        line-height: 1.4 !important;

        text-align: center !important;

        margin: 2mm 0 3mm !important;
        padding: 0 !important;
    }

    /* 各項目の見出し */
    .index-games-page .game-card h4 {
        width: 100% !important;

        font-size: 13px !important;
        line-height: 1.4 !important;

        text-align: center !important;

        margin: 2mm 0 1mm !important;
        padding: 0 !important;
    }

    /* 各項目の説明 */
    .index-games-page .game-card p {
        width: 100% !important;

        font-size: 11px !important;
        line-height: 1.5 !important;

        text-align: center !important;

        margin: 0 0 2mm !important;
        padding: 0 !important;

        overflow-wrap: anywhere !important;
    }

    /* 元CSSの余白を解除 */
    .index-games-page .game-card h3,
    .index-games-page .game-card h4,
    .index-games-page .game-card p {
        margin-left: 0 !important;
        margin-right: 0 !important;
    }

    /* 詳細はこちらのリンクは非表示 */
    .index-games-page .game-card a {
        display: none !important;
    }

    /* 最後の1作品は中央に配置 */
    .index-games-page.single-game .game-list {
        grid-template-columns: 1fr !important;
    }

    .index-games-page.single-game .game-card {
        width: 65% !important;
        margin: 0 auto !important;
    }

    /* 動画の説明文をURLリンクにする */
    .pdf-caption-link {
        display: block !important;
        width: fit-content !important;
        margin: 10px auto 25px !important;
        color: #214f91 !important;
        text-decoration: none !important;
        text-align: center !important;
        cursor: pointer !important;
    }
`;

// index.htmlをPDF用に分割する
async function splitIndexPage(page) {

    await page.evaluate(function () {

        const inner = document.querySelector('#inner');

        if (!inner) {
            return;
        }

        const gameHeading = inner.querySelector('.game-sakuhinn');
        const gameList = inner.querySelector('.game-list');

        if (!gameHeading || !gameList) {
            return;
        }

        // 元のHTML要素を取得
        const children = Array.from(inner.children);

        // ゲーム作品カードを取得
        const cards = Array.from(
            gameList.querySelectorAll('.game-card')
        );

        // ゲーム作品一覧の「詳細はこちら」を削除
        for (let i = 0; i < cards.length; i++) {

            const links = cards[i].querySelectorAll('a');

            links.forEach(function (link) {

                if (link.textContent.trim() === '詳細はこちら') {
                    link.remove();
                }

            });
        }

        // ========================================
        // プロフィールページ
        // ========================================

        const profilePage = document.createElement('div');
        profilePage.className = 'index-profile-page';

        let skipSection = false;

        for (let i = 0; i < children.length; i++) {

            const child = children[i];

            // ゲーム作品一覧より後は処理しない
            if (child === gameHeading || child === gameList) {
                break;
            }

            // 見出しを確認
            if (child.tagName === 'H4') {

                const headingText = child.textContent.trim();

                // 学歴・職歴を除外
                if (
                    headingText === '学歴' ||
                    headingText === '職歴'
                ) {
                    skipSection = true;
                }

                // 使用言語から表示を再開
                if (headingText === '使用言語') {
                    skipSection = false;
                }
            }

            // 表示対象の要素だけ移動
            if (!skipSection) {
                profilePage.appendChild(child);
            }
        }

        // ========================================
        // ゲーム作品ページ
        // ========================================

        const gamePages = [];

        // 2作品ずつページを作成
        for (let i = 0; i < cards.length; i += 2) {

            const gamePage = document.createElement('div');
            gamePage.className = 'index-games-page';

            const heading = document.createElement('h2');
            heading.textContent = 'ゲーム制作作品';

            const list = document.createElement('div');
            list.className = 'game-list';

            // 作品カードを追加
            for (let j = i; j < i + 2 && j < cards.length; j++) {
                list.appendChild(cards[j]);
            }

            // 最後のページが1作品の場合
            if (cards.length % 2 !== 0 && i + 2 >= cards.length) {
                gamePage.classList.add('single-game');
            }

            gamePage.appendChild(heading);
            gamePage.appendChild(list);

            gamePages.push(gamePage);
        }

        // ========================================
        // 元のHTMLを完全に削除
        // ========================================

        inner.innerHTML = '';

        // プロフィールページを追加
        inner.appendChild(profilePage);

        // ゲーム作品ページを追加
        for (let i = 0; i < gamePages.length; i++) {
            inner.appendChild(gamePages[i]);
        }
    });
}

// PDF作成処理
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

                            setTimeout(resolve, 10000);
                        });
                    }));
                });

                // PDF用CSSを適用
                await page.addStyleTag({
                    content: pdfCSS
                });

                // index.htmlだけ5ページに分割
                if (pageName === 'index.html') {
                    await splitIndexPage(page);
                }

                // iframeをリンクに置き換える
                await page.evaluate(function () {

                    const iframes = document.querySelectorAll('iframe');

                    iframes.forEach(function (iframe) {

                        // 動画URLを取得
                        const videoURL = iframe.src;

                        // ゲームプレイ動画か判定
                        let isGameplay = false;

                        // iframeのクラス名で判定
                        const gameplayClasses = [
                            'goepon-video',
                            'magneticjumper-video',
                            'harapeko-video',
                            'Amnesia_Labyrinth-video',
                            'kojin1-video',
                            'kojin2-video',
                            'kojin3-video'
                        ];

                        for (let i = 0; i < gameplayClasses.length; i++) {

                            if (iframe.classList.contains(gameplayClasses[i])) {
                                isGameplay = true;
                                break;
                            }
                        }

                        // 直前の見出しでも判定する
                        let previous = iframe.previousElementSibling;

                        while (previous && !isGameplay) {

                            if (
                                previous.tagName === 'H2' &&
                                previous.textContent.trim() === 'ゲームプレイ動画'
                            ) {
                                isGameplay = true;
                                break;
                            }

                            previous = previous.previousElementSibling;
                        }

                        // ゲームプレイ動画の場合
                        if (isGameplay) {

                            const link = document.createElement('a');

                            link.href = videoURL;
                            link.target = '_blank';
                            link.className = 'pdf-video-link';
                            link.textContent = '動画を見る';

                            iframe.parentNode.replaceChild(link, iframe);

                        } else {

                            // その他の紹介動画の場合
                            let caption = iframe.nextElementSibling;

                            if (!caption || caption.tagName !== 'P') {
                                caption = iframe.parentElement.nextElementSibling;
                            }

                            // 説明文をURLリンクにする
                            if (caption && caption.tagName === 'P') {

                                const captionLink = document.createElement('a');

                                captionLink.href = videoURL;
                                captionLink.target = '_blank';
                                captionLink.className = 'pdf-caption-link';
                                captionLink.textContent = caption.textContent;

                                caption.parentNode.replaceChild(captionLink, caption);
                            }

                            // iframeを削除
                            iframe.remove();
                        }

                    });

                });

                // アピールポイントを必ず新しいページから開始する
                await page.evaluate(function () {
                    document.querySelectorAll('h2').forEach(function (heading) {
                        const title = heading.textContent.trim();

                        if (
                            title === 'アピールポイント' ||
                            title === 'ゲームの作品' ||
                            title === 'ゲーム制作作品' ||
                            title === 'Pythonによるリソース自動生成ツール'
                        ) {
                            heading.style.pageBreakBefore = 'always';
                            heading.style.breakBefore = 'page';
                        }
                    });
                });

                // PDF保存先
                const outputPath = path.join(
                    OUTPUT_DIR,
                    String(i + 1).padStart(2, '0') + '.pdf'
                );

                // A4横向きでPDF化
                await page.pdf({
                    path: outputPath,
                    format: 'A4',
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

                console.log('作成完了：' + outputPath);

            } finally {

                await page.close();
            }
        }

    } finally {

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