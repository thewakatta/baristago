# BaristaGo

A game that teaches you to be a barista, step by step, in Turkish and English. Built with Expo (web first, iOS and Android from the same code).

- `src/lib/course.ts`: chapters, lessons and all lesson text
- `src/lib/drinks.ts`, `src/lib/tools.ts`: recipes, target zones and scoring
- `src/lib/game.ts`: XP, stars, streaks and daily goals
- `src/ui`: illustrations and mini-games
- `src/app`: screens

```
npm install
npm run web        # develop
npm run typecheck
npm run build      # web build in dist/
```

## Publish

```
npm run build && npx eas-cli@latest deploy --prod --non-interactive
```

This updates https://baristago.expo.app. `.eas/workflows/deploy-web.yml` does the same on every push to `main`, once the GitHub repository is connected in the Expo project settings.

Keep `asyncRoutes` off in `app.json`: Expo's hosting doesn't serve the `[id]-….js` file it creates, and lessons then fail to open.
