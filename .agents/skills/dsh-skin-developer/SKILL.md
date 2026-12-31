---
name: dsh-skin-developer
description: Develop a skin for the dsh web GUI skin collection in this repository, and submit it here — scaffold with scripts/dsh-skin-new.cjs, author the v2 skin.json manifest plus the skin.css token remap (a pure asset directory at skins/<id>/, no package.json, no build step), validate with scripts/dsh-skin.cjs and pnpm skin-center:check, then open the pull request through this repository's submission-policy, copyright and screenshot-evidence gates. The dsh-web monorepo consumes the published @linxin666/dsh-client-ui-skin-center package and reads the skin content pinned by the submodule gitlink when building the market. Use when the user asks to create, add, develop, scaffold, or publish a new skin for the dsh web GUI skin collection.
whenToUse: 用户要新建/新增/开发一个皮肤，或把皮肤投稿进皮肤中心，或询问皮肤在哪个仓库开发、投稿要过哪些门禁。不适用于应用/切换皮肤（那是本仓库的 dsh-skin.cjs use），也不适用于只改市场产物；宠物走 dsh-pet 仓库的 dsh-pet-developer skill。
disable-model-invocation: true
user-invocable: true
---

# 皮肤开发者（dsh-skins 皮肤集合）

皮肤的开发与投稿都在本仓库（[dsh-skins](https://github.com/zhu1090093659/dsh-skins)）进行；dsh-web 把它作为子模块挂在 `satellites/dsh-skins`，并只以已发布 npm 包消费皮肤中心。一个皮肤就是 `skins/<id>/` 下的纯资产目录（没有 package.json，没有构建步骤）。本仓库同时承载皮肤中心插件本体（`src/` 与 `tests/`）。契约归本仓库所有，索引见 [contracts/README.md](../../../contracts/README.md)：清单 schema 见 [contracts/skin-manifest-v2.schema.json](../../../contracts/skin-manifest-v2.schema.json)，语义属性契约见 [contracts/semantic-attrs-v1.md](../../../contracts/semantic-attrs-v1.md)。目录构成、字段含义与投稿流程以本仓库的 [CONTRIBUTING.md](../../../CONTRIBUTING.md) 和 [README.md](../../../README.md) / [README.zh.md](../../../README.zh.md) 为准，本技能不重复。

## 1. 工作命令（在本仓库或其 dsh-web 子模块检出里执行）

```sh
# 在 dsh-web 克隆里开发时，本仓库是其子模块；也可以直接 clone dsh-skins
git submodule update --init satellites/dsh-skins   # 在 dsh-web 根执行
git -C satellites/dsh-skins checkout main          # 子模块停在 gitlink 固定提交（detached）时先切到 main；独立 clone 已在 main 则跳过
cd satellites/dsh-skins                            # 独立克隆 dsh-skins 时从仓库根开始
pnpm install
node scripts/dsh-skin-new.cjs <name>       # 脚手架，kebab-case 皮肤名，生成 skins/<id>/
node scripts/dsh-skin.cjs validate <dir>   # 契约校验；同一脚本还提供 install / use / list / current / uninstall
node scripts/submission-policy.mjs --list  # 投稿政策：屏蔽账号、禁投作品/类别/关键词、证据规则
pnpm skin-center:check                     # materialize-licenses --check + skin-center-catalog-check --check，跑运行时同款安全管线
pnpm skin-hooks:check                      # 校验已入库的 src/reviewed-hooks.generated.ts 与皮肤清单一致
node --test scripts/*.test.mjs             # 脚本测试（CI 显式跑）
pnpm typecheck
pnpm test                                  # vitest
pnpm build                                 # 生成 lib/（git-ignored 构建产物，不提交）
```

dsh-web 的根 `package.json` 里没有任何名字含 skin 的脚本，皮肤命令都在本仓库。改了带 `hooks.mjs` 皮肤或影响 hook 身份的清单后，运行 `pnpm skin-hooks:write`（即不带 `--check` 的 `node scripts/skin-hooks-registry.mjs`）重新生成入库的 `src/reviewed-hooks.generated.ts`，把该文件一并提交，并让 `pnpm skin-hooks:check` 通过；`lib/` 在本仓 `.gitignore` 中被忽略、不入库，也不要执行或寻找 `git diff --exit-code -- lib` 这类检查。维护脚本：`scripts/dsh-skin-migrate-v2.mjs`（v1 清单迁移）、`scripts/submission-policy.mjs` / `scripts/verify-evidence.mjs`（投稿政策与证据核验，`verify-evidence` 只判定不关 PR）。

## 2. 投稿流程（PR 开在本仓库）

- 分支与提交：`main` 受 GitHub ruleset `main-branch-policy` 保护（要求 PR、0 个必需审批、必需检查 `skin catalog, typecheck, test and build`、禁止非快进与删除）。只有 ruleset `bypass_actors` 中的具名 User 账号（当前为 `zhu1090093659` 和 `Aa728848`，以 `gh api repos/zhu1090093659/dsh-skins/rulesets` 实时返回为准）可直接 push；**不是全体 write 协作者都豁免**，其余人一律对 `main` 开 PR 并等必需检查通过。Conventional Commits（`feat(skins): add <name>`），无 emoji。
- 投稿政策：先跑 `node scripts/submission-policy.mjs --list`（源是 `.github/submission-policy.json`）。被屏蔽账号的 PR 不评审直接关闭；禁投作品、类别或标题/描述命中关键词的投稿在版权门禁被拒，与账号无关。
- 版权与授权：每个美术资产都声明来源（skin.json 的 `license` / `licenseUrl` / `attribution`，或皮肤目录的 LICENSE / NOTICE）；画到的每个角色写明作品与权利人；出处不成立的素材不合并。皮肤自带双语 `README.md` + `README.zh.md`。
- 证据门禁（CI 强制）：PR 描述内嵌亮/暗两张截图，并把同一对文件逐字节相同地提交为 `evidence/<skin-id>-light.<ext>` 与 `evidence/<skin-id>-dark.<ext>`；CI 下载描述引用的每张图，要求与该 PR 提交的 evidence 文件 sha256 一致——缺图、不一致或链接不可下载都会不评审直接关闭。用 dsh-web `capture-previews` 生成的同一对 JPEG 作为证据字节最稳。
- 进商店：内容合并进本仓 `main` 只是第一步。还要由有权限维护者在 dsh-web 把 `satellites/dsh-skins` gitlink 移到远端可达提交并推送 `dev`；`market/dist` 在 dsh-web 是 **git-ignored 构建产物，绝不提交入库**，线上市场由 `.github/workflows/deploy-market.yml` 在 runner 上构建 `market/shell`、拉取 pinned 输入、生成并校验 `market/dist` 后部署。三步纪律见 dsh-web [CONTRIBUTING.md](https://github.com/zhu1090093659/dsh-web/blob/dev/CONTRIBUTING.md) 与 [docs/market-and-satellites.md](https://github.com/zhu1090093659/dsh-web/blob/dev/docs/market-and-satellites.md)。

## 3. dsh-web 这一侧（消费者）

- dsh-web 以已发布 npm 包 `@linxin666/dsh-client-ui-skin-center` 消费皮肤中心插件；皮肤资产的改动向本仓库提 PR，不是向 dsh-web 提。外部作者向 dsh-web 投皮肤类别 PR 会被 dsh-web 的 `.github/workflows/reject-non-content-pr.yml` 关闭并指向本仓（owner/bot/write 权限协作者在该工作流中豁免；非内容类外部 PR 是否自动关闭还受该文件 `ACCEPT_EXTERNAL_PRS` 开关控制）。
- 市场构建读取的皮肤内容来自 dsh-web 子模块 **gitlink 记录的提交**（读取索引 `git ls-files -s` 中的 gitlink，而不是子模块当前 HEAD）：`market-inputs.lock.json` 把 `skins` 输入映射到本仓库的 `skins/` 目录，物化缓存到 `.market-inputs/`（git-ignored）。
- dsh-web 的 `pnpm market:fetch` 按索引钉版物化：子模块工作树正好在 pinned 提交上时复制工作树，否则下载该提交的 tarball（所以从未初始化子模块的克隆结果一致）；`--force` 强制重取。不带 `--local` 时，偏离 pinned 提交的子模块工作树会被忽略并打印提示。
- `pnpm market:fetch --local` 读取子模块当前工作树，用于本地预览未合并改动；`--local` 的 off-pin 缓存会被 `market:check` 拒绝，因此预览完要重新跑不带 `--local` 的 `pnpm market:fetch` 恢复 pinned 缓存。未提交的子模块工作树改动注意：非 `--local` 模式只读 pinned 提交，不要拿工作树 dirty 内容当已发布内容。
- 本地预览开发循环（在 dsh-web 根）：首次在干净检出跑市场构建前，先确保试穿壳已构建（`market/dist` 不入库，干净工作树没有现成 `market/dist/tryon`，缺 `market/shell/dist` 时 `market:check` 会因缺 tryon hash 清单失败）：`npm ci --prefix market/shell --legacy-peer-deps --no-audit --no-fund && npm run build --prefix market/shell`。然后编辑本仓 `skins/<id>/`，在 dsh-web 里 `pnpm market:fetch --local --force`、`pnpm market:build`，打开本地静态服务伺服 `market/dist` 后的 `preview.html?skin=<id>&theme=light|dark` 预览亮/暗两态（直接用 `file://` 打开可能受浏览器模块/请求限制，建议用本地 HTTP server）。`node scripts/capture-previews <id>`（dsh-web 脚本）用 headless Chromium 把 `preview/{light,dark}.jpg` 重拍为 1440×900 JPEG 落回本仓皮肤源目录，`node scripts/skins-montage.mjs` 更新根 README 拼图（dsh-web 文件，按其仓库规则处理）。
- `pnpm market:check` 校验**本地磁盘上的 `market/dist`** 与 pinned `.market-inputs` 重算结果一致（要求先跑默认 `pnpm market:fetch` 与 `pnpm market:build`；`--local` off-pin 缓存会直接失败）。`market/dist` 本身 git-ignored，`git ls-files market/dist` 应为 `0`。

## 4. 验收清单

- [ ] 皮肤目录在本仓库 `skins/<id>/`，`node scripts/dsh-skin.cjs validate` 与 `pnpm skin-center:check` 通过
- [ ] 皮肤有双语 `README.md` / `README.zh.md` 与重拍过的 `preview/{light,dark}.jpg`（dsh-web 的 `node scripts/capture-previews <id>`）
- [ ] 若改动 hook 身份，`src/reviewed-hooks.generated.ts` 已由 `pnpm skin-hooks:write` 再生并通过 `pnpm skin-hooks:check`（未提交 git-ignored 的 `lib/`）
- [ ] 美术资产都声明了来源，角色标注作品与权利人，未命中 `.github/submission-policy.json` 的禁投清单
- [ ] PR 描述内嵌亮/暗截图，且与提交到 `evidence/` 的文件字节一致（sha256）
- [ ] 市场本地预览（`preview.html?skin=<id>&theme=light|dark`）亮/暗两态渲染正常
- [ ] 进市场的改动：本仓提交已推送到远端，dsh-web 移动 gitlink 后可用 pinned 输入跑通 `market:fetch` → `market:build` → `market:check`，且未把 `market/dist` 加入提交；推 `dev` 后核对 `deploy-market.yml` 跑绿
- [ ] PR 开在本仓库（不是 dsh-web），按本仓库 PR 模板逐项勾选

## 5. 常见坑

- **把皮肤改动留在 dsh-web 的 `satellites/dsh-skins` 工作树里不提交到本仓分支**：子模块工作树改动不跟主仓 `git add` 走，正式投稿仍要落在本仓提交并推到远端。
- **只提交卫星仓不推远程、不移 gitlink**：漏掉推卫星会让全新克隆与 CI 的 `market:fetch` 按 SHA 拉 tarball 404；gitlink 也必须先在本地提交，远端可见后才生效。
- **把 `lib/` 或 `market/dist/` 当入库产物提交**：两者在各自仓均为 git-ignored（本仓 `lib/`、dsh-web `market/dist/`），入库生成物是 `src/reviewed-hooks.generated.ts`（皮肤）而非 `lib/`；线上 `market/dist` 由 `deploy-market.yml` 重建。
- **拿 `--local` 缓存跑 `market:check` 或在预览后忘了恢复 pin**：`market:check` 先查 pin 一致性，off-pin 缓存直接失败；正式校验用默认 `pnpm market:fetch`。
- **证据截图与提交的 evidence 文件不一致**：sha256 比对失败即不评审直接关闭；用 `capture-previews` 拍出的同一对文件同时上传描述和提交 `evidence/`。
- **把「write 权限」当成可直接推 `main` 的凭据**：ruleset 只豁免 `bypass_actors` 列出的具名账号；不在名单里的协作者直推会被拒，走 PR 并等 `skin catalog, typecheck, test and build` 通过。
- **在 dsh-web 根跑 `pnpm skin-center:check`**：它是本仓脚本；在 dsh-web 克隆里要先 `cd satellites/dsh-skins`。
