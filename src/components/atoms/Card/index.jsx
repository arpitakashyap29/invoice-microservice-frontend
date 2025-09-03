import React, { useState } from "react";
import "./Card.css";

const Card = ({ data, icon, boxContent }) => {
  const [isBoxOpen, setIsBoxOpen] = useState(false);

  const toggleBox = () => {
    setIsBoxOpen(!isBoxOpen);
  };

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <span className="card-icon" onClick={toggleBox}>
            {icon}
          </span>
        </div>
        <div className="card-body">
          {data.map((item, index) => (
            <div key={index} className="card-item">
              <span className="card-label">{item.label}</span>
              <span className="card-value">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`slide-box ${isBoxOpen ? "open" : ""}`}>{boxContent}</div>
    </div>
  );
};

export default Card;
