import React, { useState, useRef, useEffect } from 'react';
import { Plane, Hotel, MapPin, Calendar, Users, Search, ArrowRightLeft, ChevronDown, Minus, Plus, X } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Popular airports data
const AIRPORTS = [
    // Pakistan
    { code: 'KHI', name: 'Jinnah International Airport', city: 'Karachi', country: 'Pakistan' },
    { code: 'LHE', name: 'Allama Iqbal International Airport', city: 'Lahore', country: 'Pakistan' },
    { code: 'ISB', name: 'Islamabad International Airport', city: 'Islamabad', country: 'Pakistan' },
    { code: 'MUX', name: 'Multan Airport', city: 'Multan', country: 'Pakistan' },
    { code: 'SKT', name: 'Sialkot International Airport', city: 'Sialkot', country: 'Pakistan' },
    { code: 'PEW', name: 'Peshawar International Airport', city: 'Peshawar', country: 'Pakistan' },
    { code: 'UET', name: 'Quetta International Airport', city: 'Quetta', country: 'Pakistan' },
    { code: 'RYK', name: 'Shaikh Zayed International Airport', city: 'Rahim Yar Khan', country: 'Pakistan' },
    { code: 'BHV', name: 'Bahawalpur Airport', city: 'Bahawalpur', country: 'Pakistan' },
    { code: 'FSD', name: 'Faisalabad International Airport', city: 'Faisalabad', country: 'Pakistan' },
    
    // Saudi Arabia
    { code: 'JED', name: 'King Abdulaziz International Airport', city: 'Jeddah', country: 'Saudi Arabia' },
    { code: 'RUH', name: 'King Khalid International Airport', city: 'Riyadh', country: 'Saudi Arabia' },
    { code: 'MED', name: 'Prince Mohammad Bin Abdulaziz Airport', city: 'Madinah', country: 'Saudi Arabia' },
    { code: 'DMM', name: 'King Fahd International Airport', city: 'Dammam', country: 'Saudi Arabia' },
    
    // UAE
    { code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'UAE' },
    { code: 'AUH', name: 'Abu Dhabi International Airport', city: 'Abu Dhabi', country: 'UAE' },
    { code: 'SHJ', name: 'Sharjah International Airport', city: 'Sharjah', country: 'UAE' },
    
    // Other Middle East
    { code: 'DOH', name: 'Hamad International Airport', city: 'Doha', country: 'Qatar' },
    { code: 'KWI', name: 'Kuwait International Airport', city: 'Kuwait', country: 'Kuwait' },
    { code: 'BAH', name: 'Bahrain International Airport', city: 'Bahrain', country: 'Bahrain' },
    { code: 'MCT', name: 'Muscat International Airport', city: 'Muscat', country: 'Oman' },
    
    // Europe
    { code: 'LHR', name: 'London Heathrow Airport', city: 'London', country: 'UK' },
    { code: 'LGW', name: 'London Gatwick Airport', city: 'London', country: 'UK' },
    { code: 'MAN', name: 'Manchester Airport', city: 'Manchester', country: 'UK' },
    { code: 'CDG', name: 'Charles de Gaulle Airport', city: 'Paris', country: 'France' },
    { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany' },
    { code: 'AMS', name: 'Amsterdam Airport Schiphol', city: 'Amsterdam', country: 'Netherlands' },
    { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey' },
    { code: 'SAW', name: 'Sabiha Gokcen International Airport', city: 'Istanbul', country: 'Turkey' },
    { code: 'FCO', name: 'Leonardo da Vinci Airport', city: 'Rome', country: 'Italy' },
    { code: 'BCN', name: 'Barcelona-El Prat Airport', city: 'Barcelona', country: 'Spain' },
    { code: 'MAD', name: 'Adolfo Suárez Madrid-Barajas Airport', city: 'Madrid', country: 'Spain' },
    
    // Asia
    { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand' },
    { code: 'SIN', name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore' },
    { code: 'KUL', name: 'Kuala Lumpur International Airport', city: 'Kuala Lumpur', country: 'Malaysia' },
    { code: 'HKG', name: 'Hong Kong International Airport', city: 'Hong Kong', country: 'Hong Kong' },
    { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India' },
    { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India' },
    { code: 'CCU', name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata', country: 'India' },
    { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bangalore', country: 'India' },
    { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', country: 'India' },
    { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India' },
    
    // North America
    { code: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'USA' },
    { code: 'LAX', name: 'Los Angeles International Airport', city: 'Los Angeles', country: 'USA' },
    { code: 'ORD', name: 'O\'Hare International Airport', city: 'Chicago', country: 'USA' },
    { code: 'DFW', name: 'Dallas/Fort Worth International Airport', city: 'Dallas', country: 'USA' },
    { code: 'YYZ', name: 'Toronto Pearson International Airport', city: 'Toronto', country: 'Canada' },
    
    // Australia
    { code: 'SYD', name: 'Sydney Airport', city: 'Sydney', country: 'Australia' },
    { code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne', country: 'Australia' },
];

const HeroBooking = ({ onFlightSearch }) => {
    const [activeTab, setActiveTab] = useState('flights');
    const [flightType, setFlightType] = useState('roundTrip'); // roundTrip, oneWay, multiCity
    const [showPassengersDropdown, setShowPassengersDropdown] = useState(false);
    const [showClassDropdown, setShowClassDropdown] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [showFromDropdown, setShowFromDropdown] = useState(false);
    const [showToDropdown, setShowToDropdown] = useState(false);
    const [fromSearch, setFromSearch] = useState('');
    const [toSearch, setToSearch] = useState('');
    const [multiCityFlights, setMultiCityFlights] = useState([
        { id: 1, from: '', to: '', departureDate: null, showFromDropdown: false, showToDropdown: false, fromSearch: '', toSearch: '' },
        { id: 2, from: '', to: '', departureDate: null, showFromDropdown: false, showToDropdown: false, fromSearch: '', toSearch: '' }
    ]);
    const [formData, setFormData] = useState({
        from: '',
        to: '',
        departureDate: null,
        returnDate: null,
        adults: 1,
        children: 0,
        infants: 0,
        class: 'Economy',
        destination: '',
        checkIn: '',
        checkOut: '',
        rooms: '1',
        guests: '2',
        tourType: '',
        duration: '',
        travelers: '1'
    });

    const handleInputChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const incrementPassenger = (type) => {
        setFormData({ ...formData, [type]: formData[type] + 1 });
    };

    const decrementPassenger = (type) => {
        if (formData[type] > 0) {
            // Don't allow adults to go below 1
            if (type === 'adults' && formData[type] === 1) return;
            setFormData({ ...formData, [type]: formData[type] - 1 });
        }
    };

    const getPassengerText = () => {
        const total = formData.adults + formData.children + formData.infants;
        if (total === 1) return '1 Adult';
        const parts = [];
        if (formData.adults > 0) parts.push(`${formData.adults} Adult${formData.adults > 1 ? 's' : ''}`);
        if (formData.children > 0) parts.push(`${formData.children} Child${formData.children > 1 ? 'ren' : ''}`);
        if (formData.infants > 0) parts.push(`${formData.infants} Infant${formData.infants > 1 ? 's' : ''}`);
        return parts.join(', ');
    };

    const filterAirports = (searchQuery) => {
        if (!searchQuery) return AIRPORTS;
        const query = searchQuery.toLowerCase();
        return AIRPORTS.filter(airport =>
            airport.code.toLowerCase().includes(query) ||
            airport.name.toLowerCase().includes(query) ||
            airport.city.toLowerCase().includes(query)
        );
    };

    const selectAirport = (airport, field) => {
        setFormData({ ...formData, [field]: `${airport.city} - ${airport.code}` });
        if (field === 'from') {
            setShowFromDropdown(false);
            setFromSearch('');
        } else {
            setShowToDropdown(false);
            setToSearch('');
        }
    };

    const addMultiCityFlight = () => {
        if (multiCityFlights.length < 6) {
            const newFlight = {
                id: multiCityFlights.length + 1,
                from: '',
                to: '',
                departureDate: null,
                showFromDropdown: false,
                showToDropdown: false,
                fromSearch: '',
                toSearch: ''
            };
            setMultiCityFlights([...multiCityFlights, newFlight]);
        }
    };

    const removeMultiCityFlight = (id) => {
        if (multiCityFlights.length > 2) {
            setMultiCityFlights(multiCityFlights.filter(flight => flight.id !== id));
        }
    };

    const updateMultiCityFlight = (id, field, value) => {
        setMultiCityFlights(multiCityFlights.map(flight =>
            flight.id === id ? { ...flight, [field]: value } : flight
        ));
    };

    const selectMultiCityAirport = (airport, flightId, field) => {
        updateMultiCityFlight(flightId, field, `${airport.city} - ${airport.code}`);
        updateMultiCityFlight(flightId, field === 'from' ? 'showFromDropdown' : 'showToDropdown', false);
        updateMultiCityFlight(flightId, field === 'from' ? 'fromSearch' : 'toSearch', '');
    };

    const handleSearch = () => {
        if (activeTab === 'flights' && onFlightSearch) {
            // Extract airport codes from "City - CODE" format
            const extractCode = (locationString) => {
                if (!locationString) return '';
                const match = locationString.match(/- ([A-Z]{3})$/);
                return match ? match[1] : '';
            };

            // Format date to DD-MM-YYYY
            const formatDate = (date) => {
                if (!date) return '';
                const d = new Date(date);
                const day = String(d.getDate()).padStart(2, '0');
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const year = d.getFullYear();
                return `${day}-${month}-${year}`;
            };

            // Prepare search params for the API
            const searchParams = {
                from: extractCode(formData.from),
                to: extractCode(formData.to),
                departureDate: formatDate(formData.departureDate),
                adults: formData.adults,
                children: formData.children,
                infants: formData.infants,
                class: formData.class
            };

            // Validate required fields
            if (!searchParams.from || !searchParams.to || !searchParams.departureDate) {
                alert('Please fill in all required fields: From, To, and Departure Date');
                return;
            }

            // Call the parent component's handler
            onFlightSearch(searchParams);
        } else {
            console.log('Search:', activeTab, formData);
        }
    };

    return (
        <div className="hero-booking-wrapper">
            <div className="hero-background"></div>
            <div className="hero-overlay"></div>

            <div className="hero-container">
                <div className="hero-header">
                    <h1 className="hero-title">Book Exclusive Travel</h1>
                    <p className="hero-subtitle">Find the best deals for your journey</p>
                </div>

                <div className="booking-widget">
                    {/* Horizontal Tab Navigation */}
                    <div className="booking-tabs-horizontal">
                        <button
                            className={`tab-item ${activeTab === 'flights' ? 'active' : ''}`}
                            onClick={() => setActiveTab('flights')}
                        >
                            <Plane size={18} />
                            <span>Flights</span>
                        </button>
                        <button
                            className={`tab-item ${activeTab === 'hotels' ? 'active' : ''}`}
                            onClick={() => setActiveTab('hotels')}
                        >
                            <Hotel size={18} />
                            <span>Hotels</span>
                        </button>
                        <button
                            className={`tab-item ${activeTab === 'tours' ? 'active' : ''}`}
                            onClick={() => setActiveTab('tours')}
                        >
                            <MapPin size={18} />
                            <span>Tours</span>
                        </button>
                    </div>

                    {/* Compact Horizontal Forms */}
                    <div className="booking-form-compact">
                        {/* Flights Form */}
                        {activeTab === 'flights' && (
                            <>
                                {/* Flight Type Options */}
                                <div className="flight-type-options">
                                    <div className="flight-type-left">
                                        <button
                                            className={`flight-type-btn ${flightType === 'roundTrip' ? 'active' : ''}`}
                                            onClick={() => setFlightType('roundTrip')}
                                        >
                                            Round Trip
                                        </button>
                                        <button
                                            className={`flight-type-btn ${flightType === 'oneWay' ? 'active' : ''}`}
                                            onClick={() => setFlightType('oneWay')}
                                        >
                                            One Way
                                        </button>
                                        <button
                                            className={`flight-type-btn ${flightType === 'multiCity' ? 'active' : ''}`}
                                            onClick={() => setFlightType('multiCity')}
                                        >
                                            Multi-City
                                        </button>
                                    </div>

                                    <div className="flight-type-right">
                                        {/* Passengers Dropdown */}
                                        <div
                                            className="quick-select"
                                            onClick={() => setShowPassengersDropdown(!showPassengersDropdown)}
                                        >
                                            <Users size={16} />
                                            <span className="quick-select-value">{getPassengerText()}</span>
                                            <ChevronDown size={14} className="dropdown-arrow" />

                                            {showPassengersDropdown && (
                                                <div
                                                    className="passenger-selector-menu"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <div className="passenger-selector-header">
                                                        Select Passengers
                                                    </div>

                                                    {/* Adult Counter */}
                                                    <div className="passenger-row">
                                                        <div className="passenger-info">
                                                            <div className="passenger-type">Adult</div>
                                                            <div className="passenger-age">( 12 years & above )</div>
                                                        </div>
                                                        <div className="passenger-controls">
                                                            <button
                                                                className="counter-btn"
                                                                onClick={() => decrementPassenger('adults')}
                                                                disabled={formData.adults <= 1}
                                                            >
                                                                <Minus size={16} />
                                                            </button>
                                                            <span className="counter-value">{formData.adults}</span>
                                                            <button
                                                                className="counter-btn"
                                                                onClick={() => incrementPassenger('adults')}
                                                            >
                                                                <Plus size={16} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Child Counter */}
                                                    <div className="passenger-row">
                                                        <div className="passenger-info">
                                                            <div className="passenger-type">Child</div>
                                                            <div className="passenger-age">( 2-12 Years )</div>
                                                        </div>
                                                        <div className="passenger-controls">
                                                            <button
                                                                className="counter-btn"
                                                                onClick={() => decrementPassenger('children')}
                                                                disabled={formData.children <= 0}
                                                            >
                                                                <Minus size={16} />
                                                            </button>
                                                            <span className="counter-value">{formData.children}</span>
                                                            <button
                                                                className="counter-btn"
                                                                onClick={() => incrementPassenger('children')}
                                                            >
                                                                <Plus size={16} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Infant Counter */}
                                                    <div className="passenger-row">
                                                        <div className="passenger-info">
                                                            <div className="passenger-type">Infant</div>
                                                            <div className="passenger-age">( Under 2 Years )</div>
                                                        </div>
                                                        <div className="passenger-controls">
                                                            <button
                                                                className="counter-btn"
                                                                onClick={() => decrementPassenger('infants')}
                                                                disabled={formData.infants <= 0}
                                                            >
                                                                <Minus size={16} />
                                                            </button>
                                                            <span className="counter-value">{formData.infants}</span>
                                                            <button
                                                                className="counter-btn"
                                                                onClick={() => incrementPassenger('infants')}
                                                            >
                                                                <Plus size={16} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Class Dropdown */}
                                        <div className="quick-select" onClick={() => setShowClassDropdown(!showClassDropdown)}>
                                            <Plane size={16} className="quick-select-icon" />
                                            <span className="quick-select-value">{formData.class}</span>
                                            <ChevronDown size={14} className="dropdown-arrow" />

                                            {showClassDropdown && (
                                                <div className="custom-dropdown-menu">
                                                    <div
                                                        className="dropdown-item"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleInputChange('class', 'Economy');
                                                            setShowClassDropdown(false);
                                                        }}
                                                    >
                                                        Economy
                                                    </div>
                                                    <div
                                                        className="dropdown-item"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleInputChange('class', 'Business');
                                                            setShowClassDropdown(false);
                                                        }}
                                                    >
                                                        Business
                                                    </div>
                                                    <div
                                                        className="dropdown-item"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleInputChange('class', 'First Class');
                                                            setShowClassDropdown(false);
                                                        }}
                                                    >
                                                        First Class
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Regular Flight Form (Round Trip / One Way) */}
                                {flightType !== 'multiCity' && (
                                    <div className="form-horizontal">
                                        {/* From Airport Dropdown */}
                                        <div className="airport-dropdown-container">
                                            <div
                                                className="input-with-icon"
                                                onClick={() => setShowFromDropdown(!showFromDropdown)}
                                            >
                                                <Plane size={18} className="input-icon" />
                                                <input
                                                    type="text"
                                                    placeholder="From"
                                                    value={formData.from}
                                                    readOnly
                                                    className="icon-input airport-input"
                                                />
                                            </div>

                                            {showFromDropdown && (
                                                <div className="airport-dropdown" onClick={(e) => e.stopPropagation()}>
                                                    <div className="airport-search-header">
                                                        <Plane size={20} />
                                                        <input
                                                            type="text"
                                                            placeholder="Search airports..."
                                                            value={fromSearch}
                                                            onChange={(e) => setFromSearch(e.target.value)}
                                                            className="airport-search-input"
                                                            autoFocus
                                                        />
                                                        {fromSearch && (
                                                            <button
                                                                className="clear-search-btn"
                                                                onClick={() => setFromSearch('')}
                                                            >
                                                                <X size={18} />
                                                            </button>
                                                        )}
                                                    </div>

                                                    <div className="airport-list-header">Popular Airports</div>
                                                    <div className="airport-list">
                                                        {filterAirports(fromSearch).map((airport) => (
                                                            <div
                                                                key={airport.code}
                                                                className="airport-item"
                                                                onClick={() => selectAirport(airport, 'from')}
                                                            >
                                                                <Plane size={18} className="airport-item-icon" />
                                                                <div className="airport-item-details">
                                                                    <div className="airport-item-main">
                                                                        <span className="airport-code">{airport.code}</span>
                                                                        <span className="airport-name">{airport.name}</span>
                                                                    </div>
                                                                    <div className="airport-item-location">
                                                                        {airport.city}, {airport.country}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>


                                        <button
                                            className="swap-btn"
                                            onClick={() => {
                                                const temp = formData.from;
                                                setFormData({ ...formData, from: formData.to, to: temp });
                                            }}
                                        >
                                            <ArrowRightLeft size={16} />
                                        </button>


                                        {/* To Airport Dropdown */}
                                        <div className="airport-dropdown-container">
                                            <div
                                                className="input-with-icon"
                                                onClick={() => setShowToDropdown(!showToDropdown)}
                                            >
                                                <Plane size={18} className="input-icon" />
                                                <input
                                                    type="text"
                                                    placeholder="To"
                                                    value={formData.to}
                                                    readOnly
                                                    className="icon-input airport-input"
                                                />
                                            </div>

                                            {showToDropdown && (
                                                <div className="airport-dropdown" onClick={(e) => e.stopPropagation()}>
                                                    <div className="airport-search-header">
                                                        <Plane size={20} />
                                                        <input
                                                            type="text"
                                                            placeholder="Search airports..."
                                                            value={toSearch}
                                                            onChange={(e) => setToSearch(e.target.value)}
                                                            className="airport-search-input"
                                                            autoFocus
                                                        />
                                                        {toSearch && (
                                                            <button
                                                                className="clear-search-btn"
                                                                onClick={() => setToSearch('')}
                                                            >
                                                                <X size={18} />
                                                            </button>
                                                        )}
                                                    </div>

                                                    <div className="airport-list-header">Popular Airports</div>
                                                    <div className="airport-list">
                                                        {filterAirports(toSearch).map((airport) => (
                                                            <div
                                                                key={airport.code}
                                                                className="airport-item"
                                                                onClick={() => selectAirport(airport, 'to')}
                                                            >
                                                                <Plane size={18} className="airport-item-icon" />
                                                                <div className="airport-item-details">
                                                                    <div className="airport-item-main">
                                                                        <span className="airport-code">{airport.code}</span>
                                                                        <span className="airport-name">{airport.name}</span>
                                                                    </div>
                                                                    <div className="airport-item-location">
                                                                        {airport.city}, {airport.country}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="input-with-icon">
                                            <Calendar size={18} className="input-icon" />
                                            <DatePicker
                                                selectsRange={flightType === 'roundTrip'}
                                                startDate={flightType === 'roundTrip' ? formData.departureDate : undefined}
                                                endDate={flightType === 'roundTrip' ? formData.returnDate : undefined}
                                                selected={flightType !== 'roundTrip' ? formData.departureDate : undefined}
                                                onChange={(dates) => {
                                                    if (flightType === 'roundTrip') {
                                                        if (Array.isArray(dates)) {
                                                            const [start, end] = dates;
                                                            setFormData({ ...formData, departureDate: start, returnDate: end });
                                                        }
                                                    } else {
                                                        setFormData({ ...formData, departureDate: dates });
                                                    }
                                                }}
                                                placeholderText={flightType === 'roundTrip' ? "Departure Date - Return Date" : "Departure Date"}
                                                dateFormat="dd/MM/yyyy"
                                                minDate={new Date()}
                                                className="icon-input date-input"
                                                wrapperClassName="datepicker-wrapper"
                                                popperPlacement="bottom-start"
                                                monthsShown={2}
                                            />
                                        </div>

                                        {/* Search Button Row */}
                                        <div className="search-row">
                                            <button className="search-button" onClick={handleSearch}>
                                                <Search size={18} />
                                                Search
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Multi-City Flight Form */}
                                {flightType === 'multiCity' && (
                                    <div className="multi-city-container">
                                        {multiCityFlights.map((flight, index) => (
                                            <div key={flight.id} className="multi-city-flight-row">
                                                <div className="flight-label">Flight {index + 1}</div>
                                                <div className="form-horizontal">
                                                    {/* From Airport */}
                                                    <div className="airport-dropdown-container">
                                                        <div
                                                            className="input-with-icon"
                                                            onClick={() => updateMultiCityFlight(flight.id, 'showFromDropdown', !flight.showFromDropdown)}
                                                        >
                                                            <Plane size={18} className="input-icon" />
                                                            <input
                                                                type="text"
                                                                placeholder="From"
                                                                value={flight.from}
                                                                readOnly
                                                                className="icon-input airport-input"
                                                            />
                                                        </div>

                                                        {flight.showFromDropdown && (
                                                            <div className="airport-dropdown" onClick={(e) => e.stopPropagation()}>
                                                                <div className="airport-search-header">
                                                                    <Plane size={20} />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Search airports..."
                                                                        value={flight.fromSearch}
                                                                        onChange={(e) => updateMultiCityFlight(flight.id, 'fromSearch', e.target.value)}
                                                                        className="airport-search-input"
                                                                        autoFocus
                                                                    />
                                                                    {flight.fromSearch && (
                                                                        <button
                                                                            className="clear-search-btn"
                                                                            onClick={() => updateMultiCityFlight(flight.id, 'fromSearch', '')}
                                                                        >
                                                                            <X size={18} />
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                <div className="airport-list-header">Popular Airports</div>
                                                                <div className="airport-list">
                                                                    {filterAirports(flight.fromSearch).map((airport) => (
                                                                        <div
                                                                            key={airport.code}
                                                                            className="airport-item"
                                                                            onClick={() => selectMultiCityAirport(airport, flight.id, 'from')}
                                                                        >
                                                                            <Plane size={18} className="airport-item-icon" />
                                                                            <div className="airport-item-details">
                                                                                <div className="airport-item-main">
                                                                                    <span className="airport-code">{airport.code}</span>
                                                                                    <span className="airport-name">{airport.name}</span>
                                                                                </div>
                                                                                <div className="airport-item-location">
                                                                                    {airport.city}, {airport.country}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* To Airport */}
                                                    <div className="airport-dropdown-container">
                                                        <div
                                                            className="input-with-icon"
                                                            onClick={() => updateMultiCityFlight(flight.id, 'showToDropdown', !flight.showToDropdown)}
                                                        >
                                                            <Plane size={18} className="input-icon" />
                                                            <input
                                                                type="text"
                                                                placeholder="To"
                                                                value={flight.to}
                                                                readOnly
                                                                className="icon-input airport-input"
                                                            />
                                                        </div>

                                                        {flight.showToDropdown && (
                                                            <div className="airport-dropdown" onClick={(e) => e.stopPropagation()}>
                                                                <div className="airport-search-header">
                                                                    <Plane size={20} />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Search airports..."
                                                                        value={flight.toSearch}
                                                                        onChange={(e) => updateMultiCityFlight(flight.id, 'toSearch', e.target.value)}
                                                                        className="airport-search-input"
                                                                        autoFocus
                                                                    />
                                                                    {flight.toSearch && (
                                                                        <button
                                                                            className="clear-search-btn"
                                                                            onClick={() => updateMultiCityFlight(flight.id, 'toSearch', '')}
                                                                        >
                                                                            <X size={18} />
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                <div className="airport-list-header">Popular Airports</div>
                                                                <div className="airport-list">
                                                                    {filterAirports(flight.toSearch).map((airport) => (
                                                                        <div
                                                                            key={airport.code}
                                                                            className="airport-item"
                                                                            onClick={() => selectMultiCityAirport(airport, flight.id, 'to')}
                                                                        >
                                                                            <Plane size={18} className="airport-item-icon" />
                                                                            <div className="airport-item-details">
                                                                                <div className="airport-item-main">
                                                                                    <span className="airport-code">{airport.code}</span>
                                                                                    <span className="airport-name">{airport.name}</span>
                                                                                </div>
                                                                                <div className="airport-item-location">
                                                                                    {airport.city}, {airport.country}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Departure Date */}
                                                    <div className="input-with-icon">
                                                        <Calendar size={18} className="input-icon" />
                                                        <DatePicker
                                                            selected={flight.departureDate}
                                                            onChange={(date) => updateMultiCityFlight(flight.id, 'departureDate', date)}
                                                            placeholderText="Departure Date"
                                                            dateFormat="dd/MM/yyyy"
                                                            minDate={new Date()}
                                                            className="icon-input date-input"
                                                            wrapperClassName="datepicker-wrapper"
                                                            popperPlacement="bottom-start"
                                                            monthsShown={2}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Add Flight Button */}
                                        {multiCityFlights.length < 6 && (
                                            <button className="add-flight-btn" onClick={addMultiCityFlight}>
                                                <Plus size={18} />
                                                Add Flight
                                            </button>
                                        )}

                                        {/* Search Button */}
                                        <div className="search-row">
                                            <button className="search-button" onClick={handleSearch}>
                                                <Search size={18} />
                                                Search
                                            </button>
                                        </div>
                                    </div>
                                )}


                                {/* Hotels Form */}
                                {activeTab === 'hotels' && (
                                    <div className="form-horizontal">
                                        <div className="form-field form-field-wide">
                                            <label>Destination</label>
                                            <input
                                                type="text"
                                                placeholder="City or Hotel"
                                                value={formData.destination}
                                                onChange={(e) => handleInputChange('destination', e.target.value)}
                                            />
                                        </div>

                                        <div className="form-field">
                                            <label>Check-in</label>
                                            <input
                                                type="date"
                                                value={formData.checkIn}
                                                onChange={(e) => handleInputChange('checkIn', e.target.value)}
                                                min={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>

                                        <div className="form-field">
                                            <label>Check-out</label>
                                            <input
                                                type="date"
                                                value={formData.checkOut}
                                                onChange={(e) => handleInputChange('checkOut', e.target.value)}
                                                min={formData.checkIn || new Date().toISOString().split('T')[0]}
                                            />
                                        </div>

                                        <div className="form-field">
                                            <label>Rooms</label>
                                            <select
                                                value={formData.rooms}
                                                onChange={(e) => handleInputChange('rooms', e.target.value)}
                                            >
                                                <option>1 Room</option>
                                                <option>2 Rooms</option>
                                                <option>3 Rooms</option>
                                                <option>4+ Rooms</option>
                                            </select>
                                        </div>

                                        <div className="form-field">
                                            <label>Guests</label>
                                            <select
                                                value={formData.guests}
                                                onChange={(e) => handleInputChange('guests', e.target.value)}
                                            >
                                                <option>1 Guest</option>
                                                <option>2 Guests</option>
                                                <option>3 Guests</option>
                                                <option>4+ Guests</option>
                                            </select>
                                        </div>

                                        <button className="search-button" onClick={handleSearch}>
                                            <Search size={18} />
                                            Search
                                        </button>
                                    </div>
                                )}

                                {/* Tours Form */}
                                {activeTab === 'tours' && (
                                    <div className="form-horizontal">
                                        <div className="form-field form-field-wide">
                                            <label>Destination</label>
                                            <input
                                                type="text"
                                                placeholder="Where to?"
                                                value={formData.destination}
                                                onChange={(e) => handleInputChange('destination', e.target.value)}
                                            />
                                        </div>

                                        <div className="form-field">
                                            <label>Tour Type</label>
                                            <select
                                                value={formData.tourType}
                                                onChange={(e) => handleInputChange('tourType', e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                <option>Umrah</option>
                                                <option>Hajj</option>
                                                <option>Leisure</option>
                                            </select>
                                        </div>

                                        <div className="input-with-icon">
                                            <Calendar size={18} className="input-icon" />
                                            <input
                                                type="date"
                                                placeholder="Departure Date"
                                                value={formData.departureDate}
                                                onChange={(e) => handleInputChange('departureDate', e.target.value)}
                                                className="icon-input date-input"
                                                min={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>

                                        <div className="form-field">
                                            <label>Duration</label>
                                            <select
                                                value={formData.duration}
                                                onChange={(e) => handleInputChange('duration', e.target.value)}
                                            >
                                                <option value="">Select</option>
                                                <option>3 Days</option>
                                                <option>7 Days</option>
                                                <option>14 Days</option>
                                            </select>
                                        </div>

                                        <div className="form-field">
                                            <label>Travelers</label>
                                            <select
                                                value={formData.travelers}
                                                onChange={(e) => handleInputChange('travelers', e.target.value)}
                                            >
                                                <option>1 Traveler</option>
                                                <option>2 Travelers</option>
                                                <option>3 Travelers</option>
                                                <option>4+ Travelers</option>
                                            </select>
                                        </div>

                                        <button className="search-button" onClick={handleSearch}>
                                            <Search size={18} />
                                            Search
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <style>{`
                .hero-booking-wrapper {
                    position: relative;
                    min-height: 70vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }

                .hero-background {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: url('/luxury-resort-night.jpg');
                    background-size: cover;
                    background-position: center;
                    z-index: 1;
                }

                .hero-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(to bottom, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7));
                    z-index: 2;
                }

                .hero-container {
                    position: relative;
                    z-index: 3;
                    max-width: 1400px;
                    width: 100%;
                    padding: 3rem 2rem;
                    padding-bottom: 25rem;
                }

                .hero-header {
                    text-align: center;
                    margin-bottom: 2.5rem;
                }

                .hero-title {
                    font-size: 2.8rem;
                    font-weight: 700;
                    color: #ffffff;
                    margin-bottom: 0.5rem;
                    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
                }

                .hero-subtitle {
                    font-size: 1.1rem;
                    color: #e0e0e0;
                    font-weight: 300;
                }

                .booking-widget {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border-radius: 16px;
                    overflow: visible;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
                    margin-bottom: 20rem;
                }

                .booking-tabs-horizontal {
                    display: flex;
                    background: white;
                    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
                    border-radius: 16px 16px 0 0;
                }

                .tab-item {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    padding: 1rem 1.5rem;
                    background: transparent;
                    border: none;
                    color: #666;
                    font-size: 0.95rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    position: relative;
                }

                .tab-item:hover {
                    background: rgba(27, 120, 206, 0.05);
                    color: #1B78CE;
                }

                .tab-item.active {
                    background: white;
                    color: #1B78CE;
                }

                .tab-item.active::after {
                    content: '';
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    height: 3px;
                    background: #1B78CE;
                }

                .booking-form-compact {
                    padding: 1.5rem;
                    overflow: visible;
                }

                .flight-type-options {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                    background: transparent;
                    padding: 4px 15px 4px 15px;
                    border-radius:10px;
                    overflow: visible;
                }

                .flight-type-left {
                    display: flex;
                    gap: 0.75rem;
                }

                .flight-type-right {
                    display: flex;
                    gap: 0.75rem;
                    align-items: center;
                    overflow: visible;
                }

                .quick-select {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 0.875rem;
                    min-width: 140px;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    color: #333;
                    transition: all 0.3s ease;
                    cursor: pointer;
                    position: relative;
                }

                .quick-select:hover {
                    border-color: #1B78CE;
                    box-shadow: 0 0 0 3px rgba(27, 120, 206, 0.1);
                }

                .quick-select-icon {
                    color: #666;
                    flex-shrink: 0;
                }

                .quick-select-value {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #333;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    flex: 1;
                }

                .dropdown-arrow {
                    color: #999;
                    flex-shrink: 0;
                    pointer-events: none;
                }

                .custom-dropdown-menu {
                    position: absolute;
                    top: calc(100% + 8px);
                    left: 0;
                    right: 0;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 10px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    z-index: 1000;
                    overflow: hidden;
                }

                .dropdown-item {
                    padding: 0.75rem 1rem;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-size: 0.9rem;
                    color: #333;
                  
                }

                .dropdown-item:hover {
                    background: #f5f9ff;
                    color: #1B78CE;
                }

                .passenger-selector-menu {
                    position: absolute;
                    top: calc(100% + 8px);
                    left: 0;
                    min-width: 320px;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 12px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
                    z-index: 99999;
                }

                .passenger-selector-header {
                    padding: 10px;
                    font-size: 1rem;
                    font-weight: 700;
                    color: #333;
                    border-bottom: 1px solid #eee;
                    background: #f8f9fa;
                      border-radius: 10px;
                }

                .passenger-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 10px;
                    border-bottom: 1px solid #eee;
                      border-radius: 10px;
                }

                .passenger-row:last-child {
                    border-bottom: none;
                }

                .passenger-info {
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }

                .passenger-type {
                    font-size: 14px;
                    font-weight: 600;
                    color: #000;
                }

                .passenger-age {
                    font-size: 10px;
                    color: #000;
                }

                .passenger-controls {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .counter-btn {
                    width: 25px;
                    height: 25px;
                    border-radius: 6px;
                    border: 1px solid #ddd;
                    background: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    color: #000;
                }

                .counter-btn:hover:not(:disabled) {
                    background: #1B78CE;
                    border-color: #1B78CE;
                    color: white;
                }

                .counter-btn:disabled {
                    opacity: 0.3;
                    cursor: not-allowed;
                }

                .counter-value {
                    font-size: 12px;
                    font-weight: 600;
                    color: #000;
                    min-width: 24px;
                    text-align: center;
                }

                .flight-type-btn {
                    padding: 0.6rem 1.5rem;
                    background: transparent;
                    border: 1px solid transparent;
                    border-radius: 6px;
                    color: #000;
                    font-size: 0.9rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .flight-type-btn:hover {
                    background: rgba(27, 120, 206, 0.1);
                    color: #1B78CE;
                }

                .flight-type-btn.active {
                    background: #1B78CE;
                    color: white;
                }

                .form-horizontal {
                    display: flex;
                    align-items: flex-end;
                    gap: 1rem;
                    flex-wrap: wrap;
                }

                .form-field {
                    flex: 1;
                    min-width: 150px;
                    display: flex;
                    flex-direction: column;
                }

                .form-field-wide {
                    flex: 1.5;
                    min-width: 200px;
                }

                .form-field label {
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: #666;
                    margin-bottom: 0.4rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .form-field input,
                .form-field select {
                    padding: 0.75rem 1rem;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    font-size: 0.95rem;
                    color: #333;
                    background: white;
                    transition: all 0.3s ease;
                    outline: none;
                }

                .form-field input:focus,
                .form-field select:focus {
                    border-color: #1B78CE;
                    box-shadow: 0 0 0 3px rgba(27, 120, 206, 0.1);
                }

                .form-field input::placeholder {
                    color: #999;
                }

                .swap-btn {
                    background: #f5f5f5;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    padding: 0.75rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    margin-bottom: 0;
                    height: 42px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .swap-btn:hover {
                    background: #1B78CE;
                    border-color: #1B78CE;
                    color: white;
                }

                /* Airport Dropdown Styles */
                .airport-dropdown-container {
                    flex: 1;
                    min-width: 150px;
                    position: relative;
                }

                .airport-input {
                    cursor: pointer;
                }

                .airport-dropdown {
                    position: absolute;
                    top: calc(100% + 8px);
                    left: 0;
                    right: 0;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 12px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
                    z-index: 1000;
                    max-height: 400px;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                .airport-search-header {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem;
                    background: #1B78CE;
                    color: white;
                    border-radius: 12px 12px 0 0;
                }

                .airport-search-input {
                    flex: 1;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: white;
                    font-size: 1rem;
                    font-weight: 500;
                }

                .airport-search-input::placeholder {
                    color: rgba(255, 255, 255, 0.7);
                }

                .clear-search-btn {
                    background: transparent;
                    border: none;
                    color: white;
                    cursor: pointer;
                    padding: 0.25rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 4px;
                    transition: background 0.2s ease;
                }

                .clear-search-btn:hover {
                    background: rgba(255, 255, 255, 0.2);
                }

                .airport-list-header {
                    padding: 0.75rem 1rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #333;
                    background: #f8f9fa;
                    border-bottom: 1px solid #eee;
                }

                .airport-list {
                    overflow-y: auto;
                    max-height: 300px;
                }

                .airport-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.75rem;
                    padding: 0.875rem 1rem;
                    cursor: pointer;
                    transition: background 0.2s ease;
                    border-bottom: 1px solid #f0f0f0;
                }

                .airport-item:last-child {
                    border-bottom: none;
                }

                .airport-item:hover {
                    background: #f5f9ff;
                }

                .airport-item-icon {
                    color: #666;
                    flex-shrink: 0;
                    margin-top: 0.125rem;
                }

                .airport-item-details {
                    flex: 1;
                }

                .airport-item-main {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 0.25rem;
                }

                .airport-code {
                    font-weight: 700;
                    font-size: 0.9rem;
                    color: #333;
                    min-width: 40px;
                }

                .airport-name {
                    font-size: 0.9rem;
                    color: #333;
                    font-weight: 500;
                }

                .airport-item-location {
                    font-size: 0.8rem;
                    color: #666;
                }

                /* Multi-City Styles */
                .multi-city-container {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .multi-city-flight-row {
                    background: #f8f9fa;
                    border-radius: 12px;
                    padding: 1rem;
                }

                .flight-label {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #1B78CE;
                    margin-bottom: 0.75rem;
                }

                .add-flight-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    padding: 0.875rem 1.5rem;
                    background: transparent;
                    border: 2px dashed #1B78CE;
                    border-radius: 8px;
                    color: #1B78CE;
                    font-size: 0.95rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .add-flight-btn:hover {
                    background: #f0f7ff;
                    border-style: solid;
                }

                .search-row {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 1rem;
                }

                .search-button {
                    padding: 0.75rem 2rem;
                    background: linear-gradient(135deg, #1B78CE 0%, #1557a0 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    white-space: nowrap;
                    box-shadow: 0 4px 12px rgba(27, 120, 206, 0.3);
                }

                .search-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(27, 120, 206, 0.4);
                }

                
                /* Icon-based Input Styling */
                .input-with-icon {
                    flex: 1;
                    min-width: 150px;
                    position: relative;
                    display: flex;
                    align-items: center;
                }

                .input-icon {
                    position: absolute;
                    left: 1rem;
                    color: #666;
                    pointer-events: none;
                    z-index: 1;
                }

                .icon-input {
                    width: 100%;
                    padding: 0.75rem 1rem 0.75rem 3rem;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    font-size: 0.95rem;
                    color: #333;
                    background: white;
                    transition: all 0.3s ease;
                    outline: none;
                }

                .date-input {
                    cursor: pointer;
                }

                .icon-input:focus {
                    border-color: #1B78CE;
                    box-shadow: 0 0 0 3px rgba(27, 120, 206, 0.1);
                }

                .icon-input::placeholder {
                    color: #999;
                }

                /* Modern Calendar Styling */
                .date-input::-webkit-calendar-picker-indicator {
                    cursor: pointer;
                    border-radius: 4px;
                    margin-right: 2px;
                    opacity: 0.6;
                    filter: invert(0.5);
                }

                .date-input::-webkit-calendar-picker-indicator:hover {
                    opacity: 1;
                }

                .date-input::-webkit-datetime-edit {
                    padding: 0;
                }

                .date-input::-webkit-datetime-edit-fields-wrapper {
                    padding: 0;
                }

                .date-input::-webkit-datetime-edit-text {
                    color: #666;
                    padding: 0 0.2em;
                }

                .date-input::-webkit-datetime-edit-month-field,
                .date-input::-webkit-datetime-edit-day-field,
                .date-input::-webkit-datetime-edit-year-field {
                    color: #333;
                }

                .date-input::-webkit-datetime-edit-month-field:focus,
                .date-input::-webkit-datetime-edit-day-field:focus,
                .date-input::-webkit-datetime-edit-year-field:focus {
                    background-color: #1B78CE;
                    color: white;
                    border-radius: 4px;
                }

                
                /* Custom DatePicker Styling */
                .datepicker-wrapper {
                    width: 100%;
                }

                .react-datepicker-wrapper {
                    width: 100%;
                }

                .react-datepicker__input-container {
                    width: 100%;
                }

                .react-datepicker {
                    font-family: inherit;
                    border: 1px solid #ddd;
                    border-radius: 12px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
                }

                .react-datepicker__header {
                    background-color: #1B78CE;
                    border-bottom: none;
                    padding-top: 1rem;
                }

                /* First calendar header - rounded top-left */
                .react-datepicker__month-container:first-child .react-datepicker__header {
                    border-radius: 12px 0px 0 0;
                }

                /* Second calendar header - rounded top-right */
                .react-datepicker__month-container:last-child .react-datepicker__header {
                    border-radius: 0px 12px 0 0;
                }

                .react-datepicker__current-month {
                    color: white;
                    font-weight: 600;
                    font-size: 1rem;
                    margin-bottom: 0.5rem;
                }

                .react-datepicker__day-name {
                    color: white;
                    font-weight: 600;
                    width: 2.5rem;
                    line-height: 2.5rem;
                    margin: 0.2rem;
                }

                .react-datepicker__day {
                    width: 2.5rem;
                    line-height: 2.5rem;
                    margin: 0.2rem;
                    border-radius: 8px;
                    color: #333;
                    transition: all 0.2s ease;
                }

                .react-datepicker__day:hover {
                    background-color: #e3f2fd;
                    color: #1B78CE;
                }

                .react-datepicker__day--selected {
                    background-color: #1B78CE;
                    color: white;
                    font-weight: 600;
                }

                .react-datepicker__day--selected:hover {
                    background-color: #155a9c;
                }

                .react-datepicker__day--keyboard-selected {
                    background-color: #e3f2fd;
                    color: #1B78CE;
                }

                .react-datepicker__day--today {
                    font-weight: 600;
                    color: #1B78CE;
                    border: 2px solid #1B78CE;
                }

                .react-datepicker__day--disabled {
                    color: #ccc;
                    cursor: not-allowed;
                }

                .react-datepicker__day--disabled:hover {
                    background-color: transparent;
                }

                .react-datepicker__navigation {
                    top: 1rem;
                }

                .react-datepicker__navigation-icon::before {
                    border-color: white;
                }

                .react-datepicker__navigation:hover *::before {
                    border-color: #e0e0e0;
                }

                .react-datepicker__month {
                    margin: 0.8rem;
                }

                .react-datepicker__triangle {
                    display: none;
                }

                /* Display two months horizontally */
                .react-datepicker__month-container {
                    float: left;
                }

                .react-datepicker {
                    display: flex !important;
                }

                /* Position calendar below input */
                .react-datepicker-popper[data-placement^="bottom"] {
                    margin-top: 8px !important;
                }

                @media (max-width: 1200px) {
                    .form-horizontal {
                        flex-wrap: wrap;
                    }

                    .form-field {
                        min-width: 200px;
                    }
                }

                @media (max-width: 768px) {
                    .hero-booking-wrapper {
                        min-height: auto;
                        padding: 2rem 0;
                    }

                    .hero-title {
                        font-size: 2rem;
                    }

                    .hero-subtitle {
                        font-size: 1rem;
                    }

                    .booking-tabs-horizontal {
                        flex-wrap: wrap;
                    }

                    .tab-item {
                        flex: 1 1 33%;
                        padding: 0.875rem 1rem;
                        font-size: 0.85rem;
                    }

                    .form-horizontal {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .form-field,
                    .form-field-wide {
                        min-width: 100%;
                    }

                    .swap-btn {
                        display: none;
                    }

                    .search-button {
                        width: 100%;
                        justify-content: center;
                    }
                }
            `}</style>
            </div>
        </div>
    );
};

export default HeroBooking;