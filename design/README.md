# Design spreadsheets

The game's numbers come from Caleb's design spreadsheets. They are not committed
while the repository is public. To rebuild the game config:

1. Copy the `.xlsx` files into this folder (same file names as in the project).
2. Run `pnpm config:build`.

This writes `packages/config/generated/*.json`, which *is* committed, so the app
builds without the spreadsheets.
