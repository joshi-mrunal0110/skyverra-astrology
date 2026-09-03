import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  FaArrowDown,
  FaArrowUp,
  FaClock,
  FaRupeeSign,
  FaChevronRight,
  FaHome,
} from "react-icons/fa";

import servicesData from "../../data/servicesData";

import "./ServicesPage.css";

function ServicesPage() {
  const [expandedService, setExpandedService] = useState(null);

  const location = useLocation();

  // ==========================================
  // OPEN SERVICE FROM URL HASH
  // ==========================================

  useEffect(() => {
    const serviceId = location.hash.replace("#", "");

    if (!serviceId) {
      return;
    }

    const serviceExists = servicesData.some(
      (service) => service.id === serviceId
    );

    if (serviceExists) {
      setExpandedService(serviceId);

      setTimeout(() => {
        document
          .getElementById(serviceId)
          ?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
      }, 100);
    }
  }, [location.hash]);

  // ==========================================
  // TOGGLE SERVICE
  // ==========================================

  const toggleService = (id) => {
    setExpandedService((current) =>
      current === id ? null : id
    );
  };

  return (
    <main className="services-page">

      {/* ==========================================
          BREADCRUMB
      ========================================== */}

      <div className="services-breadcrumb-container">

        <nav
          className="services-breadcrumb"
          aria-label="Breadcrumb"
        >

          <Link
            to="/"
            className="breadcrumb-home"
          >
            <FaHome />
            <span>Home</span>
          </Link>

          <FaChevronRight className="breadcrumb-separator" />

          <span className="breadcrumb-current">
            Services
          </span>

        </nav>

      </div>


      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <section className="services-page-header">

        <span className="services-page-tag">
          ✨ Our Healing Services
        </span>

        <h1>
          Transform Your Mind, Body & Soul
        </h1>

        <p>
          Explore our range of spiritual wellness and
          healing sessions designed to support relaxation,
          clarity, emotional balance and self-discovery.
        </p>

      </section>


      {/* ==========================================
          SERVICES
      ========================================== */}

      <section className="all-services-container">

        {servicesData.map((service) => {

          const isExpanded =
            expandedService === service.id;

          return (
            <article
              className={`detailed-service-card ${
                isExpanded ? "expanded" : ""
              }`}
              key={service.id}
              id={service.id}
            >

              {/* ==================================
                  SERVICE HEADER
              ================================== */}

              <div className="service-main-content">

                {/* Icon */}

                <div className="detailed-service-icon">
                  {service.icon}
                </div>


                {/* Information */}

                <div className="service-main-info">

                  <span className="service-category-label">
                    {service.category}
                  </span>

                  <h2>
                    {service.title}
                  </h2>

                  <p className="service-short-description">
                    {service.shortDescription}
                  </p>


                  {/* Price */}

                  <div className="service-price">

                    <FaRupeeSign />

                    <span>
                      {service.price}
                    </span>

                    {service.priceLabel && (
                      <small>
                        {service.priceLabel}
                      </small>
                    )}

                  </div>


                  {/* Learn More */}

                  <button
                    type="button"
                    className="learn-more-button"
                    onClick={() =>
                      toggleService(service.id)
                    }
                    aria-expanded={isExpanded}
                  >

                    {isExpanded
                      ? "Learn Less"
                      : "Learn More"}

                    {isExpanded ? (
                      <FaArrowUp />
                    ) : (
                      <FaArrowDown />
                    )}

                  </button>

                </div>

              </div>


              {/* ==================================
                  EXPANDED CONTENT
              ================================== */}

              <div
                className={`service-expanded-content ${
                  isExpanded ? "show" : ""
                }`}
              >

                <div className="service-expanded-inner">

                  {/* ==================================
                      OVERVIEW
                  ================================== */}

                  {service.details?.overview && (
                    <div className="service-description">

                      <h3>
                        About This Service
                      </h3>

                      <p>
                        {service.details.overview}
                      </p>

                    </div>
                  )}


                  {/* ==================================
                      PRICING OPTIONS
                  ================================== */}

                  {service.details?.pricing &&
                    service.details.pricing.length > 0 && (

                      <div className="service-pricing-section">

                        <h3>
                          Pricing
                        </h3>

                        <div className="pricing-grid">

                          {service.details.pricing.map(
                            (pricing, index) => (

                              <div
                                className="pricing-box"
                                key={index}
                              >

                                <span>
                                  {pricing.label}
                                </span>

                                <strong>
                                  {pricing.value}
                                </strong>

                              </div>

                            )
                          )}

                        </div>

                      </div>
                    )}


                  {/* ==================================
                      DURATION / MODE
                  ================================== */}

                  {(service.details?.duration ||
                    service.details?.mode) && (

                    <div className="service-details-grid">

                      {service.details.duration && (
                        <div className="service-detail-box">

                          <FaClock />

                          <div>

                            <span>
                              Duration
                            </span>

                            <strong>
                              {service.details.duration}
                            </strong>

                          </div>

                        </div>
                      )}


                      {service.details.mode && (
                        <div className="service-detail-box">

                          <span className="detail-icon">
                            ✨
                          </span>

                          <div>

                            <span>
                              Available Mode
                            </span>

                            <strong>
                              {service.details.mode}
                            </strong>

                          </div>

                        </div>
                      )}

                    </div>
                  )}


                  {/* ==================================
                      DETAILED SECTIONS
                  ================================== */}

                  {service.details?.sections?.map(
                    (section, index) => (

                      <div
                        className="service-information-section"
                        key={index}
                      >

                        <h3>
                          {section.title}
                        </h3>


                        {Array.isArray(
                          section.content
                        ) ? (

                          <ul>

                            {section.content.map(
                              (item, itemIndex) => (

                                <li
                                  key={itemIndex}
                                >

                                  <span className="content-bullet">
                                    ✦
                                  </span>

                                  <span>
                                    {item}
                                  </span>

                                </li>

                              )
                            )}

                          </ul>

                        ) : (

                          <p>
                            {section.content}
                          </p>

                        )}

                      </div>

                    )
                  )}


                  {/* ==================================
                      CLOSE DETAILS
                  ================================== */}

                  <button
                    type="button"
                    className="learn-less-button"
                    onClick={() =>
                      toggleService(service.id)
                    }
                  >

                    Close Details

                    <FaArrowUp />

                  </button>

                </div>

              </div>

            </article>
          );
        })}

      </section>


      {/* ==========================================
          FOOTER MESSAGE
      ========================================== */}

      <section className="services-page-footer">

        <span>
          ✨
        </span>

        <h2>
          Your Journey Towards Inner Peace Begins Here
        </h2>

        <p>
          Choose the session that resonates with you
          and take the next step toward healing,
          clarity and self-discovery.
        </p>

      </section>

    </main>
  );
}

export default ServicesPage;