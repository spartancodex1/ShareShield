# ShareShield
A student needs to prove enrollment. Their name, email and ID appear on the same screen. ShareShield lets them share only the confirmation and checks the exported PNG on their device.

**Start here** · [Open the source](index.html) · [Run the prototype](prototype/README.md) · [Watch the demo](demo-video/ShareShield-Judges.mp4) · [Test results](TESTS.md)

**Try the failure case first.** Select **Cover all**, then **Test a 1-pixel error**. A single altered pixel blocks the download. Select **Verify PNG** to check the clean copy. A passing check applies only to the regions you chose to hide.

![Student profile with three labeled masks and its export check](gallery/verified.png)

## Try it offline
Extract the ZIP and open **index.html** in a current desktop browser with JavaScript enabled. Keep the vendor folder next to the scripts. No build, account or server is required. The standalone HTML contains the same scripts and English OCR model. Select Español to use Spanish controls.

## Two mask styles
Labeled replaces every selected pixel with an opaque base, then adds diagonal lines, a lock and a generic category. The label never copies OCR text. Small selections simplify to a lock or solid fill. Solid hides the category too. Changing the style invalidates any previous verification. Keep only always uses solid navy.

## Try the sample
1. Choose **Cover all** on the fictional profile. This uses predefined sample rectangles. **Find private details** runs real text recognition separately.
2. Select **Test a 1-pixel error**. The test changes one pixel on a temporary canvas. The app refuses to download the faulty export.
3. Select **Verify PNG**. Expect 61,009 covered pixels checked. Download the file and select **Compare saved PNG** to check its exact bytes against the verified blob before editing again.
4. Reset. Choose **Keep only** and **Keep enrollment only**. Review the visible area, check the box and verify. The 850 × 77 confirmation remains visible. The other 469,150 pixels are opaque navy.
5. Paste, drop or open a fictional PNG, JPEG or WebP. Drag over private details or select Keep only to reveal just one fact. Use 1:1 for fine detail. Review any OCR suggestions, then check the visible content yourself. Use Ctrl/Cmd+Z to undo and Ctrl/Cmd+Shift+Z to redo. Escape closes the original preview. Switching modes clears the selection after confirmation.

## What gets checked
- app.js draws the export onto a fresh canvas and decodes the resulting PNG. Labeled mode compares protected pixels against a separate mask rendered on a blank canvas. Both must be fully opaque. Solid mode and Keep only check RGBA (20, 33, 58, 255). Overlaps count once. The separate review warning uses the union of rectangles. Undo, editing and replacing the file invalidate old results.
- Compare saved PNG reads a user-selected file and compares its length and every byte with the current verified export. It does not upload files. A re-encoded image may look identical and still differ. The comparison is local and temporary, not a digital signature.
- detect.js runs Tesseract in a disposable worker. Only categories and coordinates are sent back. An isolated @ in a date is insufficient for an email match. QR detection depends on browser support. The app has no analytics or cloud requests.
- The original is kept in memory for editing. Only share the verified export. Limits are 15 MB, 12 MP and 8192 px per side. Transparency is flattened over white on import. Only one frame is used.

## Limitations and tests
Coverage proves nothing about sensitive details outside chosen masks. The English model can miss, misread or overselect text, including names in other languages. Review faces, addresses, codes and background details. Some older engines or restrictive local browser settings cannot run the WebAssembly worker. Manual editing works independently. If needed serve the folder locally with python -m http.server 8000 --bind 127.0.0.1 and visit http://127.0.0.1:8000.

Use Node 20+ and run npm install, then npm test. Tests use DOM substitutes, native canvas, the bundled OCR model and real PNG encoding. They cover false email matches, repeated scans, review, undo/redo, 159 coverage comparisons, edge pixels, overlapping regions, stale results, changed files and the intentional one-pixel failure. Six external screenshot checks are summarized in TESTS.md. The gallery contains fictional data only.

Run node portable.cjs to generate ShareShield.html. To rebuild the vendor bundle from installed dependencies run node build.cjs /path/to/eng.traineddata with the English tessdata_fast model. The bundle includes tesseract.js-core 7.0.0 LSTM and English trained data. See vendor/LICENSE.txt and vendor/eng-license.txt.

## Credits
Michael S. Pagán De León · 305 CodeFest December 2026 student project. OpenAI ChatGPT assisted with concept, design, implementation, testing, demo and writing.
