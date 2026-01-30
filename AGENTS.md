# MCP Servers

This project uses the following MCP servers:

## Chrome DevTools

```json
{
  "name": "chrome-devtools",
  "command": "npx",
  "args": ["-y", "chrome-devtools-mcp@latest"]
}
```

Capabilities:
- Browser automation
- Page interaction
- Network monitoring
- Console access

---

# Project Context

## Overview
Building a music player H5 web application with Vue 3, TypeScript, and Element Plus icons. The app uses an Apple-style design with glassmorphism effects, gradients, and smooth animations.

## Tech Stack
- Vue 3 with Composition API and `<script setup>` syntax
- TypeScript
- Pinia for state management
- Vue Router
- Element Plus (icons only)
- SCSS for nested styling
- API: NetEase Cloud Music API at `http://localhost:4000`

## Project Structure
```
src/
├── types/
│   └── music.ts          - Song, Playlist, Artist interfaces
├── stores/
│   └── player.ts         - Global player state management
├── services/
│   └── musicApi.ts       - API calls to localhost:4000 (NetEase format)
├── router/
│   └── index.ts          - Routes: /, /search, /player/:id
├── views/
│   ├── HomeView.vue      - Recommended playlists, popular songs, new songs
│   ├── SearchView.vue    - Search with song/artist tabs
│   └── PlayerView.vue    - Full player with lyrics
├── App.vue               - Header, mini-player bar
└── main.ts               - App entry point
```

## Completed Features
1. Project initialization with Vue 3 + TypeScript
2. Router configuration with page transitions
3. App layout with header and mini-player
4. Home page with Apple-style cards
5. Search page with real-time search
6. Player page with lyrics and scrubber
7. API integration and data transformation
8. Element Plus icons properly imported
9. SCSS support for nested styles
10. Fixed play/pause state sync after page refresh (PlayerView.vue:87-98)
11. Fixed progress bar thumb not moving during playback (PlayerView.vue:44)
12. Fixed next song not auto-playing (PlayerView.vue:115-129)
13. Updated button styles to dark Apple Music theme (purple gradient play button, glassmorphism controls)
14. Fixed song index auto-calculation for playlist navigation (player.ts:63-67)

## Known Issues
- Song images not rendering (needs investigation)
- Audio URLs not fully working with NetEase API
- Need to adjust spacing/margins per user feedback

## Current Tasks
- [ ] Fix song image rendering issue
- [ ] Refine Apple-style design (reduce margins)
- [ ] Add actual audio URL handling from API
- [ ] Test full player flow

## Key Commands
- `npm run dev` - Start development server
- `npm run type-check` - Run TypeScript type check
- `npm run build` - Build for production
