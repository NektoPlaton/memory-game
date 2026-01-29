import React from "react";
import "./Card.css";

export default function Card({ card, onClick }) {
  return (
    <div
      className={`card ${card.flipped || card.matched ? "flipped" : ""}`}
      onClick={() => onClick(card.id)}
    >
      <div className="card-inner">
        <div className="card-front">
          <img src={card.image} alt="card" />
        </div>
        <div className="card-back"></div>
      </div>
    </div>
  );
}
