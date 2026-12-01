来源：https://print.docs.xihanfun.com/guide/client

# 打印客户端

浏览器出于安全考虑，打印都要经过打印对话框，网页不能自己选打印机、也不能把原始指令发给小票机或标签机。本地打印客户端补上这一块：它是 Windows、macOS 与 Linux 上带主窗口的桌面程序，业务页面经 `@xihan-print/runtime/client` 连上它，就能不弹对话框直接打到指定的打印机、写原始指令、导出 PDF。浏览器 SDK 的完整接口见[打印客户端 SDK](../reference/client)。

| 能力 | 说明 |
| --- | --- |
| 静默打印 | 打到指定的打印机，可设份数、逐份、单双面、彩色或灰度、页码范围与奇偶页，可指定纸张、纸盒、版面方向与缩放方式；Windows 上也可以弹出系统的打印对话框 |
| PDF 打印 | 把浏览器拿到的 PDF 直接打到指定的打印机，每页按自己的尺寸匹配打印机的纸张 |
| 原始指令 | 把 ESC/POS、ZPL、TSPL 等指令原样写给打印机 |
| 导出 PDF | 纸张尺寸不同的输出页导出成一份 PDF，每页保持自己的尺寸 |
| 打印机列表 | 名称、是否默认、状态（就绪、暂停、脱机、缺纸、卡纸等），单台打印机可查纸张、纸盒、双面、彩色与最大份数 |

## 安全模型

