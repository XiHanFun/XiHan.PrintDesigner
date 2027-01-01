/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

/** 工具栏上的按钮此刻不可用：外壳写 aria-disabled，按钮照样能停焦点。 */
export function isDisabled(button: Element): boolean {
  return button.getAttribute('aria-disabled') === 'true'
}
