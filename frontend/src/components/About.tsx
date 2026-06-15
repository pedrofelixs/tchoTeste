import React, { useEffect, useRef } from 'react';
import logo from '../assets/logo.png';
import heroImage from '../assets/hero_image.png';
import './About.css';

const About: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section about-section">
      <div className="container about-container fade-up" ref={sectionRef}>
        {/* Left — big image */}
        <div className="about-image-side">
          <img src={logo} alt="Voluntários em ação" className="about-img" />
        </div>

        {/* Right — text */}
        <div className="about-text-side">
          <h2 className="about-title">Quem somos?</h2>
          <p className="about-text">
            Uma plataforma digital B2B2C projetada para conectar ONGs, voluntários e
            empresas patrocinadoras. Nosso foco é transformar o engajamento cívico em
            impacto social real e mensurável, utilizando tecnologia para validar
            participações e incentivar a recorrência por meio de benefícios auditáveis.
          </p>
        </div>
      </div>
    </section>
  );
};

export default About;
