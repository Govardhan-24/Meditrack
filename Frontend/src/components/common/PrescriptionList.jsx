import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import API_BASE_URL from "../../config/api";

import {
  Pill,
  Clock,
  Calendar,
  FileText,
  User,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const PrescriptionList = () => {
  const { token } = useAuth();

  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // Fetch Prescriptions
  // ==========================================

  const fetchPrescriptions = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/prescriptions`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        setPrescriptions(result.data || []);
      } else {
        setError(
          result.message || "Failed to load prescriptions"
        );
      }
    } catch (error) {
      console.error(
        "Error fetching prescriptions:",
        error
      );

      setError(
        "Network error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // Load Prescriptions
  // ==========================================

  useEffect(() => {
    if (token) {
      fetchPrescriptions();
    } else {
      setLoading(false);
    }
  }, [token]);

  // ==========================================
  // Format Date
  // ==========================================

  const formatDate = (dateString) => {
    if (!dateString) {
      return "N/A";
    }

    return new Date(dateString).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  // ==========================================
  // Status Color
  // ==========================================

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";

      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200";

      case "cancelled":
        return "bg-gray-100 text-gray-800 border-gray-200";

      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // ==========================================
  // Loading State
  // ==========================================

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>

        <p className="text-gray-600 mt-2">
          Loading prescriptions...
        </p>
      </div>
    );
  }

  // ==========================================
  // Error State
  // ==========================================

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-2" />

        <p className="text-red-600">
          {error}
        </p>

        <button
          onClick={fetchPrescriptions}
          className="mt-2 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4 mr-2" />

          Try Again
        </button>
      </div>
    );
  }

  // ==========================================
  // Empty State
  // ==========================================

  if (prescriptions.length === 0) {
    return (
      <div className="text-center py-8">
        <Pill className="h-12 w-12 text-gray-400 mx-auto mb-2" />

        <p className="text-gray-600">
          No prescriptions found
        </p>
      </div>
    );
  }

  // ==========================================
  // Prescription List
  // ==========================================

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Prescriptions
      </h3>

      {prescriptions.map((prescription) => (
        <div
          key={prescription._id}
          className="bg-white/80 backdrop-blur-lg rounded-xl p-4 border border-white/20"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-3">

            <div className="flex items-start space-x-3">

              <div className="bg-blue-100 p-2 rounded-lg">
                <Pill className="h-5 w-5 text-blue-600" />
              </div>

              <div>
                <h4 className="font-medium text-gray-900">
                  {prescription.medication}
                </h4>

                <p className="text-sm text-gray-600">
                  {prescription.dosage} •{" "}
                  {prescription.frequency}
                </p>
              </div>

            </div>

            <span
              className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                prescription.status
              )}`}
            >
              {prescription.status
                ? prescription.status
                    .charAt(0)
                    .toUpperCase() +
                  prescription.status.slice(1)
                : "Unknown"}
            </span>

          </div>

          {/* Prescription Information */}
          <div className="space-y-2 mb-3">

            {/* Doctor */}
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="h-4 w-4" />

              <span>
                Dr.{" "}
                {prescription.doctor?.name ||
                  "Unknown Doctor"}
              </span>
            </div>

            {/* Date */}
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />

              <span>
                Prescribed:{" "}
                {formatDate(
                  prescription.createdAt
                )}
              </span>
            </div>

            {/* Duration */}
            {prescription.duration && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />

                <span>
                  Duration:{" "}
                  {prescription.duration}
                </span>
              </div>
            )}

          </div>

          {/* Instructions */}
          {prescription.instructions && (
            <div className="bg-gray-50 p-3 rounded-lg mt-3">

              <div className="flex items-start space-x-2">

                <FileText className="h-4 w-4 text-gray-600 mt-0.5" />

                <div>
                  <span className="text-sm font-medium text-gray-800">
                    Instructions:
                  </span>

                  <p className="text-sm text-gray-700 mt-1">
                    {prescription.instructions}
                  </p>
                </div>

              </div>

            </div>
          )}

        </div>
      ))}
    </div>
  );
};

export default PrescriptionList;