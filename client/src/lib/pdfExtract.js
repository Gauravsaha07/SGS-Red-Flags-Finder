import * as pdfjsLib from "pdfjs-dist";

// Configure pdf.js worker properly for Vite ES module bundling
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const MAX_SCAN_PAGES = 8;
const MIN_CHARS_PER_PAGE = 45;

/**
 * Compress an uploaded image File to JPEG if large, preserving reasonable quality for OCR/vision.
 */
export async function compressImageFile(file, maxWidth = 1600, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Failed to process image"));
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this image file."));
    };
    img.src = url;
  });
}

/**
 * Extracts text from a PDF in the browser using pdf.js.
 * If extracted text per page is too short (scanned PDF), renders up to 8 pages as compressed JPEG files.
 */
export async function processUploadedFiles(files) {
  if (!files || files.length === 0) {
    throw new Error("No file selected.");
  }

  const first = files[0];

  // Image mode: one or more photos (up to 8)
  if (first.type.startsWith("image/")) {
    const imageList = Array.from(files).slice(0, MAX_SCAN_PAGES);
    const compressed = await Promise.all(imageList.map((f) => compressImageFile(f)));
    return {
      mode: "images",
      text: "",
      imageFiles: compressed,
      pageCount: compressed.length,
      reason: "Photo upload detected — pages will be analyzed securely via Gemini Vision.",
    };
  }

  // PDF mode
  if (first.type === "application/pdf" || first.name.toLowerCase().endsWith(".pdf")) {
    const arrayBuffer = await first.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;

    let fullText = "";
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .filter(Boolean);
      fullText += `\n--- Page ${pageNum} ---\n` + pageStrings.join(" ");
    }

    const cleanText = fullText.replace(/\s+/g, " ").trim();
    const avgCharsPerPage = cleanText.length / Math.max(totalPages, 1);

    if (cleanText.length >= 120 && avgCharsPerPage >= MIN_CHARS_PER_PAGE) {
      return {
        mode: "text",
        text: fullText.trim(),
        imageFiles: [],
        pageCount: totalPages,
        reason: `Extracted text from ${totalPages} PDF page(s) directly in your browser.`,
      };
    }

    // Scanned PDF fallback -> render up to 8 pages to JPEG canvas
    const pagesToRender = Math.min(totalPages, MAX_SCAN_PAGES);
    const renderedImages = [];

    for (let pageNum = 1; pageNum <= pagesToRender; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.6 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.82)
      );
      if (blob) {
        renderedImages.push(
          new File([blob], `page-${pageNum}.jpg`, { type: "image/jpeg" })
        );
      }
    }

    return {
      mode: "images",
      text: "",
      imageFiles: renderedImages,
      pageCount: pagesToRender,
      totalPdfPages: totalPages,
      reason: `Scanned PDF detected (very little selectable text). Rendered ${pagesToRender} of ${totalPages} page(s) as compressed images for AI reading.`,
    };
  }

  throw new Error("Unsupported file type. Please upload a PDF or JPG/PNG/WEBP image.");
}
