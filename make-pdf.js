// playwrightとはブラウザの操作を自動化できるライブラリ
// pdf-libとはPDFファイルを操作するためのライブラリ

const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

// GitHubPagesのURL
const BASE_URL = 'https://suzuki0007.github.io/SuzukiYuuki.github.io/'

// HTMLファイル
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
// __dirnameとは現在実行しているフォルダのパス
const outputDir = path.join(__dirname, 'pdf-pages' ); // 各ページをPDFにしたときの一時保存
const outputFile = path.join(__dirname, 'portfolio.pdf'); // 結合したPDFの名前

// PDFを作成する関数
async function createPDF()
{
    // フォルダーが存在しなかったら作成する
    if(!fs.existsSync(outputDir))
    {
        fs.mkdirSync(outputDir);
    }

    // ブラウザを起動
    const browser = await chromium.launch();

    // PDFを結合するための配列
    const pdfFiles = [];


    try
    {
        for(let i = 0; i < pages.length; i++)
        {
            // URLとHTMLの名前を結合する 
            const pageName = pages[i];
            const url = BASE_URL + pageName;

            console.log(`${pageName} をPDF化しています...`);

            // 新しいページを開く
            const page = await browser.newPage
            ({
                viewport:
                {
                    width: 1440,
                    height: 1000
                }
            });

            try
            {
                // HTMLを読み込む
                await page.goto(url, 
                {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                });

                // 画像の読み込みを待つ
                // =>とはアロー関数といい関数を定義するための記号
                // 通常の関数だとfunction() {}となる
                // await page.evaluateはページに表示されている画像の読み込みを確認
                await page.evaluate(async () => {

                    // Array.from()は取得した画像の一覧を配列に変換
                    const images = Array.from(document.images);

                    // 複数の非同期処理が完了するまで待つ
                    await Promise.all(
                        images.map(img => {
                        
                        if(img.complete)
                        {
                            return Promise.resolve();
                        }

                        // 読み込みが完了したときと失敗したときに処理する
                        return new Promise(resolve => {
                            img.addEventListener('load', resolve, { once: true});
                            img.addEventListener('error', resolve, { once: true});
                        });
                    }));
                });

                // 印刷用レイアウトに調整
                // page.addStyleTagは現在開いているページにCSSを追加する機能
                await page.addStyleTag({
                    content: `
                        @media print {

                            #side-menu,
                            #overlay,
                            #menu-btn {
                                display: none !important;
                            }

                            #header-container,
                            #content-wrapper {
                                width: 100% !important;
                                max-width: none !important;
                                margin: 0 auto !important;
                            }

                            #inner {
                                padding: 20px 0 !important;
                            }

                            body {
                                margin: 0 !important;
                            }

                            * {
                                -webkit-print-color-adjust: exact !important;
                                print-color-adjust: exact !important;
                            }
                        }
                    `
                });

                // 動画の埋め込みをリンクに変換
                await page.evaluate(() => {

                    const iframes = document.querySelectorAll('iframe');

                    // forEachは同じ処理を1つずつ実行する
                    iframes.forEach(iframe => {

                        // リンクを作成
                        // HTMLだと<a></a>になる
                        const link = document.createElement('a');

                        // リンク先
                        link.href = iframe.src;

                        // リンクの文字設定
                        link.textContent = '動画を見る';

                        // iframeをリンクに書き換える
                        iframe.replaceWith(link);
                    });
                });

                // PDFとして保存
                // padStart(2, '0')は文字列の長さが2文字になるように、足りない部分に`0`を追加
                const pdfPath = path.join(
                    outputDir,
                    `${String(i + 1).padStart(2, '0')}.pdf`
                );

                await page.pdf({
                    path: pdfPath,
                    format: 'A4',
                    printBackground: true,
                    preferCSSPageSize: false,
                    margin: {
                        top: '10mm',
                        bottom: '10mm',
                        left: '10mm',
                        right: '10mm'
                    }
                });

                pdfFiles.push(pdfPath);

                console.log(`${pageName} のPDF化が完了しました。`);
            } finally {
                await page.close();
            }
        }

        // PDFを1つに結合
        const mergedPDF = await PDFDocument.create();

        for(const pdfFile of pdfFiles)
        {
            const pdfBytes = fs.readFileSync(pdfFile); // PDFファイルを読み込む
            const pdf = await PDFDocument.load(pdfBytes); // 読み込んだデータをPDFとして扱う

            // pdf.getPageIndices() は、そのPDFに含まれるページ番号の一覧を取得する機能
            const copiedPages = await mergedPDF.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            // コピーしたページを追加する
            copiedPages.forEach(page => {
                mergedPDF.addPage(page);
            });
        }

        // 完成したPDFを保存
        const mergedBytes = await mergedPDF.save();

        fs.writeFileSync(outputFile, mergedBytes);
        
        console.log('PDFの作成が完了しました！');
        console.log(`保存先：${outputFile}`);
    } finally {
        await browser.close();
    }
}

createPDF().catch(error => {
    console.error('PDF作成中にエラーが発生しました。', error);
    process.exit(1);
});
