import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const root = process.cwd();
const submissionDir = path.join(root, "docs", "submission");
const mdPath = path.join(submissionDir, "TECHNICAL_DOC.md");
const htmlPath = path.join(submissionDir, "TECHNICAL_DOC.html");
const markdown = fs.readFileSync(mdPath, "utf8");

const body = renderToStaticMarkup(
  React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, markdown),
);

const cover = `
  <section class="cover">
    <div class="cover-top">
      <div class="brand-mark">衡</div>
      <div class="brand-cn">论衡</div>
      <div class="brand-en">LUNHENG · LOGIC &amp; SPEECH</div>
    </div>
    <div class="cover-main">
      <div class="eyebrow">2026 第九届传智杯全国大学生数字技术大赛 · 国赛</div>
      <h1 class="cover-title">论衡 Lunheng</h1>
      <div class="cover-sub">AI 逻辑表达能力训练场</div>
      <div class="cover-rule"></div>
      <div class="cover-doc">技术文档</div>
      <p class="cover-tag">不是多练，而是练对。<br/>每天 15 分钟：读懂一个概念，合上笔记讲出来，再拿到逐句复盘。</p>
      <div class="cover-chips">
        <span>7 Agent</span><span>流式语音</span><span>确定性评分</span><span>RAG</span><span>Next.js 15</span>
      </div>
    </div>
    <div class="cover-meta">
      <div><b>参赛赛项</b>AI WEB 网页开发挑战赛（团队赛）</div>
  <div><b>作品版本</b>V18 · 2026-12-26</div>
      <div><b>在线演示</b>https://lunhengspeech.xyz</div>
      <div><b>演示账号</b>demo@lunheng.app / Lunheng2026!</div>
      <div><b>团队成员</b>【待填写：请提交前补全姓名、学校、学号】</div>
      <div><b>指导教师</b>【待填写】</div>
    </div>
    <div class="cover-foot">本文件为 2026 传智杯国赛提交材料 · 技术文档（≤30 页）</div>
  </section>
`;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>论衡 Lunheng · 技术文档</title>
<style>
  @font-face {
    font-family: "NotoSansSC";
    src: url("../../public/fonts/NotoSansSC-VF.ttf") format("truetype");
    font-weight: 100 900;
    font-display: swap;
  }
  @font-face {
    font-family: "NotoSerifSC";
    src: url("../../public/fonts/NotoSerifSC-Regular.otf") format("opentype");
    font-weight: 400;
    font-display: swap;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #1d1c19; }
  body {
    font-family: "NotoSansSC", "Microsoft YaHei", "PingFang SC", sans-serif;
    font-size: 10.2pt;
    line-height: 1.68;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .cover {
    height: 247mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 4mm 2mm 0;
    background:
      radial-gradient(1100px 480px at 92% -8%, rgba(198, 166, 117, 0.18), transparent 60%),
      radial-gradient(780px 380px at -8% 108%, rgba(47, 111, 78, 0.12), transparent 62%),
      #fbfaf7;
    border: 1px solid #e7e1d5;
    padding: 16mm 14mm;
  }
  .cover-top { display: flex; align-items: baseline; gap: 10px; }
  .brand-mark {
    width: 34px; height: 34px; border-radius: 10px; background: #111; color: #fff;
    display: inline-flex; align-items: center; justify-content: center;
    font-family: "NotoSerifSC", serif; font-size: 18px; transform: translateY(7px);
  }
  .brand-cn { font-family: "NotoSerifSC", serif; font-size: 20px; letter-spacing: 2px; }
  .brand-en { font-size: 8.5px; letter-spacing: 2.2px; color: #777; }
  .cover-main { margin-top: 12mm; }
  .eyebrow { font-size: 9.5px; letter-spacing: 0.8px; color: #8a6a3a; margin-bottom: 8mm; }
  .cover-title { font-family: "NotoSerifSC", serif; font-size: 42pt; line-height: 1.12; margin: 0; letter-spacing: 1px; }
  .cover-sub { font-family: "NotoSerifSC", serif; font-size: 22pt; margin-top: 5px; color: #24221e; }
  .cover-rule { width: 58mm; height: 2px; background: #c6a675; margin: 10mm 0 7mm; }
  .cover-doc { font-size: 15pt; font-weight: 700; letter-spacing: 6px; }
  .cover-tag { color: #555; font-size: 10.5pt; line-height: 1.8; margin-top: 7mm; max-width: 130mm; }
  .cover-chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 9mm; }
  .cover-chips span { border: 1px solid #d8d0c2; background: #fff; border-radius: 999px; padding: 4px 11px; font-size: 8.8px; color: #5d503d; }
  .cover-meta { border-top: 1px solid #e2dacb; padding-top: 6mm; display: grid; gap: 3px; font-size: 9.2pt; color: #3d3a34; }
  .cover-meta b { display: inline-block; width: 20mm; color: #8a6a3a; font-weight: 600; }
  .cover-foot { color: #999; font-size: 8px; letter-spacing: 1px; border-top: 1px solid #e7e1d5; padding-top: 4mm; }

  main { }
  h2 {
    break-before: page;
    page-break-before: always;
    font-family: "NotoSerifSC", serif;
    font-size: 19pt;
    line-height: 1.35;
    margin: 0 0 7mm;
    padding-bottom: 3mm;
    border-bottom: 2px solid #1d1c19;
    letter-spacing: 0.5px;
  }
  h3 { font-family: "NotoSerifSC", serif; font-size: 13.2pt; margin: 7mm 0 2.5mm; color: #171614; break-after: avoid; }
  h4 { font-size: 11pt; margin: 5mm 0 2mm; color: #2b2923; break-after: avoid; }
  p { margin: 2.2mm 0; text-align: justify; }
  ul, ol { margin: 2mm 0 3mm; padding-left: 6mm; }
  li { margin: 1.2mm 0; }
  strong { color: #111; }
  a { color: #2f6f4e; text-decoration: none; word-break: break-all; }
  blockquote {
    margin: 3mm 0; padding: 3mm 4mm; background: #f7f5f0; border-left: 3px solid #c6a675;
    color: #4a463d;
  }
  table {
    width: 100%; border-collapse: collapse; margin: 3mm 0 5mm;
    font-size: 8.7pt; line-height: 1.55; break-inside: auto;
  }
  thead { display: table-header-group; }
  tr { break-inside: avoid; page-break-inside: avoid; }
  th {
    background: #f1eee7; text-align: left; font-weight: 700;
    border: 1px solid #ddd6c8; padding: 2.2mm 2.2mm; color: #2a261f;
  }
  td { border: 1px solid #e2dcd0; padding: 2mm 2.2mm; vertical-align: top; }
  p:has(img) { text-align: center; margin: 5mm 0 2mm; break-inside: avoid; page-break-inside: avoid; }
  img { max-width: 100%; max-height: 118mm; width: auto; height: auto; border: 1px solid #e3ded3; border-radius: 3px; }
  img[alt="论衡系统架构"] { max-height: 142mm; border: none; }
  pre {
    background: #f6f4ef; border: 1px solid #e2dcd0; border-radius: 3px;
    padding: 3mm 4mm; font-size: 8pt; line-height: 1.55; white-space: pre-wrap; word-break: break-word;
    break-inside: avoid;
  }
  code { font-family: Consolas, "Courier New", monospace; font-size: 8.6pt; }
  pre code { font-size: 8pt; }
  hr { border: none; border-top: 1px solid #e5dfd4; margin: 5mm 0; }
  .md h2:first-of-type { break-before: page; }
  @media print {
    a { color: #2f6f4e; }
  }
</style>
</head>
<body>
${cover}
<main class="md">
${body}
</main>
</body>
</html>`;

fs.writeFileSync(htmlPath, html, "utf8");
console.log(`Wrote ${htmlPath} (${(html.length / 1024).toFixed(1)} KB)`);

if (process.argv.includes('--pdf')) {
  const { chromium } = await import('@playwright/test');
  const { pathToFileURL } = await import('node:url');
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.ready);
  const finalPdf = path.join(submissionDir, 'TECHNICAL_DOC.pdf');
  const tempPdf = path.join(submissionDir, 'TECHNICAL_DOC.tmp.pdf');
  await page.pdf({ path: tempPdf, format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font:8px Arial;width:100%;text-align:center;color:#777"><span class="pageNumber"></span> / <span class="totalPages"></span></div>', margin: {top:'14mm',right:'17mm',bottom:'17mm',left:'17mm'} });
  fs.renameSync(tempPdf, finalPdf);
  await browser.close();
  console.log('Wrote TECHNICAL_DOC.pdf');
}
