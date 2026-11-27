# 04. The witness dialogue

The "chat" in Hearsay is a conversation with one witness. It is built from shadcn/ui's AI Elements, and it is driven by the FastAPI service, not by a model library in the browser. Use these parts for everything in the dialogue; do not hand-build a message list or a composer. The hard problems in a streaming chat are scroll position, anchoring the reader's turn and not re-rendering the whole thread on every token, and these components have already solved them.

Nothing in this guide has been built or run in this repository yet. The install commands were verified upstream on 2026-11-27.

## How it differs from an ordinary assistant chat

- There are six conversations, one per witness, and each belongs to a place on the street.
- A turn ends one of three ways: ANSWER, DEFLECT or REFUSE (`SPEC.md`, "Pipeline"). The server decides, and the client learns the outcome only at the end of the turn, in the `done` event. An answer starts streaming within a second or two. A deflection or a refusal arrives after several seconds of nothing, because the server searched twice first.
- A reply may carry citations. Each cited card is filed in the notebook. That is the game's reward, so the moment a card is filed deserves to be seen.
- The witness speaks in character, in plain prose. There are no thinking steps, no tool calls, no model picker, no attachments, no markdown.
- The player's line is capped at 300 characters, and a session at 40 turns. Past a limit the witness answers with a canned refusal.
- The server holds the history. The client sends only the new question and the session id.

## What AI Elements are

They are patterns: compositions of shadcn/ui components that you copy into the project. There is no AI Elements package. The index is at `https://ui.shadcn.com/docs/ai-elements`, and every pattern has a markdown page an agent can read directly:

```
https://ui.shadcn.com/docs/ai-elements/base/<pattern>.md
```

Before building any piece of the dialogue, fetch that pattern's page, install the components it lists, and start from its markup. The patterns Hearsay uses:

| Pattern | For | Install |
| --- | --- | --- |
| `chat` | The thread | `pnpm dlx shadcn@latest add message-scroller message bubble input-group -y` |
| `message` | One turn | `pnpm dlx shadcn@latest add message bubble tooltip -y` |
| `prompt-input` | The composer | `pnpm dlx shadcn@latest add input-group -y` (leave out `attachment` and `dropdown-menu`; nothing is attached and there is no menu) |
| `inline-citation`, `sources` | A cited card inside or under a reply | Read the pattern page for its component list; not verified here |
| `suggestion` | Optional opening questions for a new player | Same |

Not used: `reasoning`, `chain-of-thought`, `tool`, `plan`, `task`, `model-selector`, and the rest of the coding-assistant patterns.

The thread has this shape:

```tsx
<MessageScrollerProvider autoScroll>
  <MessageScroller>
    <MessageScrollerViewport>
      <MessageScrollerContent>
        <MessageScrollerItem messageId={id} scrollAnchor>
          <Message align="end">
            <MessageContent>
              <Bubble align="end" variant="muted">
                <BubbleContent>{text}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </MessageScrollerItem>
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</MessageScrollerProvider>
```

`scrollAnchor` goes on the player's turn; `autoScroll` follows the reply while the reader stays at the bottom. Read the Message Scroller page (`https://ui.shadcn.com/docs/components/base/message-scroller.md`) before changing scroll behaviour.

## Where the data comes from

The pattern pages call `useChat` from `@ai-sdk/react`. Hearsay uses neither that nor TanStack AI. Take the markup from the pattern and the data from the stream below.

`POST /npcs/{id}/talk` with `{question}` and the session id returns server-sent events, in this order:

| Event | Carries | The client does |
| --- | --- | --- |
| `meta` | In-scope candidates with their ranks, the count of out-of-scope candidates, retrieval time | Stores it for the inspector |
| `delta` | A piece of text | Appends it to the witness's turn |
| `citations` | Card ids and the cited text | Attaches them to the turn and files the cards in the notebook |
| `done` | The outcome, the contact for a deflection, which steps ran and their timings | Ends the turn; marks it as answer, deflection or refusal; completes the inspector |

