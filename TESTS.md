# Verification notes

| Check | Observed |
|---|---|
| Two Devpost pages, one masked Devpost view | Zero text suggestions in all three |
| Student profile, visible | Name, email, student ID |
| Student profile, name covered | Email and student ID |
| Student profile, fully masked | Zero text suggestions |
| Three preset masks | 61,009 unique pixels verified |
| Reveal only the enrollment | 469,150 pixels verified, enrollment preserved |
| Temporary white pixel | One mismatch, no download |
| Saved bytes | Exact match accepted, one changed byte and different file size rejected |

The six WebP captures are private and excluded from this package. Their checks used the bundled OCR worker code in Node. A separate Qt WebEngine run opened the standalone file, exercised sample shortcuts, one-pixel failure, verification, keep mode, review and Spanish controls. This older engine could not run the OCR dependency. Edge and physical mobile devices were not tested. Gallery images are captured UI states, not OCR accuracy evidence.


A regression check replaces the original email area with magenta, exports again, and checks that every covered pixel is identical between the two PNGs. It also checks full opacity, solid mode, invalidation on style change and Spanish text. The six OCR captures above were tested in 3.0. The recognition module is unchanged.
