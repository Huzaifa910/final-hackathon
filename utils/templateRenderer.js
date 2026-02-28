import fs from "fs";
import path from "path";

const ROOT_DIR = path.resolve();

/**
 * Load HTML template from /templates and replace {{KEY}} placeholders.
 * @param {string} templateName - e.g. "prescription.html"
 * @param {Record<string,string>} dataMap - { KEY: "value" }
 */
export const renderHtmlTemplate = (templateName, dataMap = {}) => {
    const templatePath = path.join(ROOT_DIR, "templates", templateName);
    let html = fs.readFileSync(templatePath, "utf-8");

    for (const [key, value] of Object.entries(dataMap)) {
        html = html.replaceAll(`{{${key}}}`, String(value ?? ""));
    }

    return html;
};

export const escapeHtml = (str) => {
    return String(str ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
};

export const buildMedicineRows = (medicines = []) => {
    if (!Array.isArray(medicines) || medicines.length === 0) {
        return `<tr><td colspan="4" class="muted">No medicines</td></tr>`;
    }

    return medicines
        .map(
            (m, i) => `
      <tr>
        <td class="muted">${i + 1}</td>
        <td><strong>${escapeHtml(m)}</strong></td>
        <td>-</td>
        <td>-</td>
      </tr>
    `
        )
        .join("");
};