`SPEC.md` is the contract. If the event names or fields there change, change this table in the same commit.

`EventSource` cannot send a POST, so the stream is read with `fetch` and a reader over `response.body`. Write that once, in `src/api.ts`, as a function that takes callbacks for the four events and an `AbortSignal`. Do not write a general chat client.

## Build the dialogue before there is a server

The FastAPI service comes later than the interface can start. Write a scripted stream in `.storybook/fixtures.ts` with the same four callbacks as the real function: it emits a fixed `meta`, then the text a few characters at a time on a timer, then `citations`, then `done`. Every story and test uses it, so they run the same way every time with no network. Build and review every state this way first, then swap in the real function.

Fixture text must come from cards a player is allowed to see. Never paste from `CASE.md`, `case.yaml` or `lore/truth/` into a story; the repository is public and those files are encrypted for a reason.

## Where the pieces go

The dialogue follows the tiers from guide 03.

- `src/hooks/useDialogueScreen.ts` is the only place the stream is started. It returns one `DialogueScreenModel`: the witness (name, role, place), the turns, the status, the draft, the turns left, and the callbacks.
- `src/screens/DialogueScreen.tsx` takes that model and renders the thread and the composer. It has a story for every state below.
- A turn row, a citation chip, the composer and the witness header are molecules and organisms built from the parts in `src/components/ui`.
- The draft text is state, so it lives in the hook, and the composer receives `value` and `onChange`.
- The notebook is fed by the same hook through a store (`src/stores`), so a card filed in the dialogue appears in the notebook without a second request.

## States the dialogue screen must have a story for

- A witness you have not spoken to yet.
- Your question sent and nothing back yet.
- Text streaming.
- An answer with one citation, and one with several.
- An answer with no citation (it files nothing, and should not look like it did).
- A deflection that names another witness and where to find them.
- A refusal. Its text is a fixed line from the witness's sheet and arrives all at once, not streamed.
- A canned refusal after a server error or a rate limit, with a way to try again.
- The turn cap reached: the composer is disabled and says why.
- A draft at the 300-character limit.
- A long conversation scrolled away from the bottom, where the jump-to-latest button shows.
- A cited card you already hold (it is not filed twice).

## Loaders

Use loading.dev for every in-progress indicator (setup in guide 03), through the app's `ThinkingIndicator` atom.

- **Waiting for the first token:** the indicator alone, where the reply will appear. `SPEC.md` aims for under 1.5 seconds warm for an answer. A deflection or a refusal takes several seconds, and so does a cold server, so this state must look deliberate for that long: a witness thinking it over, not a hung page.
- **Once text streams,** the text is the progress signal and the indicator goes away. One indicator at a time.

## Behaviour to get right

- Enter sends, Shift+Enter makes a new line, and sending is disabled while a reply is streaming.
- After sending, focus stays in the composer.
- Opening the dialogue pauses the street and releases its keyboard capture (guide 03). Escape closes the dialogue and gives the keys back. Typing "e" or "n" in the composer must type a letter, not open the notebook.
- Register panel shortcuts with TanStack Hotkeys and show them in tooltips.
- Render the witness's text as plain text. It is never HTML and never markdown.
- A citation is a control: it opens the card it cites, in the notebook. It has a visible focus state and an accessible name that includes the card's title.
- When a card is filed, say so near the reply ("Filed: Rosie's account of Tuesday night"), and announce it to screen readers through a polite live region. Do not rely on an animation alone.
- Do not show the decision as a label to the player. An answer, a deflection and a refusal are told apart by what the witness says. The inspector is where the decision is named.
- Do not virtualise the thread. A session has at most 40 turns.
- Motion in the thread is small and quick. New turns may fade and rise a few pixels; streaming text does not animate per token. A filed card is the one place a little more is earned. Use the `animate` skill for it, and `review-animations` before calling it done.
