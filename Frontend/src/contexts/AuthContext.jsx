import React, {
  createContext,
  useContext,
  useReducer,
  useEffect
} from "react";

import API_BASE_URL from "../config/api";

// ==========================================
// Auth Context
// ==========================================

const AuthContext = createContext();

// ==========================================
// Auth Actions
// ==========================================

const AUTH_ACTIONS = {
  LOGIN_START: "LOGIN_START",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",

  LOGOUT: "LOGOUT",

  REGISTER_START: "REGISTER_START",
  REGISTER_SUCCESS: "REGISTER_SUCCESS",
  REGISTER_FAILURE: "REGISTER_FAILURE",

  LOAD_USER: "LOAD_USER",

  CLEAR_ERRORS: "CLEAR_ERRORS"
};

// ==========================================
// Initial State
// ==========================================

const initialState = {
  user: null,

  token: localStorage.getItem("token"),

  isAuthenticated: !!localStorage.getItem("token"),

  isLoading: true,

  error: null
};

// ==========================================
// Auth Reducer
// ==========================================

const authReducer = (state, action) => {
  switch (action.type) {

    // ========================================
    // Login/Register Start
    // ========================================

    case AUTH_ACTIONS.LOGIN_START:
    case AUTH_ACTIONS.REGISTER_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };

    // ========================================
    // Login/Register Success
    // ========================================

    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:

      if (action.payload.token) {
        localStorage.setItem(
          "token",
          action.payload.token
        );
      }

      return {
        ...state,

        user: action.payload.user,

        token: action.payload.token,

        isAuthenticated: !!action.payload.token,

        isLoading: false,

        error: null
      };

    // ========================================
    // Login/Register Failure
    // ========================================

    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:

      localStorage.removeItem("token");

      return {
        ...state,

        user: null,

        token: null,

        isAuthenticated: false,

        isLoading: false,

        error: action.payload
      };

    // ========================================
    // Logout
    // ========================================

    case AUTH_ACTIONS.LOGOUT:

      localStorage.removeItem("token");

      return {
        ...state,

        user: null,

        token: null,

        isAuthenticated: false,

        isLoading: false,

        error: null
      };

    // ========================================
    // Load Current User
    // ========================================

    case AUTH_ACTIONS.LOAD_USER:

      return {
        ...state,

        user: action.payload,

        isAuthenticated: true,

        isLoading: false,

        error: null
      };

    // ========================================
    // Clear Errors
    // ========================================

    case AUTH_ACTIONS.CLEAR_ERRORS:

      return {
        ...state,

        error: null
      };

    // ========================================
    // Default
    // ========================================

    default:
      return state;
  }
};

// ==========================================
// Auth Provider
// ==========================================

