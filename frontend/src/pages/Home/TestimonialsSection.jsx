import "./TestimonialsSection.css";
import testimonials from "./testimonialData";

import { FaQuoteLeft, FaStar } from "react-icons/fa";

const TestimonialsSection = () => {
  // Duplicate testimonials for seamless infinite scrolling
  const firstRow = [...testimonials, ...testimonials];
  const secondRow = [...testimonials.slice().reverse(), ...testimonials.slice().reverse()];

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="testimonials-container">

        {/* Section Heading */}
        <div className="testimonials-title">

          <span className="testimonials-badge">
            ✨ Client Testimonials
          </span>

          <h2 className="testimonials-heading">
            Hear From Our Happy Clients
          </h2>

          <p className="testimonials-description">
            Every healing journey is unique. Discover how Reiki Healing,
            Tarot Reading, Angel Healing and Spiritual Guidance have
            transformed the lives of our clients.
          </p>

        </div>

        {/* First Row */}
        <div className="testimonial-marquee">

          <div className="testimonial-track">

            {firstRow.map((item, index) => (

              <div
                className="testimonial-card"
                key={`${item.id}-${index}`}
              >

                <FaQuoteLeft className="quote-icon" />

                <div className="testimonial-stars">
                  {[...Array(item.rating)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>

                <p className="testimonial-review">
                  "{item.review}"
                </p>

                <div className="testimonial-footer">

                  <div className="testimonial-avatar">
                    {item.initials}
                  </div>

                  <div>

                    <h4>{item.name}</h4>

                    <span>{item.location}</span>

                    <p>{item.service}</p>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </div>


      </div>
    </section>
  );
};

export default TestimonialsSection;