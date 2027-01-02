# Agent Note: Stable host hooks in the skin runtime

Status: implemented

## Problem

The skin-center runtime still located host DOM through CSS-module class fragments: `shell-rendering.ts` matched `[class*="_fade"]` (a stale selector that never matched the host's camelCase `scrollFade` class) plus `_userRow`, `_compactionRow`, `_contextRow`, `_turnErrorRow` and `_badge`; `background.ts` and `backdrop-scene.ts` matched the same chat row fragments to detect conversation content; `semantic-adapter.ts` matched `[class*="centerCol"]`, `button[class*="newSession"]` and `[class*="panelRow"]:has([data-dsh-panel-entry])`. Any official CSS-module rebuild can move these anchors, while the current host exposes stable `data-slot="main"`, `data-slot-children`, chat flow and pending-submission attributes.

## Decision

- **Chat rows.** Durable rows are already covered by `[data-chat-anchor-key]` / `[data-chat-flow-kind]`; pending and echo bubbles are matched through their official `data-pending-steering`, `data-inbox-admitting` and `data-submission-echo` attributes in the scroll-margin list and in both conversation-content selectors (`CONVERSATION_CONTENT_SELECTOR`, `ACTIVE_CONVERSATION_CONTENT_SELECTOR`). The dead `_fade` rule is removed.
- **Recommended-question badge.** Matched as `[data-option-line] > span:nth-child(2)` under `[data-question-key]` / `[data-question-scroll]`; the option line always renders the label span first and the recommended badge second.
- **Skin hook scripts.** All eight `skins/*/hooks.mjs` files no longer use `[class*=` host selectors: sidebar/conversation columns resolve through `[data-pane]` with slot-wrapper parent fallbacks (`findSidebarColumn`, `findConversationColumn`); the desktop frame/titlebar resolves through `[data-dsh-frame]` and, on macOS desktop, the sidebar column's `[data-window-drag]` strip; search uses `svg[data-icon*='search']` and `input[type='text']`; the settings mask is `[data-slot='sidebar.settings'] [role='presentation'] > [aria-hidden='true']`; blueprint build identity is `[data-slot='sidebar.brand.name'] [data-copy-version]`; xp marks its own Start button with `data-dsh-xp-start`; miku cursor CSS uses `[aria-busy='true']`, `[data-side]` and `[data-dsh-part='sidebar-entry']`; orca-link uses `[data-slot='conversation.hero.headline']`, the `[data-composer-input][aria-expanded]` workspace-trigger signal and a structural `data-chat-flow` to-bottom selector; verdandi uses `[data-slot='conversation.chat.node'] > div` and `[data-variant='think']`; maid/phoebe flat-list detection relies on the absence of `aria-expanded` workspace rows instead of the `flatList` class.
- **Semantic adapter.** The conversation column matches `[data-slot="conversation"]` / `[data-pane="conversation"]` plus a new `[data-slot="main"]` rule with `climb: 2` (the keyed main slot sits in a panel wrapper inside the center column; climbing two parents stamps the column). The new-session button matches the official button forwarded through the session-action HOC slot (`[data-slot-children="sidebar.session.action"] > button` or `[data-slot="sidebar.session.action"] > button`). Plugin panel rows match `button:has([data-dsh-panel-entry])`.

## Alternatives considered

- **`div:has(> div > [data-slot="main"])` for the column.** Rejected: a new descendant-sensitive `:has` rule is re-evaluated up every ancestor chain on each DOM insertion and pushed the adapter match-batching storm test over its 20,000-call bound. The `climb` rule keeps the same anchor without adding a `:has` rule to the hot reanchor pass.
- **Keeping the `_fade` rule for older shells.** Rejected: the selector never matched the current camelCase `scrollFade` class and the span is outside `[data-slot="sidebar.workspaces"]`, so the rule is dead.
- **Replacing every skin CSS `[class*=` selector in this change.** Rejected for now: the catalog skins still carry roughly 9,000 class-fragment selectors across host internals that mostly have no stable attribute; those rules are cosmetic, scoped to `html[data-dsh-skin]`, and need per-skin visual verification plus additional semantic hooks. This change covers the runtime shims and the skin hook scripts; the skin CSS migration (`skins/*/patches.css`) remains a separate task.

## Consequences

- `src/client/**` and `skins/*/hooks.mjs` have no `[class*=` host selector; `tests/stable-host-hooks.spec.ts` guards both and pins the new stable adapter selectors.
- `tests/semantic-adapter.spec.ts`, `tests/skin-runtime.spec.ts`, `tests/shell-rendering.spec.ts` and `tests/background.spec.ts` were updated to the stable hooks; the adapter match-batching bound stays green.
- Skin hook fixtures in `tests/maid-atelier-hooks.spec.ts` now build `data-dsh-frame` / `data-pane="sidebar"` shapes; `skins/*/patches.css` is unchanged.
