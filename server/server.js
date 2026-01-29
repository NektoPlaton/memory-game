import express from "express";
import fs from "fs";
import cors from "cors";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const DB_FILE = "./db.json";

// Функции для чтения/записи базы
function readDB() {
  if (!fs.existsSync(DB_FILE)) return { games: {}, scores: {} };
  return JSON.parse(fs.readFileSync(DB_FILE));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Сохраняем прогресс игрока
app.post("/api/save", (req, res) => {
  const { username, boardSize, cards, flips, time } = req.body;
  const db = readDB();
  if (!db.games) db.games = {};
  if (!db.games[username]) db.games[username] = {};
  db.games[username][boardSize] = { cards, flips, time };
  writeDB(db);
  res.json({ ok: true });
});

// Загружаем прогресс игрока
app.post("/api/load", (req, res) => {
  const { username, boardSize } = req.body;
  const db = readDB();
  const game = db.games?.[username]?.[boardSize] || null;
  res.json({ found: !!game, game });
});

// Получаем топ рекордов
app.get("/api/scores/:boardSize", (req, res) => {
  const { boardSize } = req.params;
  const db = readDB();
  const scores = db.scores?.[boardSize] || [];
  res.json(scores);
});

// Сохраняем рекорд
app.post("/api/scores", (req, res) => {
  const { username, boardSize, flips, time } = req.body;
  const db = readDB();
  if (!db.scores) db.scores = {};
  if (!db.scores[boardSize]) db.scores[boardSize] = [];
  db.scores[boardSize].push({ username, flips, time });
  db.scores[boardSize].sort((a, b) => a.time - b.time || a.flips - b.flips);
  db.scores[boardSize] = db.scores[boardSize].slice(0, 5);
  writeDB(db);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
