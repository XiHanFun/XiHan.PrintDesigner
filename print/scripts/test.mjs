#!/usr/bin/env node
/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 测试运行器：本机一次只跑一个包，不提供全量入口。
//
//   pnpm test core                       跑一个包的单测（按目录名，也认 @xihan-print/core），先构建它的上游包
//   pnpm test designer -- -t 撤销        -- 之后的参数原样交给 vitest
//   pnpm test designer --no-build        跳过上游构建（刚 build 过时用）
//   pnpm test --list                     列出能跑的包
//   VITEST_MAX_WORKERS=2 pnpm test core  改 worker 数（缺省 3）
//
// 不写包名、写了几个包都直接拒绝，一个测试进程也不起。
// 同时开几个 pnpm test，或直接 pnpm -r test，与全量是同一回事，不要这样绕开。
// 全部包都过一遍由 CI 负责：只有在 GitHub Actions 里才收 --all。
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

/** 本机单个包的 vitest worker 上限：留出足够的核给正在用这台机器的人。 */
const LOCAL_WORKERS = '3'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// 认 GITHUB_ACTIONS 而不是 CI：本机为了关掉交互也常设 CI=true，不能因此放开全量
const onRunner = process.env.GITHUB_ACTIONS === 'true'

// 第一个参数是包里的脚本名（test 或 test:browser），由 package.json 的脚本写死
const [task, ...argv] = process.argv.slice(2)

/** 声明了这个脚本的包，按目录名排序。 */
function listPackages() {
  return readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => ({ id: entry.name, manifest: join(root, 'packages', entry.name, 'package.json') }))
    .filter(({ manifest }) => existsSync(manifest))
    .map(({ id, manifest }) => ({ id, ...JSON.parse(readFileSync(manifest, 'utf8')) }))
    .filter(pkg => pkg.scripts?.[task])
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => a.id.localeCompare(b.id))
}

/** 说明为什么不跑、该怎么写，以退出码 2 结束。 */
function refuse(reason) {
  console.error(`[${task}] ✗ ${reason}`)
  console.error(`  测试必须分包跑，一次一个：pnpm ${task} <包>，跑完一个再跑下一个；只验一处改动用 pnpm --filter <包名> exec vitest run <用例名>`)
  console.error(`  可选的包：${listPackages().map(pkg => pkg.id).join(' ')}`)
  process.exit(2)
}

/** 在工作区根跑一条 pnpm 命令，返回退出码。 */
function pnpm(args, env = process.env) {
  // Windows 上 pnpm 是 .cmd，只能经 shell 起；带空格或 cmd 特殊字符的参数加双引号，免得被拆开或当成转义
  const quote = arg => (/[\s"^&|<>()%!]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg)
  const options = { cwd: root, stdio: 'inherit', env }
  const result = process.platform === 'win32'
    ? spawnSync(['pnpm', ...args].map(quote).join(' '), { ...options, shell: true })
    : spawnSync('pnpm', args, options)
  return result.status ?? 1
}

const passIndex = argv.indexOf('--')
const own = passIndex === -1 ? argv : argv.slice(0, passIndex)
const passthrough = passIndex === -1 ? [] : argv.slice(passIndex + 1)

if (own.includes('--list')) {
  for (const { id, name } of listPackages())
    console.log(`${id.padEnd(10)} ${name}`)
  process.exit(0)
}

if (own.includes('--all')) {
  if (!onRunner)
    refuse('全量测试已禁用，--all 只有 CI 能用')
  process.exit(pnpm(['-r', 'run', task, ...passthrough]))
}

const flags = own.filter(arg => arg.startsWith('-') && arg !== '--no-build')
const named = own.filter(arg => !arg.startsWith('-'))
if (flags.length > 0)
  refuse(`不收这些参数：${flags.join(' ')}（交给 vitest 的参数写在 -- 之后）`)
if (named.length === 0)
  refuse('没写跑哪个包，全量测试已禁用')
if (named.length > 1)
  refuse(`一次只能跑一个包，收到 ${named.length} 个：${named.join(' ')}`)

const target = listPackages().find(pkg => pkg.id === named[0] || pkg.name === named[0])
if (!target)
  refuse(`没有这个包：${named[0]}`)

// 下游包经 exports 读上游的 dist，上游不重建测到的就是旧代码；^... 只选上游，不含这个包自己
if (!own.includes('--no-build')) {
  const status = pnpm(['--filter', `${target.name}^...`, 'run', 'build'])
  if (status !== 0) {
    console.error(`[${task}] ✗ 上游包构建失败，没有跑测试`)
    process.exit(status)
  }
}

const workers = process.env.VITEST_MAX_WORKERS ?? LOCAL_WORKERS
console.log(`[${task}] 只跑 ${target.name}，vitest worker 上限 ${workers}`)
process.exit(pnpm(['--filter', target.name, 'run', task, ...passthrough], { ...process.env, VITEST_MAX_WORKERS: workers }))
