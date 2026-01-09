import express, { Application, Request, Response } from 'express';
import nunjucks from 'nunjucks';
import path from 'path';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Configure Nunjucks - use process.cwd() for project root
const viewsPath = path.join(process.cwd(), 'src', 'views');
const publicPath = path.join(process.cwd(), 'public');

console.log('Views path:', viewsPath);
console.log('Public path:', publicPath);

// Configure nunjucks environment
const env = nunjucks.configure(viewsPath, {
  autoescape: true,
  express: app,
  watch: true,
});

// Set view engine
app.set('view engine', 'njk');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(publicPath));

// Test route
app.get('/test', (req: Request, res: Response) => {
  res.send('Server is working!');
});

// Routes
app.get('/', (req: Request, res: Response) => {
  res.render('index.njk', {
    title: '💎 Minesweeper Deluxe',
    difficulties: [
      { name: 'Beginner', rows: 9, cols: 9, mines: 10, emoji: '🌱' },
      { name: 'Intermediate', rows: 16, cols: 16, mines: 40, emoji: '🌿' },
      { name: 'Expert', rows: 16, cols: 30, mines: 99, emoji: '🌳' },
      { name: 'Custom', rows: 0, cols: 0, mines: 0, emoji: '⚙️' },
    ],
    themes: [
      'light', 'dark', 'cupcake', 'cyberpunk', 'retro',
      'valentine', 'halloween', 'forest', 'aqua', 'luxury',
      'dracula', 'night', 'coffee', 'synthwave'
    ],
  });
});

// API Routes for high scores
app.get('/api/scores', (req: Request, res: Response) => {
  res.json({ message: 'Scores are stored client-side in localStorage' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  🎮 ═══════════════════════════════════════════════════════
  
     💎 Minesweeper Deluxe is running!
     
     🌐 Open: http://localhost:${PORT}
     
     🎨 Features:
        • 14 Beautiful DaisyUI Themes
        • Multiple Difficulty Levels
        • High Score Tracking
        • Sound Effects
        • Smooth Animations
        
  ═══════════════════════════════════════════════════════ 🎮
  `);
});
