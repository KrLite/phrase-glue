# 接入 PhraseGlue

当用户要求在另一个项目「使用这个工具链」时，在目标项目执行以下流程。若用户只要求维护工具链本身，运行 npm test 和 npm run test:browser，不修改其他项目。

1. 阅读目标项目约定，识别包管理器、MDX 编译入口、全局 CSS 入口、实际页面与已有 directive 处理器。记录基线并保留用户改动。没有 MDX 时明确说明兼容性，勿直接向普通 JSX 写入指令。
2. 将本仓库作为目标应用的运行依赖。可使用固定提交的 Git URL，或在本仓库 npm pack，将 tgz 复制到目标项目 vendor/ 并用原包管理器添加相对路径依赖。不要依赖未发布的同名 npm 包。按需将 playwright 加为目标项目开发依赖并安装 Chromium。
3. 在目标项目根运行本地 bin（如 pnpm exec phrase-glue init）。已有同名 Skill 时比对并保留自定义内容。Agent 不自动发现 .agents/skills 时直接读取 skills/phrase-glue/SKILL.md 并遵循。无需全局安装。
4. 按 README 注册插件和 CSS。已有 remark-directive 时确认版本兼容并避免重复解析，通用转换器须跳过 n。使用实际框架构建，检查未知指令、冒号文本和旧页面是否发生意外变化。
5. 按 Skill 先处理一个代表页面，再覆盖用户指定范围。执行现有测试、构建及本地 audit。报告结果、失败原因、剩余操作。禁止自行发布或推送。
