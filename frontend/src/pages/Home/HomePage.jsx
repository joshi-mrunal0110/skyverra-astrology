import Navbar from "../../components/Navbar/Navbar";
import HeroSection from "./HeroSection";
import AboutSection from "./AboutSection";
import ServicesSection from "./ServicesSection";
import GallerySection from "./GallerySection";
import TestimonialsSection from "./TestimonialsSection";
import ContactSection from "./ContactSection";
import FooterSection from "./FooterSection";

/*import CoursesSection from "./CoursesSection";

import Footer from "../../components/Footer/Footer";*/

import "./Home.css";


function HomePage() {
  return (
    <>
      <Navbar />

      <section id="home">
        <HeroSection />
      </section>

      <section id="about">
        <AboutSection />
      </section>

      <section id="services">
        <ServicesSection />
      </section>

      <section id="gallery">
        <GallerySection />
      </section>

      <section id="testimonials">
        <TestimonialsSection />
      </section>

      <section id="contact">
        <ContactSection />
      </section>

      <section id="footer">
        <FooterSection />
      </section>
      
    {/*
      <section id="courses">
        <CoursesSection />
      </section>     

      

      <section id="contact">
        <Footer />
      </section>*/}
    </>
  );
}

export default HomePage;