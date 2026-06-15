import React from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import Banner from '../components/Banner';
import Partners from '../components/Partners';
import Footer from '../components/Footer';

const Home: React.FC = () => {
  return (
    <div className="home-page">
      <Hero />
      <About />
      <Banner />
      <Partners />
      <Footer />
    </div>
  );
};

export default Home;
