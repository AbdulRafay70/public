import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert, Form, Badge, Accordion, Table } from 'react-bootstrap';
import { Plane, Clock, ArrowRight, Calendar, Users, AlertCircle, CheckCircle, Briefcase, Coffee, CreditCard, XCircle, Info, MapPin, ArrowLeft, Layers } from 'lucide-react';
import { toast } from 'react-toastify';
import axios from 'axios';
import BookingModal from './BookingModal';
import './FlightResults.css';

// Long timeout for slow flight search/branded fare requests
const AXIOS_LONG_TIMEOUT = 120000;

// Airport/City names mapping
const AIRPORT_CITIES = {
  'KHI': 'Karachi, Pakistan', 'LHE': 'Lahore, Pakistan', 'ISB': 'Islamabad, Pakistan',
  'PEW': 'Peshawar, Pakistan', 'UET': 'Quetta, Pakistan', 'MUX': 'Multan, Pakistan',
  'LYP': 'Faisalabad, Pakistan', 'SKT': 'Sialkot, Pakistan', 'RYK': 'Rahim Yar Khan, Pakistan',
  'BHV': 'Bahawalpur, Pakistan', 'JED': 'Jeddah, Saudi Arabia', 'RUH': 'Riyadh, Saudi Arabia',
  'MED': 'Madinah, Saudi Arabia', 'DMM': 'Dammam, Saudi Arabia', 'DXB': 'Dubai, UAE',
  'AUH': 'Abu Dhabi, UAE', 'SHJ': 'Sharjah, UAE', 'KWI': 'Kuwait City, Kuwait',
  'DOH': 'Doha, Qatar', 'MCT': 'Muscat, Oman', 'BAH': 'Manama, Bahrain', 
  'LHR': 'London, UK', 'MAN': 'Manchester, UK', 'BHX': 'Birmingham, UK',
  'CDG': 'Paris, France', 'FRA': 'Frankfurt, Germany', 'AMS': 'Amsterdam, Netherlands',
  'IST': 'Istanbul, Turkey', 'FCO': 'Rome, Italy', 'MAD': 'Madrid, Spain',
  'BCN': 'Barcelona, Spain', 'MXP': 'Milan, Italy', 'BKK': 'Bangkok, Thailand',
  'SIN': 'Singapore', 'KUL': 'Kuala Lumpur, Malaysia', 'HKG': 'Hong Kong',
  'NRT': 'Tokyo, Japan', 'ICN': 'Seoul, South Korea', 'PEK': 'Beijing, China',
  'PVG': 'Shanghai, China', 'DEL': 'Delhi, India', 'BOM': 'Mumbai, India',
  'JFK': 'New York, USA', 'LAX': 'Los Angeles, USA', 'YYZ': 'Toronto, Canada',
  'ORD': 'Chicago, USA', 'MIA': 'Miami, USA', 'SYD': 'Sydney, Australia',
  'MEL': 'Melbourne, Australia'
};

// Airline code to name mapping
const AIRLINE_NAMES = {
  '9P': 'Air Arabia Pakistan',
  'PK': 'Pakistan International Airlines',
  'PA': 'Airblue',
  'ER': 'Serene Air',
  'G9': 'Air Arabia',
  'FZ': 'flydubai',
  'EK': 'Emirates',
  'QR': 'Qatar Airways',
  'TK': 'Turkish Airlines',
  'EY': 'Etihad Airways',
  'GF': 'Gulf Air',
  'KU': 'Kuwait Airways',
  'WY': 'Oman Air',
  'SV': 'Saudia',
  'J9': 'Jazeera Airways',
  'AI': 'Air India',
  '6E': 'IndiGo',
  'UK': 'Vistara',
  'BA': 'British Airways',
  'LH': 'Lufthansa',
  'AF': 'Air France',
  'KL': 'KLM',
  'TG': 'Thai Airways',
  'SQ': 'Singapore Airlines',
  'CX': 'Cathay Pacific',
  'MH': 'Malaysia Airlines'
};

const getAirlineName = (code) => {
  return AIRLINE_NAMES[code] || code;
};

const getCityName = (code) => {
  return AIRPORT_CITIES[code] || code;
};

const getAirlineLogo = (code) => {
  // Using airline logo CDN service
  return `https://images.kiwi.com/airlines/64x64/${code}.png`;
};

