# @xihan-print/runtime

## 1.3.0

### Minor Changes

- 934d2e0: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.4.0`，宿主要把 XiHan.UI 一起升到 6.4.0 及以上。设计器的确认框直接显示图标，不再垫圆底；撤销撤到底、重做到头时，焦点留在工具栏的按钮上，接着按快捷键照常起作用。

### Patch Changes

- Updated dependencies [934d2e0]
  - @xihan-print/core@1.3.0

## 1.2.1

### Patch Changes

- @xihan-print/core@1.2.1

## 1.2.0

### Minor Changes

- c3fa818: **新增** 位置虚线：选中、拖动与改大小时，沿元素四边画贯穿整个画布的虚线，左边与上边的两条标出坐标。缺省打开，设置「打印」一页的「位置虚线」（键 `print.edgeLines`，即 `PRINT_SETTING_KEYS.edgeLines`）可以关掉。语言包新增 `settingsEdgeLines`、`settingsEdgeLinesHint`。
- f3cfa9a: **新增** 「字段」选项卡：字段从物料面板里拆出来，在左栏单独一页，按字段树一行一个，图标是拖上画布会生成的元素；「导入字段」也移到这一页，没有字段时写明从哪里来。面板 id 是 `PRINT_DESIGNER_PANELS.fields`，新手引导里讲字段的一步落在这一页上。语言包新增 `fieldsHelp`、`fieldsSearch`、`fieldsNoMatches`、`fieldsEmpty`。
- 63ffd2f: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.3.0`，宿主要把 XiHan.UI 一起升到 6.3.0 及以上。设计器的左、右、下三栏随之改成一栏一个面板，栏里的内容用选项卡翻页，选项卡可以拖到别的栏、调先后或浮出；属性面板的标题排在控件左边，数字、开关与颜色两条并排。以前存下的面板布局照样读入，同一栏里各面板的高度不再起作用。

### Patch Changes

- Updated dependencies [63ffd2f]
  - @xihan-print/core@1.2.0

## 1.1.0

### Minor Changes

- f71fbbf: **新增** 打印客户端 SDK（`@xihan-print/runtime/client`）支持访问密钥：`createPrintClient` 新增 `accessKey`，握手时交给客户端。客户端设了访问密钥、页面没带或带得不对时，`connect()` 以 `ACCESS_DENIED` 拒绝，不自动重连，也不退回浏览器打印；没设访问密钥的客户端照常连上。

  **新增** 设计器设置里的「本地客户端」页：「测试连接」因访问密钥不对被客户端拒绝时，连接状态显示「访问密钥不对」，不再给出下载客户端的链接。

- 69559e6: **新增** 打印客户端 SDK（`@xihan-print/runtime/client`）的打印选项与 PDF 打印：

  - 打印选项：新增 `pageSet`（只打奇数页或偶数页）、`orientation`（版面方向）、`scale`（内容放进版面的方式）、`paper`（都打到指定的纸张上）与 `tray`（纸盒），`<xh-print-preview>` 的 `print()` 同样可用；导出 PDF 只用 `pageRanges`、`pageSet` 与 `color`。`printer(name)` 给出的能力新增纸盒 `trays`，指定的纸盒不存在时任务以 `TRAY_NOT_FOUND` 失败。
  - 打印 PDF：新增 `printPdf(pdf, options)`，把现成的 PDF（`Blob`、`ArrayBuffer` 或 `Uint8Array`）交给客户端打印，按每页的尺寸匹配纸张，打印选项与 `printSheets` 相同，另可写 `docName`；PDF 超过 64 MiB 时以 `DOCUMENT_TOO_LARGE` 失败，客户端读不出这份 PDF 时以 `PDF_INVALID` 失败。客户端能力新增 `printPdf`。
  - 旧版客户端：连着的客户端是协议次版本 0 时，任务给上面的新选项取了非缺省值，或者客户端没有 `printPdf` 能力却调用了 `printPdf`，任务以 `CAPABILITY_UNSUPPORTED` 失败、不发给客户端，`details` 带 `capability`（选项名或 `printPdf`）与客户端的协议次版本 `minor`。升级打印客户端后即可使用。

