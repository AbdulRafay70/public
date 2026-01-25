import React, { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Form, InputGroup, Alert } from "react-bootstrap";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { Search, Funnel } from "react-bootstrap-icons";
import img1 from "../../assets/image2.jpg";
import useScrollReveal from "../../hooks/useScrollReveal";
import axios from "axios";
import PackageCard from "../../components/PackageCard";

const AllPackages = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [allPackages, setAllPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Room selection modal state
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedRooms, setSelectedRooms] = useState({});
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Scroll reveal refs
  const searchRef = useScrollReveal();
  const packagesGridRef = useScrollReveal();

  // API Configuration
  const API_BASE_URL = "http://127.0.0.1:8000/";

  // Fetch packages from API
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        console.log('Fetching from:', `${API_BASE_URL}/api/public/packages/`);
        const response = await axios.get(`${API_BASE_URL}/api/public/packages/`);

        console.log('API Response:', response.data);
        console.log('Number of packages:', response.data.length);

        // Transform API data to match component format
        const transformedPackages = response.data.map(pkg => {
          console.log('Transforming package:', pkg);

          // Calculate full package prices for each room type (not just hotel prices)
          const calculateFullPrice = (roomType) => {
            const visaPrice = pkg.adault_visa_selling_price || 0;
            const transportPrice = pkg.transport?.[0]?.transport_selling_price ||
              pkg.transport?.[0]?.adult_selling_price ||
              pkg.transport_selling_price || 0;
            const ticketInfo = pkg.tickets?.[0]?.ticket_info;
            const flightPrice = ticketInfo?.adult_selling_price || ticketInfo?.adult_price || 0;
            const foodPrice = pkg.food_selling_price || 0;
            const makkahZiyaratPrice = pkg.makkah_ziyarat_selling_price || 0;
            const madinahZiyaratPrice = pkg.madinah_ziyarat_selling_price || 0;
            const basePrice = visaPrice + transportPrice + flightPrice + foodPrice + makkahZiyaratPrice + madinahZiyaratPrice;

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

            const total = basePrice + hotelPrice;

            console.log('🌐 PUBLIC DEBUG:', {
              pkg_title: pkg.title,
              roomType,
              visa: visaPrice,
              transport_FULL_OBJECT: pkg.transport?.[0],
              transport_array: pkg.transport?.[0]?.transport_selling_price,
              transport_pkg: pkg.transport_selling_price,
              transport_used: transportPrice,
              flight: flightPrice,
              food: foodPrice,
              makkah: makkahZiyaratPrice,
              madinah: madinahZiyaratPrice,
              basePrice,
              hotelPrice,
              TOTAL: total
            });

            return total;
          };

          // Calculate child discount (difference between adult and child price)
          const calculateChildDiscount = () => {
            const adultVisaPrice = pkg.adault_visa_selling_price || 0;
            const childVisaPrice = pkg.child_visa_selling_price || 0;

            // Only show discount if child visa is cheaper than adult visa
            if (childVisaPrice >= adultVisaPrice || childVisaPrice === 0) {
              return 0; // No discount available
            }

            // Calculate the discount amount (adult visa - child visa)
            return adultVisaPrice - childVisaPrice;
          };

          // Calculate infant price
          const calculateInfantPrice = () => {
            const infantVisaPrice = pkg.infant_visa_selling_price || 0;
            const ticketInfo = pkg.tickets?.[0]?.ticket_info;
            const flightPrice = ticketInfo?.infant_selling_price || ticketInfo?.infant_price || 0;
            return infantVisaPrice + flightPrice;
          };

          const roomPricing = {
            sharing: calculateFullPrice('sharing'),
            quint: calculateFullPrice('quint'),
            quad: calculateFullPrice('quad'),
            triple: calculateFullPrice('triple'),
            double: calculateFullPrice('double'),
          };

          const childDiscount = calculateChildDiscount();
          const infantPrice = calculateInfantPrice();

          // Extract flight details from tickets
          let flightDetails = null;
          if (pkg.tickets && pkg.tickets.length > 0 && pkg.tickets[0].trip_details) {
            const trips = pkg.tickets[0].trip_details;

            const departureTrip = trips.find(t => t.trip_type === "Departure");
            const returnTrip = trips.find(t => t.trip_type === "Return");

            // Only create flight details if we have actual city names (not empty strings)
            const hasDeparture = departureTrip && departureTrip.departure_city_name && departureTrip.arrival_city_name;
            const hasReturn = returnTrip && returnTrip.departure_city_name && returnTrip.arrival_city_name;

            if (hasDeparture || hasReturn) {
              flightDetails = {
                departure: hasDeparture ? {
                  from: departureTrip.departure_city_name,
                  to: departureTrip.arrival_city_name,
                  flightNumber: departureTrip.flight_number ? `PIA-${departureTrip.flight_number}` : 'N/A',
                  departureDateTime: departureTrip.departure_date_time,
                  arrivalDateTime: departureTrip.arrival_date_time,
                } : null,
                return: hasReturn ? {
                  from: returnTrip.departure_city_name,
                  to: returnTrip.arrival_city_name,
                  flightNumber: returnTrip.flight_number ? `PIA-${returnTrip.flight_number}` : 'N/A',
                  departureDateTime: returnTrip.departure_date_time,
                  arrivalDateTime: returnTrip.arrival_date_time,
                } : null,
              };
            }
          }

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

          // Extract transport info
          let transportInfo = null;
          console.log('DEBUG: pkg.transport =', pkg.transport);
          console.log('DEBUG: pkg.transport_selling_price =', pkg.transport_selling_price);
          if (pkg.transport && pkg.transport.length > 0) {
            const transport = pkg.transport[0];
            console.log('DEBUG: transport object =', transport);
            const sector = transport.transport_sector_info || transport.transport_sector;
            if (sector) {
              const reference = sector?.reference || transport.transport_sector_info?.reference;
              transportInfo = formatSectorReference(reference) || sector.name || 'Included';
            }
          } else if (pkg.transport_selling_price > 0) {
            transportInfo = 'Included';
          }
          console.log('DEBUG: final transportInfo =', transportInfo);

          // Extract food info
          let foodInfo = null;
          console.log('DEBUG: pkg.food_selling_price =', pkg.food_selling_price);
          console.log('DEBUG: pkg.food_name =', pkg.food_name);
          if (pkg.food_selling_price > 0) {
            foodInfo = pkg.food_name || pkg.food_option_name || 'INCLUDED';
          }
          console.log('DEBUG: final foodInfo =', foodInfo);

          // Extract ziyarat info
          let ziyaratInfo = null;
          console.log('DEBUG: pkg.makkah_ziyarat_selling_price =', pkg.makkah_ziyarat_selling_price);
          if ((pkg.makkah_ziyarat_selling_price || pkg.madinah_ziyarat_selling_price) > 0) {
            ziyaratInfo = 'YES';
          }
          console.log('DEBUG: final ziyaratInfo =', ziyaratInfo);

          const transformed = {
            id: pkg.id,
            name: pkg.title || "Umrah Package",
            category: determineCategoryFromPrice(pkg.price),
            price: parseFloat(pkg.price) || 0,
            originalPrice: calculateOriginalPrice(parseFloat(pkg.price) || 0),
            duration: calculateDuration(pkg.hotels),
            hotel: getHotelNames(pkg.hotels),
            location: "Makkah & Madinah",
            persons: `${pkg.total_seats || 0} Seats`,
            discount: calculateDiscount(parseFloat(pkg.price) || 0),
            roomPricing: roomPricing,
            childDiscount: childDiscount,
            infantPrice: infantPrice,
            foodPrice: pkg.food_selling_price || 0,
            makkahZiyaratPrice: pkg.makkah_ziyarat_selling_price || 0,
            madinahZiyaratPrice: pkg.madinah_ziyarat_selling_price || 0,
            flightDetails: flightDetails,
            transport: transportInfo,
            food: foodInfo,
            ziyarat: ziyaratInfo,
            _cacheKey: Date.now(), // Force cache invalidation
          };

          console.log('✅ Transformed package with prices:', {
            name: transformed.name,
            roomPricing: transformed.roomPricing,
            childDiscount: transformed.childDiscount,
            infantPrice: transformed.infantPrice
          });

          console.log('Transformed package:', transformed);
          return transformed;
        });

        console.log('All transformed packages:', transformedPackages);

        setAllPackages(transformedPackages);
        setError(null);
      } catch (err) {
        console.error("Error fetching packages:", err);
        console.error("Error details:", {
          message: err.message,
          response: err.response,
          status: err.response?.status,
          data: err.response?.data
        });
        setError("Failed to load packages. Please try again later.");
        setAllPackages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  // Helper functions to transform API data
  const determineCategoryFromPrice = (price) => {
    const p = parseFloat(price) || 0;
    if (p < 2000) return "Economy";
    if (p >= 2000 && p < 4000) return "Standard";
    if (p >= 4000 && p < 7000) return "Premium";
    return "Luxury";
  };

  const calculateOriginalPrice = (price) => {
    return Math.round(price * 1.18); // Add 18% as original price
  };

  const calculateDiscount = (price) => {
    return "15% OFF";
  };

  const calculateDuration = (hotels) => {
    if (!hotels || hotels.length === 0) return "7 Days";
    const totalNights = hotels.reduce((sum, hotel) => sum + (hotel.number_of_nights || 0), 0);
    return totalNights > 0 ? `${totalNights} Days` : "7 Days";
  };

  const getHotelNames = (hotels) => {
    if (!hotels || hotels.length === 0) return "Hotel Accommodation";
    return hotels.map(h => h.hotel_name).filter(Boolean).join(", ") || "Hotel Accommodation";
  };

  // Room type definitions (passengers per room)
  const bedsPerRoomType = {
    sharing: 1,  // 1 person per sharing room (1 bed each)
    double: 2,   // 2 persons per double room
    triple: 3,   // 3 persons per triple room
    quad: 4,     // 4 persons per quad room
    quint: 5,    // 5 persons per quint room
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

  // Handle opening room modal
  const handleBookNowClick = (pkg) => {
    setSelectedPackage(pkg);
    setSelectedRooms({});
    setShowRoomModal(true);
  };

  // Handle room selection changes
  const handleRoomChange = (roomType, increment) => {
    setSelectedRooms(prevRooms => {
      const currentCount = prevRooms[roomType] || 0;
      const newCount = currentCount + increment;
      if (newCount < 0) return prevRooms;
      if (newCount === 0) {
        const { [roomType]: _, ...rest } = prevRooms;
        return rest;
      }
      return { ...prevRooms, [roomType]: newCount };
    });
  };

  // Handle proceeding to booking
  const handleProceedToBooking = () => {
    console.log('=== handleProceedToBooking CALLED ===');
    console.log('Selected package:', selectedPackage);

    if (!selectedPackage || !selectedPackage.id) {
      alert("Package information is missing. Please try again.");
      return;
    }


    const totalAdults = Object.entries(selectedRooms).reduce((sum, [type, count]) => {
      return sum + (bedsPerRoomType[type] || 0) * count;
    }, 0);

    if (totalAdults === 0) {
      alert("Please select at least one room type.");
      return;
    }

    // Check seat capacity - parse from "10 Seats" string format
    let availableSeats = 0;
    if (selectedPackage?.persons) {
      const match = selectedPackage.persons.match(/(\d+)/);
      availableSeats = match ? parseInt(match[1]) : 0;
    }
    console.log('Package persons field:', selectedPackage?.persons);
    console.log('Parsed available seats:', availableSeats);
    console.log('Total adults selected:', totalAdults);

    if (availableSeats > 0 && totalAdults > availableSeats) {
      setToastMessage(`Package is full! Only ${availableSeats} seats are available, but you selected ${totalAdults} passengers. Please reduce your room selection.`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
      return;
    }

    // Navigate to booking page with room selection data
    navigate(`/booking/${selectedPackage.id}`, {
      state: {
        selectedRooms,
        totalAdults,
        bedsPerRoomType
      }
    });
    setShowRoomModal(false);
  };


  // Hardcoded fallback data (in case API fails)
  const fallbackPackages = [
    {
      id: 1,
      name: "15 Days Deluxe Umrah",
      category: "Premium",
      price: 2975,
      originalPrice: 3500,
      duration: "15 Days",
      hotel: "Hilton Makkah Convention",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "15% OFF",
    },
    {
      id: 2,
      name: "10 Days Economy Package",
      category: "Economy",
      price: 1850,
      originalPrice: 2200,
      duration: "10 Days",
      hotel: "Al Safwa Hotel",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "16% OFF",
    },
    {
      id: 3,
      name: "20 Days Luxury Umrah",
      category: "Luxury",
      price: 6500,
      originalPrice: 7800,
      duration: "20 Days",
      hotel: "Swissotel Makkah",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "17% OFF",
    },
    {
      id: 4,
      name: "12 Days Standard Package",
      category: "Standard",
      price: 2400,
      originalPrice: 2850,
      duration: "12 Days",
      hotel: "Dar Al Eiman Hotel",
      location: "Makkah & Madinah",
      persons: "2-6 Person",
      discount: "16% OFF",
    },
    {
      id: 5,
      name: "7 Days Quick Umrah",
      category: "Economy",
      price: 1650,
      originalPrice: 1950,
      duration: "7 Days",
      hotel: "Al Shohada Hotel",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "15% OFF",
    },
    {
      id: 6,
      name: "25 Days Premium Plus",
      category: "Luxury",
      price: 7200,
      originalPrice: 8500,
      duration: "25 Days",
      hotel: "Raffles Makkah Palace",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "15% OFF",
    },
    {
      id: 7,
      name: "14 Days Family Package",
      category: "Standard",
      price: 3200,
      originalPrice: 3800,
      duration: "14 Days",
      hotel: "Anjum Hotel Makkah",
      location: "Makkah & Madinah",
      persons: "4-6 Person",
      discount: "16% OFF",
    },
    {
      id: 8,
      name: "18 Days Premium Umrah",
      category: "Premium",
      price: 4500,
      originalPrice: 5300,
      duration: "18 Days",
      hotel: "Pullman ZamZam Makkah",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "15% OFF",
    },
    {
      id: 9,
      name: "9 Days Budget Umrah",
      category: "Economy",
      price: 1750,
      originalPrice: 2100,
      duration: "9 Days",
      hotel: "Elaf Kinda Hotel",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "17% OFF",
    },
    {
      id: 10,
      name: "30 Days VIP Package",
      category: "Luxury",
      price: 8900,
      originalPrice: 10500,
      duration: "30 Days",
      hotel: "Fairmont Makkah",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "15% OFF",
    },
    {
      id: 11,
      name: "11 Days Comfort Package",
      category: "Standard",
      price: 2650,
      originalPrice: 3150,
      duration: "11 Days",
      hotel: "Makkah Towers",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "16% OFF",
    },
    {
      id: 12,
      name: "21 Days Grand Umrah",
      category: "Premium",
      price: 5200,
      originalPrice: 6100,
      duration: "21 Days",
      hotel: "Movenpick Hotel Makkah",
      location: "Makkah & Madinah",
      persons: "2-4 Person",
      discount: "15% OFF",
    },
  ];

  // Filter packages based on search, category, and price
  const filteredPackages = useMemo(() => {
    console.log('Filtering packages. Total packages:', allPackages.length);
    console.log('Search term:', searchTerm, 'Category:', selectedCategory, 'Price range:', priceRange);

    const filtered = allPackages.filter((pkg) => {
      // Search filter
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        searchTerm === "" ||
        pkg.name.toLowerCase().includes(searchLower) ||
        pkg.hotel.toLowerCase().includes(searchLower) ||
        pkg.location.toLowerCase().includes(searchLower);

      // Category filter
      const matchesCategory =
        selectedCategory === "all" ||
        pkg.category.toLowerCase() === selectedCategory.toLowerCase();

      // Price filter
      let matchesPrice = true;
      if (priceRange === "low") {
        matchesPrice = pkg.price < 2000;
      } else if (priceRange === "mid") {
        matchesPrice = pkg.price >= 2000 && pkg.price <= 4000;
      } else if (priceRange === "high") {
        matchesPrice = pkg.price > 4000 && pkg.price <= 6000;
      } else if (priceRange === "premium") {
        matchesPrice = pkg.price > 6000;
      }

      return matchesSearch && matchesCategory && matchesPrice;
    });

    console.log('Filtered packages:', filtered.length, filtered);
    return filtered;
  }, [searchTerm, selectedCategory, priceRange, allPackages]);

  return (
    <div className="page-wrapper">
      {/* Navbar */}
      <Navbar />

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

      {/* Hero Section with Background Image */}
      <div
        className="hero-animate"
        style={{
          position: "relative",
          paddingTop: "120px",
          paddingBottom: "60px",
          backgroundImage: `url(${img1})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "linear-gradient(135deg, rgba(27, 120, 206, 0.9) 0%, rgba(11, 93, 166, 0.9) 100%)",
            zIndex: 1,
          }}
        ></div>
        <Container className="px-3 px-md-4" style={{ position: "relative", zIndex: 2 }}>
          <Row className="text-center text-white">
            <Col>
              <h1 className="fw-bold mb-3 hero-title" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>
                Umrah Packages
              </h1>
              <p className="lead mb-0 hero-subtitle" style={{ fontSize: "clamp(1rem, 2.5vw, 1.2rem)" }}>
                Discover the perfect package for your spiritual journey
              </p>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Search & Filter Section */}
      <Container ref={searchRef} className="my-4 my-md-5 px-3 px-md-4 scroll-reveal">
        <Row className="mb-3 mb-md-4">
          <Col lg={6} md={12} className="mb-3 mb-lg-0">
            <InputGroup size="lg">
              <InputGroup.Text
                style={{ backgroundColor: "#f8f9fa", border: "1px solid #dee2e6" }}
              >
                <Search />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search packages by name, hotel, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ border: "1px solid #dee2e6" }}
              />
            </InputGroup>
          </Col>
          <Col lg={3} md={6} className="mb-3 mb-lg-0">
            <Form.Select
              size="lg"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ border: "1px solid #dee2e6" }}
            >
              <option value="all">All Categories</option>
              <option value="economy">Economy</option>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="luxury">Luxury</option>
            </Form.Select>
          </Col>
          <Col lg={3} md={6}>
            <Form.Select
              size="lg"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              style={{ border: "1px solid #dee2e6" }}
            >
              <option value="all">All Prices</option>
              <option value="low">Under $2000</option>
              <option value="mid">$2000 - $4000</option>
              <option value="high">$4000 - $6000</option>
              <option value="premium">Above $6000</option>
            </Form.Select>
          </Col>
        </Row>

        {/* Results Count */}
        <Row className="mb-4">
          <Col>
            <p className="text-muted">
              <Funnel className="me-2" />
              Showing {filteredPackages.length} {filteredPackages.length === 1 ? 'package' : 'packages'}
            </p>
          </Col>
        </Row>

        {/* Loading State */}
        {loading && (
          <Row className="my-5">
            <Col xs={12}>
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                  <span className="visually-hidden">Loading...</span>
                </div>
                <h4 className="text-muted mt-3">Loading packages...</h4>
              </div>
            </Col>
          </Row>
        )}

        {/* Error State */}
        {error && !loading && (
          <Row className="my-5">
            <Col xs={12}>
              <div className="text-center py-5">
                <i className="bi bi-exclamation-triangle text-danger" style={{ fontSize: "3rem" }}></i>
                <h4 className="text-danger mt-3">{error}</h4>
                <button
                  className="btn btn-primary mt-3"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </button>
              </div>
            </Col>
          </Row>
        )}

        {/* Packages Grid */}
        {!loading && !error && (
          <Row ref={packagesGridRef} className="g-4">
            {filteredPackages.length === 0 ? (
              <Col xs={12}>
                <div className="text-center py-5">
                  <h4 className="text-muted mb-3">No packages found</h4>
                  <p className="text-muted">Try adjusting your search or filters</p>
                </div>
              </Col>
            ) : (
              filteredPackages.map((pkg, index) => (
                <PackageCard key={pkg.id} pkg={pkg} onBookNow={handleBookNowClick} />
              ))
            )}
          </Row>
        )}

        {/* Pagination */}
        {!loading && !error && (
          <Row className="mt-5">
            <Col className="d-flex justify-content-center gap-2">
              <button className="btn btn-outline-primary px-4 py-2">Previous</button>
              <button className="btn btn-primary px-4 py-2">1</button>
              <button className="btn btn-outline-primary px-4 py-2">2</button>
              <button className="btn btn-outline-primary px-4 py-2">3</button>
              <button className="btn btn-outline-primary px-4 py-2">Next</button>
            </Col>
          </Row>
        )}
      </Container>

      {/* Room Selection Modal */}
      {showRoomModal && selectedPackage && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowRoomModal(false)}>
          <div className="modal-dialog modal-dialog-centered modal-xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Select Room Types - {selectedPackage.name}</h5>
                <button type="button" className="btn-close" onClick={() => setShowRoomModal(false)}></button>
              </div>
              <div className="modal-body">
                {Object.keys(bedsPerRoomType).map(roomType => {
                  const count = selectedRooms[roomType] || 0;
                  // Use pre-calculated roomPricing from package instead of recalculating
                  const pricePerPerson = selectedPackage.roomPricing?.[roomType] || 0;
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
                      {(() => {
                        const total = Object.entries(selectedRooms).reduce((sum, [type, count]) => {
                          const paxPerRoom = bedsPerRoomType[type] || 0;
                          console.log(`Room type: ${type}, Count: ${count}, Pax per room: ${paxPerRoom}, Adding: ${paxPerRoom * count}`);
                          return sum + paxPerRoom * count;
                        }, 0);
                        console.log(`Total Adults: ${total}`);
                        return total;
                      })()}
                    </strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Estimated Total:</span>
                    <strong className="text-primary">
                      Rs. {Object.entries(selectedRooms).reduce((sum, [type, count]) => {
                        const pricePerPerson = selectedPackage.roomPricing?.[type] || 0;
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
                <button type="button" className="btn btn-primary" onClick={handleProceedToBooking}>
                  Proceed to Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default AllPackages;
