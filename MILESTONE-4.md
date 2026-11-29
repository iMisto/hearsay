# Milestone 4: the game

Status: built and played on the dev machine, 2026-11-28. Not deployed.

## Done when

| # | Item | State |
|---|---|---|
| 1 | A Phaser block with four locations | Done: one street, 96 x 20 tiles, a quarter of it per location |
| 2 | Walking | Done: WASD and arrows, with collisions. No touch walking |
| 3 | Dialogue with streaming text and typed input | Done, against the real service |
| 4 | Notebook | Done: entries grouped by witness, each opening its card |
| 5 | Accuse at the precinct | Done: the desk beside the precinct doors |

## Play it

Two terminals, from the repository root and from `web/`:

```bash
uv run uvicorn api.app:app --port 8787
pnpm dev          # then open http://localhost:3000
```

The API needs `.env` (the database URL and the Anthropic key). Port 8000 is taken on the dev machine.

## What is built

```
web/src/
  api.ts            the only caller of the FastAPI service; reads the turn's event stream
  stores/game.ts    the one engine: session, turns, drafts, notebook, open panel, accusation
  hooks/            useGameScreen (composes the rest), useDialogueScreen, useNotebookScreen,
                    useAccuseScreen, useStreet (owns the Phaser game)
  game/             street.ts (the scene), block.ts (the map as data), types.ts (the contract)
  atoms/ molecules/ organisms/ screens/ views/     22 components, each with stories
  Anatomy.mdx       the map of all of the above
web/.storybook/     config, and fixtures with a scripted server
web/public/street/  the tile sheet (Kenney RPG Urban Pack, CC0)
CREDITS.md          the art and the fonts
```

How it plays:

- The intro states the case and the keys. "Take the case" opens a session.
- You walk one rainy block at night. The camera follows; the top-left corner names where you are and how many questions are left.
- In reach of a witness, a prompt offers E. The dialogue opens along the bottom with the street still visible, and the street pauses.
- A reply streams in the serif. If it cites cards, each appears under it as an amber chip ("Filed", or "On file" if already held). The chip opens the card in the notebook.
- N opens the notebook: entries by witness on the left, the selected card as a typed sheet on the right.
- E at the precinct desk opens the accusation: one suspect, up to three notebook entries. Three tries. A correct one shows the epilogue.

## Decisions made while building

- **One continuous street, not four screens.** `SPEC.md` said "one screen per location". Walking from one to the next without a cut is what makes it a block. Each location owns a quarter of the width.
- **Everyone stands outside.** There are no interiors, so the bartender is at the Blue Lantern's door. Interiors would need a second tile set.
- **The React hook owns the Phaser game.** The plan was an organism with a mount effect; the tier check forbids effects below views.
- **The interface is never drawn in the canvas.** The prompt, the location name and the notebook button are React over it.
- **The outcome is not labelled.** The player tells an answer from a deflection by what the witness says. Only a filed card is marked.

## Checked

- `pnpm check` (Biome, `tsc`, the tier check) and `pnpm build` pass.
- Played in headless Edge against the local API and the `dev` database: the intro, walking, a cited answer that filed its card, a deflection, the notebook opened from the chip and from N, the accuse form.
- The case was played to its end through the API: two earned evidence cards and the right suspect returned the epilogue; a wrong suspect did not; unearned evidence was refused.
- Every screen's stories were opened and looked at.

## Not done, or not checked

- Touch. On a phone there is no way to walk; the witnesses are reachable only through the hidden keyboard buttons.
- The inspector (milestone 5). The store keeps the data for it.
- A reload keeps the notebook but not the conversations.
- Stories are not run as tests in CI.
- `break-ui`, `review-animations` and `mobile-native` have not been run on any screen.
- The accuse flow was checked through the API and as stories, but a correct accusation was not clicked through in the browser.
- No sound.
- Deployment of the client, and with it whether one Vercel project can hold both parts.
