import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Spinner, Alert } from 'react-bootstrap';
import { Plane, Star, Hotel as HotelIcon, MapPin, PhoneCall, Calendar, Users, ArrowLeft, Bus, UtensilsCrossed } from 'lucide-react';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import img1 from '../../assets/image2.jpg';

const API_BASE_URL = 'http://127.0.0.1:8000/';

const PackageDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [packageData, setPackageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPackageDetail = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_BASE_URL}/api/public/packages/${id}/`);
                setPackageData(response.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching package details:', err);
                setError('Failed to load package details. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchPackageDetail();
    }, [id]);

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Loading package details...</p>
            </Container>
        );
    }

    if (error || !packageData) {
        return (
            <Container className="py-5">
                <Alert variant="danger">{error || 'Package not found'}</Alert>
                <button className="btn btn-primary" onClick={() => navigate('/packages')}>
                    <ArrowLeft size={16} className="me-2" />
                    Back to Packages
                </button>
            </Container>
        );
    }

    // Extract flight details
    const flightDetails = packageData.tickets?.[0]?.ticket_info?.trip_details || [];
    const departureTrip = flightDetails.find(t => t.trip_type === "Departure");
    const returnTrip = flightDetails.find(t => t.trip_type === "Return");

    // Extract hotel details
    const hotel = packageData.hotels?.[0];

    // Extract transport details
    const transport = packageData.transport?.[0];

    // Format sector reference to readable route
    const formatSectorReference = (reference) => {
        if (!reference) return '';
        const referenceMap = {
            'full_package': 'R/T - Jed(A)-Mak(H)-Med(H)-Mak(H)-Jed(A)',
            'jeddah_makkah': 'Jed(A)-Mak(H)',
            'makkah_madinah': 'Mak(H)-Med(H)',
            'madinah_makkah': 'Med(H)-Mak(H)',
            'makkah_jeddah': 'Mak(H)-Jed(A)',
            'jeddah_madinah': 'Jed(A)-Med(H)',
            'madinah_jeddah': 'Med(H)-Jed(A)',
        };
        return referenceMap[reference] || reference.replace(/_/g, '-').toUpperCase();
    };

    const transportRoute = transport ? formatSectorReference(transport.transport_sector_info?.reference) || transport.transport_sector_info?.name : null;

    return (
        <>
            <Navbar />
            <div className="bg-light min-vh-100">
                {/* Hero Section */}
                <div
                    className="position-relative"
                    style={{
                        height: '400px',
                        backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${img1})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                >
                    <Container className="h-100 d-flex flex-column justify-content-end pb-4">
                        <button
                            className="btn btn-light mb-3 align-self-start"
                            onClick={() => navigate('/packages')}
                            style={{ width: 'fit-content' }}
                        >
                            <ArrowLeft size={16} className="me-2" />
                            Back to Packages
                        </button>

                        <div className="text-white">
                            <div className="d-inline-block px-3 py-1 rounded-pill mb-3"
                                style={{
                                    background: "linear-gradient(135deg, #1B78CE 0%, #0B5DA6 100%)",
                                    fontSize: "0.85rem",
                                    fontWeight: "700"
                                }}
                            >
                                <i className="bi bi-star-fill me-1"></i>
                                Economy
                            </div>
                            <h1 className="display-4 fw-bold mb-3">{packageData.title}</h1>
                            <div className="d-flex flex-wrap gap-4">
                                <div className="d-flex align-items-center gap-2">
                                    <Calendar size={20} />
                                    <span>{packageData.available_start_date} to {packageData.available_end_date}</span>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <Users size={20} />
                                    <span>{packageData.left_seats} / {packageData.total_seats} Seats Available</span>
                                </div>
                            </div>
                        </div>
                    </Container>
                </div>

                <Container className="py-5">
                    <Row>
                        {/* Main Content */}
                        <Col lg={8}>
                            {/* Overview Section */}
                            <Card className="mb-4 shadow-sm">
                                <Card.Body className="p-4">
                                    <h3 className="fw-bold mb-3" style={{ color: "#1B78CE" }}>Overview</h3>
                                    <p className="text-muted mb-3">
                                        {packageData.rules || "Experience a spiritual journey with our carefully curated Umrah package."}
                                    </p>

                                    <Row className="g-3">
                                        <Col md={6}>
                                            <div className="p-3 rounded" style={{ backgroundColor: "#f0f7ff" }}>
                                                <small className="text-muted d-block">Total Seats</small>
                                                <strong className="fs-5">{packageData.total_seats}</strong>
                                            </div>
                                        </Col>
                                        <Col md={6}>
                                            <div className="p-3 rounded" style={{ backgroundColor: "#f0fff4" }}>
                                                <small className="text-muted d-block">Available Seats</small>
                                                <strong className="fs-5 text-success">{packageData.left_seats}</strong>
                                            </div>
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>

                            {/* Flight Details Section */}
                            {flightDetails.length > 0 && (
                                <Card className="mb-4 shadow-sm">
                                    <Card.Body className="p-4">
                                        <h3 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>
                                            <Plane size={24} className="me-2" />
                                            Flight Details
                                        </h3>

                                        {departureTrip && (
                                            <div className="mb-4 p-3 rounded" style={{ backgroundColor: "#f0f7ff", border: "1px solid #dbeafe" }}>
                                                <div className="d-flex align-items-center justify-content-between mb-2">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <Plane size={20} style={{ color: "#1B78CE" }} />
                                                        <strong style={{ color: "#1B78CE" }}>Departure Flight</strong>
                                                    </div>
                                                    <span className="badge bg-primary">{departureTrip.flight_number}</span>
                                                </div>
                                                <div className="d-flex align-items-center gap-3 mt-3">
                                                    <div>
                                                        <small className="text-muted d-block">From</small>
                                                        <strong>{departureTrip.departure_city_name}</strong>
                                                        <div className="text-muted" style={{ fontSize: "0.85rem" }}>
                                                            {new Date(departureTrip.departure_date_time).toLocaleString()}
                                                        </div>
                                                    </div>
                                                    <div className="flex-grow-1 text-center">
                                                        <i className="bi bi-arrow-right" style={{ fontSize: "1.5rem", color: "#1B78CE" }}></i>
                                                    </div>
                                                    <div className="text-end">
                                                        <small className="text-muted d-block">To</small>
                                                        <strong>{departureTrip.arrival_city_name}</strong>
                                                        <div className="text-muted" style={{ fontSize: "0.85rem" }}>
                                                            {new Date(departureTrip.arrival_date_time).toLocaleString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {returnTrip && (
                                            <div className="p-3 rounded" style={{ backgroundColor: "#f0f7ff", border: "1px solid #e0efff" }}>
                                                <div className="d-flex align-items-center justify-content-between mb-2">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <Plane size={20} style={{ color: "#1B78CE", transform: "scaleX(-1)" }} />
                                                        <strong style={{ color: "#1B78CE" }}>Return Flight</strong>
                                                    </div>
                                                    <span className="badge bg-primary">{returnTrip.flight_number}</span>
                                                </div>
                                                <div className="d-flex align-items-center gap-3 mt-3">
                                                    <div>
                                                        <small className="text-muted d-block">From</small>
                                                        <strong>{returnTrip.departure_city_name}</strong>
                                                        <div className="text-muted" style={{ fontSize: "0.85rem" }}>
                                                            {new Date(returnTrip.departure_date_time).toLocaleString()}
                                                        </div>
                                                    </div>
                                                    <div className="flex-grow-1 text-center">
                                                        <i className="bi bi-arrow-right" style={{ fontSize: "1.5rem", color: "#1B78CE" }}></i>
                                                    </div>
                                                    <div className="text-end">
                                                        <small className="text-muted d-block">To</small>
                                                        <strong>{returnTrip.arrival_city_name}</strong>
                                                        <div className="text-muted" style={{ fontSize: "0.85rem" }}>
                                                            {new Date(returnTrip.arrival_date_time).toLocaleString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </Card.Body>
                                </Card>
                            )}

                            {/* Hotel Details Section */}
                            {hotel && (
                                <Card className="mb-4 shadow-sm">
                                    <Card.Body className="p-4">
                                        <h3 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>
                                            <HotelIcon size={24} className="me-2" />
                                            Hotel Information
                                        </h3>

                                        <div className="p-3 rounded mb-3" style={{ backgroundColor: "#f0f7ff", border: "1px solid #e0efff" }}>
                                            <div className="d-flex align-items-center gap-2 mb-2">
                                                <HotelIcon size={20} style={{ color: "#1B78CE" }} />
                                                <strong className="fs-5" style={{ color: "#1B78CE" }}>{hotel.hotel_name}</strong>
                                                <div className="d-flex align-items-center gap-0 ms-2">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={16} fill="#fbbf24" stroke="#fbbf24" />
                                                    ))}
                                                </div>
                                            </div>

                                            <Row className="mt-3">
                                                <Col md={4}>
                                                    <small className="text-muted d-block">Check-in</small>
                                                    <strong>{hotel.check_in_date}</strong>
                                                </Col>
                                                <Col md={4}>
                                                    <small className="text-muted d-block">Check-out</small>
                                                    <strong>{hotel.check_out_date}</strong>
                                                </Col>
                                                <Col md={4}>
                                                    <small className="text-muted d-block">Nights</small>
                                                    <strong>{hotel.number_of_nights} Nights</strong>
                                                </Col>
                                            </Row>
                                        </div>
                                    </Card.Body>
                                </Card>
                            )}

                            {/* Transport Details Section */}
                            {transportRoute && (
                                <Card className="mb-4 shadow-sm">
                                    <Card.Body className="p-4">
                                        <h3 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>
                                            <Bus size={24} className="me-2" />
                                            Transport
                                        </h3>

                                        <div className="p-3 rounded" style={{ backgroundColor: "#f0f7ff", border: "1px solid #e0efff" }}>
                                            <div className="d-flex align-items-center gap-2">
                                                <Bus size={20} style={{ color: "#1B78CE" }} />
                                                <strong>{transportRoute}</strong>
                                            </div>
                                            {transport?.transport_type && (
                                                <small className="text-muted d-block mt-2">
                                                    {transport.transport_type.charAt(0).toUpperCase() + transport.transport_type.slice(1)} Transport
                                                </small>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>
                            )}

                            {/* Food Details Section */}
                            {packageData.food_selling_price > 0 && (
                                <Card className="mb-4 shadow-sm">
                                    <Card.Body className="p-4">
                                        <h3 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>
                                            <UtensilsCrossed size={24} className="me-2" />
                                            Food
                                        </h3>

                                        <div className="p-3 rounded" style={{ backgroundColor: "#f0f7ff", border: "1px solid #e0efff" }}>
                                            <div className="d-flex align-items-center gap-2">
                                                <UtensilsCrossed size={20} style={{ color: "#1B78CE" }} />
                                                <strong>INCLUDED</strong>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            )}

                            {/* Ziyarat Details Section */}
                            {(packageData.makkah_ziyarat_selling_price > 0 || packageData.madinah_ziyarat_selling_price > 0) && (
                                <Card className="mb-4 shadow-sm">
                                    <Card.Body className="p-4">
                                        <h3 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>
                                            <MapPin size={24} className="me-2" />
                                            Ziyarat
                                        </h3>

                                        <div className="p-3 rounded" style={{ backgroundColor: "#f0f7ff", border: "1px solid #e0efff" }}>
                                            <div className="d-flex align-items-center gap-2">
                                                <MapPin size={20} style={{ color: "#1B78CE" }} />
                                                <strong>YES</strong>
                                            </div>
                                            <div className="mt-2">
                                                {packageData.makkah_ziyarat_selling_price > 0 && (
                                                    <small className="text-muted d-block">✓ Makkah Ziyarat</small>
                                                )}
                                                {packageData.madinah_ziyarat_selling_price > 0 && (
                                                    <small className="text-muted d-block">✓ Madinah Ziyarat</small>
                                                )}
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            )}

                            {/* Package Features */}
                            <Card className="mb-4 shadow-sm">
                                <Card.Body className="p-4">
                                    <h3 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>Package Features</h3>
                                    <div className="d-flex flex-wrap gap-2">
                                        <div className="d-flex align-items-center gap-1 px-3 py-2 rounded" style={{ backgroundColor: "#fef3c7" }}>
                                            <HotelIcon size={16} style={{ color: "#f59e0b" }} />
                                            <span style={{ color: "#92400e", fontSize: "0.9rem" }}>5-Star Hotel</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-1 px-3 py-2 rounded" style={{ backgroundColor: "#dbeafe" }}>
                                            <Plane size={16} style={{ color: "#2563eb" }} />
                                            <span style={{ color: "#1e3a8a", fontSize: "0.9rem" }}>Direct Flights</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-1 px-3 py-2 rounded" style={{ backgroundColor: "#dcfce7" }}>
                                            <MapPin size={16} style={{ color: "#16a34a" }} />
                                            <span style={{ color: "#14532d", fontSize: "0.9rem" }}>Ziyarat Tours</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-1 px-3 py-2 rounded" style={{ backgroundColor: "#f3e8ff" }}>
                                            <PhoneCall size={16} style={{ color: "#9333ea" }} />
                                            <span style={{ color: "#581c87", fontSize: "0.9rem" }}>24/7 Support</span>
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>

                        {/* Sidebar - Pricing */}
                        <Col lg={4}>
                            <Card className="shadow-sm" style={{ position: 'sticky', top: '20px', maxHeight: 'calc(100vh - 40px)', overflowY: 'auto' }}>
                                <Card.Body className="p-4">
                                    <h4 className="fw-bold mb-4" style={{ color: "#1B78CE" }}>Pricing</h4>

                                    <Table bordered hover className="mb-0">
                                        <thead style={{ backgroundColor: "#f0f7ff" }}>
                                            <tr>
                                                <th style={{ fontSize: "0.9rem" }}>Room Type</th>
                                                <th className="text-end" style={{ fontSize: "0.9rem" }}>Price</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {hotel?.sharing_bed_selling_price > 0 && (
                                                <tr>
                                                    <td>
                                                        <i className="bi bi-door-open me-2" style={{ color: "#667eea" }}></i>
                                                        Sharing
                                                    </td>
                                                    <td className="text-end fw-bold">Rs. {hotel.sharing_bed_selling_price.toLocaleString()}</td>
                                                </tr>
                                            )}
                                            {hotel?.quaint_bed_selling_price > 0 && (
                                                <tr>
                                                    <td>
                                                        <i className="bi bi-door-open me-2" style={{ color: "#f093fb" }}></i>
                                                        Quint
                                                    </td>
                                                    <td className="text-end fw-bold">Rs. {hotel.quaint_bed_selling_price.toLocaleString()}</td>
                                                </tr>
                                            )}
                                            {hotel?.quad_bed_selling_price > 0 && (
                                                <tr>
                                                    <td>
                                                        <i className="bi bi-door-open me-2" style={{ color: "#4facfe" }}></i>
                                                        Quad
                                                    </td>
                                                    <td className="text-end fw-bold">Rs. {hotel.quad_bed_selling_price.toLocaleString()}</td>
                                                </tr>
                                            )}
                                            {hotel?.triple_bed_selling_price > 0 && (
                                                <tr>
                                                    <td>
                                                        <i className="bi bi-door-open me-2" style={{ color: "#fa709a" }}></i>
                                                        Triple
                                                    </td>
                                                    <td className="text-end fw-bold">Rs. {hotel.triple_bed_selling_price.toLocaleString()}</td>
                                                </tr>
                                            )}
                                            {hotel?.double_bed_selling_price > 0 && (
                                                <tr>
                                                    <td>
                                                        <i className="bi bi-door-open me-2" style={{ color: "#30cfd0" }}></i>
                                                        Double
                                                    </td>
                                                    <td className="text-end fw-bold">Rs. {hotel.double_bed_selling_price.toLocaleString()}</td>
                                                </tr>
                                            )}
                                            {packageData.infant_visa_selling_price > 0 && (
                                                <tr>
                                                    <td>
                                                        <i className="bi bi-person-hearts me-2" style={{ color: "#ff69b4" }}></i>
                                                        Infant
                                                    </td>
                                                    <td className="text-end fw-bold">Rs. {packageData.infant_visa_selling_price.toLocaleString()}</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </Table>

                                    <div className="alert alert-info mt-4 mb-3" style={{ fontSize: "0.85rem" }}>
                                        <i className="bi bi-info-circle me-2"></i>
                                        Prices are per person and subject to availability
                                    </div>

                                    {/* Book Now Button */}
                                    <button
                                        className="btn w-100 py-3 fw-bold"
                                        style={{
                                            background: "linear-gradient(135deg, #1B78CE 0%, #0B5DA6 100%)",
                                            color: "white",
                                            fontSize: "1.1rem",
                                            border: "none",
                                            borderRadius: "10px",
                                            boxShadow: "0 4px 15px rgba(27, 120, 206, 0.3)",
                                            transition: "all 0.3s ease"
                                        }}
                                        onClick={() => {
                                            // Navigate to booking page with package ID
                                            navigate(`/booking/${packageData.id}`);
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.transform = "translateY(-2px)";
                                            e.target.style.boxShadow = "0 6px 20px rgba(27, 120, 206, 0.4)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transform = "translateY(0)";
                                            e.target.style.boxShadow = "0 4px 15px rgba(27, 120, 206, 0.3)";
                                        }}
                                    >
                                        <i className="bi bi-calendar-check me-2"></i>
                                        Book Now
                                    </button>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </div>
            <Footer />
        </>
    );
};

export default PackageDetail;
