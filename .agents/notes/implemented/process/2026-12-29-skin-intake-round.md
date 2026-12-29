# Agent Note: 2026-12-29 皮肤收录维护轮

Status: implemented

## Problem

本轮处理 `zhu1090093659/dsh-skins` 全部 4 个开放 PR（起始远端 `main` 基线 `ad7a20f7`）。宿主环境较上一轮 2026-12-20 发生变化：当前本机与线上活跃宿主 DSH 已升级至 `0.4.0-rc.1`（上轮为 `0.3.0-rc.4`），`Skin Center` 代码仍在同仓维护。4 个 PR 经核实均无协作者正式 review（`zhu1090093659` 之外非作者非 bot 的 APPROVED/CHANGES_REQUESTED/COMMENTED 为 0），本地按 `scripts/submission-policy.mjs` 对 4 位作者逐个核验均非封禁账号，`#123`、`#124` 正文也未命中 `prohibitedWorks` 题材正则。

队列构成：2 个首次评审 PR（`#124` 新皮肤云绒 Cloud Fleece v1.0.1、`#123` 既有皮肤 Whale Desk 1.1.4 跟进修复）与 2 个自 12-14 起停留在 `CHANGES_REQUESTED` 的旧 PR（`#120` 普鲸、`#116` 契约文档）。GitHub 上 `Submission policy` 与 `Auto-assign PR reviewers` 的 `pull_request_target` 工作流仍不可靠，因此政策与证据哈希闸门继续在本地用 `scripts/submission-policy.mjs` 与 `scripts/verify-evidence.mjs` 补足；`#123` 与 `#124` 的 GitHub 必需 CI（`skin catalog, typecheck, test and build`）均已 SUCCESS。

## Decision

- **`#124`（`zeusxx`，云绒 Cloud Fleece v1.0.1，head `02a00c12c3c9a341ff6d7e501158844ae52c874f`）提交 `CHANGES_REQUESTED`（review `6539020404`），保持开放，不合并、不放行新 CI。**
  - 已通过项：`verify-evidence.mjs --pr 124` 通过（正文 2 张图与 `evidence/cloud-fleece-{light,dark}.png` sha256 逐字节一致）；`skin.css`、`patches.css`、4 张插画与 `LICENSE` 与上游 `zeusxx/dsh-cloud-fleece@v1.0.1` 字节一致；无 hooks/外链/emoji，manifest v2、`transformSkinCss`、`auditTokenContract` 在临时目录复跑 0 错误；Gate 3 美学单批次实读 8 张图加裁切放大后判「通过」（黏土公仔结构正常、真透明底、明暗配色协调，明暗 Tooltip `--dsw-alias-tooltip-label` 对比度 9.30:1 / 10.03:1）；Gate 2 的素材来源本身已实读公开页面核实（Pixiv 148186519 注明需标注作者、不可商用；B 站 BV1bARXBYEZz 作者 ZipZipPipe 简介允许再创作），`NOTICE` 映射表与 CSS 引用一致；选择器与 Tooltip 在宿主 `0.4.0-rc.1` 源码对照未见阻塞（侧栏公仔正确排除收起态，无 52px 残留）。
  - 阻塞 1（Gate 1）：皮肤宣称四幕（浅色欢迎 `doze`、浅色对话 `welcome-morning`、深色欢迎 `hold-star`、深色对话 `listen`），但 `evidence/` 与 `preview/` 实际只展示了浅色欢迎 `doze` 与深色对话 `listen` 两幕，缺浅色对话侧栏与深色欢迎两态证据；且截图取自旧宿主 `DSH Web 0.2.2-rc.5`（Skin Center 0.4.22），而 `patches.css` 含针对 0.2.2-rc.5 的布局覆写。按 `#91`/`#120` 既有口径要求作者在 `0.4.0-rc.1` 补拍四态并在正文区分深色欢迎抱星与深色对话托腮。
  - 阻塞 2（Gate 2 纯文案落字）：PR 描述缺「版权与合规责任由贡献者承担、其保证有权分发」；`NOTICE` 与双语 README 写「非商业」而非「个人非商业」；无隶属声明只提 Meta、DeepSeek 和原作者，未提 DSH 皮肤市场仓库 / 本仓库。评论中已给出可直接粘贴的中英补全段落；因 `maintainerCanModify=false` 且版权责任不得由维护者代背书，须作者本人改 PR 文件与描述。
  - 尺度对齐：市场试穿截图未单独列为一票否决项（对照已合入 `#119`、`#122` 的正文实机图口径），作为非阻塞建议提出。