- 9f69da9: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.0.1`，宿主要把 XiHan.UI 一起升到 6.0。宿主自己用到 UI 的代码按 UI 的 6.0 升级须知迁移，`npx -y @xihan-ui/cli migrate 5 6` 能改写其中大部分。设计器自身的属性、事件与模板结构不变，外观随 UI 5.5 到 6.0 有几处变化：树的展开收起、列表增删与换位有了过渡，多选的树与列表改为行首勾选框，弹层从贴着锚点的那条边放大，面板关闭钮的叉收到 12px。

### Patch Changes

- Updated dependencies [9f69da9]
  - @xihan-print/core@1.1.0

## 1.0.0

### Major Changes

- 8f67f1c: **新增** 首次发布，以原生 Web Components 交付，不绑定前端框架。

  - `@xihan-print/core`：打印模板的结构（文档、页面模板、页眉页脚及其变体、元素、表格）、单位换算与页面几何、元素类型登记表、模板校验与问题码、编辑操作与撤销重做、按数据分页排版。纯 TypeScript，不依赖 DOM。
  - `@xihan-print/runtime`：`<xh-print-preview>` 按模板与数据分页预览，调起浏览器打印；`printDocument`、`paginateDocument` 不经预览直接排版、打印，分页的每一步与打印的各个环节可经 `trace` 回调报告；与 XiHan.UI 内建语言一一对应的界面语言包（`@xihan-print/runtime/locale`）；本地打印客户端的 SDK（`@xihan-print/runtime/client`），连不上客户端时退回浏览器打印。
  - `@xihan-print/designer`：`<xh-print-designer>` 可视化设计器，包括菜单栏、物料与按 `fields` 列出的字段物料，画布上的选择、移动、缩放、对齐吸附与参考线，表格编辑，属性面板，问题列表，页面设置，设置对话框，新手引导，以及按 `draftKey` 在本机自动保存的草稿。元素种类、编辑方式、校验规则、属性编辑器、命令、面板、设置分区、导入器、物料来源与菜单栏的菜单都能经 `extensions` 登记。

### Patch Changes

- c520eb9: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^5.4.0`，宿主要把 XiHan.UI 一起升到 5.4.0 及以上。设计器的外观随 UI 变化：缺省品牌色换成偏紫的靛蓝，要保留原来的蓝色，在主题根上写 `data-brand="indigo"`；圆角、聚焦环与面板分组的箭头位置都有调整；工具栏上开着的网格、吸附与设计 / 预览切换，选中工具条上按下的文字样式与对齐钮，问题面板的筛选和属性面板、设置里的按钮组，选中项都改为实心主色、字反白。工具栏钮的提示压在下拉或菜单上面时，按空白处会一并收起；按下带提示的钮后，提示不再重新弹出。
- Updated dependencies [8f67f1c]
- Updated dependencies [c520eb9]
  - @xihan-print/core@1.0.0

## 1.0.0-rc.2

### Patch Changes

- 6ae013b: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^5.1.0`，宿主要把 XiHan.UI 一起升到 5.1.0 及以上。
- Updated dependencies [6ae013b]
  - @xihan-print/core@1.0.0-rc.2

## 1.0.0-rc.1

### Major Changes

- 5217ad8: **新增** 首次发布，以原生 Web Components 交付，不绑定前端框架。

  - `@xihan-print/core`：打印模板的结构（文档、页面模板、页眉页脚及其变体、元素、表格）、单位换算与页面几何、元素类型登记表、模板校验与问题码、编辑操作与撤销重做、按数据分页排版。纯 TypeScript，不依赖 DOM。
  - `@xihan-print/runtime`：`<xh-print-preview>` 按模板与数据分页预览，调起浏览器打印；`printDocument`、`paginateDocument` 不经预览直接排版、打印，分页的每一步与打印的各个环节可经 `trace` 回调报告；与 XiHan.UI 内建语言一一对应的界面语言包（`@xihan-print/runtime/locale`）；本地打印客户端的 SDK（`@xihan-print/runtime/client`），连不上客户端时退回浏览器打印。
  - `@xihan-print/designer`：`<xh-print-designer>` 可视化设计器，包括菜单栏、物料与按 `fields` 列出的字段物料，画布上的选择、移动、缩放、对齐吸附与参考线，表格编辑，属性面板，问题列表，页面设置，设置对话框，新手引导，以及按 `draftKey` 在本机自动保存的草稿。元素种类、编辑方式、校验规则、属性编辑器、命令、面板、设置分区、导入器、物料来源与菜单栏的菜单都能经 `extensions` 登记。

### Patch Changes

- Updated dependencies [5217ad8]
  - @xihan-print/core@1.0.0-rc.1
