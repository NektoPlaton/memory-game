import React, { useState } from "react";
import GameBoard from "./components/GameBoard";
import Login from "./components/Login";
import "./App.css";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [username, setUsername] = useState(null);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    if (!darkMode) document.body.classList.add("dark");
    else document.body.classList.remove("dark");
  };

  if (!username)
    return <Login onLogin={(name) => setUsername(name)} />;

  return (
    <div className="App">
      <h1>Memory Game</h1>
      <button onClick={toggleTheme} style={{ marginBottom: "10px" }}>
        Switch Theme
      </button>
      <GameBoard username={username} />
    </div>
  );
}

export default App;
