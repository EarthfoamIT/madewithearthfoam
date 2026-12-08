// Phones (Android Chrome, mostly) can't show a PDF inside the page, so there
// brochures keep opening in a new tab.
export const canShowPdf = () => typeof navigator !== 'undefined' && navigator.pdfViewerEnabled !== false
