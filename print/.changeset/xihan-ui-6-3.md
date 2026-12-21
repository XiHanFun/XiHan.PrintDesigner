---
'@xihan-print/core': minor
'@xihan-print/runtime': minor
'@xihan-print/designer': minor
---

**调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.3.0`，宿主要把 XiHan.UI 一起升到 6.3.0 及以上。设计器的左、右、下三栏随之改成一栏一个面板，栏里的内容用选项卡翻页，选项卡可以拖到别的栏、调先后或浮出；属性面板的标题排在控件左边，数字、开关与颜色两条并排。以前存下的面板布局照样读入，同一栏里各面板的高度不再起作用。
