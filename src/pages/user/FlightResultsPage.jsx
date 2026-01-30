import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FlightResults from '../../components/FlightResults';
import { Container } from 'react-bootstrap';

const FlightResultsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState(null);

  useEffect(() => {
    // Get search params from location state
    const searchParams = location.state?.searchParams;

    if (!searchParams) {
      // No search params, redirect back to home
      navigate('/');
      return;
    }

    // Perform search
    performSearch(searchParams);
  }, [location.state]);

  const performSearch = async (params) => {
    setSearchLoading(true);
    setSearchError(null);
    setSearchResults(null);

    try {
      // Map cabin class names to API codes
      const cabinClassMap = {
        'Economy': 'Y',
        'Business': 'C',
        'First Class': 'F',
        'Y': 'Y',
        'C': 'C',
        'F': 'F'
      };

      const cabinInput = params.class || params.cabin || 'Economy';
      const cabinCode = cabinClassMap[cabinInput] || 'Y';

      // Map frontend params to backend expected fields
      const body = {
        origin: params.from || params.origin || '',
        destination: params.to || params.destination || '',
        departureDate: params.departureDate || params.date || '',
        adultCount: params.adults ?? params.adultCount ?? 1,
        childCount: params.children ?? params.childCount ?? 0,
        infantCount: params.infants ?? params.infantCount ?? 0,
        cabinClass: cabinCode
      };

      console.log('Searching flights with:', body);

      const resp = await fetch('http://127.0.0.1:8000/api/flights/search/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      let json = null;
      try {
        const text = await resp.text();
        json = text ? JSON.parse(text) : null;
      } catch (err) {
        console.warn('Failed to parse JSON response', err);
        json = null;
      }

      console.log('Flight search response', resp.status, json);
      setSearchResults(json);
      if (!resp.ok) setSearchError(json || { status: resp.status, statusText: resp.statusText });
    } catch (err) {
      console.error('Search failed', err);
      setSearchError(err.message || String(err));
    } finally {
      setSearchLoading(false);
    }
  };

  const handleModifySearch = () => {
    navigate('/');
  };

  return (
    <div>
      <Navbar />

      <Container fluid className="flight-results-page">
        {/* Search Summary Header */}
        {!searchLoading && searchResults && (
          <div className="search-summary">
            <div className="search-summary-content">
              <h4>Your Search</h4>
              <p>
                {location.state?.searchParams?.from} → {location.state?.searchParams?.to}
                {' • '}
                {location.state?.searchParams?.departureDate}
                {' • '}
                {location.state?.searchParams?.adults || 1} Adult
                {(location.state?.searchParams?.children > 0) && `, ${location.state?.searchParams?.children} Child`}
                {(location.state?.searchParams?.infants > 0) && `, ${location.state?.searchParams?.infants} Infant`}
              </p>
            </div>
            <button className="btn-modify-search" onClick={handleModifySearch}>
              Modify Search
            </button>
          </div>
        )}

        {/* Flight Results Component */}
        <FlightResults
          results={searchResults}
          loading={searchLoading}
          error={searchError}
        />
      </Container>

      <Footer />

      <style jsx>{`
        .flight-results-page {
          min-height: 80vh;
          padding: 2rem 1rem;
          background: #f8f9fa;
        }

        .search-summary {
          max-width: 1200px;
          margin: 0 auto 2rem;
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .search-summary-content h4 {
          margin: 0 0 0.5rem 0;
          color: #1B78CE;
          font-size: 1.2rem;
        }

        .search-summary-content p {
          margin: 0;
          color: #666;
          font-size: 1rem;
        }

        .btn-modify-search {
          padding: 0.75rem 2rem;
          background: #1B78CE;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.3s ease;
        }

        .btn-modify-search:hover {
          background: #0056b3;
        }

        @media (max-width: 768px) {
          .search-summary {
            flex-direction: column;
            align-items: stretch;
          }

          .btn-modify-search {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default FlightResultsPage;
