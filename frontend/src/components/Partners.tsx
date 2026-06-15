import React, { useEffect, useRef } from 'react';
import './Partners.css';

const Partners: React.FC = () => {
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
    <section className="section partners-section">
      <div className="container fade-up" ref={sectionRef}>
        <div className="partners-header">
          <h2 className="partners-title">Empresas parceiras</h2>
          <p className="partners-text">
            Junte-se a nós para explorar nossos esforços colaborativos em serviços e apoio à comunidade.
          </p>
        </div>
        
        <div className="carousel-container">
          <div className="carousel-track">
            {/* 1st Set of Cards */}
            <div className="partner-card">
              <div className="votorantim-logo">
                <div className="v-icon">
                  <div className="v-blue"></div>
                  <div className="v-green"></div>
                </div>
                <div className="v-text-group">
                  <span className="v-title-text">VOTORANTIM</span>
                  <span className="v-subtitle-text">cimentos</span>
                </div>
              </div>
            </div>

            <div className="partner-card">
              <div className="itau-logo">
                <div className="i-box">Ita-You</div>
              </div>
            </div>

            <div className="partner-card">
              <div className="weg-logo">
                <span className="w-text">Veg</span>
              </div>
            </div>

            <div className="partner-card">
              <div className="bourbon-logo">
                <span className="b-icon">B</span>
                <span className="b-text">Hoteis</span>
              </div>
            </div>

            {/* 2nd Set of Cards (Duplicated for infinite scroll) */}
            <div className="partner-card">
              <div className="votorantim-logo">
                <div className="v-icon">
                  <div className="v-blue"></div>
                  <div className="v-green"></div>
                </div>
                <div className="v-text-group">
                  <span className="v-title-text">VOTORANTIM</span>
                  <span className="v-subtitle-text">cimentos</span>
                </div>
              </div>
            </div>

            <div className="partner-card">
              <div className="itau-logo">
                <div className="i-box">Ita-You</div>
              </div>
            </div>

            <div className="partner-card">
              <div className="weg-logo">
                <span className="w-text">Veg</span>
              </div>
            </div>

            <div className="partner-card">
              <div className="bourbon-logo">
                <span className="b-icon">B</span>
                <span className="b-text">Hoteis</span>
              </div>
            </div>
          </div>
        </div>

        <div className="partners-action">
          <button className="btn-primary">Apoie esta iniciativa</button>
        </div>
      </div>
    </section>
  );
};

export default Partners;
