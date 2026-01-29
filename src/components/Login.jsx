import React, { useState } from "react";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users") || "{}");

    if (!users[username]) {
      users[username] = { password };
      localStorage.setItem("users", JSON.stringify(users));
      alert("New user created!");
    } else if (users[username].password !== password) {
      alert("Wrong password!");
      return;
    }

    onLogin(username);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={{ marginRight: "10px" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ marginRight: "10px" }}
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
