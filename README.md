<h1 align="center">phrase-glue</h1>

<h6 align="center">中文 MDX 语义断行工具链 / <code>remark + CSS + Agent Skill + Playwright</code></h6>

Apple 中文官网的阅读体验如此舒适，功不可没的原因之一是网站设计师会为正文中出现的特殊词语和短语提供断行保护。比如，「搭载 M5 Pro，支持 120 Hz」这么一段字，就不应该在「M5 Pro」或「120 Hz」之间发生断行。而有了 phrase-glue，你就可以轻易为 MDX 中的指定词语添加 CSS 类，配合样式表实现断行保护。简单一句 `搭载 :n[M5 Pro]，支持 :n[120 Hz]`，就能让浏览器在渲染时保持这些短语的完整性。

## 交给 Agent

~~~text
在当前项目使用 phrase-glue：https://github.com/KrLite/phrase-glue。读取其 AGENTS.md 并完成接入，按 Skill 的要求审核并校对包含中文正文的 MDX 文件，并在多种视口宽度下验证修改。
~~~

## 手动接入（Node 22+，ESM）

在工具链根目录运行 `npm pack`，将生成的包复制到目标项目 `vendor/` 路径下。在目标项目执行：

~~~sh
npm install ./vendor/phrase-glue-0.1.0.tgz
npm install -D playwright
npx playwright install chromium
npx phrase-glue init
~~~

接下来，在 MDX 编译配置中加入插件，并从应用的全局样式入口引入 CSS：

~~~js
import phraseGlue from 'phrase-glue'
export const options = {
  remarkPlugins: [[phraseGlue, { words: ['MacBook Pro', '120 Hz'], maxLength: 16 }]]
}
~~~

~~~js
import 'phrase-glue/style.css'
~~~

无需额外注册 remark-directive。插件的输出自带 `phrase-glue` 类的 span，正文容器可选用 <code>&lt;article lang="zh-CN" class="phrase-glue-prose"&gt;</code> 启用标题平衡、严格标点禁则和正文优化。若使用自定义 span 组件，必须透传 className。参见[示例](examples/demo.mdx)。

## 检查

~~~js
import { compile } from '@mdx-js/mdx'
const file = await compile(source, options)
for (const warning of file.messages) console.warn(String(warning))
~~~

检查空组、嵌套、属性、过长分组和未保护的词表子串。词表默认为空，仅逐文本节点匹配，长度按 Unicode 码点估算。使用 `lint: false` 可关闭提示。启用 directive 语法会影响其他形如冒号加名称的文本，字面指令请转义冒号或使用行内代码：

~~~sh
npx phrase-glue audit http://localhost:3000/demo 'article'
~~~

默认选项为 main。JSON 报告包含宽度、可见组数和问题，以下是各项报错的含义：

- overflow：容器溢出
- outside：分组超界
- style：`nowrap` 未生效
- split：分组跨行
- orphan：疑似单汉字尾行

异步内容、嵌套元素和特殊字体可能影响结果。

## 开发

~~~sh
npm install
npm test
npx playwright install chromium
npm run test:browser
~~~
