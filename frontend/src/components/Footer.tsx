import React from 'react';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer-section">
      <div className="container footer-container">
        <div className="footer-left">
          <h2 className="footer-slogan">
            Conectando propósitos,<br/>
            validando ações e<br/>
            gerando oportunidades.
          </h2>
        </div>
        
        <div className="footer-right">
          <div className="footer-contact">
            <div>
              <h4>Email</h4>
              <p>atendimento@tcho.com</p>
            </div>
            <div>
              <h4>Telefone / Whatsapp</h4>
              <p>(41) 99999-9999</p>
            </div>
          </div>
          <div className="footer-disclaimer">
            <p>
              Para mais informações por favor entre
              em contato com os canais de nossa equipe.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
