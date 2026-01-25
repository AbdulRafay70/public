import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Button, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import './BookingOverview.css';

const BookingOverview = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { packageData, passengers, contactInfo } = location.state || {};
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const API_BASE_URL = 'http://127.0.0.1:8000/';

    // Room type definitions
    const bedsPerRoomType = {
        sharing: 1,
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

    if (!packageData || !passengers) {
        return (
            <Container className="py-5">
                <h3>No booking data found</h3>
                <Button onClick={() => navigate('/packages')}>Back to Packages</Button>
            </Container>
        );
    }

    // Handle booking submission
    const handleContinueBooking = async () => {
        try {
            setSubmitting(true);
            setError(null);

            const adults = passengers.filter(p => p.type === 'Adult').length;
            const children = passengers.filter(p => p.type === 'Child').length;
            const infants = passengers.filter(p => p.type === 'Infant').length;
            const totalPax = passengers.length;

            // Debug: Log package data structure
            console.log('Package Data:', packageData);
            console.log('Hotels (packageData.hotels):', packageData.hotels);
            console.log('Hotel Details (packageData.hotel_details):', packageData.hotel_details);
            console.log('Tickets:', packageData.tickets);
            console.log('Transport:', packageData.transport);

            // Construct hotel_details from package - check both possible field names
            const hotelsArray = packageData.hotel_details || packageData.hotels || [];
            console.log('Using hotels array:', hotelsArray);

            const hotel_details = hotelsArray.map(hotel => {
                console.log('Hotel item:', hotel);
                const hotelData = {
                    check_in_date: hotel.check_in_date,
                    check_out_date: hotel.check_out_date,
                    number_of_nights: hotel.number_of_nights,
                    room_type: 'Sharing',
                    quantity: totalPax,
                    price: hotel.sharing_bed_selling_price || 0,
                    total_price: (hotel.sharing_bed_selling_price || 0) * (hotel.number_of_nights || 0) * totalPax,
                    is_price_pkr: true,
                    riyal_rate: 1,
                };

                // Extract hotel ID from hotel_info (now available in API response)
                const hotelId = hotel.hotel_info?.id;
                if (hotelId) {
                    hotelData.hotel = hotelId;
                }

                return hotelData;
            });

            // Construct ticket_details from package
            const ticket_details = (packageData.tickets || []).map(ticket => ({
                ticket: ticket.ticket_info?.id,
                adult_price: ticket.ticket_info?.adult_selling_price || ticket.ticket_info?.adult_price || 0,
                child_price: ticket.ticket_info?.child_selling_price || ticket.ticket_info?.child_price || 0,
                infant_price: ticket.ticket_info?.infant_selling_price || ticket.ticket_info?.infant_price || 0,
                total_price: (
                    adults * (ticket.ticket_info?.adult_selling_price || ticket.ticket_info?.adult_price || 0) +
                    children * (ticket.ticket_info?.child_selling_price || ticket.ticket_info?.child_price || 0) +
                    infants * (ticket.ticket_info?.infant_selling_price || ticket.ticket_info?.infant_price || 0)
                ),
                pnr: ticket.ticket_info?.pnr || '',
                trip_type: ticket.ticket_info?.trip_type || 'Round-trip',
                departure_stay_type: ticket.ticket_info?.departure_stay_type || 'Non-Stop',
                return_stay_type: ticket.ticket_info?.return_stay_type || 'Non-Stop',
            }));


            // Construct transport_details from package
            const transport_details = (packageData.transport || []).map(transport => {
                console.log('Transport item:', transport);
                console.log('Vehicle type:', transport.vehicle_type);

                const transportData = {
                    big_sector_id: transport.transport_sector_info?.id,  // Use big_sector_id instead of transport_sector
                    is_price_pkr: true,
                    riyal_rate: 1,
                    price_in_pkr: (transport.transport_selling_price || 0) * totalPax,
                    price_in_sar: 0,
                    sector_details: [],  // Initialize sector_details array
                };

                // Only add vehicle_type if it's a valid number ID
                if (typeof transport.vehicle_type === 'number') {
                    transportData.vehicle_type = transport.vehicle_type;
                } else if (typeof transport.vehicle_type === 'object' && transport.vehicle_type?.id) {
                    transportData.vehicle_type = transport.vehicle_type.id;
                }

                // Extract sector details from transport_sector_info
                if (transport.transport_sector_info) {
                    const sectorInfo = transport.transport_sector_info;

                    // Create sector detail entry
                    const sectorDetail = {
                        sector_no: 1,
                        sector_type: sectorInfo.sector_type || 'ROUND TRIP',
                        departure_city: sectorInfo.from_city || sectorInfo.departure_city || '',
                        arrival_city: sectorInfo.to_city || sectorInfo.arrival_city || '',
                    };

                    // Add optional fields if they exist
                    if (sectorInfo.small_sector_id) {
                        sectorDetail.small_sector_id = sectorInfo.small_sector_id;
                    }
                    if (sectorInfo.is_airport_pickup !== undefined) {
                        sectorDetail.is_airport_pickup = sectorInfo.is_airport_pickup;
                    }
                    if (sectorInfo.is_airport_drop !== undefined) {
                        sectorDetail.is_airport_drop = sectorInfo.is_airport_drop;
                    }
                    if (sectorInfo.is_hotel_to_hotel !== undefined) {
                        sectorDetail.is_hotel_to_hotel = sectorInfo.is_hotel_to_hotel;
                    }

                    transportData.sector_details.push(sectorDetail);
                }

                console.log('Transport data with sectors:', transportData);

                return transportData;
            });


            // Construct food_details if package has food
            const food_details = [];
            if (packageData.food_selling_price && packageData.food_selling_price > 0) {
                food_details.push({
                    food: 'Package Food',
                    adult_price: packageData.food_selling_price || 0,
                    child_price: packageData.food_selling_price || 0,
                    infant_price: packageData.food_selling_price || 0,
                    total_adults: adults,
                    total_children: children,
                    total_infants: infants,
                    is_price_pkr: true,
                    riyal_rate: 1,
                    total_price_pkr: packageData.food_selling_price * totalPax,
                    total_price_sar: 0,
                });
            }

            // Construct ziyarat_details if package has ziyarat
            const ziyarat_details = [];
            if (packageData.makkah_ziyarat_selling_price && packageData.makkah_ziyarat_selling_price > 0) {
                ziyarat_details.push({
                    ziarat: 'Makkah Ziyarat',
                    city: 'Makkah',
                    adult_price: packageData.makkah_ziyarat_selling_price || 0,
                    child_price: packageData.makkah_ziyarat_selling_price || 0,
                    infant_price: packageData.makkah_ziyarat_selling_price || 0,
                    total_adults: adults,
                    total_children: children,
                    total_infants: infants,
                    is_price_pkr: true,
                    riyal_rate: 1,
                    total_price_pkr: packageData.makkah_ziyarat_selling_price * totalPax,
                    total_price_sar: 0,
                });
            }
            if (packageData.madinah_ziyarat_selling_price && packageData.madinah_ziyarat_selling_price > 0) {
                ziyarat_details.push({
                    ziarat: 'Madinah Ziyarat',
                    city: 'Madinah',
                    adult_price: packageData.madinah_ziyarat_selling_price || 0,
                    child_price: packageData.madinah_ziyarat_selling_price || 0,
                    infant_price: packageData.madinah_ziyarat_selling_price || 0,
                    total_adults: adults,
                    total_children: children,
                    total_infants: infants,
                    is_price_pkr: true,
                    riyal_rate: 1,
                    total_price_pkr: packageData.madinah_ziyarat_selling_price * totalPax,
                    total_price_sar: 0,
                });
            }

            // Construct visa_details from package visa prices
            const visa_details = [];
            // Add visa for each passenger based on their type
            passengers.forEach(passenger => {
                let visaPrice = 0;
                if (passenger.type === 'Adult') {
                    visaPrice = packageData.adault_visa_selling_price || 0;
                } else if (passenger.type === 'Child') {
                    visaPrice = packageData.child_visa_selling_price || 0;
                } else if (passenger.type === 'Infant') {
                    visaPrice = packageData.infant_visa_selling_price || 0;
                }

                if (visaPrice > 0) {
                    visa_details.push({
                        passenger_name: `${passenger.firstName || ''} ${passenger.lastName || ''}`.trim(),
                        passenger_type: passenger.type,
                        visa_price: visaPrice,
                        is_price_pkr: true,
                    });
                }
            });

            const payload = {
                umrah_package_id: parseInt(packageData.id),
                total_pax: totalPax,
                total_adult: adults,
                total_child: children,
                total_infant: infants,
                contact_name: `${passengers[0].firstName || ''} ${passengers[0].lastName || ''}`.trim() || passengers[0].email,
                contact_phone: passengers[0].phone || passengers[0].contactNumber || '0000000000',
                contact_email: passengers[0].email,
                // Contact information array
                contact_information: contactInfo ? [{
                    name: contactInfo.name,
                    email: contactInfo.email,
                    phone: contactInfo.phone
                }] : [],
                person_details: passengers.map((p, index) => ({
                    type: p.type,
                    person_title: p.title || 'Mr',  // Default to Mr if not provided
                    first_name: p.firstName || '',
                    last_name: p.lastName || '',
                    passport_number: p.passportNumber,
                    passport_expiry_date: p.passportExpiry || null,
                    passpoet_issue_date: p.passportIssueDate || null,
                    is_family_head: index === 0,  // First passenger is family head
                    family_number: index + 1,
                    email: p.email,
                    phone: p.phone,
                    include_bed: p.includeBed
                })),
                hotel_details,
                ticket_details,
                transport_details,
                food_details,
                ziyarat_details,
                visa_details,
                pay_now: false,
                status: 'Under-process'  // Set initial status
            };

            console.log('Final payload being sent:', JSON.stringify(payload, null, 2));

            const response = await axios.post(`${API_BASE_URL}/api/public/bookings/`, payload);

            // Navigate to payment page instead of confirmation
            navigate('/booking-payment', {
                state: {
                    bookingData: response.data,
                    packageData: packageData,
                    totalAmount: grandTotal
                }
            });
        } catch (err) {
            console.error('Booking error:', err);
            const errorMsg = err.response?.data?.message ||
                err.response?.data?.detail ||
                JSON.stringify(err.response?.data) ||
                'Booking failed. Please try again.';
            setError(errorMsg);
        } finally {
            setSubmitting(false);
        }
    };

    // Helper functions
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

    const getAirlineCode = () => {
        const ticket = packageData.tickets?.[0]?.ticket_info;
        if (!ticket) return 'N/A';

        const airlineNameToCode = {
            'Pakistan International Airlines': 'PIA',
            'PIA': 'PIA',
            'Saudi Arabian Airlines': 'SV',
            'Saudia': 'SV',
            'Emirates': 'EK',
            'Etihad Airways': 'EY',
            'Qatar Airways': 'QR',
            'Air Arabia': 'G9',
            'Fly Dubai': 'FZ',
            'Serene Air': 'ER',
            'AirBlue': 'PA',
        };

        if (ticket.airline?.code) return ticket.airline.code;
        if (ticket.airline?.name && airlineNameToCode[ticket.airline.name]) {
            return airlineNameToCode[ticket.airline.name];
        }
        if (ticket.flight_number) {
            const match = ticket.flight_number.toString().toUpperCase().match(/^([A-Z]{2,3})/);
            if (match) return match[1];
        }
        return 'N/A';
    };

    const flightDetails = packageData.tickets?.[0]?.ticket_info?.trip_details || [];
    const departureTrip = flightDetails.find(t => t.trip_type === "Departure");
    const returnTrip = flightDetails.find(t => t.trip_type === "Return");
    const airlineCode = getAirlineCode();

    // Calculate total price per person
    const ticketInfo = packageData.tickets?.[0]?.ticket_info;
    const pricePerPerson =
        (packageData.adault_visa_selling_price || 0) +
        (packageData.transport_selling_price || 0) +
        (ticketInfo?.adult_selling_price || ticketInfo?.adult_price || 0) +
        (packageData.food_selling_price || 0) +
        (packageData.makkah_ziyarat_selling_price || 0) +
        (packageData.madinah_ziyarat_selling_price || 0) +
        (packageData.hotels?.reduce((sum, hotel) => {
            return sum + ((hotel.sharing_bed_selling_price || 0) * (hotel.number_of_nights || 0));
        }, 0) || 0);

    const totalAdults = passengers.filter(p => p.type === 'Adult').length;
    const grandTotal = pricePerPerson * totalAdults;

    return (
        <Container className="booking-overview-page py-5">
            <h1 className="mb-4">Booking Overview</h1>


            {/* Package Summary Card */}
            <Card className="mb-4 overview-card">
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
                                    {packageData.transport?.[0]?.transport_sector_info?.reference
                                        ? formatSectorReference(packageData.transport[0].transport_sector_info.reference)
                                        : packageData.transport?.[0]?.transport_sector_info?.name || "N/A"}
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

            {/* Contact Information Card */}
            <Card className="mb-4 overview-card">
                <Card.Body>
                    <h4 className="mb-3 fw-bold">Contact Information</h4>
                    <Row>
                        <Col md={4}>
                            <div className="mb-2">
                                <strong>Name:</strong>
                                <div className="text-muted">
                                    {contactInfo?.name || `${passengers[0]?.firstName || ''} ${passengers[0]?.lastName || ''}`.trim() || 'N/A'}
                                </div>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="mb-2">
                                <strong>Email:</strong>
                                <div className="text-muted">{contactInfo?.email || passengers[0]?.email || 'N/A'}</div>
                            </div>
                        </Col>
                        <Col md={4}>
                            <div className="mb-2">
                                <strong>Phone:</strong>
                                <div className="text-muted">{contactInfo?.phone || passengers[0]?.phone || passengers[0]?.contactNumber || 'N/A'}</div>
                            </div>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Passengers Details Table */}
            <div className="mb-4">
                <h3 className="mb-3">Passengers Details For Umrah Package</h3>
                <Card className="overview-card">
                    <Card.Body className="p-0">
                        <Table responsive className="mb-0 passengers-table">
                            <thead>
                                <tr>
                                    <th>Pex No.</th>
                                    <th>Type</th>
                                    <th>Bed</th>
                                    <th>Passenger Name</th>
                                    <th>Passport Number</th>
                                    <th>Passport Expiry</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {passengers.map((passenger, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>{passenger.type}</td>
                                        <td>{passenger.includeBed ? 'Yes' : 'No'}</td>
                                        <td>{`${passenger.title || ''} ${passenger.firstName || ''} ${passenger.lastName || ''}`.trim()}</td>
                                        <td>{passenger.passportNumber}</td>
                                        <td>{new Date(passenger.passportExpiry).toLocaleDateString('en-GB')}</td>
                                        <td>
                                            <a href="#" className="text-primary">See Passport</a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </div>

            {/* Error Message */}
            {error && (
                <Alert variant="danger" className="mb-4">
                    {error}
                </Alert>
            )}

            {/* Action Buttons */}
            <div className="d-flex gap-3">
                <Button
                    variant="primary"
                    size="lg"
                    onClick={handleContinueBooking}
                    disabled={submitting}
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
                <Button
                    variant="outline-secondary"
                    size="lg"
                    onClick={() => navigate(-1)}
                    disabled={submitting}
                >
                    Back
                </Button>
            </div>
        </Container>
    );
};

export default BookingOverview;
