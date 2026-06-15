import React from 'react';
import bannerImage from '../assets/banner.png';
import './Banner.css';

const Banner: React.FC = () => {
  return (
    <section className="banner-section">
      <div className="container">
        <img src={bannerImage} alt="Unidos fazemos a diferença" className="banner-image" />
      </div>
    </section>
  );
};

export default Banner;
