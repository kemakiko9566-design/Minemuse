# MineMuse

个人审美研究工具：把视觉参考转化为可分析、可描述、可复用的设计知识。仓库同时包含 Next.js Web 原型和面向 AI 助手的 Skill / MCP 实验。

## 探索方向

- 图像视觉分析与设计参数表达。
- 个人审美偏好记录及风格演进。
- 将审美分析转化为设计 brief。

## 本地开发

仓库根目录包含 Next.js 应用及依赖锁文件。安装兼容 Node.js 版本后运行：

```bash
npm ci
npm run dev
```

打开终端显示的地址。构建命令为 `npm run build`。

图像分析可能需要独立配置模型提供商；不要将 API 密钥写入源码。Web 与 MCP 的完整联调未在本次文档更新中重新验证。

## 目录与文档

- [src/](src/)：Web 应用源码。
- [skills/minemuse/](skills/minemuse/)：Skill、工具规范和 MCP 服务。
- [MCP 配置说明](skills/minemuse/README.md)
- [SKILL.md](skills/minemuse/SKILL.md)

当前是研究与开发原型。目标包括长期偏好建模，不代表所有规划能力都已上线。
