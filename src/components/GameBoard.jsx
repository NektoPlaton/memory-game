import React, { useState, useEffect } from "react";
import Card from "./Card";

import card1 from "../assets/images/card1.png";
import card2 from "../assets/images/card2.png";
import card3 from "../assets/images/card3.png";
import card4 from "../assets/images/card4.png";
import card5 from "../assets/images/card5.png";
import card6 from "../assets/images/card6.png";

import matchSoundFile from "../assets/sounds/match.mp3";
import failSoundFile from "../assets/sounds/fail.mp3";

export default function GameBoard({ username }) {
  const allCardImages = [card1, card2, card3, card4, card5, card6];

  const boardOptions = [
    { label: "2 x 3", rows: 2, cols: 3 },
    { label: "2 x 4", rows: 2, cols: 4 },
    { label: "3 x 4", rows: 3, cols: 4 },
  ];

  const [boardSize, setBoardSize] = useState(boardOptions[0]);
  const [cards, setCards] = useState([]);
  const [firstCard, setFirstCard] = useState(null);
  const [secondCard, setSecondCard] = useState(null);
  const [flips, setFlips] = useState(0);
  const [time, setTime] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const matchSound = new Audio(matchSoundFile);
  const failSound = new Audio(failSoundFile);

  const shuffleArray = (array) => array.sort(() => Math.random() - 0.5);

  const generateCards = () => {
    const totalCards = boardSize.rows * boardSize.cols;
    const pairCount = totalCards / 2;

    let imagesNeeded;
    if (pairCount <= 3) imagesNeeded = allCardImages.slice(0, 3);
    else if (pairCount <= 4) imagesNeeded = allCardImages.slice(0, 4);
    else imagesNeeded = allCardImages.slice(0, 6);

    let cardArray = [];
    for (let i = 0; i < pairCount; i++) {
      const img = imagesNeeded[i % imagesNeeded.length];
      cardArray.push(
        { id: i * 2 + 1, image: img, flipped: false, matched: false },
        { id: i * 2 + 2, image: img, flipped: false, matched: false }
      );
    }

    return shuffleArray(cardArray);
  };

  const saveGameServer = async () => {
    await fetch("http://localhost:4000/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        boardSize: boardSize.label,
        cards,
        flips,
        time,
      }),
    });
  };

  const loadGameServer = async () => {
    const res = await fetch("http://localhost:4000/api/load", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, boardSize: boardSize.label }),
    });
    const data = await res.json();
    if (data.found) {
      setCards(data.game.cards);
      setFlips(data.game.flips);
      setTime(data.game.time);
      setGameOver(data.game.cards.every((c) => c.matched));
      setGameStarted(true);
    } else {
      resetGame();
    }
  };

  const resetGame = () => {
    const newCards = generateCards();
    setCards(newCards);
    setFirstCard(null);
    setSecondCard(null);
    setFlips(0);
    setTime(0);
    setGameOver(false);
    setGameStarted(true);
  };

  useEffect(() => {
    loadGameServer();
  }, [boardSize]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const timer = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [gameStarted, gameOver]);

  const handleCardClick = (id) => {
    if (!gameStarted || gameOver) return;

    setFlips((prev) => prev + 1);

    const newCards = cards.map((c) =>
      c.id === id && !c.flipped ? { ...c, flipped: true } : c
    );
    setCards(newCards);

    const clickedCard = newCards.find((c) => c.id === id);
    if (!firstCard) setFirstCard(clickedCard);
    else if (!secondCard && clickedCard.id !== firstCard.id) setSecondCard(clickedCard);
  };

  useEffect(() => {
    if (firstCard && secondCard) {
      if (firstCard.image === secondCard.image) {
        setCards((prev) =>
          prev.map((c) =>
            c.image === firstCard.image ? { ...c, matched: true } : c
          )
        );
        matchSound.play();
      } else {
        failSound.play();
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstCard.id || c.id === secondCard.id
                ? { ...c, flipped: false }
                : c
            )
          );
        }, 1000);
      }
      setFirstCard(null);
      setSecondCard(null);
    }
  }, [firstCard, secondCard]);

  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched)) {
      setGameOver(true);
      saveScoreServer();
    }
  }, [cards]);

  useEffect(() => {
    if (gameStarted) saveGameServer();
  }, [cards, flips, time]);

  const saveScoreServer = async () => {
    await fetch("http://localhost:4000/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        boardSize: boardSize.label,
        flips,
        time,
      }),
    });
  };

  const [topScores, setTopScores] = useState([]);

  const loadTopScores = async () => {
    const res = await fetch(`http://localhost:4000/api/scores/${boardSize.label}`);
    const data = await res.json();
    setTopScores(data);
  };

  useEffect(() => {
    loadTopScores();
  }, [boardSize, gameOver]);

  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <label>
          Board Size:{" "}
          <select
            value={boardSize.label}
            onChange={(e) =>
              setBoardSize(boardOptions.find((b) => b.label === e.target.value))
            }
          >
            {boardOptions.map((opt) => (
              <option key={opt.label} value={opt.label}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div style={{ marginBottom: "10px" }}>
        <strong>Flips:</strong> {flips} | <strong>Time:</strong> {time}s
      </div>

      {!gameStarted && (
        <button onClick={resetGame}>Start Game</button>
      )}

      {gameOver && (
        <div style={{ marginBottom: "10px" }}>
          <strong>🎉 You Won!</strong>
          <button onClick={resetGame} style={{ marginLeft: "10px" }}>
            Restart
          </button>
        </div>
      )}

      <div
        className="game-board"
        style={{ gridTemplateColumns: `repeat(${boardSize.cols}, 1fr)` }}
      >
        {cards.map((card) => (
          <Card key={card.id} card={card} onClick={handleCardClick} />
        ))}
      </div>

      <div style={{ marginTop: "20px" }}>
        <h3>Top Scores ({boardSize.label})</h3>
        <ul>
          {topScores.map((s, i) => (
            <li key={i}>
              {s.username} — {s.time}s / {s.flips} flips
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
