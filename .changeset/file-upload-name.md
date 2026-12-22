---
'@lily-ui/react': patch
'@lily-ui/vue': patch
'@lily-ui/web-components': patch
---

The button of FileUpload is named by all of its visible text, including the `hint`, so voice control can find it in a FormField. The hint is no longer read twice.
