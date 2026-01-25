import React, { useState, useEffect, useRef } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import Navbar from "../../components/Navbar";
import HeroBooking from "../../components/HeroBooking";
import FlightResults from "../../components/FlightResults";
import FlightBooking from "../../components/FlightBooking";
import UmrahPackageCard from "../../components/UmrahPackageCard";
import UmrahPackageCard1 from "../../components/UmrahPackageCard1";
import img1 from "../../assets/image2.jpg";
import img2 from "../../assets/image.jpg";
import img3 from "../../assets/image3.jpg";
import Package from "../../components/package";
import WhyChooseUs from "../../components/WhyChooseUs";
import ClientReviews from "../../components/ClientReviewsClean";
import ContactSection from "../../components/ContactSection";
import NewsletterSection from "../../components/NewsletterSection";
import Footer from "../../components/Footer";

const Home = () => {
  const images = [img1, img2, img3];
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState(null);
  const [sliding, setSliding] = useState(false);
  const timeoutRef = useRef(null);
  
  // Flight search state
  const [showFlightResults, setShowFlightResults] = useState(false);
  const [flightSearchParams, setFlightSearchParams] = useState(null);
  const [showFlightBooking, setShowFlightBooking] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState(null);

  useEffect(() => {
    // Single interval that advances slides. Use functional updates to avoid
    // recreating the interval on every slide change (prevents drift).
    const interval = setInterval(() => {
      setCurrent((c) => {
        const next = (c + 1) % images.length;
        setPrev(c); // mark current as prev so it can fade out
        setSliding(true);
        // clear any existing timeout and schedule clearing prev after fade/slide duration
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          setPrev(null);
          setSliding(false);
        }, 900);
        return next;
      });
    }, 4000);

    return () => {
      clearInterval(interval);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [images.length]);

  const handleFlightSearch = (searchData) => {
    setFlightSearchParams(searchData);
    setShowFlightResults(true);
    setShowFlightBooking(false);
  };

  const handleBackToSearch = () => {
    setShowFlightResults(false);
    setShowFlightBooking(false);
    setFlightSearchParams(null);
    setSelectedFlight(null);
  };

  const handleFlightSelect = (flight) => {
    setSelectedFlight(flight);
    setShowFlightBooking(true);
    setShowFlightResults(false);
  };

  const handleBackToFlights = () => {
    setShowFlightBooking(false);
    setShowFlightResults(true);
    setSelectedFlight(null);
  };

  return (
    <div>
      <Navbar />
      
      {showFlightBooking ? (
        <FlightBooking 
          flightData={selectedFlight}
          searchParams={flightSearchParams}
          onBack={handleBackToFlights}
        />
      ) : !showFlightResults ? (
        <>
          <HeroBooking onFlightSearch={handleFlightSearch} />

          <Container fluid className="px-5">
            {/* Package */}
            <Row>
              <Col>
                <Package />
              </Col>
            </Row>

            {/* Choose us */}
            <WhyChooseUs />
            {/* Reviews */}
            <ClientReviews />
            {/* contact */}
            <ContactSection />
            {/* new */}
            <NewsletterSection />
          </Container>

          {/* footer (rendered outside the padded container so it spans full width) */}
          <Footer />
        </>
      ) : (
        <>
          <FlightResults 
            searchParams={flightSearchParams} 
            onBack={handleBackToSearch}
            onFlightSelect={handleFlightSelect}
          />
          <Footer />
        </>
      )}
    </div>
  );
};

export default Home;
