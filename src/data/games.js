export const games = [
  { id: 'arrow-escape', title: 'Arrow Escape', description: 'Clear the paths and guide every arrow off the board.', category: 'Puzzle', icon: '↗️', difficulty: 'Easy to Expert', featured: true, playable: true },
  { id: 'focus-circle', title: 'Focus Circle', description: 'Find the shuffled numbers in order before time runs out.', category: 'Brain Games', icon: '🎯', difficulty: 'Medium', featured: true, playable: true },
  { id: 'snake', title: 'Snake', description: 'Eat, grow, and avoid crashing in this arcade classic.', category: 'Arcade', icon: '🐍', difficulty: 'Easy', featured: true, playable: true },
  { id: '2048', title: '2048', description: 'Combine matching tiles and build the legendary 2048 tile.', category: 'Number Games', icon: '🔢', difficulty: 'Medium', featured: true, playable: true },
  { id: 'memory-match', title: 'Memory Match', description: 'Flip cards, find pairs, and train your visual memory.', category: 'Brain Games', icon: '🃏', difficulty: 'Easy', featured: true, playable: true },
  { id: 'tic-tac-toe', title: 'Tic-Tac-Toe', description: 'Play a friend or challenge the computer in three-in-a-row.', category: 'Classic', icon: '⭕', difficulty: 'Easy', featured: true, playable: true },
  { id: 'reaction-test', title: 'Reaction Test', description: 'Wait for green, then react as fast as you can.', category: 'Brain Games', icon: '⚡', difficulty: 'Easy', featured: false, playable: true },
  { id: 'minesweeper', title: 'Minesweeper', description: 'Reveal safe cells and mark every hidden mine.', category: 'Puzzle', icon: '💣', difficulty: 'Medium', featured: true, playable: true },
  { id: 'sudoku', title: 'Sudoku', description: 'Fill a valid 9x9 grid using logic and deduction.', category: 'Number Games', icon: '🔷', difficulty: 'Medium', featured: true, playable: true },
  { id: 'brick-breaker', title: 'Brick Breaker', description: 'Bounce the ball, clear bricks, and protect your lives.', category: 'Arcade', icon: '🧱', difficulty: 'Medium', featured: true, playable: true },
  { id: 'word-search', title: 'Word Search', description: 'Find hidden words in a colorful letter grid.', category: 'Word Games', icon: '🔤', difficulty: 'Medium', featured: false, playable: true },
  { id: 'solitaire', title: 'Solitaire', description: 'Build foundations and clear the classic card tableau.', category: 'Classic', icon: '♠️', difficulty: 'Hard', featured: false, playable: true },
  { id: 'arrow-runner', title: 'Arrow Runner', description: 'Jump over obstacles and keep running for a new high score.', category: 'Arcade', icon: '🏃', difficulty: 'Medium', featured: true, playable: true },
]

export const categories = ['All', 'Arcade', 'Puzzle', 'Brain Games', 'Classic', 'Word Games', 'Number Games']
export const getGame = (id) => games.find((game) => game.id === id)

export const gameInstructions = {
  'focus-circle': 'Select the shuffled numbers on the rotating circles in ascending order before time runs out. Hover over a number or hold it on a touchscreen to pause the rotation; the timer keeps running. In classic mode, find 1 to 20 in 30 seconds. Levels add more numbers or less time. Wrong selections do not advance your progress.',
  snake: 'Use arrow keys or WASD to move. On phones, swipe the board or use the directional controls. Press P to pause.',
  '2048': 'Use arrow keys or swipe the board to merge matching tiles.',
  'memory-match': 'Select cards to find every matching pair.',
  'tic-tac-toe': 'Take turns choosing cells. Match three symbols in a row.',
  'reaction-test': 'Wait until the panel turns green, then tap as quickly as possible.',
  minesweeper: 'Reveal safe cells. Right-click or long-press to flag suspected mines.',
  sudoku: 'Fill each row, column and 3x3 box with digits 1 through 9.',
  'brick-breaker': 'Move the paddle with your mouse, touch, or arrow keys.',
  'word-search': 'Press and drag across letters to select a word, forwards or backwards. Found words stay highlighted on the grid.',
  solitaire: 'Move cards by suit and descending rank. Build all four foundations in ascending suit order.',
  'arrow-runner': 'Press Arrow Up, W, Space, or tap the game to jump. Press P or use Pause to take a break.',
  'arrow-escape': 'Select arrows whose paths to the edge are clear. Remove every arrow to complete the puzzle.',
}
