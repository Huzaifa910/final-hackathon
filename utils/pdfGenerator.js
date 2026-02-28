import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";

export const htmlToPdfBuffer = async (html) => {
    const browser = await puppeteer.launch({
        args: chromium.args,
        defaultViewport: chromium.defaultViewport,
        executablePath: await chromium.executablePath(),
        headless: chromium.headless,
    });

    try {
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: "networkidle0" });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: { top: "16mm", right: "12mm", bottom: "16mm", left: "12mm" },
        });

        return pdfBuffer;
    } finally {
        await browser.close();
    }
};