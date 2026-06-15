import React from 'react';
import heroImage from '../assets/hero_image.png';
import './Hero.css';

const Hero: React.FC = () => {
  return (
    <section className="hero">
      <div className="container hero-container">
        <div className="hero-content">
          <h1 className="hero-title">Bem-vindos à<br /><span className="text-primary">TCHO</span></h1>
          <button className="btn-primary">Saiba mais</button>
        </div>
        <div className="hero-image">
          <img src={heroImage} alt="Voluntários na horta" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
