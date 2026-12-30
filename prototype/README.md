# Run ShareShield
Download the repository as a ZIP and extract all files. Open index.html at the repository root in a modern desktop browser. The editor loads the included fictional profile immediately. No credentials or server are needed.

If your browser blocks scripts on local files, run `python -m http.server 8000 --bind 127.0.0.1` from the repository root, then visit http://127.0.0.1:8000. Keep vendor/ with the code. The manual sample controls work even if OCR is unavailable.

## Reproduce the byte check
1. Cover all fields on the sample, verify the PNG and download it.
2. Choose Compare saved PNG and select that file. Expect an exact match.
3. Without editing the image, select Compare saved PNG again and choose a different PNG. Expect a mismatch.
4. To test a single changed byte without touching your file, run the automated tests described in the [main README](../README.md).

[Exact copy](../gallery/match.png) · [Changed copy](../gallery/different.png)
