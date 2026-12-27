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

`.eas/workflows/deploy-web.yml` publishes to expo.app on every push to `main`, once the repository is linked to an Expo project.
