来源：https://print.docs.xihanfun.com/changelog

# 更新日志

只记录使用者能感知的变更，按 **新增 / 调整 / 优化 / 修复 / 移除** 排列，要动手的事写在各版的「升级须知」里。`@xihan-print/core`、`@xihan-print/runtime`、`@xihan-print/designer` 总是同一个版本号一起发布，逐包的完整记录见仓库里各包的 `CHANGELOG.md`。打印客户端与它们同号，改动写在同一版里，条目以「打印客户端」开头。

## v1.3.0（2027-01-02）

跟上 XiHan.UI 6.4.0，确认框的图标换成新样式。

::: warning 升级须知
- `@xihan-ui/*` 的 peer 范围改为 `^6.4.0`，宿主要把 XiHan.UI 一起升到 6.4.0 及以上
:::

- **调整** 设计器的确认框直接显示图标，不再垫圆底
- **修复** 设计器点工具栏把撤销撤到底、重做到头后，焦点丢到页面上，快捷键不起作用

## v1.2.1（2026-12-22）

- **修复** 设计器显示出来之前用 `startTour()` 开始的新手引导，显示出来后从头重来（见[新手引导](./guide/designer#新手引导)）
- **修复** 设计器从藏着到显示出来、自动开始新手引导时，页面报 `ResizeObserver loop` 错误

## v1.2.0（2026-12-21）

面板改成选项卡，排版更紧凑，选中与拖动时有贯穿画布的位置虚线；打印客户端开始支持 macOS 与 Linux。

::: warning 升级须知
- `@xihan-ui/*` 的 peer 范围改为 `^6.3.0`，宿主要把 XiHan.UI 一起升到 6.3.0 及以上
- 存下的面板布局照样读入，但左右两栏不再能单独收起某一块，同一栏里各面板的高度不再起作用
:::

- **新增** 位置虚线：选中、拖动与改大小时沿元素四边贯穿画布，左、上两条标出坐标，可在设置里关掉（见[画布操作](./guide/designer#画布操作)）
- **新增** 「字段」选项卡：字段从物料面板里拆出来，按字段树一行一个，「导入字段」也在这一页（见[字段](./guide/designer#字段)）
- **新增** 打印客户端：支持 macOS 与 Linux，Windows 另有自带 WebView2 运行时的离线安装包（见[安装](./guide/client#安装)）
- **新增** 打印客户端：主窗口，查看打印机与授权过的网站，改设置，导出诊断包
- **新增** 打印客户端：可以改本机端口、设访问密钥（见[安全模型](./guide/client#安全模型)）
- **新增** 打印客户端：支持奇偶页、纸张、方向、缩放与纸盒，以及打印现成的 PDF（见[在页面里连接](./guide/client#在页面里连接)）
- **调整** 设计器左、右、下三栏各一个面板，内容用选项卡翻页，选项卡可以拖到别的栏、调先后或浮出（见[面板布局](./guide/designer#面板布局)）
- **调整** 属性面板排得更紧：标题排在控件左边，数字、开关与颜色两条并排；位置与宽高各占一行，边框并成两行，表格的单元格样式各成一组

## v1.1.0（2026-12-01）

::: warning 升级须知
- `@xihan-ui/*` 的 peer 范围改为 `^6.0.1`，宿主要把 XiHan.UI 一起升到 6.0；自己用到 UI 的代码先运行 `npx -y @xihan-ui/cli migrate 5 6`，没改到的按 [UI 6.0 的升级须知](https://ui.docs.xihanfun.com/changelog#v6-0-0-2026-12-01)处理
:::

- **新增** `createPrintClient` 的 `accessKey`：连接打印客户端时带上访问密钥，不对时以 `ACCESS_DENIED` 拒绝（见[在页面里连接](./guide/client#在页面里连接)）
- **新增** 交给打印客户端的选项：奇偶页 `pageSet`、方向 `orientation`、缩放 `scale`、纸张 `paper`、纸盒 `tray`（见[打印选项](./reference/client#clientprintoptions)）
- **新增** `printPdf()`：把现成的 PDF 交给打印客户端打印（见[PDF 打印](./guide/client#pdf-打印)）
- **新增** 连着的打印客户端不支持上面的选项或 `printPdf()` 时，任务以 `CAPABILITY_UNSUPPORTED` 失败，不发给客户端
- **新增** 设计器设置的「本地客户端」页：访问密钥被拒绝时，连接状态显示「访问密钥不对」
- **调整** 外观随 XiHan.UI 6.0 变化：树展开收起、列表增删换位有了过渡，多选树与列表改为行首勾选框，弹层从锚点一侧放大，面板关闭钮的叉缩到 12px

## v1.0.0（2026-11-08）

首个正式版，以原生 Web Components 交付，不绑定前端框架，需要 XiHan.UI 5.4.0 及以上。模板是纯 JSON，按数据分页预览、在浏览器里打印，也可以经本地打印客户端静默打印。

- **新增** `@xihan-print/core`：模板结构、校验、撤销重做与按数据分页排版，纯 TypeScript，不依赖 DOM（见[模板结构](./guide/template)）
- **新增** `@xihan-print/runtime`：`<xh-print-preview>` 分页预览并调起浏览器打印，`printDocument` 不经界面直接打印（见[运行时](./guide/runtime)）
- **新增** `@xihan-print/runtime/client`：打印客户端的 SDK，连不上客户端时退回浏览器打印（见[打印客户端 SDK](./reference/client)）
- **新增** `@xihan-print/designer`：`<xh-print-designer>` 可视化设计器，元素种类、属性编辑器、命令与面板可以扩展（见[设计器](./guide/designer)）
- **新增** 界面语言包：与 XiHan.UI 内建语言一一对应（见[语言包](./guide/designer#语言包)）
- **新增** 打印客户端：Windows 托盘程序，网页经它静默打印到指定打印机、发送原始指令、导出 PDF，按来源授权（见[打印客户端](./guide/client)）
