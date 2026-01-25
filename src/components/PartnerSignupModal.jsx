import React, { useState } from "react";
import { X } from "lucide-react";
import axios from "axios";

const PartnerSignupModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        cnic: "",
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // Auto-format CNIC with dashes (XXXXX-XXXXXXX-X)
        if (name === "cnic") {
            // Remove all non-digit characters
            const digits = value.replace(/\D/g, '');
            
            // Format with dashes
            let formatted = '';
            if (digits.length > 0) {
                formatted = digits.substring(0, 5);
                if (digits.length > 5) {
                    formatted += '-' + digits.substring(5, 12);
                }
                if (digits.length > 12) {
                    formatted += '-' + digits.substring(12, 13);
                }
            }
            
            setFormData({ ...formData, [name]: formatted });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.name || !formData.email || !formData.phoneNumber || !formData.cnic) {
            setError("All fields are required");
            setSuccess("");
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError("Invalid email format");
            setSuccess("");
            return;
        }

        // CNIC validation (format: XXXXX-XXXXXXX-X)
        const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
        if (!cnicRegex.test(formData.cnic)) {
            setError("Invalid CNIC format. Use: XXXXX-XXXXXXX-X");
            setSuccess("");
            return;
        }

        // Phone validation (basic)
        const phoneRegex = /^[0-9]{11}$/;
        if (!phoneRegex.test(formData.phoneNumber.replace(/[-\s]/g, ""))) {
            setError("Invalid phone number. Enter 11 digits");
            setSuccess("");
            return;
        }

        setError("");
        setSubmitting(true);

        try {
            // Submit to backend API
            const response = await axios.post("http://127.0.0.1:8000/api/universal/register/", {
                type: "organization",
                name: formData.name,
                email: formData.email,
                contact_no: formData.phoneNumber,
                cnic: formData.cnic,
                status: "pending"
            });

            console.log("Organization signup response:", response.data);
            setSuccess("Organization signup request submitted successfully! Our team will review and contact you soon.");

            // Clear form after 3 seconds
            setTimeout(() => {
                setFormData({ name: "", email: "", phoneNumber: "", cnic: "" });
                setSuccess("");
                onClose();
            }, 3000);

        } catch (error) {
            console.error("Error submitting organization signup:", error);
            const errorMessage = error.response?.data?.message || 
                               error.response?.data?.error || 
                               error.response?.data?.detail ||
                               "Failed to submit application. Please try again.";
            setError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
        .partner-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 1rem;
        }

        .partner-modal-content {
          background: white;
          border-radius: 16px;
          max-width: 500px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          position: relative;
        }

        .partner-modal-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e9ecef;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .partner-modal-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }

        .partner-modal-close {
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.2s ease;
        }

        .partner-modal-close:hover {
          background: #f0f0f0;
        }

        .partner-modal-body {
          padding: 1.5rem;
        }

        .modern-input-group {
          position: relative;
          margin-bottom: 1.5rem;
        }

        .modern-input {
          width: 100%;
          padding: 14px 16px;
          font-size: 15px;
          border: 2px solid #0000009c;
          border-radius: 12px;
          outline: none;
          background: transparent;
          transition: all 0.3s ease;
        }

        .modern-input:focus {
          border-color: #1B78CE;
          background: transparent;
        }

        .modern-input::placeholder {
          color: transparent;
        }

        .modern-label {
          position: absolute;
          left: 16px;
          top: 15px;
          font-size: 15px;
          color: #6c757d;
          pointer-events: none;
          transition: all 0.3s ease;
          background: transparent;
          padding: 0 4px;
        }

        .modern-input:focus + .modern-label,
        .modern-input:not(:placeholder-shown) + .modern-label {
          top: -10px;
          left: 12px;
          font-size: 12px;
          color: #1B78CE;
          background: white;
          font-weight: 600;
        }

        .partner-submit-btn {
          width: 100%;
          padding: 14px;
          background: #1B78CE;
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(27, 120, 206, 0.3);
        }

        .partner-submit-btn:hover {
          background: #1557a0;
          box-shadow: 0 6px 16px rgba(27, 120, 206, 0.4);
        }

        .partner-submit-btn:active {
          transform: translateY(1px);
        }

        .alert {
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 1rem;
          font-size: 14px;
        }

        .alert-danger {
          background: #fee;
          color: #c33;
          border: 1px solid #fcc;
        }

        .alert-success {
          background: #efe;
          color: #3c3;
          border: 1px solid #cfc;
        }
      `}</style>

            <div className="partner-modal-overlay" onClick={onClose}>
                <div className="partner-modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="partner-modal-header">
                        <h2 className="partner-modal-title">Sign Up for Organization</h2>
                        <button className="partner-modal-close" onClick={onClose}>
                            <X size={24} />
                        </button>
                    </div>

                    <div className="partner-modal-body">
                        {error && <div className="alert alert-danger">{error}</div>}
                        {success && <div className="alert alert-success">{success}</div>}

                        <form onSubmit={handleSubmit}>
                            {/* Name */}
                            <div className="modern-input-group">
                                <input
                                    type="text"
                                    name="name"
                                    className="modern-input"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Organization Name"
                                    id="partner-name"
                                />
                                <label htmlFor="partner-name" className="modern-label">
                                    Organization Name
                                </label>
                            </div>

                            {/* Email */}
                            <div className="modern-input-group">
                                <input
                                    type="email"
                                    name="email"
                                    className="modern-input"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="organization@example.com"
                                    id="partner-email"
                                />
                                <label htmlFor="partner-email" className="modern-label">
                                    Email Address
                                </label>
                            </div>

                            {/* Phone Number */}
                            <div className="modern-input-group">
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    className="modern-input"
                                    value={formData.phoneNumber}
                                    onChange={handleChange}
                                    placeholder="03001234567"
                                    id="partner-phone"
                                />
                                <label htmlFor="partner-phone" className="modern-label">
                                    Phone Number
                                </label>
                            </div>

                            {/* CNIC */}
                            <div className="modern-input-group">
                                <input
                                    type="text"
                                    name="cnic"
                                    className="modern-input"
                                    value={formData.cnic}
                                    onChange={handleChange}
                                    placeholder="12345-1234567-1"
                                    maxLength="15"
                                    id="partner-cnic"
                                />
                                <label htmlFor="partner-cnic" className="modern-label">
                                    CNIC (XXXXX-XXXXXXX-X)
                                </label>
                            </div>

                            <button type="submit" className="partner-submit-btn" disabled={submitting}>
                                {submitting ? "Submitting..." : "Submit Application"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PartnerSignupModal;
