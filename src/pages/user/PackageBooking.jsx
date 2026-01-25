import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import './PackageBooking.css';

const PackageBooking = () => {
    const { packageId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // State
    const [packageData, setPackageData] = useState(null);
    const [contactInfo, setContactInfo] = useState({ name: '', email: '', phone: '' });
    const [passengers, setPassengers] = useState([
        { type: 'Adult', title: '', firstName: '', lastName: '', passportNumber: '', passportIssue: '', passportExpiry: '', country: '', includeBed: true }
    ]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [selectedRooms, setSelectedRooms] = useState({});
    const [showInfantRoomModal, setShowInfantRoomModal] = useState(false);
    const [availableRoomsForInfant, setAvailableRoomsForInfant] = useState([]);
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);

    const countries = [
        "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Australia", "Austria",
        "Bahrain", "Bangladesh", "Belgium", "Brazil", "Canada", "China", "Denmark", "Egypt",
        "France", "Germany", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Italy", "Japan",
        "Jordan", "Kuwait", "Lebanon", "Malaysia", "Morocco", "Netherlands", "New Zealand",
        "Nigeria", "Norway", "Oman", "Pakistan", "Palestine", "Philippines", "Poland", "Qatar",
        "Russia", "Saudi Arabia", "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka",
        "Sudan", "Sweden", "Switzerland", "Syria", "Thailand", "Turkey", "UAE", "UK", "USA",
        "Yemen"
    ];

    const API_BASE_URL = 'http://127.0.0.1:8000/';

    // Room type definitions (passengers per room)
    const bedsPerRoomType = {
        sharing: 1,  // 1 person per sharing room (1 bed each)
        double: 2,
        triple: 3,
        quad: 4,
        quint: 5,
    };

    // Calculate price for a room type
    const calculatePrice = (pkg, roomType) => {
        if (!pkg) return 0;

        const ticketInfo = pkg.tickets?.[0]?.ticket_info;
        const basePrice =
            (pkg.adault_visa_selling_price || 0) +
            (pkg.transport?.[0]?.transport_selling_price || pkg.transport_selling_price || 0) +
            (ticketInfo?.adult_selling_price || ticketInfo?.adult_price || 0) +
            (pkg.food_selling_price || 0) +
            (pkg.makkah_ziyarat_selling_price || 0) +
            (pkg.madinah_ziyarat_selling_price || 0);

        const hotelPrice = pkg.hotels?.reduce((sum, hotel) => {
            let pricePerNight = 0;
            switch (roomType.toUpperCase()) {
                case 'SHARING': pricePerNight = hotel.sharing_bed_selling_price || 0; break;
                case 'DOUBLE': pricePerNight = hotel.double_bed_selling_price || 0; break;
                case 'TRIPLE': pricePerNight = hotel.triple_bed_selling_price || 0; break;
                case 'QUAD': pricePerNight = hotel.quad_bed_selling_price || 0; break;
                case 'QUINT': pricePerNight = hotel.quaint_bed_selling_price || 0; break;
                default: pricePerNight = 0;
            }
            return sum + (pricePerNight * (hotel.number_of_nights || 0));
        }, 0) || 0;

        return basePrice + hotelPrice;
    };

    // Auto-generate passengers from room selection
    useEffect(() => {
        if (location.state?.selectedRooms && location.state?.bedsPerRoomType) {
            const { selectedRooms, bedsPerRoomType } = location.state;
            const newPassengers = [];

            Object.entries(selectedRooms).forEach(([roomType, count]) => {
                const paxPerRoom = bedsPerRoomType[roomType] || 0;
                for (let i = 0; i < count; i++) {
                    for (let j = 0; j < paxPerRoom; j++) {
                        newPassengers.push({
                            roomType: roomType.toUpperCase(),
                            roomNumber: i + 1,
                            type: 'Adult',
                            title: '',
                            firstName: '',
                            lastName: '',
                            passportNumber: '',
                            passportIssue: '',
                            passportExpiry: '',
                            country: '',
                            includeBed: true
                        });
                    }
                }
            });

            if (newPassengers.length > 0) {
                setPassengers(newPassengers);
            }
        }
    }, [location.state]);

    // Fetch package details
    useEffect(() => {
        const fetchPackage = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_BASE_URL}/api/public/packages/${packageId}/`);
                console.log('Package API Response:', response.data);
                console.log('Tickets data:', response.data.tickets);
                console.log('Hotels data:', response.data.hotels);
                setPackageData(response.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching package:', err);
                setError('Failed to load package details');
            } finally {
                setLoading(false);
            }
        };

        if (packageId) {
            fetchPackage();
        }
    }, [packageId]);

    // Handle passenger field changes
    const handlePassengerChange = (index, field, value) => {
        const updated = [...passengers];
        updated[index][field] = value;
        setPassengers(updated);
    };

    // Add new passenger
    const addPassenger = () => {
        setPassengers([...passengers, {
            type: 'Adult',
            title: '',
            firstName: '',
            lastName: '',
            passportNumber: '',
            passportIssue: '',
            passportExpiry: '',
            country: '',
            includeBed: true
        }]);
    };

    // Remove passenger
    const removePassenger = (index) => {
        if (passengers.length > 1) {
            setPassengers(passengers.filter((_, i) => i !== index));
        }
    };

    // Add infant
    const addInfant = () => {
        // Get unique room groups
        const roomGroups = {};
        passengers.forEach(p => {
            if (p.roomType) {
                const key = `${p.roomType}_${p.roomNumber}`;
                if (!roomGroups[key]) {
                    roomGroups[key] = { roomType: p.roomType, roomNumber: p.roomNumber };
                }
            }
        });

        const rooms = Object.values(roomGroups);

        if (rooms.length === 0) {
            // No rooms, just add infant
            setPassengers([...passengers, {
                type: 'Infant',
                title: '',
                firstName: '',
                lastName: '',
                passportNumber: '',
                passportIssue: '',
                passportExpiry: '',
                country: ''
            }]);
        } else if (rooms.length === 1) {
            // Only one room, auto-add to that room
            setPassengers([...passengers, {
                roomType: rooms[0].roomType,
                roomNumber: rooms[0].roomNumber,
                type: 'Infant',
                title: '',
                firstName: '',
                lastName: '',
                passportNumber: '',
                passportIssue: '',
                passportExpiry: '',
                country: ''
            }]);
        } else {
            // Multiple rooms, show modal to select
            setAvailableRoomsForInfant(rooms);
            setShowInfantRoomModal(true);
        }
    };

    // Handle infant room selection
    const handleInfantRoomSelection = (selectedRoom) => {
        setPassengers([...passengers, {
            roomType: selectedRoom.roomType,
            roomNumber: selectedRoom.roomNumber,
            type: 'Infant',
            title: '',
            firstName: '',
            lastName: '',
            passportNumber: '',
            passportIssue: '',
            passportExpiry: '',
            country: ''
        }]);
        setShowInfantRoomModal(false);
    };

    // Remove entire room
    const removeRoom = (roomType, roomNumber) => {
        setPassengers(passengers.filter(p =>
            !(p.roomType === roomType && p.roomNumber === roomNumber)
        ));
    };

    // Open Add Room modal
    const openAddRoomModal = () => {
        setShowRoomModal(true);
    };

    // Handle room selection changes
    const handleRoomChange = (roomType, increment) => {
        setSelectedRooms(prevRooms => {
            const currentCount = prevRooms[roomType] || 0;
            const newCount = Math.max(0, currentCount + increment);
            return { ...prevRooms, [roomType]: newCount };
        });
    };

    // Handle adding selected rooms
    const handleAddRooms = () => {
        // Calculate current passenger count (excluding infants)
        const currentPassengerCount = passengers.filter(p => p.type !== 'Infant').length;

        // Calculate new passengers from selected rooms
        let newPassengerCount = 0;
        Object.entries(selectedRooms).forEach(([roomType, count]) => {
            const paxPerRoom = bedsPerRoomType[roomType] || 0;
            newPassengerCount += paxPerRoom * count;
        });

        const totalPassengers = currentPassengerCount + newPassengerCount;

        // Get available seats from API
        const availableSeats = packageData?.total_seats || 0;

        // Check if total exceeds available seats
        if (availableSeats > 0 && totalPassengers > availableSeats) {
            setToastMessage(`Package is full! ${availableSeats} seats were available, you have booked ${currentPassengerCount}. You cannot select more rooms.`);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 5000);
            return; // Prevent adding rooms
        }

        const newPassengers = [];

        Object.entries(selectedRooms).forEach(([roomType, count]) => {
            // Find the highest room number for this room type
            const existingRoomNumbers = passengers
                .filter(p => p.roomType === roomType.toUpperCase())
                .map(p => p.roomNumber);
            const maxRoomNumber = existingRoomNumbers.length > 0 ? Math.max(...existingRoomNumbers) : 0;

            const paxPerRoom = bedsPerRoomType[roomType] || 0;
            for (let i = 0; i < count; i++) {
                const newRoomNumber = maxRoomNumber + i + 1;
                for (let j = 0; j < paxPerRoom; j++) {
                    newPassengers.push({
                        roomType: roomType.toUpperCase(),
                        roomNumber: newRoomNumber,
                        type: 'Adult',
                        title: '',
                        firstName: '',
                        lastName: '',
                        passportNumber: '',
                        passportIssue: '',
                        passportExpiry: '',
                        country: ''
                    });
                }
            }
        });

        setPassengers([...passengers, ...newPassengers]);
        setShowRoomModal(false);
        setSelectedRooms({});
    };

    // Handle passport file upload
    const handlePassportUpload = (index, event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                setError(`Passenger ${index + 1}: Please upload an image file`);
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError(`Passenger ${index + 1}: File size must be less than 5MB`);
                return;
            }

            const updated = [...passengers];
            updated[index].passportFile = file;
            updated[index].passportFileName = file.name;
            setPassengers(updated);
            setError(null);
        }
    };

    // Form validation
    const validateForm = () => {
        // Validate contact information
        if (!contactInfo.name || !contactInfo.email || !contactInfo.phone) {
            setError('Please fill in all contact information fields');
            return false;
        }

        // Validate passengers
        for (let i = 0; i < passengers.length; i++) {
            const p = passengers[i];
            if (!p.title || !p.firstName || !p.lastName || !p.passportNumber || !p.passportIssue || !p.passportExpiry || !p.country) {
                setError(`Passenger ${i + 1}: All fields are required`);
                return false;
            }
            // Check for passport file upload
            if (!p.passportFile) {
                setError(`Passenger ${i + 1}: Please upload passport image`);
                return false;
            }
        }

        return true;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // Navigate to overview page with all data
        navigate('/booking-overview', {
            state: {
                packageData: packageData,
                passengers: passengers,
                contactInfo: contactInfo
            }
        });
    };

    if (loading) {
        return (
            <Container className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Loading package details...</p>
            </Container>
        );
    }

    if (!packageData) {
        return (
            <Container className="py-5">
                {/* Toast Notification */}
                {showToast && (
                    <div
                        style={{
                            position: 'fixed',
                            top: '20px',
                            right: '20px',
                            zIndex: 9999,
                            minWidth: '300px'
                        }}
                    >
                        <Alert variant="danger" onClose={() => setShowToast(false)} dismissible>
                            <strong>Error!</strong> {toastMessage}
                        </Alert>
                    </div>
                )}
                <Alert variant="danger">Package not found</Alert>
                <Button onClick={() => navigate('/packages')}>Back to Packages</Button>
            </Container>
        );
    }

    return (
        <Container className="booking-page py-5">
            {/* Toast Notification */}
            {showToast && (
                <div
                    style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        zIndex: 9999,
                        minWidth: '300px'
                    }}
                >
                    <Alert variant="danger" onClose={() => setShowToast(false)} dismissible>
                        <strong>Error!</strong> {toastMessage}
                    </Alert>
                </div>
            )}

            <h1 className="mb-4">Booking Detail</h1>

            {/* Package Summary */}
            <Card className="mb-4 package-summary">
                <Card.Body style={{ background: "#F2F9FF" }}>
                    <Row>
                        <Col md={8}>
                            <h4 className="mb-3 fw-bold">{packageData.title || "Umrah Package"}</h4>

                            <div className="mb-2">
                                <strong>Hotels:</strong>
                                <div className="small text-muted">
                                    {packageData.hotels?.map((hotel, idx) => (
                                        `${hotel.number_of_nights} Nights at ${hotel.hotel_info?.star_rating || 5}★ (${hotel.hotel_name})`
                                    )).join(" / ") || "N/A"}
                                </div>
                            </div>

                            <div className="mb-2">
                                <strong>Selected Room Types:</strong>
                                <div className="small text-muted">
                                    {(() => {
                                        const roomGroups = {};
                                        passengers.forEach(p => {
                                            if (p.roomType && p.type !== 'Infant') {
                                                roomGroups[p.roomType] = true;
                                            }
                                        });
                                        return Object.keys(roomGroups).join(', ') || 'None';
                                    })()}
                                </div>
                            </div>

                            <div className="mb-2">
                                <strong>Transport:</strong>
                                <div className="small text-muted">
                                    {(() => {
                                        const transport = packageData.transport?.[0];
                                        const reference = transport?.transport_sector_info?.reference;
                                        if (reference) {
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
                                        }
                                        return transport?.transport_sector_info?.name || "N/A";
                                    })()}
                                </div>
                            </div>

                            <div className="mb-2">
                                <strong>Food:</strong>
                                <div className="small text-muted">
                                    {(packageData.food_selling_price || 0) > 0 ? "INCLUDED" : "N/A"}
                                </div>
                            </div>

                            <div className="mb-2">
                                <strong>Ziyarat:</strong>
                                <div className="small text-muted">
                                    {((packageData.makkah_ziyarat_selling_price || 0) > 0 || (packageData.madinah_ziyarat_selling_price || 0) > 0) ? "YES" : "N/A"}
                                </div>
                            </div>

                            <div className="mb-2">
                                <strong>Flight:</strong>
                                {(() => {
                                    const ticket = packageData.tickets?.[0]?.ticket_info;
                                    const tripDetails = ticket?.trip_details || [];
                                    const departureTrip = tripDetails.find(t => t.trip_type === "Departure");
                                    const returnTrip = tripDetails.find(t => t.trip_type === "Return");

                                    let airlineCode = 'N/A';
                                    if (ticket?.airline?.code) {
                                        airlineCode = ticket.airline.code;
                                    } else if (ticket?.flight_number) {
                                        const match = ticket.flight_number.toString().toUpperCase().match(/^([A-Z]{2,3})/);
                                        if (match) airlineCode = match[1];
                                    }

                                    const formatDateTime = (dateStr) => {
                                        if (!dateStr) return "N/A";
                                        const date = new Date(dateStr);
                                        return date.toLocaleString('en-GB', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        });
                                    };

                                    return (
                                        <>
                                            <div className="small text-muted">
                                                Travel Date: {departureTrip?.departure_date_time ?
                                                    `${airlineCode} - ${formatDateTime(departureTrip.departure_date_time)} to ${formatDateTime(departureTrip.arrival_date_time)}` :
                                                    "N/A"}
                                            </div>
                                            <div className="small text-muted">
                                                Return Date: {returnTrip?.departure_date_time ?
                                                    `${airlineCode} - ${formatDateTime(returnTrip.departure_date_time)} to ${formatDateTime(returnTrip.arrival_date_time)}` :
                                                    "N/A"}
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        </Col>

                        <Col md={4}>
                            <h4 className="mb-3 fw-bold">Price Calculation</h4>
                            {(() => {
                                // Group passengers by room type to calculate pricing
                                const roomGroups = {};
                                passengers.forEach(p => {
                                    if (p.roomType && p.type !== 'Infant') {
                                        const key = p.roomType;
                                        if (!roomGroups[key]) {
                                            roomGroups[key] = { count: 0, price: 0 };
                                        }
                                        roomGroups[key].count += 1;
                                    }
                                });

                                // Calculate price for each room type
                                Object.keys(roomGroups).forEach(roomType => {
                                    roomGroups[roomType].price = calculatePrice(packageData, roomType.toLowerCase());
                                });

                                const selectedRoomTypes = Object.keys(roomGroups).join(', ');
                                const grandTotal = Object.values(roomGroups).reduce((sum, room) => sum + (room.price * room.count), 0);

                                return (
                                    <>
                                        <div className="mb-3">
                                            {Object.entries(roomGroups).map(([roomType, data]) => (
                                                <div key={roomType} className="mb-2 small">
                                                    <span className="fw-bold">{roomType} Room:</span>
                                                    <span> Rs. {data.price.toLocaleString()} × {data.count} = </span>
                                                    <span className="text-primary">Rs. {(data.price * data.count).toLocaleString()}</span>
                                                    <div className="text-muted">({data.count} paxs)</div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="border-top pt-2 mt-2 fw-bold">
                                            Grand Total: Rs. {grandTotal.toLocaleString()}
                                        </div>
                                    </>
                                );
                            })()}
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Contact Information Section */}
            <Card className="mb-4">
                <Card.Body>
                    <h3 className="mb-4">Contact Information</h3>
                    <Row>
                        <Col md={4}>
                            <Form.Group className="mb-3">
                                <Form.Label>Name *</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter your name"
                                    value={contactInfo.name}
                                    onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                                    required
                                />
                            </Form.Group>
                        </Col>
                        <Col md={4}>
                            <Form.Group className="mb-3">
                                <Form.Label>Email Address *</Form.Label>
                                <Form.Control
                                    type="email"
                                    placeholder="your@email.com"
                                    value={contactInfo.email}
                                    onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                                    required
                                />
                            </Form.Group>
                        </Col>
                        <Col md={4}>
                            <Form.Group className="mb-3">
                                <Form.Label>Phone Number *</Form.Label>
                                <Form.Control
                                    type="tel"
                                    placeholder="03001234567"
                                    value={contactInfo.phone}
                                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                                    required
                                />
                            </Form.Group>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Passenger Details Form */}
            <Card className="mb-4">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h3 className="mb-0">Passengers Details For Umrah Package</h3>
                        <div>
                            <Button
                                variant="primary"
                                onClick={addInfant}
                                className="me-2"
                                style={{
                                    backgroundColor: '#09559B',
                                    borderColor: '#09559B',
                                    boxShadow: 'none',
                                    transform: 'none'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.backgroundColor = '#09559B';
                                    e.target.style.boxShadow = 'none';
                                    e.target.style.transform = 'none';
                                }}
                            >
                                + Infant
                            </Button>
                            <Button
                                variant="primary"
                                onClick={openAddRoomModal}
                                style={{
                                    backgroundColor: '#09559B',
                                    borderColor: '#09559B',
                                    boxShadow: 'none',
                                    transform: 'none'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.backgroundColor = '#09559B';
                                    e.target.style.boxShadow = 'none';
                                    e.target.style.transform = 'none';
                                }}
                            >
                                Add Room
                            </Button>
                        </div>
                    </div>

                    {(() => {
                        // Group passengers by room type and room number
                        const groupedPassengers = {};
                        passengers.forEach((passenger, index) => {
                            const key = passenger.roomType ? `${passenger.roomType}_${passenger.roomNumber}` : 'default';
                            if (!groupedPassengers[key]) {
                                groupedPassengers[key] = [];
                            }
                            groupedPassengers[key].push({ ...passenger, index });
                        });

                        return Object.entries(groupedPassengers).map(([key, roomPassengers]) => (
                            <div key={key} className="mb-4">
                                {roomPassengers[0].roomType && (
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="text-primary fw-bold mb-0">{roomPassengers[0].roomType} Room</h5>
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="text-muted">
                                                Family Head: ({roomPassengers.find(p => p.type === 'Adult')?.firstName || 'Adult'} {roomPassengers.find(p => p.type === 'Adult')?.lastName || ''})
                                            </span>
                                            <Button
                                                variant="danger"
                                                size="sm"
                                                onClick={() => removeRoom(roomPassengers[0].roomType, roomPassengers[0].roomNumber)}
                                            >
                                                Remove Room
                                            </Button>
                                        </div>
                                    </div>
                                )}
                                {roomPassengers.map(({ index, ...passenger }) => (
                                    <Row key={index} className="passenger-row mb-4 p-3 border rounded">
                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Type</Form.Label>
                                                <Form.Select
                                                    value={passenger.type}
                                                    onChange={(e) => handlePassengerChange(index, 'type', e.target.value)}
                                                    disabled={passenger.type === 'Infant'}
                                                    required
                                                >
                                                    {passenger.type === 'Infant' ? (
                                                        <option value="Infant">Infant</option>
                                                    ) : (
                                                        <>
                                                            <option value="Adult">Adult</option>
                                                            <option value="Child">Child</option>
                                                        </>
                                                    )}
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Title</Form.Label>
                                                <Form.Select
                                                    value={passenger.title}
                                                    onChange={(e) => handlePassengerChange(index, 'title', e.target.value)}
                                                    required
                                                >
                                                    <option value="">Select Title</option>
                                                    {passenger.type === 'Adult' ? (
                                                        <>
                                                            <option value="MR">MR</option>
                                                            <option value="MRS">MRS</option>
                                                            <option value="MS">MS</option>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <option value="MSTR">MSTR</option>
                                                            <option value="MISS">MISS</option>
                                                        </>
                                                    )}
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>First Name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    placeholder="First name"
                                                    value={passenger.firstName}
                                                    onChange={(e) => handlePassengerChange(index, 'firstName', e.target.value)}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Last Name</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    placeholder="Last name"
                                                    value={passenger.lastName}
                                                    onChange={(e) => handlePassengerChange(index, 'lastName', e.target.value)}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Passport</Form.Label>
                                                <Form.Control
                                                    type="text"
                                                    placeholder="AB1234567"
                                                    value={passenger.passportNumber}
                                                    onChange={(e) => handlePassengerChange(index, 'passportNumber', e.target.value)}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Passport Issue</Form.Label>
                                                <Form.Control
                                                    type="date"
                                                    value={passenger.passportIssue}
                                                    onChange={(e) => handlePassengerChange(index, 'passportIssue', e.target.value)}
                                                    max={new Date().toISOString().split('T')[0]}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Passport Expiry</Form.Label>
                                                <Form.Control
                                                    type="date"
                                                    value={passenger.passportExpiry}
                                                    onChange={(e) => handlePassengerChange(index, 'passportExpiry', e.target.value)}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Country</Form.Label>
                                                <Form.Select
                                                    value={passenger.country}
                                                    onChange={(e) => handlePassengerChange(index, 'country', e.target.value)}
                                                    required
                                                >
                                                    <option value="">Select Country</option>
                                                    {countries.map(country => (
                                                        <option key={country} value={country}>{country}</option>
                                                    ))}
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>

                                        <Col md={2}>
                                            <Form.Group className="mb-2">
                                                <Form.Label>Passport Upload</Form.Label>
                                                <div>
                                                    <input
                                                        type="file"
                                                        id={`passport-upload-${index}`}
                                                        style={{ display: 'none' }}
                                                        onChange={(e) => handlePassportUpload(index, e)}
                                                        accept="image/*"
                                                    />
                                                    <label
                                                        htmlFor={`passport-upload-${index}`}
                                                        className={`btn ${passenger.passportFile ? 'btn-success' : 'btn-primary'} w-100`}
                                                        style={{ cursor: 'pointer' }}
                                                    >
                                                        {passenger.passportFile ? '✓ Uploaded' : 'Upload'}
                                                    </label>
                                                    {passenger.passportFileName && (
                                                        <small className="d-block text-muted mt-1">
                                                            {passenger.passportFileName}
                                                        </small>
                                                    )}
                                                </div>
                                            </Form.Group>
                                        </Col>

                                        {passenger.type === 'Infant' && (
                                            <Col md={12} className="mt-2 text-end">
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    onClick={() => removePassenger(index)}
                                                >
                                                    Remove Infant
                                                </Button>
                                            </Col>
                                        )}
                                    </Row>
                                ))}
                            </div>
                        ));
                    })()}
                </Card.Body>
            </Card>

            {/* Error Message */}
            {error && (
                <Alert variant="danger" className="mb-4">
                    {error}
                </Alert>
            )}

            {/* Action Buttons */}
            <div className="d-flex justify-content-end gap-3">
                <Button
                    variant="secondary"
                    onClick={() => navigate('/packages')}
                    disabled={submitting}
                >
                    Close
                </Button>
                <Button
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={submitting}
                    style={{
                        backgroundColor: '#09559B',
                        borderColor: '#09559B',
                        boxShadow: 'none',
                        transform: 'none'
                    }}
                    onMouseEnter={(e) => {
                        if (!submitting) {
                            e.target.style.backgroundColor = '#09559B';
                            e.target.style.boxShadow = 'none';
                            e.target.style.transform = 'none';
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (!submitting) {
                            e.target.style.backgroundColor = '#09559B';
                            e.target.style.boxShadow = 'none';
                            e.target.style.transform = 'none';
                        }
                    }}
                >
                    {submitting ? (
                        <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Processing...
                        </>
                    ) : (
                        'Continue Booking'
                    )}
                </Button>
            </div>

            {/* Room Selection Modal */}
            {showRoomModal && packageData && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowRoomModal(false)}>
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Select Room Types - {packageData.name}</h5>
                                <button type="button" className="btn-close" onClick={() => setShowRoomModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                {Object.keys(bedsPerRoomType).map(roomType => {
                                    const count = selectedRooms[roomType] || 0;
                                    const pricePerPerson = packageData.roomPricing?.[roomType] || calculatePrice(packageData, roomType);
                                    const bedsInRoom = bedsPerRoomType[roomType];

                                    return (
                                        <div key={roomType} className="d-flex align-items-center justify-content-between p-3 mb-2 border rounded">
                                            <div>
                                                <strong className="text-capitalize">{roomType} ({bedsInRoom} {bedsInRoom === 1 ? 'Bed' : 'Beds'})</strong>
                                                <div className="small text-muted">{bedsInRoom} {bedsInRoom === 1 ? 'person' : 'persons'} per room</div>
                                                <div className="small text-primary fw-bold">Rs. {pricePerPerson.toLocaleString()} per adult</div>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => handleRoomChange(roomType, -1)}
                                                    disabled={count === 0}
                                                >
                                                    -
                                                </button>
                                                <span className="px-3 fw-bold">{count}</span>
                                                <button
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => handleRoomChange(roomType, 1)}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}

                                <div className="mt-4 p-3 bg-light rounded">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Total Adults:</span>
                                        <strong>
                                            {Object.entries(selectedRooms).reduce((sum, [type, count]) => {
                                                return sum + (bedsPerRoomType[type] || 0) * count;
                                            }, 0)}
                                        </strong>
                                    </div>
                                    <div className="d-flex justify-content-between">
                                        <span>Estimated Total:</span>
                                        <strong className="text-primary">
                                            Rs. {Object.entries(selectedRooms).reduce((sum, [type, count]) => {
                                                const pricePerPerson = packageData.roomPricing?.[type] || calculatePrice(packageData, type);
                                                const bedsInRoom = bedsPerRoomType[type] || 0;
                                                return sum + (pricePerPerson * bedsInRoom * count);
                                            }, 0).toLocaleString()}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowRoomModal(false)}>
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={handleAddRooms}
                                    style={{
                                        backgroundColor: '#09559B',
                                        borderColor: '#09559B',
                                        boxShadow: 'none',
                                        transform: 'none'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = '#09559B';
                                        e.target.style.boxShadow = 'none';
                                        e.target.style.transform = 'none';
                                    }}
                                >
                                    Add Rooms
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Infant Room Selection Modal */}
            {showInfantRoomModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowInfantRoomModal(false)}>
                    <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Select Room for Infant</h5>
                                <button type="button" className="btn-close" onClick={() => setShowInfantRoomModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <p className="mb-3">Which room do you want to add the infant to?</p>
                                <div className="d-grid gap-2">
                                    {availableRoomsForInfant.map((room, index) => (
                                        <button
                                            key={index}
                                            className="btn btn-outline-primary text-start"
                                            onClick={() => handleInfantRoomSelection(room)}
                                        >
                                            {room.roomType} Room {room.roomNumber}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowInfantRoomModal(false)}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Container>
    );
};

export default PackageBooking;
