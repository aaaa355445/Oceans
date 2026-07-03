---
name: DocSend autofill limits
description: What can and cannot be extracted from docsend.com/view links for report autofill.
---

# DocSend autofill limits

DocSend (`docsend.com/view/<linkId>`) intentionally blocks automated access:
- Documents with `prompt: true` (in `window.presentationConfig`) require visitor email before any content OR thumbnail is served — `/view/<id>/thumb/<n>` returns 403.
- Title/document name is NOT in the page HTML when gated. Only the sender's name + company (`.contact-card_name`, `.contact-card_description`) and page count (count of `thumb/N` links) are reliably scrapable.
- **How to apply:** for DocSend, autofill the author from the sender company and tell the user to upload the PDF directly for the cover thumbnail + full metadata. Don't expect title/thumbnail from the URL alone.
