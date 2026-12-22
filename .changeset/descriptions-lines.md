---
'@lily-ui/css': patch
---

Descriptions: draw the lines and the vertical layout correctly.

- With `bordered`, the line between rows crosses the whole row instead of only the terms. The last pair takes the rest of its row.
- With `layout="vertical"` and two or three columns, each detail is below its term. They used to be spread over the columns.
- The vertical layout also shows one pair per row on phones, as the horizontal one does.
