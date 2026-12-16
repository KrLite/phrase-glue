# phrase-glue

在中文 MDX 中，用 `:n[…]` 标出不想拆开的短语：

```mdx
搭载 :n[M5 Pro]，支持 :n[120 Hz]。
```

行末空间不足时，浏览器会把「M5 Pro」或「120 Hz」整体移到下一行，不会把型号或数字与单位拆开。

## 安装

[phrase-glue](https://www.npmjs.com/package/phrase-glue) 需要 Node.js 22 或更高版本，使用 ESM。

```sh
npm install phrase-glue
```

## 交给 Agent 接入

在项目根目录运行 `npx phrase-glue init` 安装 Skill，然后把以下提示交给 Agent：

```text
按 node_modules/phrase-glue/AGENTS.md 接入 phrase-glue。遵循 phrase-glue Skill，校对含中文正文的 MDX 文件，并在多种视口宽度下验证断行效果。
```

## 手动接入

把 `phraseGlue` 加入 MDX 编译配置的 `remarkPlugins`，无需另行注册 `remark-directive`。

```js
import phraseGlue from 'phrase-glue'

export const options = {
  remarkPlugins: [[phraseGlue, { words: ['MacBook Pro', '120 Hz'], maxLength: 16 }]]
}
```

在应用的全局样式入口引入 CSS：

```js
import 'phrase-glue/style.css'
```

插件将 `:n[…]` 转成 `<span class="phrase-glue">…</span>`。如果自定义了 MDX 的 `span` 组件，请透传 `className`。

可选用 `<article lang="zh-CN" class="phrase-glue-prose">` 包裹正文，启用标题行长平衡、严格标点禁则和正文排版优化。参见 [MDX 示例](https://github.com/KrLite/phrase-glue/blob/HEAD/examples/demo.mdx)。

启用指令语法后，其他以冒号开头的名称也可能被解析为指令。要原样显示 `:n[示例]`，请写成 `\:n[示例]` 或使用行内代码。

## 编译时检查

插件会提示空分组、嵌套分组、带属性的分组和过长的分组。可从编译结果中读取提示：

```js
import { compile } from '@mdx-js/mdx'

const file = await compile(source, options)
for (const warning of file.messages) console.warn(String(warning))
```

- `words`：提示哪些词还没有用 `:n[…]` 标记，不会自动改写正文。词表默认为空，按单个文本节点匹配子串。
- `maxLength`：分组长度上限，按 Unicode 码点估算。
- `lint: false`：关闭编译时提示。

## 在浏览器中检查

安装 Playwright 和 Chromium，启动本地站点，再将示例地址和选择器换成实际值。省略选择器时默认检查 `main`。

```sh
npm install -D playwright
npx playwright install chromium
npx phrase-glue audit http://localhost:3000/demo 'article'
```

JSON 报告按视口宽度列出可见分组数和以下问题：

- `overflow`：容器内容溢出
- `outside`：分组超出容器边界
- `style`：`nowrap` 未生效
- `split`：分组跨行
- `orphan`：末行可能只剩一个汉字

异步加载的内容、嵌套元素和特殊字体可能影响结果，建议对照页面复核。

## 本地开发

```sh
npm install
npm test
npx playwright install chromium
npm run test:browser
```
