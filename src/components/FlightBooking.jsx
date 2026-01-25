import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { ArrowLeft, User, Mail, Phone, Calendar, MapPin, Plane } from 'lucide-react';
import './FlightBooking.css';

const FlightBooking = ({ flightData, searchParams, onBack }) => {
  const [passengers, setPassengers] = useState([]);
  const [contactDetails, setContactDetails] = useState({
    email: '',
    phone: '',
    countryCode: '+92'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize passengers based on search params
  useEffect(() => {
    if (searchParams) {
      const passengerList = [];
      
      // Add adults
      for (let i = 0; i < (searchParams.adults || 1); i++) {
        passengerList.push({
          id: `adult-${i}`,
          type: 'ADT',
          title: '',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          passportNumber: '',
          passportExpiry: '',
          nationality: ''
        });
      }
      
      // Add children
      for (let i = 0; i < (searchParams.children || 0); i++) {
        passengerList.push({
          id: `child-${i}`,
          type: 'CHD',
          title: '',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          passportNumber: '',
          passportExpiry: '',
          nationality: ''
        });
      }
      
      // Add infants
      for (let i = 0; i < (searchParams.infants || 0); i++) {
        passengerList.push({
          id: `infant-${i}`,
          type: 'INF',
          title: '',
          firstName: '',
          lastName: '',
          dateOfBirth: '',
          passportNumber: '',
          passportExpiry: '',
          nationality: ''
        });
      }
      
      setPassengers(passengerList);
    }
  }, [searchParams]);

  const updatePassenger = (id, field, value) => {
    setPassengers(passengers.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const updateContactDetails = (field, value) => {
    setContactDetails({ ...contactDetails, [field]: value });
  };

  const formatTime = (time) => {
    if (!time) return '';
    // Handle both HHMM and HH:MM formats
    if (time.includes(':')) return time;
    return `${time.slice(0, 2)}:${time.slice(2)}`;
  };

  const formatDate = (date) => {
    if (!date) return '';
    // If already in DD-MM-YYYY format, return as is
    if (date.includes('-') && date.split('-').length === 3) {
      return date;
    }
    // Convert DDMMYYYY to DD-MM-YYYY
    if (date.length === 8) {
      return `${date.slice(0, 2)}-${date.slice(2, 4)}-${date.slice(4)}`;
    }
    return date;
  };

  const getAirlineLogo = (code) => {
    return `https://images.kiwi.com/airlines/64x64/${code}.png`;
  };

  const getPassengerTypeLabel = (type) => {
    const types = {
      'ADT': 'Adult',
      'CHD': 'Child',
      'INF': 'Infant'
    };
    return types[type] || type;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    let hasError = false;
    
    // Check if all passenger fields are filled
    for (const passenger of passengers) {
      if (!passenger.title || !passenger.firstName || !passenger.lastName || 
          !passenger.dateOfBirth || !passenger.passportNumber || 
          !passenger.passportExpiry || !passenger.nationality) {
        setError('Please fill in all passenger details');
        hasError = true;
        break;
      }
    }
    
    // Check contact details
    if (!hasError && (!contactDetails.email || !contactDetails.phone)) {
      setError('Please provide contact details');
      hasError = true;
    }
    
    if (hasError) return;
    
    // Prepare booking data
    const bookingData = {
      flight: flightData,
      passengers: passengers,
      contact: contactDetails,
      searchParams: searchParams
    };
    
    console.log('Booking data:', bookingData);
    
    // TODO: Submit booking to backend
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Booking submitted successfully! (This is a placeholder - backend integration pending)');
    }, 2000);
  };

  if (!flightData) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          No flight data available. Please select a flight first.
        </Alert>
        <Button variant="primary" onClick={onBack}>
          <ArrowLeft size={18} className="me-2" />
          Back to Search
        </Button>
      </Container>
    );
  }

  return (
    <div className="flight-booking-wrapper">
      <Container fluid className="py-4">
        {/* Header */}
        <div className="booking-header mb-4">
          <Button variant="link" className="text-decoration-none p-0" onClick={onBack}>
            <ArrowLeft size={20} className="me-2" />
            Back to Flights
          </Button>
          <h2 className="mt-3 mb-0">Complete Your Booking</h2>
        </div>

        <Row>
          {/* Main Booking Form */}
          <Col lg={8}>
            {error && (
              <Alert variant="danger" dismissible onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              {/* Passenger Details */}
              {passengers.map((passenger, index) => (
                <Card className="mb-3 shadow-sm" key={passenger.id}>
                  <Card.Header className="bg-primary text-white">
                    <h5 className="mb-0">
                      <User size={20} className="me-2" />
                      {getPassengerTypeLabel(passenger.type)} {index + 1} Details
                    </h5>
                  </Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={2}>
                        <Form.Group className="mb-3">
                          <Form.Label>Title *</Form.Label>
                          <Form.Select
                            required
                            value={passenger.title}
                            onChange={(e) => updatePassenger(passenger.id, 'title', e.target.value)}
                          >
                            <option value="">Select</option>
                            <option value="Mr">Mr</option>
                            <option value="Mrs">Mrs</option>
                            <option value="Ms">Ms</option>
                            <option value="Miss">Miss</option>
                            <option value="Mstr">Mstr</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={5}>
                        <Form.Group className="mb-3">
                          <Form.Label>First Name *</Form.Label>
                          <Form.Control
                            type="text"
                            required
                            placeholder="As per passport"
                            value={passenger.firstName}
                            onChange={(e) => updatePassenger(passenger.id, 'firstName', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={5}>
                        <Form.Group className="mb-3">
                          <Form.Label>Last Name *</Form.Label>
                          <Form.Control
                            type="text"
                            required
                            placeholder="As per passport"
                            value={passenger.lastName}
                            onChange={(e) => updatePassenger(passenger.id, 'lastName', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Date of Birth *</Form.Label>
                          <Form.Control
                            type="date"
                            required
                            value={passenger.dateOfBirth}
                            onChange={(e) => updatePassenger(passenger.id, 'dateOfBirth', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Passport Number *</Form.Label>
                          <Form.Control
                            type="text"
                            required
                            placeholder="e.g., AB1234567"
                            value={passenger.passportNumber}
                            onChange={(e) => updatePassenger(passenger.id, 'passportNumber', e.target.value.toUpperCase())}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-3">
                          <Form.Label>Passport Expiry *</Form.Label>
                          <Form.Control
                            type="date"
                            required
                            min={new Date().toISOString().split('T')[0]}
                            value={passenger.passportExpiry}
                            onChange={(e) => updatePassenger(passenger.id, 'passportExpiry', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Nationality *</Form.Label>
                          <Form.Control
                            type="text"
                            required
                            placeholder="e.g., Pakistani"
                            value={passenger.nationality}
                            onChange={(e) => updatePassenger(passenger.id, 'nationality', e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}

              {/* Contact Details */}
              <Card className="mb-3 shadow-sm">
                <Card.Header className="bg-success text-white">
                  <h5 className="mb-0">
                    <Mail size={20} className="me-2" />
                    Contact Details
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address *</Form.Label>
                        <Form.Control
                          type="email"
                          required
                          placeholder="your.email@example.com"
                          value={contactDetails.email}
                          onChange={(e) => updateContactDetails('email', e.target.value)}
                        />
                        <Form.Text className="text-muted">
                          Booking confirmation will be sent to this email
                        </Form.Text>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number *</Form.Label>
                        <Row>
                          <Col xs={4}>
                            <Form.Select
                              value={contactDetails.countryCode}
                              onChange={(e) => updateContactDetails('countryCode', e.target.value)}
                            >
                              <option value="+92">🇵🇰 +92</option>
                              <option value="+971">🇦🇪 +971</option>
                              <option value="+966">🇸🇦 +966</option>
                              <option value="+1">🇺🇸 +1</option>
                              <option value="+44">🇬🇧 +44</option>
                            </Form.Select>
                          </Col>
                          <Col xs={8}>
                            <Form.Control
                              type="tel"
                              required
                              placeholder="3001234567"
                              value={contactDetails.phone}
                              onChange={(e) => updateContactDetails('phone', e.target.value)}
                            />
                          </Col>
                        </Row>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Submit Button */}
              <div className="text-center mb-4">
                <Button 
                  type="submit" 
                  variant="primary" 
                  size="lg" 
                  disabled={loading}
                  className="px-5"
                >
                  {loading ? 'Processing...' : 'Proceed to Payment'}
                </Button>
              </div>
            </Form>
          </Col>

          {/* Flight Summary Sidebar */}
          <Col lg={4}>
            <Card className="shadow-sm sticky-top" style={{ top: '20px' }}>
              <Card.Header className="bg-light">
                <h5 className="mb-0">
                  <Plane size={20} className="me-2" />
                  Flight Summary
                </h5>
              </Card.Header>
              <Card.Body>
                {/* Route */}
                <div className="mb-3">
                  <strong className="d-block mb-2">Route</strong>
                  <div className="d-flex align-items-center">
                    <MapPin size={16} className="text-primary me-1" />
                    <span>{searchParams?.from}</span>
                    <span className="mx-2">→</span>
                    <MapPin size={16} className="text-danger me-1" />
                    <span>{searchParams?.to}</span>
                  </div>
                </div>

                {/* Date */}
                <div className="mb-3">
                  <strong className="d-block mb-2">Departure Date</strong>
                  <div className="d-flex align-items-center">
                    <Calendar size={16} className="text-primary me-2" />
                    <span>{searchParams?.departureDate}</span>
                  </div>
                </div>

                {/* Segments */}
                {flightData.segments && flightData.segments.map((segment, idx) => (
                  <div key={idx} className="mb-3 pb-3 border-bottom">
                    <strong className="d-block mb-2">Flight Details - Segment {idx + 1}</strong>
                    {segment.flights && segment.flights.map((flight, fIdx) => (
                      <div key={fIdx} className="mb-3 p-2 bg-light rounded">
                        <div className="d-flex align-items-center mb-2">
                          <img 
                            src={getAirlineLogo(flight.airlineCode)} 
                            alt={flight.airlineCode}
                            style={{ width: '24px', height: '24px', marginRight: '8px' }}
                            onError={(e) => e.target.style.display = 'none'}
                          />
                          <Badge bg="info">
                            {flight.airlineCode} {flight.flightNo}
                          </Badge>
                        </div>
                        <div className="small">
                          <div className="fw-bold text-dark mb-1">
                            {flight.departureLocation} → {flight.arrivalLocation}
                          </div>
                          <div className="text-muted mb-1">
                            <strong>Departure:</strong> {formatTime(flight.departureTime)} on {formatDate(flight.departureDate)}
                          </div>
                          <div className="text-muted">
                            <strong>Arrival:</strong> {formatTime(flight.arrivalTime)} on {formatDate(flight.arrivalDate)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

                {/* Passengers */}
                <div className="mb-3">
                  <strong className="d-block mb-2">Passengers</strong>
                  <div className="small">
                    {searchParams?.adults > 0 && <div>Adults: {searchParams.adults}</div>}
                    {searchParams?.children > 0 && <div>Children: {searchParams.children}</div>}
                    {searchParams?.infants > 0 && <div>Infants: {searchParams.infants}</div>}
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="border-top pt-3 mt-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Base Fare:</span>
                    <strong>
                      {flightData.fare?.currency} {parseFloat(flightData.fare?.baseFare || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Taxes & Fees:</span>
                    <strong>
                      {flightData.fare?.currency} {parseFloat(flightData.fare?.tax || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </strong>
                  </div>
                  <div className="d-flex justify-content-between border-top pt-2 mt-2">
                    <strong className="fs-5">Total:</strong>
                    <strong className="fs-5 text-primary">
                      {flightData.fare?.currency} {parseFloat(flightData.fare?.total || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </strong>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default FlightBooking;
