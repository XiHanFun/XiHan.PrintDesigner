---
'@xihan-print/designer': patch
---

**修复** 新手引导的自动开始：宿主在设计器显示出来之前用 `startTour()` 开始的引导，显示出来后接着走，不再从头开始；从藏着到显示出来、引导自动开始时，页面不再报 `ResizeObserver loop completed with undelivered notifications`。
