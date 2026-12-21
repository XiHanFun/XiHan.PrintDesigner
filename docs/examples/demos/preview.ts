/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 整页预览（/preview）里的设计器：打开一张送货单模板，可以直接拖元素、绑字段、改属性，也能按示例数据预览分页。页面没有接后端，修改不保存。

import { definePrintDesigner } from '@xihan-print/designer'
import { data, schema } from '../templates/delivery'
import { fields } from './designer'
import '@xihan-ui/styles/index.css'
import '@xihan-ui/designer-shell/style.css'
import '@xihan-print/runtime/style.css'
import '@xihan-print/designer/style.css'

definePrintDesigner()

export function mount(host: HTMLElement): () => void {
  const designer = document.createElement('xh-print-designer')
  designer.schema = schema
  designer.fields = fields
  designer.sampleData = data
  designer.data = data
  // 设置不存盘，每次打开都是第一次：新手引导从「帮助」菜单开始
  designer.autoTour = false
  // 与文档页上的设计器各用一个草稿键，打开自动保存时草稿不串
  designer.draftKey = 'docs-preview'

  // slot="menubar-center" 的标题在菜单栏正中，slot="status-end" 的说明在状态栏右端
  const title = document.createElement('span')
  title.slot = 'menubar-center'
  title.textContent = '送货单'
  const status = document.createElement('span')
  status.slot = 'status-end'
  status.textContent = '在线预览，修改不会保存'
  designer.append(title, status)

  host.append(designer)
  // 打开就看得到整张纸
  designer.zoomToFit()
  return () => host.replaceChildren()
}
