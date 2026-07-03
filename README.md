# LINUX DO Boost 抽奖

一个用于 [LINUX DO](https://linux.do) 的油猴脚本，从话题指定楼层的 Boost 用户中随机抽取中奖者。

## 功能

- 自动识别话题中所有楼层及其 Boost 用户
- 支持多选、全选、反选、仅选有 Boost 的楼层
- 抽奖选项：去重、排除楼层作者、排除楼主
- 可配置抽取人数
- 中奖后自动在页面中高亮对应的 Boost
- 自动检查并提示更新

## 安装

1. 浏览器安装 [Tampermonkey](https://www.tampermonkey.net/) 扩展。
2. 从 Release 页面下载 `boostLottery.user.js`：
   `https://github.com/<你的仓库>/releases`
3. Tampermonkey 会自动识别并提示安装。

## 使用

1. 打开任意 LINUX DO 话题页面（URL 匹配 `*://linux.do/t/*`）。
2. 页面右上角会出现橙色的 **Boost 抽奖** 按钮。
3. 点击按钮打开抽奖面板。
4. 选择要参与抽奖的楼层，设置选项后点击 **开始抽取**。
5. 中奖用户会显示在面板中，同时页面内对应的 Boost 会被高亮。

## 开发

```bash
# 安装依赖
npm install

# 开发模式（监听 TypeScript 变化）
npm run dev

# 构建（生成 dist/boostLottery.user.js）
npm run build
```

## 自动更新

脚本内置更新检查，会从配置的静态资源地址拉取 `version.json`，发现新版本后弹窗提示安装。

### 配置自动更新前需要修改的地方

1. `src/constants.ts` 中的 `STATIC_BASE_URL`：静态资源根地址。
2. `package.json` 中 `userscript.connect`：允许访问的静态资源域名。

### GitHub Actions 工作流

推送代码到 `main` 分支后，`.github/workflows/release.yml` 会自动：

1. 编译 TypeScript 并打包油猴脚本
2. 创建 GitHub Release
3. 将 `boostLottery.user.js` 和 `version.json` 推送到独立的 static 仓库

### 远程仓库需要的环境变量

| 类型 | 名称 | 说明 |
|------|------|------|
| Secret | `STATIC_REPO_TOKEN` | 能写入 static 仓库的 Personal Access Token |
| Variable | `STATIC_REPO_OWNER` | static 仓库所有者 |
| Variable | `STATIC_REPO_NAME` | static 仓库名 |
| Variable | `STATIC_REPO_DIR` | static 仓库内存放本项目的目录 |

## 文件结构

```
.
├── src/                    # TypeScript 源码
│   ├── main.ts             # 入口
│   ├── ui.ts               # UI 面板
│   ├── eventHandlers.ts    # 事件处理与抽奖逻辑
│   ├── domSelectors.ts     # DOM 提取与高亮
│   ├── checkUpdate.ts      # 自动更新检查
│   ├── utils.ts            # 工具函数
│   ├── constants.ts        # 常量配置
│   └── types.ts            # 类型定义
├── scripts/                # 构建脚本
│   ├── bundle.js           # esbuild 打包
│   └── generate-userscript.js  # 生成带 metadata 的 userscript
├── dist/                   # 构建产物
├── .github/workflows/      # CI/CD
│   └── release.yml
├── package.json
└── tsconfig.json
```

## 许可证

MIT