- 只监听本机的 `127.0.0.1`，不接受其它电脑的连接。端口缺省为 17620，被占用时依次试 17621 到 17623；可以在主窗口的设置里或用策略改成固定的端口，改了以后页面连接时要写上同一个端口，见[在页面里连接](#在页面里连接)。
- 可以设访问密钥：设了以后，页面连接时要带上同样的密钥，没带或带得不对时连接以 `ACCESS_DENIED` 被拒绝，不会弹出授权窗口。密钥在主窗口的设置里生成或填写，也可以由策略下发。
- 按网站授权：每个网站（协议、主机与端口都相同才算同一个）第一次连接时，客户端询问用户一次。只接受 http 与 https 的网站。
- 打印任务在一个不跑页面脚本、不联网的渲染页里渲染：Windows 上是 WebView2，macOS 与 Linux 上是系统的 WebKit。文档用到的图片与字体由浏览器取好后随任务带去，渲染时访问任何别的地址都会被拦下。
- 原始指令只能发给装在系统里的打印机（Windows 的打印机，macOS 与 Linux 的 CUPS 打印机），不能直连局域网里的 IP 与端口。

## 安装

安装包在仓库的 [Release 页面](https://github.com/XiHanFun/XiHan.PrintDesigner/releases)发布。客户端与 `@xihan-print/*` 版本相同，每次发版一起发布；两边靠连接时商定的协议版本保持兼容。

| 平台 | 安装包 | 要求 |
| --- | --- | --- |
| Windows 10 及以上 | `XiHanPrint-<版本>-x64-setup.exe`、`XiHanPrint-<版本>-arm64-setup.exe` | WebView2 运行时：Windows 11 自带；没有时安装包调起微软的 WebView2 安装程序（要能联网） |
| Windows 10 及以上（离线） | `XiHanPrint-<版本>-x64-offline-setup.exe`、`XiHanPrint-<版本>-arm64-offline-setup.exe` | 安装包里自带 WebView2 固定版运行时，装的时候不联网 |
| macOS 11 及以上 | `XiHanPrint-<版本>-macos-arm64.dmg`、`XiHanPrint-<版本>-macos-x64.dmg` | 系统自带的 WebKit 与 CUPS |
| Linux x64 | `XiHanPrint-<版本>-linux-x64.deb`、`.rpm`、`.AppImage` | WebKitGTK 4.1 与 CUPS（deb、rpm 装时自动带上） |

Windows：

- 按当前用户安装到 `%LocalAppData%\Programs\XiHanFun\PrintClient`，不需要管理员权限。
- 安装向导按系统界面语言显示简体中文或英文。附加任务里可以选开机时自动启动；装好后在开始菜单里有「曦寒打印客户端」。
- 装新版本时直接运行新的安装包：旧进程先退出，开机自启的设置与授权过的网站都保留。
- 在 Windows 的「应用」里卸载。卸载时询问是否一起删除设置、来源名单与日志；管理员下发的策略文件不删。

Windows 的离线安装包给不能联网、也没装 WebView2 运行时的电脑用：

- 安装包约 300 MB，把 WebView2 固定版运行时装进 `%LocalAppData%\Programs\XiHanFun\PrintClient\WebView2`，同样按当前用户安装、不要管理员权限；不检查也不安装系统的 WebView2 运行时，电脑上已有的不受影响。在 Windows 10 上，安装包给这个目录授予「所有应用程序包」与「所有受限应用程序包」读取与执行权限，渲染进程才起得来；授权失败时会提示。
- 主窗口与渲染页都用自带的运行时，概览里的渲染引擎标着「固定版」；已经设了环境变量 `WEBVIEW2_BROWSER_EXECUTABLE_FOLDER` 时以环境变量为准。
- 自带的运行时不随系统更新，跟着客户端的新版一起更新。离线安装的客户端检查新版时只取离线安装包，每次更新要下载整个离线安装包。
- 两种安装包可以互相覆盖安装，设置与授权过的网站都保留：装在线安装包时删掉自带的运行时，改用系统的 WebView2 运行时；装离线安装包时换成它带的运行时。运行时的文件 15 秒内仍被占用时安装中止并提示。卸载时一并删掉自带的运行时。
- 自带的运行时不能从网络位置或 UNC 路径运行，客户端要装在本机磁盘上。

macOS 把 `.dmg` 里的应用拖进「应用程序」；Linux 用系统的包管理器装 `.deb` 或 `.rpm`，或给 `.AppImage` 加上执行权限直接运行。开机自启在客户端的设置里打开。

从开始菜单、启动台或应用列表打开客户端时显示主窗口，已在运行时再打开会把它的主窗口带到前台；开机自启时在后台启动，不弹窗口，启动遇到问题时才打开。关掉主窗口后客户端在后台继续运行、照常接收打印任务，点托盘（macOS 是菜单栏）里的图标或再次打开客户端都能回到主窗口，macOS 上点程序坞里的图标也可以；完全退出用托盘菜单里的「退出」。主窗口里有：

| 页 | 内容 |
| --- | --- |
| 概览 | 版本、渲染引擎、监听的地址与协议；启动时遇到的问题（如没有渲染引擎、端口都被占用）也写在这里 |
| 打印机 | 本机打印机与状态，给选中的打印机打一页自检页 |
| 网站 | 允许与拒绝的网站名单（可删除，策略里的网站不能删） |
| 设置 | 开机自启、检查新版本、日志级别，打开日志目录，立即检查更新；网页连接用的本机端口与访问密钥（策略设定了的只读） |
| 诊断 | 版本、渲染引擎、端口、策略、来源名单与最近的任务，可复制与导出诊断包 |
| 关于 | 设置、日志与策略文件的位置 |

托盘的右键菜单里有：首行的版本与监听端口，打开主窗口、诊断信息、打开日志目录、导出诊断包、测试打印、检查更新（策略关闭检查更新时不显示，发现新版后换成「安装新版本」）、开机自启与退出。

- 日志按天滚动，保留 14 天；只记任务的来源、打印机、页数、耗时与错误，不记文档内容与原始指令。位置：Windows 在 `%LocalAppData%\XiHanFun\PrintClient\logs`，macOS 在 `~/Library/Logs/XiHanFun/PrintClient`，Linux 在 `~/.local/state/xihanfun/print-client/logs`。
- 诊断包把诊断信息、日志、设置与策略文件打成 zip，形如令牌的值会打码。

## 首次授权

网站第一次连接时，客户端在桌面上弹出授权窗口，写明是哪个网站、它将能不弹对话框直接打印：

- **允许**：记进允许名单，以后不再询问。
- **仅这次**：只放行这一次连接。
- **拒绝**：这次不放行；勾上「拒绝时不再询问这个网站」则记进拒绝名单。
- 60 秒内没人处理，当作这次不允许。

页面这边会收到 `consentpending` 事件，可以提示用户去点「允许」；被拒绝或超时时，连接以 `CONSENT_DENIED` 或 `CONSENT_TIMEOUT` 失败。名单在主窗口的「网站」页里查看和删除。

## 在页面里连接

整个页面创建一个连接即可，创建时不连，第一次用到时才连：

```ts
import type { XhPrintPreview } from '@xihan-print/runtime'
import type { PrintClientJob, PrinterInfo } from '@xihan-print/runtime/client'
import { createPrintClient, PrintClientError, printWithFallback } from '@xihan-print/runtime/client'
import { data, schema } from '../templates/delivery'

// 整个页面共用一个连接；创建时不连，第一次用到时才连
export const client = createPrintClient()

export function watchConsent(notify: (message: string) => void): () => void {
  // 网站第一次连接时，客户端在桌面上弹出授权窗口
  return client.on('consentpending', ({ origin }) => notify(`请在打印客户端弹出的窗口里允许 ${origin}`))
}
```

客户端在设置里改了端口、设了访问密钥时，创建连接时用 `ports` 写上同一个端口、用 `accessKey` 带上同样的密钥。密钥不对时连接以 `ACCESS_DENIED` 失败（`details.reason` 为 `missing` 或 `mismatch`），不再重连，也不退回浏览器打印：

```ts
// 客户端改了端口、设了访问密钥时，连接写上同一个端口、带上同样的密钥；密钥不对时连接以 ACCESS_DENIED 失败
export const lockedClient = createPrintClient({ ports: [18000], accessKey: 'k3y-for-erp-2026' })
```

改了端口立即生效：客户端先在新端口上开始监听，再停掉旧端口，已经连着的页面不断开；新端口用不了时保持原来的端口并提示原因。改了访问密钥同样立即生效，已经连着的页面不断开，之后的连接（包括断线重连）按新密钥核对。

最常用的写法是 `printWithFallback`：交给客户端静默打印，等它交给系统的打印队列；只有连不上客户端（没装、没运行，或协议版本不对）时退回浏览器的打印对话框。打印机出错、网站没被允许这类错误照常抛出，不退回，免得用户以为已经静默打出来了：

```ts
export async function printDelivery(notify: (message: string) => void): Promise<void> {
  try {
    const outcome = await printWithFallback(client, schema, data, { printer: '仓库打印机', copies: 2, title: '送货单' })
    notify(outcome.via === 'client' ? `已交给打印机，共 ${outcome.sheets} 页` : '没有连上打印客户端，已改用浏览器打印')
  }
  catch (error) {
    if (!(error instanceof PrintClientError))
      throw error
    switch (error.code) {
      case 'LOCAL_NETWORK_DENIED':
        notify('浏览器拦下了到本机打印客户端的连接，请在网站设置里允许访问本机应用')
        break
      case 'CONSENT_DENIED':
      case 'CONSENT_TIMEOUT':
        notify('打印客户端没有允许这个网站打印')
        break
      case 'PRINTER_NOT_FOUND':
        notify(`找不到打印机 ${String(error.details.printer)}`)
        break
      default:
        notify(`打印失败：${error.code}`)
    }
  }
}
```

打印选项：

| 选项 | 说明 |
| --- | --- |
| `printer` | 打印机名称，缺省为默认打印机 |
| `copies`、`collate` | 份数（1 到 999）与是否逐份打印 |
| `duplex` | `simplex` 单面、`long-edge` 长边翻页、`short-edge` 短边翻页 |
| `color` | `color` 彩色、`grayscale` 灰度 |
| `pageRanges` | 页码范围，如 `1-3,5` |
| `pageSet` | `all` 全部（缺省）、`odd` 只打奇数页、`even` 只打偶数页；在 `pageRanges` 选中的页里按全文页码挑，如 `pageRanges: '2-5'` 加 `odd` 打第 3、5 页 |
| `paper` | 纸张名，取 `client.printer(name)` 给出的 `capabilities.papers` 里的 `name`，不分大小写；给了以后每组都打到这种纸上，见下文 |
| `orientation` | 版面方向：`auto` 按每组内容的宽高定（缺省），`portrait` 竖放，`landscape` 横放；内容本身不旋转 |
| `scale` | 内容怎么放进版面：`shrink` 比版面大时等比缩小、否则原大居中（缺省），`none` 原大居中、放不下的部分裁掉，`fit` 等比放大或缩小到正好放进版面 |
| `tray` | 纸盒名，取 `capabilities.trays` 里的 `name`，不分大小写；缺省用驱动的缺省纸盒，打印机没有这个纸盒时以 `TRAY_NOT_FOUND` 失败 |
| `dialog` | 为 `true` 时弹出系统的打印对话框，用户选定后再打；只在 Windows 上可用，macOS 与 Linux 上以 `CAPABILITY_UNSUPPORTED` 失败 |
| `timeoutMs` | 交给打印队列的期限 |
| `fitToNearestPaper` | 为 `true` 时，打印机没有某组纸张就改用最接近的纸张，见下文；缺省 `false`；给了 `paper` 时不起作用 |

```ts
export function printOddPagesOntoA4(): PrintClientJob {
  // 只打奇数页，每组都打到 A4 上并横放，比 A4 大的内容等比缩小
  return client.printDocument(schema, data, { pageSet: 'odd', paper: 'A4', orientation: 'landscape' })
}
```

协议次版本为 0 的客户端不认识 `pageSet`、`orientation`、`scale`、`paper`、`tray`，会照缺省打印，所以 SDK 在发出任务之前先看连上的客户端支不支持：不支持时任务以 `CAPABILITY_UNSUPPORTED` 失败，`details` 写着是哪一项（`capability`）与客户端的协议次版本（`minor`），不会悄悄按缺省打出来。这几项取缺省值时照常发出。导出 PDF 只用 `pageRanges`、`pageSet` 与 `color`。

### 纸张怎么定

不给 `paper` 时，纸张取自模板：

- 每张页面模板的纸张就是它排出的输出页的尺寸。客户端把输出页按纸张尺寸分组，每组一个打印作业，按输出页的顺序依次送出。模板里换了纸张，打印跟着换；一份模板里混用几种纸张，也是一次交给客户端。
- 弹出系统打印对话框（`dialog: true`）时，采用对话框里选的打印机、份数、逐份、单双面、彩色与页码范围；纸张、纸盒、方向与缩放仍按打印选项，在打印机首选项里改它们不起作用。
- 送出之前，客户端按打印机的纸张能力逐组核对：驱动报的纸张里有这组的尺寸（宽高各差 1 mm 以内，横放竖放都算），或者驱动接受这个尺寸，才照这组的纸张送出；横向的输出页可以用竖放的同尺寸纸张横过来打。核对时照送出时的设置问驱动会留下哪种纸，驱动会悄悄换成别的纸的，按对不上处理。
- 有一组对不上，整个任务以 `PAPER_UNSUPPORTED` 失败，一张都不打。`details` 带打印机名（`printer`）、第一个对不上的分组序号（`group`，从 0 起）与它的宽高（`widthMm`、`heightMm`），以及打印机报的全部纸张（`papers`，形状同 `PaperInfo`）。
- 宿主愿意放宽时，打印选项给 `fitToNearestPaper: true`：对不上的组改用最接近的纸张。横竖两种放法都算，放得下原大内容的纸取面积最小的一种，都放不下时取缩得最少的一种；内容比纸大的等比缩小到放得下，比纸小的原大居中。任务照常完成，`status.warnings` 里每个换了纸的组带一条 `PAPER_FITTED`，`details` 写着换成的纸张（`paper`）、是否横放（`landscape`）与缩放倍数（`scale`）。
- 驱动不报纸张能力，或者读不出驱动会留下哪种纸时，不拦，照模板的尺寸送出，`status.warnings` 里带 `PAPER_UNCHECKED`。
- 给了 `paper` 时，每组都打到这种纸上，不再按各组的尺寸核对：版面按 `orientation` 放（`auto` 时与内容同向），内容按 `scale` 放进版面并居中。打印机没有这种纸，或者驱动会把它换成别的纸时，以 `PAPER_UNSUPPORTED` 失败，`details` 带要的纸张（`paper`）与打印机报的全部纸张（`papers`）。
- 给了 `orientation` 的 `portrait` 或 `landscape`、而这组内容是另一个方向时，用同一种纸换个方向放，内容按 `scale` 放进版面。
- 版面与内容一样大时（宽高各差 1 mm 以内）三种 `scale` 都按原大打。版面与内容不一样大时，任务照常完成，`status.warnings` 里每个这样的组带一条 `PAPER_FITTED`，`details` 写着纸张（`paper`，驱动报过时）、版面宽高（`pageWidthMm`、`pageHeightMm`）、是否横放（`landscape`）与缩放倍数（`scale`）。macOS 与 Linux 上缩放由 CUPS 按打印机的可打印区域做，四周可能比 Windows 多出页边距。
- 需要提前提示时，用 `client.printer(name)` 查这台打印机的纸张列表（`capabilities.papers`）与纸盒列表（`capabilities.trays`）。
- 原始指令的纸张由指令自己决定（如 ZPL 的 `^PW`、`^LL`，TSPL 的 `SIZE`），客户端原样下发，不涉及纸张。

要看任务进度或取消任务时，直接用 `printDocument`，它立即返回一个任务：

```ts
export async function printToDefault(onStatus: (text: string) => void): Promise<PrinterInfo | undefined> {
  const printers = await client.printers()
  const target = printers.find(item => item.isDefault)
  const job: PrintClientJob = client.printDocument(schema, data, { printer: target?.name, duplex: 'long-edge', pageRanges: '1' })
  job.onStatus((status) => {
    onStatus(status.position === undefined ? status.state : `${status.state}，前面还有 ${status.position} 个任务`)
  })
  // completed 时兑现，表示已交给系统的打印队列；failed 与 cancelled 时以错误拒绝
  await job.done
  return target
}
```

任务状态依次是 `queued`、`started`，最后是 `completed`、`failed` 或 `cancelled`。`completed` 表示已经交给系统的打印队列，不等于纸已经打出来；照常完成、但有宿主应当知道的情况（如换了纸、没能核对纸张）时，状态里带 `warnings`。断线后 SDK 自动重连并认回自己的任务，客户端里的任务不受影响。

预览元素与设计器有一个 `printClient` 属性，给了以后它们的打印也先交给客户端：

```ts
export function usePrintClient(preview: XhPrintPreview): void {
  // preview.print() 先交给客户端，连不上时才调起浏览器的打印对话框
  preview.printClient = client
}
```

给了 `printClient` 的设计器，设置对话框里多出打印方式一项与「本地客户端」一页：用户可以改用浏览器打印，也可以测试连接，见[设计器的设置](./designer#设置)。

## 原始指令

`printRaw` 把字节原样写给打印机，适合小票机、标签机这类有自己指令集的打印机。指令由业务方自己拼，客户端不做任何解释：

```ts
export function printReceipt(): PrintClientJob {
  const bytes = new Uint8Array([
    0x1B,
    0x40, // ESC @ 初始化
    ...new TextEncoder().encode('ORDER 20261017-001\n\n\n'),
    0x1D,
    0x56,
    0x00, // GS V 0 切纸
  ])
  return client.printRaw('小票打印机', bytes, { docName: '小票' })
}
```

- 打印机要装在系统里：Windows 上用「Generic / Text Only」或厂商驱动都可以，端口可以是 USB、并口或网络端口；macOS 与 Linux 上是 CUPS 打印机，指令以原始数据（`application/vnd.cups-raw`）下发，队列要接受原始数据。
- 传字符串时按 UTF-8 编码；打印机要 GBK 等编码时，先自己转成字节。

## PDF 打印

`printPdf` 把浏览器拿到的 PDF（`Blob`、`ArrayBuffer` 或 `Uint8Array`）直接打到打印机，适合电子发票、对账单这类已经是 PDF 的文件。它立即返回一个任务，状态与 `printDocument` 的一样：

```ts
export async function printInvoice(file: Blob): Promise<void> {
  // 浏览器拿到的 PDF 直接交给客户端，每页按自己的尺寸匹配打印机的纸张；从 2 号纸盒进纸，内容放大或缩小到正好放满纸张
  const job = client.printPdf(file, { printer: '财务打印机', docName: '电子发票', tray: '纸盒 2', scale: 'fit' })
  await job.done
}
```

- 客户端读出每页的尺寸（取 CropBox 与 MediaBox 的交集，按 Rotate 转向、乘 UserUnit），相邻同尺寸的页并成一组，之后照[纸张怎么定](#纸张怎么定)逐组核对纸张：每页按自己的尺寸匹配打印机的纸张，`fitToNearestPaper`、`paper`、`orientation`、`scale`、`tray` 都照样起作用。页码范围与奇偶页按 PDF 的页码。
- 份数、逐份、单双面、彩色与 `dialog` 照打印选项；`docName` 是打印队列里显示的文档名，缺省为任务标识，分了几组时后面带「（1/2）」这样的序号。
- PDF 不超过 64 MiB，超了 SDK 在发出之前就以 `DOCUMENT_TOO_LARGE` 失败。
- 读不出 PDF 时以 `PDF_INVALID` 失败，`details.reason` 写着原因：`not-pdf`（不是 PDF）、`damaged`（结构损坏）、`encrypted`（加了密，页面又在加密的对象流里）、`unsupported`（用了读不了的压缩方式）。加了密、但页面没在对象流里的 PDF 照常能打。
- 协议次版本为 0 的客户端没有这项能力，这时任务以 `CAPABILITY_UNSUPPORTED` 失败（`details.capability` 为 `printPdf`）。
- macOS 与 Linux 上，PDF 原样交给 CUPS，每组一个作业，用页码范围指定这组的页。Windows 上用系统的 Windows.Data.Pdf 载入，经 Direct2D 写成 XPS 打印作业交给打印队列，打印队列里是矢量内容；每组一个作业。

## 导出 PDF

`exportPdf` 在客户端里把模板排成一份 PDF，纸张尺寸不同的输出页各自保持尺寸，结果是一个 Blob：

```ts
export async function downloadPdf(): Promise<void> {
  const pdf = await client.exportPdf(schema, data)
  const url = URL.createObjectURL(pdf)
  const link = document.createElement('a')
  link.href = url
  link.download = '送货单.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
```

## 打印是怎么完成的

1. 浏览器里照常分页，把输出页渲染成一份独立的 HTML。
2. 取来输出页用到的图片、背景图与模板字体族的 `@font-face`，地址改写成任务里的资源，随任务一起交给客户端。跨源的图片与字体文件要服务器允许 CORS，取不到时任务以 `RESOURCE_BLOCKED` 失败，不会悄悄少画。资源合计不超过 64 MiB。
3. 客户端在不跑页面脚本、不联网的渲染页里载入这份文档，等字体与图片就绪。
4. 按纸张尺寸分组，先逐组核对打印机的纸张，再每组一个打印作业，依次交给系统的打印队列；页码范围与奇偶页按全文页码换算到各组，没有选中页的组不核对。Windows 上由 WebView2 直接交给打印队列，指定了纸盒、或 `scale` 为 `none`、`fit` 时先把这组的选中页导出成 PDF，再照 [PDF 打印](#pdf-打印)的做法下发；macOS 与 Linux 上先把这组的选中页渲染成 PDF，再经 CUPS 下发。

几点限制：

- 纸张尺寸不同的模板打多份时，是第一组打完全部份数再打第二组。
- 页面里读不到内容的跨源样式表会按 CORS 再取一次，仍取不到就跳过，里面声明的字体不会随任务带去。
- 分页在浏览器里做，渲染在客户端里做。Windows 的 WebView2 与 Chrome、Edge 同为 Chromium，同一台电脑上排出来的折行一致；macOS 与 Linux 的客户端用 WebKit 渲染，在 Chromium 或 Firefox 里分页、交给这两个平台的客户端打印时，个别元素框里的折行可能不同。

## 企业部署

### 网站要用 HTTPS

Chrome 与 Edge 从 147 版起，公网或局域网里的网页连接本机的 `127.0.0.1` 之前，要先过浏览器自己的「本机应用」权限（`loopback-network`），每个网站询问一次。这个权限只有安全上下文能请求，所以：

- 业务系统要用 HTTPS 提供，`http://localhost` 除外。用 http 提供的局域网系统连不上本机客户端，浏览器也不会弹出询问。
- 连接被浏览器拦下时，SDK 报 `LOCAL_NETWORK_DENIED`，与「没装客户端」的 `CLIENT_UNAVAILABLE` 分开，宿主可以据此提示用户去网站设置里允许，而不是去安装客户端。
- 只有能确认连接是被浏览器拦下时才报 `LOCAL_NETWORK_DENIED`：页面不在本机回环地址上（`localhost` 及其子域、`127.0.0.0/8`、`[::1]`），所有端口都在建连期限（`connectTimeoutMs`）内失败，并且这个权限被拒或页面不是安全上下文。页面本身在本机回环地址上时这个权限不起作用；被拦下的连接会立即失败，有端口到期限还没有结果就说明连接没被拦。这两种情形连不上都报 `CLIENT_UNAVAILABLE`。
- `CLIENT_UNAVAILABLE` 的 `details` 带探测过的端口（`ports`）与浏览器报的这个权限的状态（`permission`：`granted`、`prompt` 或 `denied`，浏览器不认识这个权限时不带），宿主可以按它补一句提示。
- 企业环境可以用 Chrome 的策略 `LocalNetworkAccessAllowedForUrls` 预先放行业务系统的地址，免得每台电脑第一次使用时各弹一次。

页面嵌在 iframe 里时，每一层 iframe 的 `allow` 都要写上 `loopback-network`：

```html
<iframe src="https://erp.example.com/print" allow="loopback-network"></iframe>
```

### 客户端策略

管理员可以放一份策略，优先于用户的设置：Windows 在 `%ProgramData%\XiHanFun\PrintClient\policy.json`，macOS 在 `/Library/Application Support/XiHanFun/PrintClient/policy.json`，Linux 在 `/etc/xihanfun/print-client/policy.json`。文件允许注释与末尾逗号：

```jsonc
{
  // 预先放行的网站，不弹授权窗口
  "allowedOrigins": ["https://erp.example.com"],
  // 为 false 时不认识的网站一律不放行，只认上面的名单与用户允许过的网站
  "promptForUnknownOrigins": false,
  // 固定监听的端口；SDK 的 ports 选项要与它一致
  "ports": [17620],
  // 访问密钥：8–128 个可打印 ASCII 字符，不含空格；SDK 的 accessKey 选项要与它一致
  "accessKey": "k3y-for-erp-2026",
  "updates": {
    // 是否检查新版本
    "check": true,
    // 自建的更新清单地址，只认 https，按顺序尝试
    "manifestUrls": ["https://intranet.example.com/print-client/update.json"]
  }
}
```

- 不合法的来源、端口、访问密钥与地址记一条警告日志后跳过；整个文件读不出时按没有策略处理，并记错误日志。
- 策略里有 `ports` 或 `accessKey` 时，用户设置里的端口或访问密钥不再生效，主窗口的设置页里这一项只读。
- 策略里的网站在主窗口的「网站」页里标「（策略）」，用户不能删除。「诊断」页显示当前生效的策略。

### 批量安装

Windows 安装包支持 Inno Setup 的命令行参数，按当前用户静默安装与卸载：

```cmd
XiHanPrint-<版本>-x64-setup.exe /VERYSILENT
"%LocalAppData%\Programs\XiHanFun\PrintClient\unins000.exe" /VERYSILENT
```

`/LANG=en` 强制用英文向导。安装不需要管理员权限，所以要在每个使用打印的 Windows 用户下各装一次。Linux 用系统的包管理器批量装 `.deb` 或 `.rpm`；macOS 把应用复制进「应用程序」即可。

### 新版本

客户端启动 2 分钟后检查一次新版本，之后每天一次，先查 Gitee、再查 GitHub 上的更新清单；发现新版本时托盘菜单与主窗口给出提示，新版提示里写明版本与发布说明。离线安装的客户端只取更新清单里的离线安装包，在线安装的只取在线安装包。Windows 上确认后下载、校验安装包再安装；macOS 与 Linux 上打开安装包的下载地址，由用户自己安装。用户可以在设置里关掉检查，管理员可以用策略关掉，或换成内网的清单地址。
