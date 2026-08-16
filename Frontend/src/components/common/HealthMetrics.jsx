import React from "react";
import {
  Calendar,
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  Award,
} from "lucide-react";

const HealthMetrics = ({
  appointments = [],
  className = "",
}) => {
  // ==========================================
  // Calculate Health Metrics
  // ==========================================

  const calculateMetrics = () => {
    const metrics = {
      totalAppointments: appointments.length,
      completedAppointments: 0,
      feedbackSubmitted: 0,
      totalRating: 0,
      averageRating: 0,
      appointmentFrequency: 0,
      healthScore: 0,
      streak: 0,
      upcomingAppointments: 0,
      cancellationRate: 0,
    };

    let cancelledCount = 0;
    let feedbackCount = 0;
    let ratingSum = 0;
    let recentAppointmentCount = 0;

    const oneMonthAgo = new Date();

    oneMonthAgo.setMonth(
      oneMonthAgo.getMonth() - 1
    );

    const now = new Date();

    // ==========================================
    // Process Appointments
    // ==========================================

    appointments.forEach((appointment) => {
      if (!appointment) {
        return;
      }

      const appointmentDate = new Date(
        appointment.date
      );

      // Completed appointments
      if (appointment.status === "completed") {
        metrics.completedAppointments++;

        // Feedback
        if (
          appointment.feedback?.isSubmitted &&
          typeof appointment.feedback.rating === "number"
        ) {
          feedbackCount++;

          ratingSum += appointment.feedback.rating;
        }
      }

      // Cancelled appointments
      else if (
        appointment.status === "cancelled"
      ) {
        cancelledCount++;
      }

      // Upcoming confirmed appointments
      else if (
        appointment.status === "confirmed" &&
        appointmentDate > now
      ) {
        metrics.upcomingAppointments++;
      }

      // Recent appointments
      if (
        !Number.isNaN(appointmentDate.getTime()) &&
        appointmentDate >= oneMonthAgo
      ) {
        recentAppointmentCount++;
      }
    });

    // ==========================================
    // Basic Metrics
    // ==========================================

    metrics.feedbackSubmitted =
      feedbackCount;

    metrics.totalRating =
      ratingSum;

    metrics.averageRating =
      feedbackCount > 0
        ? ratingSum / feedbackCount
        : 0;

    metrics.appointmentFrequency =
      recentAppointmentCount;

    metrics.cancellationRate =
      metrics.totalAppointments > 0
        ? (cancelledCount /
            metrics.totalAppointments) *
          100
        : 0;

    // ==========================================
    // Calculate Health Engagement Score
    // ==========================================

    let score = 0;

    // Completed appointments = 40%
    if (metrics.totalAppointments > 0) {
      score +=
        (metrics.completedAppointments /
          metrics.totalAppointments) *
        40;
    }

    // Feedback participation = 30%
    if (metrics.completedAppointments > 0) {
      score +=
        (feedbackCount /
          metrics.completedAppointments) *
        30;
    }

    // Average rating = 20%
    if (metrics.averageRating > 0) {
      score +=
        (metrics.averageRating / 5) * 20;
    }

    // Regular appointments = 10%
    score +=
      Math.min(
        recentAppointmentCount / 4,
        1
      ) * 10;

    metrics.healthScore = Math.min(
      Math.round(score),
      100
    );

    return metrics;
  };

  const metrics = calculateMetrics();

  // ==========================================
  // Score Color
  // ==========================================

  const getScoreColor = (score) => {
    if (score >= 80) {
      return "text-green-600";
    }

    if (score >= 60) {
      return "text-yellow-600";
    }

    return "text-red-600";
  };

  // ==========================================
  // Score Background
  // ==========================================

  const getScoreBackground = (score) => {
    if (score >= 80) {
      return "bg-green-100";
    }

    if (score >= 60) {
      return "bg-yellow-100";
    }

    return "bg-red-100";
  };

  // ==========================================
  // Render Stars
  // ==========================================

  const renderStars = (rating) => {
    return [...Array(5)].map(
      (_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${
            index < rating
              ? "text-yellow-400 fill-yellow-400"
              : "text-gray-300"
          }`}
        />
      )
    );
  };

  // ==========================================
  // Calculate Percentages
  // ==========================================

  const attendanceRate =
    metrics.totalAppointments > 0
      ? Math.round(
          (metrics.completedAppointments /
            metrics.totalAppointments) *
            100
        )
      : 0;

  const feedbackRate =
    metrics.completedAppointments > 0
      ? Math.round(
          (metrics.feedbackSubmitted /
            metrics.completedAppointments) *
            100
        )
      : 0;

  const appointmentCompletionWidth =
    metrics.totalAppointments > 0
      ? Math.min(
          (metrics.completedAppointments /
            metrics.totalAppointments) *
            100,
          100
        )
      : 0;

  const feedbackParticipationWidth =
    metrics.completedAppointments > 0
      ? Math.min(
          (metrics.feedbackSubmitted /
            metrics.completedAppointments) *
            100,
          100
        )
      : 0;

  // ==========================================
  // Render
  // ==========================================

  return (
    <div
      className={`space-y-6 ${className}`}
    >
      {/* ======================================
          Health Engagement Score
      ====================================== */}

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <div className="text-center">

          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Health Engagement Score
          </h3>

          <div
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${getScoreBackground(
              metrics.healthScore
            )} mb-4`}
          >
            <span
              className={`text-2xl font-bold ${getScoreColor(
                metrics.healthScore
              )}`}
            >
              {metrics.healthScore}
            </span>
          </div>

          <div className="flex justify-center space-x-3 text-sm text-gray-600">

            {/* Completed */}

            <div className="text-center">
              <div className="font-medium">
                {metrics.completedAppointments}
              </div>

              <div>
                Completed
              </div>
            </div>

            {/* Feedback */}

            <div className="text-center">
              <div className="font-medium">
                {metrics.feedbackSubmitted}
              </div>

              <div>
                Feedback
              </div>
            </div>

            {/* Monthly */}

            <div className="text-center">
              <div className="font-medium">
                {metrics.appointmentFrequency}
              </div>

              <div>
                Monthly
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ======================================
          Key Metrics Grid
      ====================================== */}

      <div className="grid grid-cols-2 gap-4">

        {/* Average Rating */}

        <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 border border-white/20">

          <div className="flex items-center justify-between mb-2">

            <Star className="h-5 w-5 text-yellow-500" />

            <span className="text-xs text-gray-500">
              Rating
            </span>

          </div>

          <div className="flex items-center space-x-2">

            <span className="text-lg font-bold text-gray-900">

              {metrics.averageRating > 0
                ? metrics.averageRating.toFixed(1)
                : "N/A"}

            </span>

            {metrics.averageRating > 0 && (
              <div className="flex">
                {renderStars(
                  Math.round(
                    metrics.averageRating
                  )
                )}
              </div>
            )}

          </div>

        </div>

        {/* Attendance */}

        <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 border border-white/20">

          <div className="flex items-center justify-between mb-2">

            <CheckCircle className="h-5 w-5 text-green-500" />

            <span className="text-xs text-gray-500">
              Attendance
            </span>

          </div>

          <div className="text-lg font-bold text-gray-900">

            {metrics.totalAppointments > 0
              ? `${attendanceRate}%`
              : "N/A"}

          </div>

        </div>

        {/* Monthly Frequency */}

        <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 border border-white/20">

          <div className="flex items-center justify-between mb-2">

            <Calendar className="h-5 w-5 text-blue-500" />

            <span className="text-xs text-gray-500">
              Monthly
            </span>

          </div>

          <div className="text-lg font-bold text-gray-900">

            {metrics.appointmentFrequency} visits

          </div>

        </div>

        {/* Upcoming */}

        <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 border border-white/20">

          <div className="flex items-center justify-between mb-2">

            <Clock className="h-5 w-5 text-purple-500" />

            <span className="text-xs text-gray-500">
              Upcoming
            </span>

          </div>

          <div className="text-lg font-bold text-gray-900">

            {metrics.upcomingAppointments}

          </div>

        </div>

      </div>

      {/* ======================================
          Health Journey Progress
      ====================================== */}

      <div className="bg-white/80 backdrop-blur-lg rounded-xl p-4 border border-white/20">

        <h4 className="font-medium text-gray-900 mb-3 flex items-center">

          <TrendingUp className="h-5 w-5 mr-2 text-blue-500" />

          Health Journey Progress

        </h4>

        <div className="space-y-3">

          {/* Appointment Completion */}

          <div className="flex justify-between items-center">

            <span className="text-sm text-gray-600">
              Appointment Completion
            </span>

            <div className="flex items-center space-x-2">

              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">

                <div
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{
                    width: `${appointmentCompletionWidth}%`,
                  }}
                />

              </div>

              <span className="text-xs font-medium text-gray-900">
                {attendanceRate}%
              </span>

            </div>

          </div>

          {/* Feedback Participation */}

          <div className="flex justify-between items-center">

            <span className="text-sm text-gray-600">
              Feedback Participation
            </span>

            <div className="flex items-center space-x-2">

              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">

                <div
                  className="h-full bg-yellow-500 transition-all duration-300"
                  style={{
                    width: `${feedbackParticipationWidth}%`,
                  }}
                />

              </div>

              <span className="text-xs font-medium text-gray-900">
                {feedbackRate}%
              </span>

            </div>

          </div>

          {/* Overall Health Engagement */}

          <div className="flex justify-between items-center">

            <span className="text-sm text-gray-600">
              Overall Health Engagement
            </span>

            <div className="flex items-center space-x-2">

              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">

                <div
                  className={`h-full transition-all duration-300 ${
                    metrics.healthScore >= 80
                      ? "bg-green-500"
                      : metrics.healthScore >= 60
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{
                    width: `${metrics.healthScore}%`,
                  }}
                />

              </div>

              <span className="text-xs font-medium text-gray-900">
                {metrics.healthScore}%
              </span>

            </div>

          </div>

        </div>
      </div>

      {/* ======================================
          Health Insights
      ====================================== */}

      {metrics.totalAppointments > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">

          <h4 className="font-medium text-gray-900 mb-2 flex items-center">

            <Award className="h-5 w-5 mr-2 text-blue-600" />

            Health Insights

          </h4>

          <div className="space-y-2 text-sm">

            {/* Excellent */}

            {metrics.healthScore >= 80 && (
              <p className="text-green-700">
                🎉 Excellent health engagement!
                You're maintaining regular
                appointments and providing
                valuable feedback.
              </p>
            )}

            {/* Good */}

            {metrics.healthScore >= 60 &&
              metrics.healthScore < 80 && (
                <p className="text-yellow-700">
                  👍 Good health management!
                  Consider maintaining regular
                  appointments for optimal care.
                </p>
              )}

            {/* Needs Improvement */}

            {metrics.healthScore < 60 && (
              <p className="text-orange-700">
                💡 Room for improvement!
                Regular appointments and feedback
                help improve your healthcare
                experience.
              </p>
            )}

            {/* Excellent Provider Experience */}

            {metrics.averageRating >= 4.5 && (
              <p className="text-blue-700">
                ⭐ You've had excellent
                experiences with your healthcare
                providers!
              </p>
            )}

            {/* Regular Visits */}

            {metrics.appointmentFrequency >= 2 && (
              <p className="text-purple-700">
                📅 You're actively engaged in
                your healthcare with regular
                visits this month.
              </p>
            )}

          </div>
        </div>
      )}
    </div>
  );
};

export default HealthMetrics;