- **`#123`（`Xtsaixuexi`，Whale Desk 1.1.4，head `ff1a8f05f983480b8957206799e86c2947c52ffc`）提交 `CHANGES_REQUESTED`（review `6538986716`），保持开放，不合并。**
  - 已通过项：Gate 2 沿用 `#122` 已合入的同人责任与许可口径；Gate 3 美学判「通过」；权限确认框两张新证据图 sha256 匹配且不受 `eacdf6b` 之后两条 `:not()` 排除 `_confirmation` 的弹窗规则影响（无需因 `eacdf6b` 重拍）；CSS 修复方向核实通过（`[class^=` 从 389 降为 0、`data-cg-*` 清零、`data-dsh-skin-layer="sidebar"` 确为 body 直接子层、collapsed 与 `data-state="ongoing"` 判断及 reduced-motion 规则成立、Tooltip 对比度约 10.5:1 / 10.15:1、`ARTWORK.json` 哈希全匹配）。
  - 阻塞（Gate 1 证据链）：像素比对证实 `preview/light.jpg` 上方 1028 行与 main 的 `evidence/whale-desk/desktop-light.jpg` 均值差仅 1.65/255（仅 116/164 万像素差值 >25），`preview/dark.jpg` 与 main 的 `desktop-dark.jpg` 非光标区均值差约 1.07（仅 5 像素差值 >25）——即用 `#122` 旧截图重导出并贴上新的 `DSH 0.3.0-rc.4 · Skin Center 0.4.32` 角标，同时 `README.zh.md` 把原本属实的 0.3.0-rc.3/0.4.28 改成 rc.4、`README.md` 仍写 sample data，三处矛盾。其次正文仅嵌空会话背景上的 2 张权限弹窗图，未展示通知 Toast、文件图标、右侧标签、侧栏收起、运行纸飞机、深色新建任务弹窗或市场试穿，证明不了本 PR 宣称恢复的界面项。要求真实环境重拍预览并如实标注版本，并补齐当前代码（建议 0.4.0-rc.1）上述场景的实机证据。
- **`#120`（head `05e27e88`）与 `#116`（head `0d39552c`）保持原样开放，不重复评论、不合并、不关闭。** 两者 head 自 12-14 `CHANGES_REQUESTED` 起未变，`#120` 评审后唯一评论仍是作者 12-14 请求保留修订时间的留言；本轮重新核验 npm `dsh-tasks-flow` 与 `@local/dsh-tasks-flow` 仍为 E404，`dsh-community-plugins` `main` 的 `community.json` 仍无 `tasks-flow` 条目，`#116` 的两项契约阻塞未消除。

## Alternatives considered

- **因 `#123`/`#124` 的 GitHub 必需 CI 已绿、选择器与美学过关就先合入上架。** 否决：两项 Gate 1 证据阻塞（旧图贴新版本角标、四幕只证两幕且宿主停留在 0.2.2-rc.5）直接违背证据必须对应最新代码与宣称场景的内容闸门；`#124` 的 Gate 2 责任与范围落字也是收录前置项。
- **由维护者直接修改 `#124` 的 `NOTICE`/README 并代补版权说明后合并。** 否决：该 fork PR `maintainerCanModify=false`，技术上推不上去；且公共规则明确维护者不得代贡献者补齐或背书版权责任，给精确可粘贴文案让作者落字更合适。
- **因多日未更新而关闭 `#120`/`#116`，或在 head 未变时重复评论催更。** 否决：延续本仓收录轮惯例，未回应的 `CHANGES_REQUESTED` 保持开放由贡献者决定节奏；作者明确请求保留的 `#120` 不关闭。
- **移动 dsh-web 中 `satellites/dsh-skins` 的 gitlink 上架本轮改动。** 否决：本轮 `dsh-skins` 的 `main` 只新增 `.agents/notes/` 下本篇 Note，`skins/` 市场输入目录零变化，市场读不到本次改动。

## Consequences

- `dsh-skins` 开放 PR 仍为 4 个，全部停留在指向当前 head 的 `CHANGES_REQUESTED`（`#120`、`#116` 为 12-14 既有 review，`#123`、`#124` 为本轮新 review）；`#123` 与 `#124` 原有的 GitHub 必需 CI SUCCESS 保留。
- `dsh-skins` `main` 仅增加 `.agents/notes/implemented/process/2026-12-29-skin-intake-round.md` 一条 Note 提交，`skins/` 与任何市场输入内容均无改动，`dsh-web` 本轮不移动 `satellites/dsh-skins` 的 gitlink。
- 未验证边界：本轮未在 DSH `0.4.0-rc.1` GUI 动态装皮重拍或复测悬停/窄屏/动画交互，未在 Windows 真机复跑作者自报回归；美学与 CSS 结论基于图片单批次实读、`transformSkinCss`/manifest/token 校验实跑与宿主 `0.4.0-rc.1` 源码及产物选择器核对。