export const AuthProvider = ({ children }) => {

  const [state, dispatch] = useReducer(
    authReducer,
    initialState
  );

  // ========================================
  // Store / Remove Authentication Token
  // ========================================

  const setAuthToken = (token) => {

    if (token) {

      localStorage.setItem(
        "token",
        token
      );

    } else {

      localStorage.removeItem("token");
    }
  };

  // ========================================
  // Load Current User
  // ========================================

  const loadUser = async () => {

    const token = localStorage.getItem("token");

    if (!token) {

      dispatch({
        type: AUTH_ACTIONS.LOGOUT
      });

      return;
    }

    try {

      const response = await fetch(
        `${API_BASE_URL}/auth/me`,
        {
          method: "GET",

          headers: {
            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {

        dispatch({
          type: AUTH_ACTIONS.LOAD_USER,

          payload: result.data
        });

      } else {

        dispatch({
          type: AUTH_ACTIONS.LOGOUT
        });
      }

    } catch (error) {

      console.error(
        "Error loading authenticated user:",
        error
      );

      dispatch({
        type: AUTH_ACTIONS.LOGOUT
      });
    }
  };

  // ========================================
  // Register User
  // ========================================

  const register = async (userData) => {

    dispatch({
      type: AUTH_ACTIONS.REGISTER_START
    });

    try {

      const response = await fetch(
        `${API_BASE_URL}/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(userData)
        }
      );

      const data = await response.json();

      // ====================================
      // Registration Successful
      // ====================================

      if (response.ok && data.success) {

        if (data.data?.token) {

          setAuthToken(
            data.data.token
          );

          dispatch({
            type: AUTH_ACTIONS.REGISTER_SUCCESS,

            payload: {
              user: data.data.user,

              token: data.data.token
            }
          });

          return {
            success: true,

            data,

            message:
              data.message ||
              "Registration successful!",

            redirectTo:
              data.data.user?.role === "doctor"
                ? "/doctor/dashboard"
                : "/patient/dashboard"
          };
        }

        // ==================================
        // Registration succeeded
        // but no token was returned
        // ==================================

        dispatch({
          type: AUTH_ACTIONS.REGISTER_SUCCESS,

          payload: {
            user: null,

            token: null
          }
        });

        return {
          success: true,

          data,

          message:
            "Registration successful! Please sign in.",

          redirectTo: "/login"
        };
      }

      // ====================================
      // Registration Failed
      // ====================================

      const errorMessage =
        data.message ||
        "Registration failed.";

      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,

        payload: errorMessage
      });

      return {
        success: false,

        error: errorMessage
      };

    } catch (error) {

      console.error(
        "Registration request failed:",
        error
      );

      const errorMessage =
        "Network error. Please check your connection and try again.";

      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,

        payload: errorMessage
      });

      return {
        success: false,

        error: errorMessage
      };
    }
  };

  // ========================================
  // Login User
  // ========================================

  const login = async (credentials) => {

    dispatch({
      type: AUTH_ACTIONS.LOGIN_START
    });

    try {

      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(credentials)
        }
      );

      const data = await response.json();

      // ====================================
      // Login Successful
      // ====================================

      if (
        response.ok &&
        data.success &&
        data.data?.token
      ) {

        setAuthToken(
          data.data.token
        );

        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,

          payload: {
            user: data.data.user,

            token: data.data.token
          }
        });

        return {
          success: true,

          data
        };
      }

      // ====================================
      // Login Failed
      // ====================================

      const errorMessage =
        data.message ||
        "Invalid email or password.";

      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,

        payload: errorMessage
      });

      return {
        success: false,

        error: errorMessage
      };

    } catch (error) {

      console.error(
        "Login request failed:",
        error
      );

      const errorMessage =
        "Network error. Please check your connection and try again.";

      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,

        payload: errorMessage
      });

      return {
        success: false,

        error: errorMessage
      };
    }
  };

  // ========================================
  // Logout
  // ========================================

  const logout = () => {

    setAuthToken(null);

    dispatch({
      type: AUTH_ACTIONS.LOGOUT
    });
  };

  // ========================================
  // Clear Authentication Errors
  // ========================================

  const clearErrors = () => {

    dispatch({
      type: AUTH_ACTIONS.CLEAR_ERRORS
    });
  };

  // ========================================
  // Role Helpers
  // ========================================

  const hasRole = (role) => {

    return (
      state.user &&
      state.user.role === role
    );
  };

  const isPatient = () => {

    return hasRole("patient");
  };

  const isDoctor = () => {

    return hasRole("doctor");
  };

  // ========================================
  // Load User When Application Starts
  // ========================================

  useEffect(() => {

    loadUser();

    // We intentionally run this once
    // when the AuthProvider mounts.

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ========================================
  // Context Value
  // ========================================

  const value = {

    // State
    user: state.user,

    token: state.token,

    isAuthenticated:
      state.isAuthenticated,

    isLoading:
      state.isLoading,

    error:
      state.error,

    // Authentication actions
    register,

    login,

    logout,

    loadUser,

    clearErrors,

    // Role helpers
    hasRole,

    isPatient,

    isDoctor
  };

  // ========================================
  // Provider
  // ========================================

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ==========================================
// useAuth Hook
// ==========================================

export const useAuth = () => {

  const context = useContext(
    AuthContext
  );

  if (!context) {

    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
};

// ==========================================
// Default Export
// ==========================================

export default AuthContext;
