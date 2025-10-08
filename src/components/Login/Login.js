import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  // Password validation
  const validatePassword = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return {
      isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar
    };
  };

  // Validate email
  const validateEmail = (email) => {
    if (!email.trim()) {
      return { isValid: false, message: "Email is required" };
    }
    if (!emailRegex.test(email)) {
      return { isValid: false, message: "Please enter a valid email address" };
    }
    return { isValid: true, message: "" };
  };

  // Validate password
  const validatePasswordField = (password) => {
    if (!password.trim()) {
      return { isValid: false, message: "Password is required" };
    }
    const validation = validatePassword(password);
    if (!validation.isValid) {
      return { 
        isValid: false, 
        message: "Password must be at least 8 characters with uppercase, lowercase, numbers, and special characters" 
      };
    }
    return { isValid: true, message: "" };
  };

  // Real-time validation
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    const validation = validateEmail(value);
    setErrors(prev => ({
      ...prev,
      email: validation.isValid ? "" : validation.message
    }));
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    const validation = validatePasswordField(value);
    setErrors(prev => ({
      ...prev,
      password: validation.isValid ? "" : validation.message
    }));
  };

  // Check if form is valid for enabling login button
  const isFormValid = email.trim() !== "" && password.trim() !== "" && 
                     !errors.email && !errors.password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Final validation before submission
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePasswordField(password);
    
    if (!emailValidation.isValid || !passwordValidation.isValid) {
      setErrors({
        email: emailValidation.isValid ? "" : emailValidation.message,
        password: passwordValidation.isValid ? "" : passwordValidation.message
      });
      return;
    }

    setIsLoading(true);
    setErrors({});
    
    try {
      console.log("Login attempt:", { email, password });
      
      // Use the auth context login function
      const result = await login({
        username: email,
        password: password
      });
      
      if (result.success) {
        console.log("Login successful");
        navigate('/scripts');
      } else {
        setErrors({
          general: result.message || "Login failed. Please check your credentials and try again."
        });
      }
      
    } catch (error) {
      console.error("Login failed:", error);
      setErrors({
        general: "Login failed. Please check your credentials and try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    console.log("Google login");
    // Add Google login logic here
  };

  const handleOutlookLogin = () => {
    console.log("Outlook login");
    // Add Outlook login logic here
  };

  return (
    <div className="login-container">
      {/* Left side - Robot illustration */}
      <div className="login-illustration">
        <div className="robot-container">
          <img src="/robot.png" alt="Robot" width={380} height={380} />
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="login-form-container">
        <div className="login-form-container-inner">
          {/* New User link */}
          <div className="new-user">
            <span className="new-user-text">New User?</span>
            <a href="#" className="register-link">
              Register
            </a>
          </div>
          <div className="login-card">
            {/* Login form */}
            <form onSubmit={handleSubmit} className="login-form">
              {/* Email field */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="Type Email"
                  value={email}
                  onChange={handleEmailChange}
                  required
                />
                {errors.email && (
                  <div className="error-message">{errors.email}</div>
                )}
              </div>

              {/* Password field */}
              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="password-input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    className={`form-input password-input ${errors.password ? 'error' : ''}`}
                    placeholder="Enter Password"
                    value={password}
                    onChange={handlePasswordChange}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span
                      className={`eye-icon ${showPassword ? "show" : "hide"}`}
                    >
                      {showPassword ? (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"
                            fill="#6b7280"
                          />
                        </svg>
                      ) : (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"
                            fill="#6b7280"
                          />
                          <path
                            d="M3 3l18 18"
                            stroke="#6b7280"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                </div>
                {errors.password && (
                  <div className="error-message">{errors.password}</div>
                )}
                {/* Forgot password link */}
                <div className="forgot-password">
                  <a href="#" className="forgot-password-link">
                    Forgot Password?
                  </a>
                </div>
              </div>

              {/* General error message */}
              {errors.general && (
                <div className="general-error-message">
                  {errors.general}
                </div>
              )}

              {/* Login button */}
              <button
                type="submit"
                className={`login-button ${
                  isFormValid && !isLoading ? "enabled" : "disabled"
                }`}
                disabled={!isFormValid || isLoading}
              >
                {isLoading ? (
                  <div className="loading-spinner">
                    <div className="spinner"></div>
                    <span>Logging in...</span>
                  </div>
                ) : (
                  "Login"
                )}
              </button>

              {/* Divider */}
              <div className="divider">
                <span className="divider-text">OR</span>
              </div>

              {/* Social login buttons */}
              <div className="social-login">
                <button
                  type="button"
                  className="social-button google-button"
                  onClick={handleGoogleLogin}
                >
                  <div className="google-icon">
                    <img
                      src="/google.png"
                      alt="Google"
                      width="20"
                      height="20"
                    />
                  </div>
                  <span>Continue with Google</span>
                </button>

                {/* <button
                  type="button"
                  className="social-button outlook-button"
                  onClick={handleOutlookLogin}
                >
                  <div className="outlook-icon">
                    <img
                      src="/microsoft_outlook.png"
                      alt="Microsoft"
                      width="20"
                      height="20"
                    />
                  </div>
                  <span>Continue with Outlook</span>
                </button> */}
              </div>
            </form>
          </div>
          {/* Footer links */}
          <div className="login-footer">
            <a href="#" className="footer-link">
              Terms and Conditions
            </a>
            <div className="footer-separator"></div>
            <a href="#" className="footer-link">
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
