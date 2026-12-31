# Agent Note: Align skin docs with ignored lib/market and family release rules

Status: implemented

## Problem

本仓开发者 Skill、AGENTS.md 与 CONTRIBUTING.md 在生成物、市场部署和发布版本线上存在相互矛盾且与代码/CI 不符的描述：AGENTS.md 与 `dsh-skin-developer` 声称 `lib/` 入库并由 CI `git diff --exit-code -- lib` 把守（实测 `git ls-files lib` 为 0、`.gitignore` 忽略 `lib/`，CI 与 release.yml 均无该 diff 步骤，真实入库生成物是 `src/reviewed-hooks.generated.ts`），并把 `pnpm skin-center:check` 简写成单个脚本（package.json 实际还包含 `materialize-licenses.mjs --check`）。两个文档还写「把 `market/dist` 用 pinned 内容重建并提交」，而 dsh-web `market/dist/` 是 git-ignored（`git ls-files` 为 0）、由 `deploy-market.yml` 在部署时构建 shell 和 `market/dist` 后上线。`CONTRIBUTING.md` 发布段写着「版本独立推进、不随 dsh-web monorepo」，与 dsh-web `packages/dsh-web-all/tests/satellite-rows.spec.ts` 强制卫星精确依赖等于聚合版本及近期五仓同版本 `0.4.45` 发布事实冲突。此外直推描述写成「协作者与所有者直接 push」，而线上 ruleset `bypass_actors` 实测是具名 User `zhu1090093659` 和 `Aa728848`，非全体 write 协作者。

## Decision

- 本仓 `lib/` 明确为 git-ignored 构建产物；hook 身份变化用 `pnpm skin-hooks:write` 再生并提交 `src/reviewed-hooks.generated.ts`，由 `pnpm skin-hooks:check` 校验。`skin-center:check` 门禁描述与 `package.json` 双脚本组成保持一致。
- dsh-web 侧 `market/dist` 规则统一表述为 git-ignored 不入库：本地预览用 `--local` 或 pinned `market:fetch` + `market:build` 产物；`market:check` 校验本地 `market/dist` 与 pinned `.market-inputs` 的一致性并拒绝 off-pin 缓存。干净工作树本地跑 `market:check` 需先构建 `market/shell`（`deploy-market.yml` 同款顺序），因为 fresh checkout 没有预提交 tryon。线上部署由 dsh-web 移动 gitlink 推送 `dev` 后由 `deploy-market.yml` 重建并部署。保留仍存在且由 `market-build` 产出的 `preview.html` 预览入口。
- 发布版本线写为家族统一 `X.Y.Z`、卫星先于 dsh-web 发版，`docs/release-notes/vX.Y.Z.md` 为卫星 `release.yml` 硬门禁，本地门禁与 `release.yml` Gate 步骤逐项对齐，并写明已有 tag 的 `workflow_dispatch` 重跑恢复路径。直推权限改为引用实时 ruleset `bypass_actors` 具名账号（当前 `zhu1090093659`、`Aa728848`）与 0 审批 + 指定检查 `skin catalog, typecheck, test and build`。

## Alternatives considered

**只改用户点名的 SKILL.md 与 CONTRIBUTING.md，不动 AGENTS.md 的 `lib/` 行。** 否决：AGENTS.md 与 Skill 同一句话互相引用，保留错误归属会让读者继续在生成文件上犯错并执行不存在的 CI diff 检查。

**沿用「卫星各自版本线」说法并把主仓 pin 测试改成允许不同版本。** 否决：这属于改变聚合兼容策略而非清理文档漂移；现行聚合测试与近五次发版提交都明确要求精确同版本 pin，本次任务是消除文档与已实现策略的偏差。

**在卫星仓 `CONTRIBUTING.md` 手抄字段/皮肤清单细节进 Release 段。** 否决：违反单一事实源；只写 release.yml 实际执行的命令与硬门禁，字段规则继续由 CONTRIBUTING 前文和 `contracts/` 拥有。

## Consequences

本仓 `dsh-skin-developer`、`AGENTS.md`、`CONTRIBUTING.md` 对 `lib/`、`market/dist`、ruleset 和版本线的描述与当前代码、CI 和线上 ruleset 一致。贡献者按文档在干净工作树执行 `market:check` 前会先构建 `market/shell`，不会试图提交被忽略的 `market/dist` 或 `lib/`。

验证证据：本地核对 `git ls-files lib`（0）、`git check-ignore lib/index.js`（命中 `.gitignore:2`）、`package.json` 脚本、`release.yml` Gate 与 notes 步骤、`scripts/skin-hooks-registry.mjs` 的写入与 `--check` 分支，并用只读 `gh api repos/zhu1090093659/dsh-skins/rulesets` 核对 ruleset（`pull_request` 审批数为 0、检查 `skin catalog, typecheck, test and build`、bypass 为 `zhu1090093659` 与 `Aa728848`）。提交前已在 `dsh-skins` 本地实跑通过（退出码均为 0）：`pnpm install --frozen-lockfile --ignore-scripts`、`pnpm skin-hooks:write`（随后 `git diff --exit-code -- src/reviewed-hooks.generated.ts` 无差异）、`pnpm build`、`pnpm skin-hooks:check`、`pnpm skin-center:check`、`node --test scripts/*.test.mjs`、`pnpm typecheck`、`pnpm test`（vitest 全绿）以及 build 后 `git status --porcelain` 仅含本任务文档文件；9 个跨卫星改动文档的 frontmatter/相对链接/emoji/Note 结构检查问题数为 0。远端推送与主仓 gitlink 更新由同一流程在本提交落盘后执行。
