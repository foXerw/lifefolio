<p align="center">
  <img src="src/logo.svg" width="68" height="68" alt="">
</p>

<h1 align="center">LifeFolio</h1>

<p align="center"><strong>Make your life a portfolio.</strong> · 让人生成为你的作品集。</p>

<p align="center">
  <a href="https://lifefolio.cocoacricket128.chatgpt.site/#home"><strong>打开项目主页</strong></a> ·
  <a href="https://lifefolio.cocoacricket128.chatgpt.site/#showcase">浏览示例作品集</a> ·
  <a href="https://github.com/foXerw/lifefolio/archive/refs/heads/main.zip">下载离线版与源码</a>
</p>

An open-source, local-first personal growth platform. Organize life into projects, document milestones, visualize your journey, and publish a curated portfolio with GitHub Pages.

**LifeFolio 是一款开源、本地优先的个人成长档案与作品集工具。** 你可以把想做的事建成项目，在有收获时写一篇阶段总结，沿着人生时间线回顾这些年的变化，再挑出愿意分享的作品，发布到自己的 GitHub Pages。

![LifeFolio 项目档案，展示街头摄影、周末骑行和指弹练习三个示例项目](docs/projects.png)

## 可选的 GitHub App 共享登录

按 [Cloudflare 免费额度部署教程](https://github.com/foXerw/picmoor/blob/main/auth/cloudflare/README.md)或 [Docker 自托管教程](https://github.com/foXerw/picmoor/blob/main/auth/README.md)部署后，LifeFolio、OnePost 和 PicMoor 可在同一浏览器共享一次 GitHub 登录。打开 GitHub 连接窗口，点击「GitHub 登录与授权」，在账号中心保存权限，再回到应用选择「使用此账号」。私有档案和公开主页分别授权。共享模式下请先在 GitHub 开启 Pages。本地加密口令仍需单独输入。

共享服务代管短期凭证并转发仓库请求。Docker 版使用进程内存，Cloudflare 版将凭证加密后存入 Durable Objects。请只使用可信的部署。原有在线版和离线文件继续使用细粒度令牌，无需部署此服务。[English setup guide](https://github.com/foXerw/picmoor/blob/main/auth/README.en.md)

## 从一件想做的事开始

比如，你想学会弹一首曲子。第一次顺利换和弦时，写下哪个指法帮了你。几周后，把最难的八小节录下来。等到终于能从头弹到尾，再把完整演奏和第一段录音放在一起听。

这些片段就能组成一个项目。你可以隔几周写一次，也可以在完成作品后回头补记，无需每天打卡。

1. **创建项目。** 打开[项目主页](https://lifefolio.cocoacricket128.chatgpt.site/#home)，点「创建我的档案」。只填名称就能开始，也可以从[八个项目模板](https://lifefolio.cocoacricket128.chatgpt.site/#templates)中选一个。想先试试，可以点「体验示例」。退出或刷新后，示例中的修改会清空。
2. **写一篇总结。** 在项目的某个阶段点「写总结」，填写标题和正文，按需补上日期、作品链接和下一步。没写完的内容会留在草稿箱。没有所属项目的文章可以存为独立随笔。这里有一份[阶段总结模板](REVIEW.md)。
3. **沿时间线回看。** 点「归档总结」后，在「人生时间线」按年份、项目或类型筛选，也可以用 <kbd>Ctrl</kbd> + <kbd>K</kbd> 或 <kbd>⌘</kbd> + <kbd>K</kbd> 搜索。项目结项后仍能补记和重新开启。

![人生时间线，按年份回看阶段总结和里程碑](docs/timeline.png)

「成长路线」汇集进行中的项目。一个阶段可以有多篇文章，修改阶段名称也会保留旧文章中的原名。需要清单、周期回顾或[十年计划示例](PLAN.md)时，在「设置」中启用日常工具即可。

<details>
<summary>查看产品首页和 24 枚项目图标</summary>

![LifeFolio 产品首页](docs/home.png)

新建和编辑项目时都可以更换图标。[SVG 源文件](src/marks)随项目分发，无需加载外部图库。

![24 枚项目图标](docs/icons.png)

</details>

## 选择哪些作品公开

打开侧栏「展示主页」，手机上点底栏「主页」。可以编辑标题和简介，按项目筛选文章，展开时间线阅读原文。这里默认是自己的私密预览，复制预览网址不会分享档案。

![示例作品集，展示项目和成果时间线](docs/showcase.png)

- **想要一个固定网址**，点「发布到 GitHub」。选择项目只会带上名称和图标，文章需要逐篇勾选。标题与简介、项目目标、成果链接都可以单独决定是否公开。检查预览后，发布到自己的专用公开仓库。详见 [GitHub Pages 发布指南](GITHUB-PAGES.md)。
- **更新或撤下内容**，点「同步更新」核对上次的选择。新项目和新文章默认私密。取消勾选后重新发布即可撤下部分内容，也可以在「发布管理」暂停展示。公开仓库的历史提交和他人保存的副本仍可能保留旧内容。
- **想直接发给朋友**，点「导出展示页」。确认标题、简介和所选正文后，下载一份无需联网或运行脚本的 HTML 文件。文件未加密，任何拿到它的人都能阅读。修改内容后需重新导出。

<details>
<summary>查看 GitHub Pages 发布预览</summary>

![发布前核对目标仓库、所选项目和文章数量](docs/pages.png)

</details>

## 保存、同步与备份

LifeFolio 无需注册。默认情况下，记录保存在当前浏览器。**私有同步和公开发布分别授权，日常保存与私有同步都不会触发发布。**

| 用途 | 保存位置 | 包含的内容 |
| --- | --- | --- |
| 日常记录 | 当前浏览器，优先使用 IndexedDB | 完整档案，包括草稿和私人记录 |
| [跨设备同步](GITHUB-SYNC.md) | 自己的 GitHub 私有仓库 | 浏览器加密后的完整档案，包括上次发布范围 |
| [公开作品集](GITHUB-PAGES.md) | 独立的 GitHub 公开仓库 | 根据预览生成的静态网页，不含草稿、日记、阶段计划或下一步 |
| 完整备份 | 自己保管的 JSON 文件 | 可重新导入的未加密档案 |
| Markdown 合集 | 自己保管的文档 | 单个项目或全部已归档总结，供阅读和整理 |

### 在手机和电脑之间同步

在「设置 → 连接 GitHub」选择专用私有仓库。每台设备分别创建一枚只授权给该仓库的细粒度令牌，使用相同的同步口令。可以手动同步，也可以在页面解锁时启用自动同步。换设备前，请确认原设备已完成同步。

[查看首次连接、令牌权限与历史版本恢复步骤](GITHUB-SYNC.md)

<details>
<summary>查看同步设置</summary>

![GitHub 私有同步入口](docs/sync.png)

</details>

### 长期保留档案

- 在「设置 → 完整备份」定期下载 JSON，妥善保管。清除浏览器数据、使用无痕窗口或丢失设备都可能导致本地记录丢失。同一浏览器用户资料下的其他使用者也可以读取本机记录。
- 在线版、离线文件和其他设备各自保留本地数据。导入备份会替换当前档案并断开本机原有的同步配对。导入或处理同步冲突前，请先保存现有副本。
- 请单独保管同步口令。忘记口令后，GitHub 无法帮你解密档案。作品链接只保存网址，原始录音、照片等文件需要另行备份。

## 离线使用与自行部署

在[项目主页](https://lifefolio.cocoacricket128.chatgpt.site/#home)底部点「下载离线版」，或下载源码并解压，用现代浏览器打开 `index.html`。图标、插画、字体和脚本均已内嵌。离线记录无需数据库、API 密钥或外部 CDN。

部署到静态托管服务时，只需上传构建好的 `index.html`。请将私人备份留在安全的位置。连接 GitHub 同步或发布作品时需要联网。

## 开发与测试

使用 Node.js 20 或更新版本。构建和单元测试无需安装依赖。

```sh
node build.mjs
node test.cjs
```

请修改 `src/` 后重新构建，直接修改生成的 `index.html` 会在下次构建时被覆盖。

| 模块 | 源文件 |
| --- | --- |
| 产品首页、模板和项目工作区 | [portal.js](src/portal.js)、[studio.js](src/studio.js) |
| 草稿、归档与本地存储 | [folio.js](src/folio.js)、[sync.js](src/sync.js) |
| 加密档案与私有同步 | [vault.js](src/vault.js)、[github.js](src/github.js)、[gitSync.js](src/gitSync.js) |
| 作品集与 GitHub Pages | [portfolio.js](src/portfolio.js)、[pagesApi.js](src/pagesApi.js)、[pagesLaunch.js](src/pagesLaunch.js)、[pagesPanel.js](src/pagesPanel.js) |
| 可选计划与旧版默认项目 | [plan.json](src/plan.json)、[seeds.json](src/seeds.json) |

安装 Playwright 和 Chromium 后，可以运行以下浏览器测试。环境变量 `CHROMIUM` 可指定本机浏览器路径。GitHub 相关测试使用模拟接口，不会写入真实仓库。

```sh
node test-portfolio.cjs
node test-github.cjs
node test-pages.cjs
```

## 许可

代码、项目图标与插画使用 [MIT 许可证](LICENSE)。标题使用 [Noto 字体子集](src/media/Noto-OFL.txt)。
