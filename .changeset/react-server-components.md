---
'@lily-ui/react': minor
---

Support the Next.js App Router. Modules that need the client declare `'use client'`, so components can be imported from Server Components. `DropdownItem`, `DropdownDivider`, `ContextMenuItem` and `ContextMenuDivider` are exported by name, because Server Components can't use `Dropdown.Item`.
