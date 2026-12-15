// English dictionary. It must have exactly the same structure as id.ts:
// TypeScript reports an error if a key is missing or extra.
import type { Messages } from "./id";

export const en: Messages = {
  language: {
    label: "Language",
    id: "Bahasa Indonesia",
    en: "English",
  },

  common: {
    cancel: "Cancel",
    unknownDate: "Unknown date",
    siteTitle: "Privy — Private File Compressor",
  },

  status: {
    idle: "Added",
    queued: "Queued",
    processing: "Processing",
    completed: "Completed",
    failed: "Failed",
    cancelled: "Cancelled",
  },

  upload: {
    release: "Release to add files",
    browseHint: "or browse your device",
    filesCount: (count: number) => (count === 1 ? "1 file" : `${count} files`),
    clearAll: "Clear all",
    format: "Format",
    size: "Size",
    pages: "Pages",
    dimensions: "Dimensions",
    pagesCount: (count: number) => `${count} page${count === 1 ? "" : "s"}`,
    pagesUnavailable: "Pages unavailable",
    dimensionsUnavailable: "Dimensions unavailable",
    readingDetails: "Reading details…",
    moveUp: (name: string) => `Move ${name} up`,
    moveDown: (name: string) => `Move ${name} down`,
    remove: (name: string) => `Remove ${name}`,
    rejectedTitle: (count: number) =>
      count === 1 ? "1 file was not added" : `${count} files were not added`,
    dismiss: "Dismiss",
    reasons: {
      unsupportedType: (formats: string) =>
        `Unsupported file type. Use ${formats}.`,
      empty: "This file is empty.",
      tooLarge: (limit: string) => `This file is larger than the ${limit} limit.`,
      invalidContent: (ext: string) =>
        `The content does not look like a real ${ext} file.`,
      unreadable: "This file could not be read.",
      duplicate: "This file is already in the list.",
      limitReached: (limit: string) =>
        `You can add up to ${limit} files at a time.`,
    },
  },

  overview: {
    greeting: {
      welcome: "Welcome.",
      morning: "Good morning.",
      noon: "Good afternoon.",
      afternoon: "Good afternoon.",
      evening: "Good evening.",
      question: "What would you like to optimize today?",
    },
    toolsLabel: "Tools",
    ready: "Ready",
    imageDescription: "Make photos and scans smaller.",
    imageFormats: "JPG, JPEG, PNG, WEBP, AVIF",
    pdfCompressDescription: "Reduce the size of PDF documents.",
    pdfCompressFormats: "PDF optimization and preview",
    pdfMergeDescription: "Combine several PDFs into one.",
    pdfMergeFormats: "Reorder, name and download",
    idPhotoDescription: "Crop and prepare 3x4 or 4x6 ID photos.",
    idPhotoFormats: "Crop, then save as PNG or JPG",
    quickDrop: {
      label: "Add files",
      title: "Drop your files here",
      hint: "or browse your device",
      formats: "Images (JPG, PNG, WEBP, AVIF) and PDF files",
      added: (images: number, pdfs: number) => {
        const parts: string[] = [];
        if (images > 0) parts.push(`${images} image${images === 1 ? "" : "s"}`);
        if (pdfs > 0) parts.push(`${pdfs} PDF${pdfs === 1 ? "" : "s"}`);
        return `${parts.join(" and ")} added.`;
      },
      openImage: "Open Image Compressor",
      openPdf: "Open PDF Compressor",
    },
    statsTitle: "Your savings",
    statsLink: "See full statistics",
    recent: {
      title: "Recent activity",
      viewAll: "View all",
      empty: "No activity yet. Files you process will be listed here.",
    },
  },

  messages: {
    noCanvas: "This browser cannot create a canvas.",
    cannotSaveFormat: (format: string) =>
      `This browser cannot save ${format} files. Choose another output format.`,
    imageDecodeFailed:
      "This image could not be decoded. The file may be damaged, or this browser may not support the format.",
    imageUnreadable:
      "This image could not be read. The file may be damaged, or this browser may not support the format.",
    transparentJpeg:
      "This image has transparent areas, and JPG cannot keep transparency. Choose PNG or WEBP instead.",
    workerStopped: "The compression worker stopped unexpectedly.",
    compressionFailed: "Compression failed unexpectedly.",
    avifSavedAsWebp:
      "Browsers cannot save AVIF files, so this image was saved as WEBP.",
    targetIgnoredPng:
      "The target size was not used because PNG is saved losslessly. Choose JPG or WEBP output to use a target.",
    dimensionsReduced: "The dimensions were reduced to reach the target size.",
    tryLargerTarget: "Try a larger target size.",
    enableShrinkOrLargerTarget:
      "Turn on “Reduce dimensions if needed” or choose a larger target size.",
    pdfPassword:
      "This PDF is password-protected. Remove the password in your PDF app first, then add it again.",
    pdfInvalid:
      "This PDF could not be read. The file may be damaged or not a real PDF.",
    pdfEngine:
      "Privy’s PDF engine could not start, so this file was not checked. Reload the page. If it keeps happening, run “npm run check:deps” and restart the app.",
    pdfFailedOpen: "This PDF could not be opened.",
    pdfCannotOptimize:
      "Privy cannot safely optimize this PDF. Try Visual compression instead.",
    pdfCannotCombine:
      "This PDF could not be combined safely. It may use features that are not supported.",
    pdfCompressFailed:
      "This PDF could not be compressed. It may use features that are not supported.",
    pdfWorkerStopped: "The PDF worker stopped unexpectedly.",
    mergeNotStarted: "The merge was not started.",
    pdfRecompressed: (done: string, total: string) =>
      `Recompressed ${done} of ${total} JPEG pictures.`,
    pdfOtherPictures: (count: string) =>
      Number(count) === 1
        ? "1 other picture uses a format that Preserve content leaves unchanged."
        : `${count} other pictures use a format that Preserve content leaves unchanged.`,
    pdfUnusedRemoved: (count: string) => `Removed ${count} unused objects.`,
    pdfMetadataRemoved: "Document metadata was removed.",
    pdfNoJpeg:
      "There were no JPEG pictures to recompress, so little can be saved here. Visual compression can make it smaller, but it turns pages into pictures.",
    pdfPagesToPictures:
      "Pages were converted to pictures. Selectable text, links and forms are no longer available.",
    resultPageCheck:
      "The result did not pass the page-count check, so it was discarded.",
    mergePageCheck:
      "The merged file did not pass the page-count check, so it was discarded.",
    visualPageLimit: (max: string, total: string) =>
      `Visual compression supports up to ${max} pages per file. This PDF has ${total}.`,
    progressStarting: "Starting…",
    progressOptimizingPicture: (done: string, total: string) =>
      `Optimizing picture ${done} of ${total}`,
    progressOptimizing: "Optimizing…",
    progressRendering: (done: string, total: string) =>
      `Rendering page ${done} of ${total}`,
    progressBuilding: "Building the new PDF…",
    progressAdding: (name: string) => `Adding ${name}`,
    progressSavingMerged: "Saving the merged PDF…",
    mergeTooBig: (total: string, limit: string) =>
      `The files are ${total} in total. The limit is ${limit}, because the merged file is built in memory.`,
    mergeFileError: (name: string, reason: string) => `${name}: ${reason}`,
    mergeCouldNotCombine: "It could not be combined.",
    mergeCountMismatch: (name: string) =>
      `${name}: the page count did not match, so the merge was stopped.`,
    mergeFailed: "The PDFs could not be merged.",
  },

  results: {
    summary: (from: string, to: string, count: number) =>
      `${from} to ${to} across ${count} file${count === 1 ? "" : "s"}.`,
    downloadAll: (count: number) => `Download all (${count})`,
    downloadNote:
      "“Download all” saves files one by one. ZIP puts them all in a single file. Any file that did not get smaller is saved as the original.",
    downloading: "Downloading…",
    downloadZip: "Download as ZIP",
    recompressAll: (count: number) => `Compress all again (${count})`,
    zipping: "Creating ZIP…",
    zipTooBig: (limit: string) =>
      `The results add up to more than ${limit}, which is too large to ZIP in the browser. Use “Download all”.`,
    zipFailed: "The ZIP could not be created. Try “Download all” instead.",
    sizeChange: (from: string, to: string) => `${from} to ${to}`,
    larger: (percent: number) => `${percent}% larger`,
    smaller: (percent: number) => `${percent}% smaller`,
    keepOriginal: "Keep original",
    downloadCompressed: (name: string) => `Download compressed ${name}`,
  },

  imageTool: {
    dropTitle: "Drop your images here",
    dropFormats: (limit: string) =>
      `JPG, JPEG, PNG, WEBP and AVIF, up to ${limit} each`,
    supported: (formats: string) =>
      `Supported formats: ${formats}. AVIF files can be read and converted, but not saved as AVIF.`,
    settingsTitle: "Compression settings",
    preset: "Preset",
    quality: "Quality",
    qualityPng: "PNG is saved losslessly, so quality does not apply.",
    qualityOriginal:
      "Applies to JPG and WEBP. PNG files are always saved losslessly.",
    qualityDefault:
      "Higher quality keeps more detail and makes a larger file.",
    resize: "Resize",
    outputFormat: "Output format",
    jpegTransparency:
      "JPG cannot keep transparency. Images with transparent areas are reported, not changed.",
    targetLabel: "Target size in KB (optional)",
    targetPlaceholder: "For example 300",
    targetInvalid: (min: number) => `Enter at least ${min} KB, or leave it empty.`,
    targetPng: "A target size cannot be used with lossless PNG.",
    targetOriginal:
      "Used for JPG and WEBP only. PNG files are lossless and ignore it.",
    targetDefault: "Quality is adjusted to get close to this size.",
    shrinkLabel: "Reduce dimensions if needed",
    shrinkHint: (minQuality: number, minEdge: number) =>
      `Only applies when a target size is set. Quality is lowered first, but never below ${minQuality}%. If the target is still not reached, the image is made smaller, and its longest side never goes below ${minEdge} px.`,
    processing: (current: number, total: number) =>
      `Processing ${current} of ${total}…`,
    compressIdle: "Compress images",
    compressCount: (count: number) =>
      `Compress ${count} image${count === 1 ? "" : "s"}`,
    resizedTo: (width: number, height: number) =>
      `Resized to ${width} × ${height} px`,
    notSmaller: "The compressed file is not smaller than the original.",
    pngOptimized:
      "This PNG is already well optimized. For a smaller file, choose WEBP or JPG output (JPG cannot keep transparency).",
    alreadyCompressed:
      "This image is already well compressed. Try the Smallest size preset, a smaller Resize option, or set a target size.",
    targetNotReached:
      "Target size not reached. This is the smallest result that still keeps an acceptable quality.",
    targetReached: "Target size reached.",
    compareAria: (name: string) => `Compare ${name}`,
    compareTitle: (name: string) => `Compare: ${name}`,
    closeComparison: "Close comparison",
    compressedAlt: "Compressed version",
    originalAlt: "Original version",
    comparisonPosition: "Comparison position",
    originalSize: (size: string) => `Original, ${size}`,
    compressedSize: (size: string) => `Compressed, ${size}`,
  },

  pdfTool: {
    dropTitle: "Drop your PDF files here",
    dropFormats: (limit: string) => `PDF, up to ${limit} each`,
    settingsTitle: "Compression settings",
    mode: "Mode",
    modeAria: "Compression mode",
    modeVisualHint:
      "Draws every page as a picture and builds a new PDF. Can shrink files a lot.",
    modePreserveHint:
      "Keeps text, links and page size. Pictures inside the PDF are recompressed.",
    level: "Level",
    levelAria: "Compression level",
    levelHint: "Low keeps more picture quality. High makes smaller files.",
    visualDpi: "Resolution for Visual compression",
    metadataLabel: "Remove document metadata",
    metadataHint:
      "Removes hidden information stored inside the PDF, such as Title, Author, Creator and dates. This applies to Preserve content mode; if it is turned off, the original metadata stays in the result. Visual compression builds a new PDF from page pictures, so the original metadata is never carried over and this option cannot be changed.",
    visualWarning:
      "Visual Compression may convert PDF pages into images. Selectable text, hyperlinks, forms, accessibility information, and other interactive document elements may not be preserved.",
    fileOf: (current: number, total: number, label: string | null) =>
      `File ${current} of ${total}${label ? `: ${label}` : ""}`,
    progress: "PDF compression progress",
    confirmAria: "Confirm Visual compression",
    confirmTitle: "Convert pages to pictures?",
    confirmBody:
      "The result will not have selectable text, links or forms. Your original file is not changed.",
    continue: "Continue",
    reading: "Reading files…",
    compressIdle: "Compress PDFs",
    compressCount: (count: number) =>
      `Compress ${count} PDF${count === 1 ? "" : "s"}`,
    preview: "Preview",
    previewAria: (name: string) => `Preview ${name}`,
    notSmaller: "The result is not smaller than the original.",
    alreadyOptimized:
      "This PDF is already well optimized. Visual compression can make it smaller, but it turns pages into pictures.",
    negligible:
      "Almost nothing was saved. Visual compression can make it smaller, but it turns pages into pictures.",
  },

  pdfPreview: {
    title: (name: string) => `Preview: ${name}`,
    version: "Version",
    original: "Original",
    compressed: "Compressed",
    close: "Close preview",
    canvasAria: (page: number, total: number) => `Page ${page} of ${total}`,
    pageError: "This page could not be shown.",
    previous: "Previous page",
    next: "Next page",
    pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
  },

  mergeTool: {
    dropTitle: "Drop the PDFs you want to combine",
    orderNote:
      "Pages are combined in the order shown above. Drag a file, or use the arrows, to change the order.",
    skipped: (count: number) =>
      `${count} file${count === 1 ? "" : "s"} that could not be read will be left out.`,
    title: "Merge",
    files: "Files",
    pages: "Pages",
    size: "Size",
    outputName: "Output file name",
    saveAs: (name: string) => `Will be saved as ${name}`,
    tooBig: (total: string, limit: string) =>
      `The files add up to ${total}. The limit is ${limit}, because the merged file is built in memory. Remove some files to continue.`,
    working: "Working…",
    progress: (label: string, current: number, total: number) =>
      `${label} (${current} of ${total})`,
    progressAria: "PDF merge progress",
    reading: "Reading files…",
    addAtLeast: (count: number) => `Add at least ${count} PDFs`,
    mergeCount: (count: number) => `Merge ${count} PDFs`,
    result: (name: string, files: number, pages: number, size: string) =>
      `${name}: ${files} files, ${pages} pages, ${size}`,
    download: "Download",
    previewAria: "Preview the merged PDF",
    preview: "Preview",
    note: "Pages are copied as they are: text stays selectable and page sizes do not change. Bookmarks, form fields and links to other pages of the same file are not carried over.",
  },

  idPhotoTool: {
    dropTitle: "Drop your photo here",
    dropFormats: (limit: string) =>
      `JPG, JPEG, PNG, WEBP and AVIF, up to ${limit}`,
    previewAria:
      "ID photo preview. Drag to move the photo, or use the arrow keys. The plus and minus keys change the zoom.",
    dragHint: "Drag the photo to set its position, then adjust the zoom with the slider.",
    photoInfo: (name: string, width: number, height: number) =>
      `${name} · ${width} × ${height} px`,
    settingsTitle: "ID photo settings",
    size: "Crop size",
    zoom: "Zoom",
    resetPosition: "Reset position",
    background: "Background",
    backgroundSoon: "Coming soon",
    backgroundNote:
      "Changing the background color is not available yet. For now your photo's background is left as it is.",
    backgroundOptions: {
      default: "Original",
      red: "Red",
      blue: "Blue",
      white: "White",
    },
    format: "Save as",
    formatDefault: "Default",
    formatDefaultNote: (format: string) =>
      `Saved in the same format as your photo (${format}).`,
    formatDefaultFallback: (original: string) =>
      `The ${original} format cannot be saved again here, so the result is a lossless PNG.`,
    jpgTransparency:
      "JPG does not support transparency. Transparent areas are filled with white.",
    outputInfo: (
      width: number,
      height: number,
      widthCm: number,
      heightCm: number,
      dpi: number,
    ) => `${width} × ${height} px (${widthCm} × ${heightCm} cm, ${dpi} DPI)`,
    printNote: (widthCm: number, heightCm: number) =>
      `PNG and JPG are saved in pixels, without DPI information inside the file. When printing, set the print size to ${widthCm} × ${heightCm} cm in your print app.`,
    download: "Download ID photo",
    exporting: "Preparing…",
    removePhoto: "Remove photo",
    loadFailed:
      "This photo could not be opened. The file may be damaged, or this browser may not support its format.",
    exportFailed: "The ID photo could not be created. Try again, or use another photo.",
  },

  history: {
    emptyTitle: "No history yet",
    emptyBody:
      "After you process a file, its name, sizes and date appear here. File contents are never saved.",
    goToImage: "Go to Image Compressor",
    stored: (count: number) =>
      `${count} record${count === 1 ? "" : "s"} stored on this device`,
    clear: "Clear history",
    confirmClear: "Yes, clear all",
    format: "Format",
    originalSize: "Original size",
    outputSize: "Output size",
    noOutput: "No output",
    reduction: "Reduction",
    date: "Date",
    deleteRecord: (name: string) => `Delete record for ${name}`,
    stats: {
      title: (count: number) =>
        `Statistics from the latest ${count} record${count === 1 ? "" : "s"}`,
      saved: "Space saved",
      beforeAfter: (from: string, to: string) => `${from} to ${to}`,
      reduction: "Average reduction",
      completed: "Processed successfully",
      breakdown: (image: number, pdf: number, merge: number) =>
        `Images ${image} · PDF compression ${pdf} · PDF merges ${merge}`,
      failed: "Failed",
      rule: "Savings only count finished compressions. A file whose result is not smaller counts as 0, because the original is what gets saved. PDF merges are not counted as savings.",
      legacy: (count: number) =>
        `${count} older record${count === 1 ? "" : "s"}, from before the statistics feature, ${count === 1 ? "is" : "are"} not counted in the savings.`,
    },
  },

  guide: {
    jumpTo: "Jump to a section",
    sections: {
      intro: "Introduction",
      privacy: "Privacy",
      image: "Image Compressor",
      pdf: "PDF Compressor",
      merge: "PDF Merger",
      limits: "Limits",
      faq: "FAQ",
      support: "Support",
    },
    intro: {
      title: "What is Privy?",
      body: "Privy is an app that makes images and PDFs smaller and combines several PDFs into one. All processing runs in your browser, and your files are not uploaded to any server.",
      stepsTitle: "Get started in four steps",
      steps: [
        "Pick a tool in the sidebar: Image Compressor, PDF Compressor or PDF Merger.",
        "Add files by dragging them onto the upload area or by browsing your device. You can add several files at once.",
        "Choose the settings in the right panel, then press the compress or merge button.",
        "Check the result (compare or preview), then download it.",
      ],
      quickDrop:
        "On the Overview page, files dropped on the upload area are sent straight to the matching tool: images to the Image Compressor, PDFs to the PDF Compressor.",
    },
    privacy: {
      title: "Privacy and file safety",
      items: (maxRecords: number) => [
        {
          label: "Processed locally.",
          text: "Compression and merging run in your browser. Privy has no server that receives your files, no accounts and no analytics.",
        },
        {
          label: "Kept temporarily in memory.",
          text: "Selected files stay in your browser's memory until you remove them from the list or close the tab. Previews use temporary local links that are revoked when the file is removed.",
        },
        {
          label: "What is stored in this browser.",
          text: `Only your settings (theme, language, defaults) and a history of file names, formats, sizes, the tool used, status and dates, up to ${maxRecords} records. File contents and previews are never stored.`,
        },
        {
          label: "Your originals are not changed.",
          text: "A compressed result is a new file that you download. The original file on your device is never touched.",
        },
      ],
      reminder:
        "Keep in mind: downloaded results are on your device like any other file, and the history keeps file names until you clear it in Settings. On a shared computer, clear the history when you are done.",
    },
    image: {
      title: "Image Compressor",
      intro:
        "Makes JPG, JPEG, PNG, WEBP and AVIF files smaller. The result is saved as a new file with the “-compressed” ending.",
      settingsTitle: "Settings and what they do",
      settings: (
        presets: { balanced: number; high: number; smallest: number },
        target: { minKb: number; minQuality: number; maxQuality: number },
      ) => [
        {
          label: "Preset",
          text: `Three starting points for quality: Balanced (${presets.balanced}%), High quality (${presets.high}%) and Smallest size (${presets.smallest}%). Moving the quality slider turns the preset into a custom one.`,
        },
        {
          label: "Quality",
          text: "Higher quality keeps more detail and makes a larger file. It only applies to JPG and WEBP.",
        },
        {
          label: "Resize",
          text: "Limits the longest side of the image (2560, 1920 or 1280 px). Images that are already smaller are not enlarged.",
        },
        {
          label: "Output format",
          text: "“Keep original format” saves the same format. Browsers cannot save AVIF, so AVIF automatically becomes WEBP. PNG is always saved losslessly, so quality and target size do not apply. JPG cannot keep transparency: images with transparent areas are reported, not changed.",
        },
        {
          label: "Target size (optional)",
          text: `Enter a size in KB (at least ${target.minKb} KB) when you need a file close to a certain size. Privy looks for the quality that gets closest, between ${target.minQuality}% and ${target.maxQuality}%. It only applies to JPG and WEBP.`,
        },
      ],
      shrinkTitle: "Reduce dimensions if needed",
      shrinkPoints: (minQuality: number, minEdge: number) => [
        "It only applies when a target size is set.",
        `Privy lowers the quality first, but never below ${minQuality}%.`,
        `If the target is still not reached, the dimensions are reduced step by step. The longest side never goes below ${minEdge} px.`,
        "If it is turned off, the dimensions are not changed. The target may not be reached, and Privy tells you.",
        "The consequence: a smaller image loses resolution, and that cannot be recovered from the result. Your original file stays intact.",
      ],
      resultsTitle: "Reading the result",
      results: [
        "The compress button only processes files that are not finished, failed, or cancelled. To process every file again with new settings, use “Compress all again”.",
        "The badge shows how many percent smaller (or larger) the file became.",
        "If the result is not smaller than the original, Privy flags it and offers a “Keep original” button.",
        "The compare button shows the original and the result in one picture with a slider.",
        "“Download all” saves files one by one. “Download as ZIP” (for 2 or more files) puts them in a single ZIP file, as long as the total is under the limit. Files that did not get smaller are saved as the original.",
      ],
    },
    pdf: {
      title: "PDF Compressor",
      intro:
        "Makes PDF documents smaller with two modes. Choose based on what must be kept.",
      modesTitle: "Two compression modes",
      preserveTitle: "Preserve content",
      preserveSummary: "Best when text must stay selectable and searchable.",
      preservePoints: (minKb: number, minSavingPercent: number) => [
        "Text, links and page size are kept.",
        `Only JPEG pictures inside the PDF are recompressed, and only pictures of at least ${minKb} KB whose result saves at least ${minSavingPercent}%. Pictures in other formats are left as they are.`,
        "Unused objects inside the file are removed.",
        "If the PDF has no JPEG pictures (for example text only), little can be saved. Privy tells you when almost nothing was saved.",
      ],
      visualTitle: "Visual compression",
      visualSummary: "Best when the smallest size matters more than text.",
      visualPoints: (maxPages: number) => [
        "Every page is drawn as a JPEG picture and assembled into a new PDF, so the size can shrink a lot.",
        "The consequence: text can no longer be selected or searched, and links, forms and accessibility information are not kept. Privy asks you to confirm before it starts.",
        "You can choose the resolution: 72, 100, 150 or 200 DPI. Higher is sharper and larger.",
        `The limit is ${maxPages} pages per file. Very large pages are drawn smaller to keep memory safe.`,
      ],
      levelTitle: "Compression level",
      levelText: (
        low: { quality: number; edge: number },
        medium: { quality: number; edge: number },
        high: { quality: number; edge: number },
      ) =>
        `Low: picture quality ${low.quality}%, longest picture side at most ${low.edge} px. Medium: ${medium.quality}% and ${medium.edge} px. High: ${high.quality}% and ${high.edge} px. In Visual compression, the level sets the JPEG quality of each page.`,
      metadataTitle: "Remove document metadata",
      metadataPoints: [
        "Metadata is hidden information inside a PDF, such as Title, Author, Creator and dates. It is often saved without you noticing.",
        "Preserve content: when ticked (the default), the document information and XMP metadata are removed. When not ticked, the original metadata stays in the result, and Privy does not add its own name.",
        "Visual compression: the PDF is built anew from page pictures, so the original metadata is never carried over. That is why this option is disabled in that mode.",
        "What is not removed: the page content itself, including any text or pictures that show names or personal data.",
      ],
      safety:
        "Safety check: the compressed result must have the same number of pages as the original. If not, the result is discarded and you are told. Password-protected PDFs are not processed; remove the password in your PDF app first.",
      resultsTitle: "Reading the result",
      results: [
        "The compress button only processes files that are not finished, failed, or cancelled, as in the Image Compressor. A file that failed while compressing can be tried again without adding it again.",
        "The preview shows the original and the compressed pages locally, one page at a time.",
        "If the result is not smaller, a “Keep original” button is available.",
        "“Download all” and “Download as ZIP” work as in the Image Compressor.",
      ],
    },
    merge: {
      title: "PDF Merger",
      intro: "Combines several PDFs into one file.",
      steps: (minFiles: number) => [
        `Add at least ${minFiles} PDFs.`,
        "Set the order by dragging files or using the arrows. Pages are combined in the order of the list.",
        "Type the output file name. The .pdf extension is added automatically and characters that are not allowed are removed.",
        "Press Merge, then preview and download.",
      ],
      pointsTitle: "Good to know",
      points: (maxMb: number) => [
        "Pages are copied as they are: text stays selectable and page sizes do not change.",
        "Bookmarks, form fields and links to other pages of the same file are not carried over.",
        "The merged file does not carry document metadata from the source files.",
        "PDFs that cannot be read (password-protected or damaged) are skipped and marked.",
        `The total size of all files is limited to ${maxMb} MB, because the result is built in memory.`,
        "The page count of the result is checked against the pages of all source files. If it does not match, the result is discarded.",
      ],
    },
    limits: {
      title: "Limits",
      rows: (v: {
        imageMb: number;
        pdfMb: number;
        files: number;
        mergeMb: number;
        mergeMin: number;
        zipMb: number;
        visualPages: number;
        minTargetKb: number;
        history: number;
      }) => [
        { label: "Image size", value: `${v.imageMb} MB each` },
        { label: "PDF size", value: `${v.pdfMb} MB each` },
        { label: "Number of files", value: `${v.files} files per page` },
        {
          label: "PDF Merger",
          value: `${v.mergeMb} MB in total, at least ${v.mergeMin} files`,
        },
        { label: "Download as ZIP", value: `${v.zipMb} MB of results in total` },
        { label: "Visual compression", value: `${v.visualPages} pages per file` },
        { label: "Image target size", value: `at least ${v.minTargetKb} KB` },
        { label: "History", value: `latest ${v.history} records` },
      ],
      note: "Files over a limit are rejected, and the reason is shown above the file list.",
    },
    support: {
      title: "Support",
      intro:
        "Privy is built and maintained independently by its owner. If the app is useful to you, you can support its development or help by reporting bugs and sharing feedback.",
      ownerLabel: "App owner",
      donateTitle: "Support development",
      donateText: "Donations are voluntary and are made through the app owner's Sociabuzz page.",
      donateButton: "Donate via Sociabuzz",
      feedbackTitle: "Feedback and bug reports",
      feedbackText:
        "Found a bug or have a suggestion? Tell us what happened, the steps you took, the file type and size, and the browser you use.",
      feedbackButton: "Open the feedback form",
      feedbackSoon: "The feedback form will be available soon.",
      feedbackPrivacy:
        "Do not paste or attach the contents of your private files in the form. Just describe the problem.",
      newTab: "(opens in a new tab)",
      externalNote:
        "The buttons above open another website in a new tab. Privy does not send your files there; the form only receives what you type yourself.",
    },
    faq: {
      title: "FAQ",
      items: [
        {
          q: "Why is the result not smaller?",
          a: "The file may already be optimized. For images, try the Smallest size preset, a smaller Resize option, or set a target size. For PDFs, Preserve content only recompresses JPEG pictures; Visual compression can be smaller but turns pages into pictures.",
        },
        {
          q: "Are my original files changed?",
          a: "No. A result is always a new file that you download.",
        },
        {
          q: "What happens if I close the tab?",
          a: "The files and results held in memory are gone. Your settings and history stay in this browser. If a job is still running or the results have not been downloaded, your browser asks you to confirm first (the confirmation text is written by the browser).",
        },
        {
          q: "Why was my file rejected or skipped?",
          a: "Files must be real images or PDFs and below the size limit. Password-protected or damaged PDFs cannot be processed. The reason is shown on that file.",
        },
        {
          q: "How are the statistics in History calculated?",
          a: "From the saved history records (the latest 200 at most), entirely in your browser. A short summary is also shown on the Overview page. Savings only count finished compressions, and a file whose result is not smaller counts as 0. Older records from before this feature are not part of the savings.",
        },
      ],
    },
  },

  nav: {
    main: "Main",
    menuTitle: "Navigation menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    filesStayOnDevice: "Files stay on this device",
    workspace: "Workspace",
    other: "Other",
    overview: "Overview",
    imageCompressor: "Image Compressor",
    pdfTools: "PDF Tools",
    pdfCompressor: "PDF Compressor",
    pdfMerger: "PDF Merger",
    idPhoto: "ID Photo",
    guide: "Guide",
    history: "History",
    settings: "Settings",
  },

  pages: {
    image: {
      title: "Image Compressor",
      description: "Reduce image file sizes without leaving your browser.",
    },
    pdfCompress: {
      title: "PDF Compressor",
      description: "Reduce the size of PDF documents on your device.",
    },
    pdfMerge: {
      title: "PDF Merger",
      description: "Combine several PDF files into one document.",
    },
    idPhoto: {
      title: "ID Photo",
      description: "Crop a photo into a 3x4 or 4x6 ID photo right in your browser.",
    },
    history: {
      title: "History",
      description: "Files you processed on this device.",
    },
    guide: {
      title: "Guide",
      description: "How to use Privy, how each tool works, and how your files are protected.",
    },
    settings: {
      title: "Settings",
      description: "Appearance, language, defaults, storage and privacy.",
    },
  },

  privacyStatus: {
    title: "Local only",
    body: "Images and PDFs are processed in your browser and are never uploaded. Privy has no server that receives your files.",
  },

  options: {
    theme: { light: "Light", dark: "Dark", system: "System" },
    imageFormat: {
      original: "Keep original format",
      jpeg: "JPG",
      png: "PNG",
      webp: "WEBP",
    },
    imageResize: {
      original: "Keep original size",
      "2560": "Max 2560 px",
      "1920": "Max 1920 px",
      "1280": "Max 1280 px",
    },
    imagePreset: {
      balanced: "Balanced",
      high: "High quality",
      smallest: "Smallest size",
    },
    pdfMode: { preserve: "Preserve content", visual: "Visual compression" },
    pdfLevel: { low: "Low", medium: "Medium", high: "High" },
    pdfDpi: {
      "72": "72 DPI (smallest)",
      "100": "100 DPI",
      "150": "150 DPI (balanced)",
      "200": "200 DPI (sharpest)",
    },
  },

  settings: {
    appearance: {
      title: "Appearance & language",
      theme: "Theme",
      language: "Interface language",
    },
    image: {
      title: "Image preferences",
      description:
        "Starting values for the Image Compressor page. You can still change them there for each batch.",
      quality: "Default quality",
      outputFormat: "Default output format",
      resize: "Default resize",
    },
    pdf: {
      title: "PDF preferences",
      description:
        "Starting values for the PDF Compressor page. You can still change them there for each batch.",
      mode: "Default compression mode",
      level: "Default compression level",
      visualDpi: "Default resolution for Visual compression",
    },
    storage: {
      title: "Storage",
      description: "Everything below is stored only in this browser.",
      history: "Processing history",
      records: (count: number) => `${count} record${count === 1 ? "" : "s"}`,
      clearHistory: "Clear history",
      confirmClearHistory: "Yes, clear history",
      preferences: "Preferences",
      preferencesHint:
        "Reset every setting, including theme and language, to its default.",
      clearPreferences: "Clear preferences",
      confirmClearPreferences: "Yes, reset preferences",
    },
    privacy: {
      title: "Privacy",
      localLabel: "Local processing.",
      local:
        "Privy runs in your browser. It has no server that receives your files, and it has no accounts or analytics.",
      memoryLabel: "Temporary memory.",
      memory:
        "Selected files stay in your browser's memory and are released when you remove them or close the tab. Image previews use temporary local links that are revoked when the file is removed.",
      storedLabel: "What is stored.",
      stored:
        "Only your settings and a history of file names, formats, sizes, the tool used and dates. File contents and previews are never stored.",
      statusLabel: "Current status.",
      status:
        "Image compression, PDF compression and the PDF Merger run in your browser and do not upload files to a server.",
    },
    about: {
      title: "About Privy",
      name: "Name",
      tagline: "Tagline",
      taglineValue: "Your files. Your privacy.",
      version: "Version",
      builtWith: "Built with",
      builtWithValue: "Next.js, React, TypeScript, Tailwind CSS",
    },
  },
};