const FlightResults = ({ searchParams, onBack, onFlightSelect }) => {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  
  // Booking modal states
  const [loadingBrandedFares, setLoadingBrandedFares] = useState({});

  const fetchBrandedFares = async (flight, flightIndex) => {
    setLoadingBrandedFares(prev => ({ ...prev, [flightIndex]: true }));
    
    try {
      const response = await fetch('/api/flights/branded-fares/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          flightData: flight
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('🎫 Branded fares response:', data);
        
        // Update the flight with brands data
        setFlights(prevFlights => 
          prevFlights.map((f, idx) => 
            idx === flightIndex 
              ? { ...f, brands: data.brands || [] }
              : f
          )
        );
      } else {
        console.error('❌ Failed to fetch branded fares:', response.status);
        toast.error('Failed to load fare options');
      }
    } catch (error) {
      console.error('❌ Error fetching branded fares:', error);
      toast.error('Error loading fare options');
    } finally {
      setLoadingBrandedFares(prev => ({ ...prev, [flightIndex]: false }));
    }
  };
  
  // Filter states
  const [filters, setFilters] = useState({
    priceRange: [0, 500000],
    stops: 'all', // all, nonstop, onestop
    airlines: [],
    departureTime: 'all', // all, morning, afternoon, evening, night
    sortBy: 'price' // price, duration, departure
  });

  useEffect(() => {
    if (searchParams) {
      searchFlights();
    }
  }, [searchParams]);

  const searchFlights = async () => {
    setLoading(true);
    setError(null);

    try {
      // Get JWT token from localStorage (optional - user doesn't need to login)
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');

      // Prepare headers - include Authorization only if token exists
      const headers = {
        'Content-Type': 'application/json'
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      console.log('🔍 Searching flights with params:', {
        origin: searchParams.from,
        destination: searchParams.to,
        departureDate: searchParams.departureDate,
        adults: searchParams.adults || 1,
        children: searchParams.children || 0,
        infants: searchParams.infants || 0,
        cabinClass: getCabinCode(searchParams.class)
      });

      const response = await axios.post(
        'http://localhost:8000/api/flights/search/',
        {
          origin: searchParams.from,
          destination: searchParams.to,
          departureDate: searchParams.departureDate,
          adults: searchParams.adults || 1,
          children: searchParams.children || 0,
          infants: searchParams.infants || 0,
          cabinClass: getCabinCode(searchParams.class),
          nonStop: searchParams.nonStop || false,
          preferredAirlines: [],
          maxResults: 50
        },
        {
          headers: headers,
          timeout: AXIOS_LONG_TIMEOUT
        }
      );

      setFlights(response.data.flights || []);
      setTotalCount(response.data.total_count || 0);
      
      console.log('✅ Flight search successful:', {
        totalFlights: response.data.flights?.length || 0,
        firstFlightDate: response.data.flights?.[0]?.segments?.[0]?.flights?.[0]?.departureDate,
        searchedDate: searchParams.departureDate
      });
      
      // Set initial price range based on flights
      if (response.data.flights && response.data.flights.length > 0) {
        const prices = response.data.flights.map(f => f.fare.total);
        const minPrice = Math.floor(Math.min(...prices));
        const maxPrice = Math.ceil(Math.max(...prices));
        setFilters(prev => ({ ...prev, priceRange: [minPrice, maxPrice] }));
      }
    } catch (err) {
      console.error('Flight search error:', err);
      
      // Handle timeout errors
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        setError('Search is taking longer than expected. Please try again or choose a different route.');
      } else if (err.code === 'ERR_CANCELED') {
        setError('Search was canceled. Please try again.');
      } else {
        setError(err.response?.data?.details || err.response?.data?.error || err.message || 'Failed to search flights. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...flights];

    // Price filter
    filtered = filtered.filter(f => 
      f.fare.total >= filters.priceRange[0] && f.fare.total <= filters.priceRange[1]
    );

    // Stops filter
    if (filters.stops !== 'all') {
      filtered = filtered.filter(f => {
        const totalStops = f.segments.reduce((sum, seg) => 
          sum + seg.flights.reduce((s, fl) => s + (fl.stops || 0), 0), 0
        );
        if (filters.stops === 'nonstop') return totalStops === 0;
        if (filters.stops === 'onestop') return totalStops === 1;
        return true;
      });
    }

    // Airlines filter
    if (filters.airlines.length > 0) {
      filtered = filtered.filter(f => 
        filters.airlines.includes(f.segments[0]?.issuingAirline || f.segments[0]?.flights[0]?.airline)
      );
    }

    // Departure time filter
    if (filters.departureTime !== 'all') {
      filtered = filtered.filter(f => {
        const depTime = f.segments[0]?.flights[0]?.departureTime;
        if (!depTime) return true;
        const hour = parseInt(depTime.substring(0, 2));
        if (filters.departureTime === 'morning') return hour >= 0 && hour < 12;
        if (filters.departureTime === 'afternoon') return hour >= 12 && hour < 18;
        if (filters.departureTime === 'evening') return hour >= 18 && hour < 22;
        if (filters.departureTime === 'night') return hour >= 22 || hour < 6;
        return true;
      });
    }

    // Sort
    if (filters.sortBy === 'price') {
      filtered.sort((a, b) => a.fare.total - b.fare.total);
    } else if (filters.sortBy === 'duration') {
      filtered.sort((a, b) => {
        const aDuration = a.segments.reduce((sum, seg) => sum + parseInt(seg.duration || 0), 0);
        const bDuration = b.segments.reduce((sum, seg) => sum + parseInt(seg.duration || 0), 0);
        return aDuration - bDuration;
      });
    } else if (filters.sortBy === 'departure') {
      filtered.sort((a, b) => {
        const aTime = a.segments[0]?.flights[0]?.departureTime || '';
        const bTime = b.segments[0]?.flights[0]?.departureTime || '';
        return aTime.localeCompare(bTime);
      });
    }

    setFilteredFlights(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [flights, filters]);

  const getUniqueAirlines = () => {
    const airlines = new Set();
    flights.forEach(f => {
      const airline = f.segments[0]?.issuingAirline || f.segments[0]?.flights[0]?.airline;
      if (airline) airlines.add(airline);
    });
    return Array.from(airlines);
  };

  const toggleAirlineFilter = (airline) => {
    setFilters(prev => ({
      ...prev,
      airlines: prev.airlines.includes(airline)
        ? prev.airlines.filter(a => a !== airline)
        : [...prev.airlines, airline]
    }));
  };

  const handleBookFlight = (flight) => {
    // For branded fare flights, use the first brand's data
    let flightToBook = { ...flight };
    
    if (flight.brands && flight.brands.length > 0) {
      const firstBrand = flight.brands[0];
      console.log('🎫 Using branded fare:', firstBrand.brandName, 'brandId:', firstBrand.brandId);
      
      // Use brand's fare and supplierSpecific
      flightToBook = {
        ...flight,
        brandId: firstBrand.brandId,
        fare: {
          baseFare: firstBrand.baseFare,
          tax: firstBrand.tax,
          total: firstBrand.total,
          currency: firstBrand.currency
        },
        supplierSpecific: firstBrand.supplierSpecific,
        selectedBrandName: firstBrand.brandName
      };
    } else {
      // For non-branded flights, ensure brandId defaults to 1
      flightToBook.brandId = 1;
    }
    
    console.log('📋 Flight data for booking:', {
      hasSupplierSpecific: !!flightToBook.supplierSpecific,
      supplierCode: flightToBook.supplierCode,
      brandId: flightToBook.brandId,
      fare: flightToBook.fare
    });
    
    setSelectedFlight(flightToBook);
    setShowBookingModal(true);
  };

  const handleBookingSuccess = (bookingData) => {
    setBookingSuccess(bookingData);
    setShowBookingModal(false);
    // You can show a success message or redirect
    console.log('Booking successful:', bookingData);
  };

  const getCabinCode = (className) => {
    const cabinMap = {
      'Economy': 'Y',
      'Premium Economy': 'W',
      'Business': 'C',
      'First Class': 'F'
    };
    return cabinMap[className] || 'Y';
  };

  const formatTime = (time) => {
    if (!time) return '';
    return `${time.slice(0, 2)}:${time.slice(2)}`;
  };

  const formatDuration = (duration) => {
    if (!duration) return '';
    const hours = parseInt(duration.slice(0, 2));
    const minutes = parseInt(duration.slice(2));
    return `${hours}h ${minutes}m`;
  };

  const formatPrice = (price, currency) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: currency || 'PKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
        <h4 className="mt-3">Searching for flights...</h4>
        <p className="text-muted">Please wait, this typically takes 20-45 seconds</p>
        <p className="text-muted small">Searching across multiple airlines for the best deals</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">
          <AlertCircle className="me-2" />
          <strong>Error:</strong> {error}
        </Alert>
        <Button variant="primary" onClick={onBack}>
          Back to Search
        </Button>
      </Container>
    );
  }

  return (
    <div className="flight-results-wrapper" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingTop: '20px' }}>
      <Container fluid>
        {/* Fixed Header */}
        <div style={{ position: 'sticky', top: 0, zIndex: 1000, backgroundColor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', padding: '15px 0', marginBottom: '20px' }}>
          <Container>
            <Row className="align-items-center">
              <Col md={8}>
                <div className="d-flex align-items-center gap-3">
                  <Button variant="outline-primary" onClick={onBack} size="sm">
                    <ArrowRight size={16} style={{ transform: 'rotate(180deg)' }} /> Back
                  </Button>
                  <div>
                    <h5 className="mb-0">{searchParams.from} → {searchParams.to}</h5>
                    <small className="text-muted">
                      <Calendar size={14} className="me-1" />
                      {searchParams.departureDate} • 
                      <Users size={14} className="ms-2 me-1" />
                      {searchParams.adults || 1} Passenger{(searchParams.adults || 1) > 1 ? 's' : ''} • 
                      <Badge bg="secondary" className="ms-2">{searchParams.class || 'Economy'}</Badge>
                    </small>
                  </div>
                </div>
              </Col>
              <Col md={4} className="text-end">
                <strong className="text-primary">{filteredFlights.length}</strong> <span className="text-muted">of {totalCount} flights</span>
              </Col>
            </Row>
          </Container>
        </div>

        <Container>
          <Row>
            {/* Filters Sidebar */}
            <Col md={3}>
              <Card className="mb-3 shadow-sm" style={{ position: 'sticky', top: '100px' }}>
                <Card.Header className="bg-primary text-white">
                  <strong>Filters</strong>
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="text-white float-end p-0"
                    onClick={() => setFilters({
                      priceRange: [0, 500000],
                      stops: 'all',
                      airlines: [],
                      departureTime: 'all',
                      sortBy: 'price'
                    })}
                  >
                    Reset
                  </Button>
                </Card.Header>
                <Card.Body>
                  {/* Sort By */}
                  <div className="mb-4">
                    <label className="form-label fw-bold small">Sort By</label>
                    <Form.Select 
                      size="sm"
                      value={filters.sortBy}
                      onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                    >
                      <option value="price">Lowest Price</option>
                      <option value="duration">Shortest Duration</option>
                      <option value="departure">Earliest Departure</option>
                    </Form.Select>
                  </div>

                  {/* Price Range */}
                  <div className="mb-4">
                    <label className="form-label fw-bold small">Price Range</label>
                    <div className="d-flex justify-content-between mb-2">
                      <small>Rs {filters.priceRange[0].toLocaleString()}</small>
                      <small>Rs {filters.priceRange[1].toLocaleString()}</small>
                    </div>
                    <input 
                      type="range" 
                      className="form-range" 
                      min="0" 
                      max="500000" 
                      step="1000"
                      value={filters.priceRange[1]}
                      onChange={(e) => setFilters({...filters, priceRange: [filters.priceRange[0], parseInt(e.target.value)]})}
                    />
                  </div>

                  {/* Stops */}
                  <div className="mb-4">
                    <label className="form-label fw-bold small">Stops</label>
                    <Form.Check 
                      type="radio"
                      label="All"
                      name="stops"
                      checked={filters.stops === 'all'}
                      onChange={() => setFilters({...filters, stops: 'all'})}
                    />
                    <Form.Check 
                      type="radio"
                      label="Non-stop"
                      name="stops"
                      checked={filters.stops === 'nonstop'}
                      onChange={() => setFilters({...filters, stops: 'nonstop'})}
                    />
                    <Form.Check 
                      type="radio"
                      label="1 Stop"
                      name="stops"
                      checked={filters.stops === 'onestop'}
                      onChange={() => setFilters({...filters, stops: 'onestop'})}
                    />
                  </div>

                  {/* Departure Time */}
                  <div className="mb-4">
                    <label className="form-label fw-bold small">Departure Time</label>
                    <Form.Check 
                      type="radio"
                      label="All Times"
                      name="time"
                      checked={filters.departureTime === 'all'}
                      onChange={() => setFilters({...filters, departureTime: 'all'})}
                    />
                    <Form.Check 
                      type="radio"
                      label="Morning (12am-12pm)"
                      name="time"
                      checked={filters.departureTime === 'morning'}
                      onChange={() => setFilters({...filters, departureTime: 'morning'})}
                    />
                    <Form.Check 
                      type="radio"
                      label="Afternoon (12pm-6pm)"
                      name="time"
                      checked={filters.departureTime === 'afternoon'}
                      onChange={() => setFilters({...filters, departureTime: 'afternoon'})}
                    />
                    <Form.Check 
                      type="radio"
                      label="Evening (6pm-10pm)"
                      name="time"
                      checked={filters.departureTime === 'evening'}
                      onChange={() => setFilters({...filters, departureTime: 'evening'})}
                    />
                    <Form.Check 
                      type="radio"
                      label="Night (10pm-12am)"
                      name="time"
                      checked={filters.departureTime === 'night'}
                      onChange={() => setFilters({...filters, departureTime: 'night'})}
                    />
                  </div>

                  {/* Airlines */}
                  {getUniqueAirlines().length > 0 && (
                    <div className="mb-3">
                      <label className="form-label fw-bold small">Airlines</label>
                      {getUniqueAirlines().map(airline => (
                        <Form.Check 
                          key={airline}
                          type="checkbox"
                          label={
                            <div className="d-flex align-items-center gap-2">
                              <img 
                                src={getAirlineLogo(airline)} 
                                alt=""
                                style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                                onError={(e) => e.target.style.display = 'none'}
                              />
                              <span>{getAirlineName(airline)}</span>
                            </div>
                          }
                          checked={filters.airlines.includes(airline)}
                          onChange={() => toggleAirlineFilter(airline)}
                        />
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            {/* Flight Results */}
            <Col md={9}>
              {filteredFlights.length === 0 && !loading ? (
                <Alert variant="info">
                  <AlertCircle className="me-2" />
                  No flights match your filters. Try adjusting the filters or search again.
                </Alert>
              ) : (
                filteredFlights.map((flight, index) => (
                  <Card key={index} className="mb-4 shadow" style={{ 
                    transition: 'all 0.3s',
                    border: '1px solid #e0e0e0',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }
                  }}>
                    <Card.Body className="p-0">
                      <Row className="align-items-start g-0">
                        {/* Flight Details - Left Side */}
                        <Col md={9} className="border-end">
                          {/* Airline & Flight Header */}
                          <div className="p-3 pb-2 border-bottom" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                            <div className="d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center gap-3">
                                <div style={{ 
                                  background: 'white', 
                                  borderRadius: '12px', 
                                  padding: '10px',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                }}>
                                  <img 
                                    src={getAirlineLogo(flight.segments[0]?.ond?.issuingAirline || flight.segments[0]?.flights[0]?.airlineCode)} 
                                    alt="Airline Logo"
                                    style={{ width: '50px', height: '50px', objectFit: 'contain' }}
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="%23667eea" stroke-width="2"%3E%3Cpath d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"%3E%3C/path%3E%3C/svg%3E';
                                    }}
                                  />
                                </div>
                                <div>
                                  <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>
                                    {getAirlineName(flight.segments[0]?.ond?.issuingAirline || flight.segments[0]?.flights[0]?.airlineCode)}
                                  </div>
                                  <div style={{ opacity: 0.9, fontSize: '0.9rem', marginTop: '2px' }}>
                                    {flight.segments[0]?.ond?.issuingAirline || flight.segments[0]?.flights[0]?.airlineCode}
                                    {flight.segments[0]?.flights[0]?.flightNo && 
                                      ` ${flight.segments[0]?.flights[0]?.flightNo}`
                                    }
                                  </div>
                                </div>
                              </div>
                              <div className="d-flex gap-2 flex-wrap">
                                {flight.refundable && (
                                  <Badge bg="success" style={{ padding: '6px 12px', fontSize: '0.8rem', fontWeight: '500' }}>
                                    <CheckCircle size={12} className="me-1" />
                                    Refundable
                                  </Badge>
                                )}
                                {flight.instantTicketing && (
                                  <Badge bg="warning" text="dark" style={{ padding: '6px 12px', fontSize: '0.8rem', fontWeight: '500' }}>
                                    Instant
                                  </Badge>
                                )}
                                {flight.bookOnHold && (
                                  <Badge bg="info" text="dark" style={{ padding: '6px 12px', fontSize: '0.8rem', fontWeight: '500' }}>
                                    Hold
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>

                      {/* Flight Segments */}
                      <div className="p-4">
                      {flight.segments.map((segment, segIdx) => (
                        <div key={segIdx} className="mb-4">
                          {/* Segment Header with Total Duration */}
                          {segment.ond && flight.segments.length > 1 && (
                            <div className="mb-3 p-3" style={{ 
                              background: 'linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%)',
                              borderRadius: '10px',
                              borderLeft: '5px solid #667eea'
                            }}>
                              <div className="d-flex justify-content-between align-items-center">
                                <div>
                                  <strong style={{ color: '#667eea', fontSize: '1rem' }}>
                                    Segment {segIdx + 1}
                                  </strong>
                                  {segment.ond.issuingAirline && (
                                    <span className="ms-2 text-muted" style={{ fontSize: '0.9rem' }}>
                                      by {getAirlineName(segment.ond.issuingAirline)}
                                    </span>
                                  )}
                                </div>
                                {segment.ond.duration && (
                                  <div className="text-muted" style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                                    <Clock size={16} className="me-1" />
                                    Total Duration: {formatDuration(segment.ond.duration)}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          <div className="flight-segment-row">
                            {segment.flights.map((flightDetail, fIdx) => (
                              <div key={fIdx} className="mb-3" style={{
                                background: '#fafbfc',
                                borderRadius: '12px',
                                padding: '24px',
                                border: '2px solid #e8eaed'
                              }}>
                                <Row className="align-items-stretch g-4">
                                  {/* Departure */}
                                  <Col xs={12} md={3}>
                                    <div>
                                      <div style={{ 
                                        fontSize: '2rem', 
                                        fontWeight: '700',
                                        color: '#2c3e50',
                                        marginBottom: '6px'
                                      }}>
                                        {formatTime(flightDetail.departureTime)}
                                      </div>
                                      <div className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '10px' }}>
                                        {flightDetail.departureDate}
                                      </div>
                                      <div className="d-flex align-items-center gap-2 mb-2">
                                        <MapPin size={18} style={{ color: '#667eea' }} />
                                        <strong style={{ fontSize: '1.15rem', color: '#2c3e50' }}>
                                          {flightDetail.departureLocation}
                                        </strong>
                                      </div>
                                      <div className="text-muted" style={{ fontSize: '0.9rem', marginLeft: '26px' }}>
                                        {getCityName(flightDetail.departureLocation)}
                                      </div>
                                      {flightDetail.departureTerminal && (
                                        <div style={{ 
                                          marginTop: '8px', 
                                          marginLeft: '26px',
                                          fontSize: '0.85rem',
                                          color: '#6c757d',
                                          fontWeight: '500'
                                        }}>
                                          Terminal {flightDetail.departureTerminal}
                                        </div>
                                      )}
                                    </div>
                                  </Col>

                                  {/* Duration & Flight Info */}
                                  <Col xs={12} md={3} className="text-center">
                                    <div className="duration-info">
                                      <Clock size={16} className="text-muted" />
                                      <div className="small text-muted mb-2">
                                        {formatDuration(flightDetail.duration)}
                                      </div>
                                      <div className="my-2">
                                        <img 
                                          src={getAirlineLogo(flightDetail.airlineCode)} 
                                          alt="Airline"
                                          style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                                          onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="%230d6efd" stroke-width="2"%3E%3Cpath d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"%3E%3C/path%3E%3C/svg%3E';
                                          }}
                                        />
                                      </div>
                                      <div className="small mb-1">
                                        <strong>{getAirlineName(flightDetail.airlineCode)}</strong>
                                      </div>
                                      <div className="text-muted small">
                                        {flightDetail.airlineCode} {flightDetail.flightNo}
                                      </div>
                                      {flightDetail.equipmentType && (
                                        <div className="text-muted small mt-1">
                                          <Coffee size={12} className="me-1" />
                                          {flightDetail.equipmentType}
                                        </div>
                                      )}
                                      {flightDetail.stops !== undefined && (
                                        <div className="text-muted small mt-1">
                                          {flightDetail.stops === 0 ? '✓ Non-stop' : `${flightDetail.stops} Stop(s)`}
                                        </div>
                                      )}
                                      {flightDetail.operatingAirline && flightDetail.operatingAirline !== flightDetail.airlineCode && (
                                        <div className="text-muted small mt-1">
                                          Operated by {getAirlineName(flightDetail.operatingAirline)}
                                        </div>
                                      )}
                                    </div>
                                  </Col>

                                  {/* Arrival */}
                                  <Col xs={12} md={3} className="text-start">
                                    <div className="time-info">
                                      <h4 className="mb-0 fw-bold">{formatTime(flightDetail.arrivalTime)}</h4>
                                      <div className="text-muted small mb-1">{flightDetail.arrivalDate}</div>
                                      <div className="d-flex align-items-center gap-1">
                                        <MapPin size={14} className="text-success" />
                                        <strong>{flightDetail.arrivalLocation}</strong>
                                      </div>
                                      <div className="text-muted small">
                                        {getCityName(flightDetail.arrivalLocation)}
                                      </div>
                                      {flightDetail.arrivalTerminal && (
                                        <small className="text-muted d-block">
                                          Terminal {flightDetail.arrivalTerminal}
                                        </small>
                                      )}
                                    </div>
                                  </Col>

                                  {/* Baggage & Additional Info */}
                                  <Col xs={12} md={3} className="text-center">
                                    <div className="baggage-info">
                                      {flightDetail.baggage && flightDetail.baggage.length > 0 ? (
                                        <div className="mb-2">
                                          {flightDetail.baggage.slice(0, 2).map((bag, bagIdx) => (
                                            <div key={bagIdx} className="small mb-1">
                                              <Briefcase size={14} className="text-muted me-1" />
                                              <strong>{bag.value}{bag.unit}</strong>
                                              <span className="text-muted ms-1">
                                                {bag.type === 'CheckInBaggage' ? 'Check-in' : 'Cabin'}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <div className="small text-muted mb-2">
                                          <Briefcase size={14} className="me-1" />
                                          See airline policy
                                        </div>
                                      )}
                                      {flightDetail.cabin && (
                                        <div className="small mb-1">
                                          <Badge bg="secondary" className="px-2 py-1">
                                            {flightDetail.cabin === 'Y' ? 'Economy' : 
                                             flightDetail.cabin === 'C' ? 'Business' : 
                                             flightDetail.cabin === 'F' ? 'First' : 
                                             flightDetail.cabin}
                                          </Badge>
                                        </div>
                                      )}
                                      {flightDetail.seatsAvailable && (
                                        <div className="small text-warning mt-1">
                                          <Users size={12} className="me-1" />
                                          {flightDetail.seatsAvailable} seats left
                                        </div>
                                      )}
                                    </div>
                                  </Col>
                                </Row>

                                {/* Layover Info between flights */}
                                {fIdx < segment.flights.length - 1 && (
                                  <div className="text-center py-2 bg-warning bg-opacity-10">
                                    <small className="text-muted">
                                      <AlertCircle size={14} className="me-1" />
                                      Layover at {getCityName(flightDetail.arrivalLocation)}
                                    </small>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      </div>

                      {/* Branded Fares Accordion */}
                      {flight.brands && flight.brands.length > 0 && (
                        <Accordion className="mt-3">
                          <Accordion.Item eventKey="0">
                            <Accordion.Header>
                              <Info size={16} className="me-2" />
                              View {flight.brands.length} Fare Option{flight.brands.length > 1 ? 's' : ''} 
                              <span className="ms-2 text-muted small">(VALUE, EXTRA, etc.)</span>
                            </Accordion.Header>
                            <Accordion.Body>
                              <Row>
                                {flight.brands.map((brand, brandIdx) => (
                                  <Col key={brandIdx} md={6} className="mb-3">
                                    <Card className="h-100 brand-card">
                                      <Card.Header className="bg-light">
                                        <strong>{brand.brandName}</strong>
                                        <div className="float-end">
                                          <strong className="text-primary">
                                            {formatPrice(brand.total, brand.currency)}
                                          </strong>
                                        </div>
                                      </Card.Header>
                                      <Card.Body className="p-2">
                                        {brand.inclusions && Object.keys(brand.inclusions).length > 0 && (
                                          <Table size="sm" className="mb-0">
                                            <tbody>
                                              {Object.entries(brand.inclusions).map(([key, value]) => (
                                                <tr key={key}>
                                                  <td className="text-muted small" style={{width: '45%'}}>{key}</td>
                                                  <td className="small">
                                                    {value.toString().includes('Pay') || value.toString().includes('Order') ? (
                                                      <span className="text-warning">{value}</span>
                                                    ) : (
                                                      <span className="text-success">{value}</span>
                                                    )}
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </Table>
                                        )}
                                      </Card.Body>
                                      <Card.Footer className="bg-white text-center p-2">
                                        <small className="text-muted">
                                          Base: {formatPrice(brand.baseFare, brand.currency)} + 
                                          Tax: {formatPrice(brand.tax, brand.currency)}
                                        </small>
                                      </Card.Footer>
                                    </Card>
                                  </Col>
                                ))}
                              </Row>
                            </Accordion.Body>
                          </Accordion.Item>
                        </Accordion>
                      )}
                    </Col>

                    {/* Price and Book Button - Right Side */}
                    <Col md={3} className="text-center border-start">
                      <div className="price-section">
                        <small className="text-muted d-block">Total Price</small>
                        <h3 className="price-amount mb-1 text-primary">
                          {formatPrice(flight.fare.total, flight.fare.currency)}
                        </h3>
                        <small className="text-muted d-block mb-2">
                          Base: {formatPrice(flight.fare.baseFare, flight.fare.currency)}<br/>
                          Tax: {formatPrice(flight.fare.tax, flight.fare.currency)}
                        </small>

                        {/* Fare Basis Codes */}
                        {flight.fareDetails && flight.fareDetails.fareBasis && (
                          <div className="mb-2">
                            <small className="text-muted d-block mb-1">Fare Basis:</small>
                            <small className="badge bg-light text-dark">
                              {flight.fareDetails.fareBasis}
                            </small>
                          </div>
                        )}
                        
                        {flight.brandedFareSupported && (
                          <div className="my-2">
                            <Badge bg="info" className="w-100">
                              Multiple Fare Options Available
                            </Badge>
                          </div>
                        )}

                        {/* View Fare Rules Button */}
                        {flight.fareRuleOffered && (
                          <Button 
                            variant="outline-secondary" 
                            size="sm" 
                            className="w-100 mb-2"
                          >
                            <Info size={14} className="me-1" />
                            View Fare Rules
                          </Button>
                        )}

                        {/* Load Branded Fares Button */}
                        {flight.brandedFareSupported && !flight.brands && (
                          <Button 
                            variant="outline-info" 
                            size="sm" 
                            className="w-100 mb-2"
                            onClick={() => fetchBrandedFares(flight, index)}
                            disabled={loadingBrandedFares[index]}
                          >
                            {loadingBrandedFares[index] ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                Loading...
                              </>
                            ) : (
                              <>
                                <Layers size={14} className="me-1" />
                                Compare Fare Options
                              </>
                            )}
                          </Button>
                        )}
                        
                        <Button 
                          variant="primary" 
                          size="lg" 
                          className="w-100 mt-2"
                          onClick={() => handleBookFlight(flight)}
                        >
                          Select Flight
                        </Button>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            ))
          )}
            </Col>
          </Row>
        </Container>
      </Container>

      {/* Booking Modal */}
      <BookingModal
        show={showBookingModal}
        onHide={() => setShowBookingModal(false)}
        flight={selectedFlight}
        onBookingSuccess={handleBookingSuccess}
      />

      {/* Success Alert */}
      {bookingSuccess && (
        <Alert 
          variant="success" 
          dismissible 
          onClose={() => setBookingSuccess(null)}
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            minWidth: '300px'
          }}
        >
          <Alert.Heading>Booking Successful!</Alert.Heading>
          <p>PNR: <strong>{bookingSuccess.response?.content?.bookFlightResult?.pnr}</strong></p>
          <p>Booking Ref: {bookingSuccess.response?.content?.bookFlightResult?.bookingRefId}</p>
        </Alert>
      )}
    </div>
  );
};

export default FlightResults;
