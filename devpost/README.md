# Inspiration
While registering for my first hackathon, I kept sharing screenshots to ask for help. A single confirmation could sit inches away from my email or student ID. I wanted to answer one question before sending a screenshot: what does the other person actually need to see?

# What it does
ShareShield lets you reveal just the enrollment confirmation or cover individual details. It reads text locally and suggests regions to hide. You can compare the saved file byte for byte with the verified export, adjust coverage manually and use the editor in English or Spanish. A built-in experiment shows why checking the finished file matters.

# How I built it
The editor uses JavaScript, Canvas and an English Tesseract OCR model running in a WebAssembly worker. It creates an opaque mask, exports a new PNG, decodes it and checks each protected pixel. A successful download uses the exact bytes that passed the check.

# Challenges I ran into
Overlapping rectangles could count the same pixel twice. A coverage map solves that problem and also lets the user reverse the selection. Another challenge was keeping an older verification result from approving a new edit. Each edit invalidates pending checks.

# Accomplishments
On a fictional 990 × 540 profile, the automated test preserved the 850 × 77 enrollment confirmation and verified all 469,150 pixels outside it. A deliberate one-pixel error blocked the download. A separate test caught a single changed byte in a saved copy. The offline OCR test also located the sample email and student ID.

# What I learned
A file can pass every pixel check and still reveal a detail someone forgot to mark. That is why the editor offers a mode where you choose only what to share.

# What's next
Test with students using different devices, expand Spanish text recognition and add keyboard controls for drawing precise masks.

# Tools and disclosure
HTML, CSS, JavaScript, Canvas, Web Workers, Tesseract, WebAssembly, Node.js. OpenAI ChatGPT assisted with the concept, code, tests, branding, demo visuals and writing. The example uses fictional data.


## A test worth trying
Switch between the labeled and solid masks. The labeled design is generated without reading the original pixels. The test suite replaces the entire email area with bright magenta and verifies that the exported region is identical. Then try the one-pixel fault to see a download get blocked.
