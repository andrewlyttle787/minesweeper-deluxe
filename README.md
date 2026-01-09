# 💎 Minesweeper Deluxe

A premium Minesweeper game built with Express, Nunjucks, Tailwind CSS, and DaisyUI.

![Minesweeper Deluxe](https://img.shields.io/badge/Minesweeper-Deluxe-8b5cf6?style=for-the-badge)

## ✨ Features

- 🎨 **14 Beautiful Themes** - Dracula, Cyberpunk, Synthwave, Coffee, and more!
- 🎮 **Multiple Difficulty Levels** - Beginner, Intermediate, Expert, + Custom
- 🔊 **Sound Effects** - Web Audio API-based sounds for immersive gameplay
- 🏆 **High Score Tracking** - Saved locally with medals 🥇🥈🥉
- ✨ **Smooth Animations** - Cell reveals, flag planting, confetti on victory
- 📱 **Responsive Design** - Works beautifully on desktop and mobile
- 🖱️ **Full Controls** - Left click, right click, and chord (middle click)

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

Then open http://localhost:3000 in your browser!

## 🛠️ Development

```bash
# Run in development mode with hot reload
npm run dev
```

## 🎯 How to Play

| Action | Control |
|--------|---------|
| Reveal cell | Left Click |
| Flag/unflag mine | Right Click |
| Chord (reveal neighbors) | Middle Click |

## 🎨 Tech Stack

- **Backend**: Express.js + Nunjucks templating
- **Styling**: Tailwind CSS v4 + DaisyUI
- **Language**: TypeScript
- **Audio**: Web Audio API

## 📁 Project Structure

```
├── src/
│   ├── server.ts          # Express server
│   ├── views/
│   │   └── index.njk      # Main game template
│   └── styles/
│       └── main.css       # Tailwind + custom styles
├── public/
│   ├── js/
│   │   ├── game.js        # Game engine
│   │   └── sounds.js      # Sound effects
│   └── css/
│       └── styles.css     # Compiled CSS
└── dist/                  # Compiled TypeScript
```

## 📜 License

MIT

---

Made with ❤️ using Express, Nunjucks, Tailwind & DaisyUI
