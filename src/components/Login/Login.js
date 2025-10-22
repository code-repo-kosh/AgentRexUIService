import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Login.css";

const Login = () => {
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(""); // New success message state
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password State
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState("");

  const navigate = useNavigate();
  const {
    isAuthenticated,
    user,
    login,
    signup,
    addPasswordToOAuthAccount,
    loginWithEmail,
    loginWithGoogle,
    // linkGoogleAccount, // Reserved for future use
    loginWithMicrosoft,
    linkMicrosoftAccount,
    resetPassword,
  } = useAuth();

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
      isValid:
        password.length >= minLength &&
        hasUpperCase &&
        hasLowerCase &&
        hasNumbers &&
        hasSpecialChar,
      minLength: password.length >= minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar,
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
        message:
          "Password must be at least 8 characters with uppercase, lowercase, numbers, and special characters",
      };
    }
    return { isValid: true, message: "" };
  };

  // Real-time validation
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    const validation = validateEmail(value);
    setErrors((prev) => ({
      ...prev,
      email: validation.isValid ? "" : validation.message,
    }));
    setSuccessMessage(""); // Clear success messages when typing
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    const validation = validatePasswordField(value);
    setErrors((prev) => ({
      ...prev,
      password: validation.isValid ? "" : validation.message,
    }));
    setSuccessMessage(""); // Clear success messages when typing
  };

  // Check if form is valid for enabling login/signup button
  const isFormValid = isSignupMode
    ? name.trim() !== "" &&
      email.trim() !== "" &&
      password.trim() !== "" &&
      confirmPassword.trim() !== "" &&
      !errors.name &&
      !errors.email &&
      !errors.password &&
      !errors.confirmPassword
    : email.trim() !== "" &&
      password.trim() !== "" &&
      !errors.email &&
      !errors.password;

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Final validation before submission
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePasswordField(password);

    if (!emailValidation.isValid || !passwordValidation.isValid) {
      setErrors({
        email: emailValidation.isValid ? "" : emailValidation.message,
        password: passwordValidation.isValid ? "" : passwordValidation.message,
      });
      return;
    }

    // Additional validation for signup
    if (isSignupMode) {
      if (!name.trim()) {
        setErrors({ name: "Name is required" });
        return;
      }
      if (password !== confirmPassword) {
        setErrors({ confirmPassword: "Passwords do not match" });
        return;
      }
    }

    setIsLoading(true);
    setErrors({});
    setSuccessMessage("");

    try {
      let result;

      if (isSignupMode) {
        // Signup with Firebase
        console.log("Signup attempt:", { email, name });
        result = await signup(email, password, name);
      } else {
        // Try Firebase login first, fallback to mock login
        console.log("Login attempt:", { email });
        result = await loginWithEmail(email, password);

        // If Firebase login fails and it's the test account, try mock login
        if (
          !result.success &&
          email === "test@test.com" &&
          password === "Abc@1234"
        ) {
          result = await login({
            username: email,
            password: password,
          });
        }
      }

      if (result.success) {
        console.log(isSignupMode ? "Signup successful" : "Login successful");
        navigate("/scripts");
      } else if (result.needsPasswordLink && isSignupMode) {
        // Email exists with OAuth - offer to add password to existing account
        console.log("Account exists with OAuth, attempting to add password...");

        // Try to login with Google first to add password
        try {
          const googleResult = await loginWithGoogle();

          if (googleResult.success) {
            console.log("Logged in with Google, now adding password...");

            // Add password to the account
            const addPasswordResult = await addPasswordToOAuthAccount(
              result.email,
              result.password,
              result.displayName
            );

            if (addPasswordResult.success) {
              console.log("Password added successfully!");
              setSuccessMessage(
                "✓ Password added to your account! You can now login with Email/Password, Google, or Microsoft."
              );

              // Wait 2 seconds to show success message, then navigate
              setTimeout(() => {
                navigate("/scripts");
              }, 2000);
            } else {
              setErrors({
                general:
                  addPasswordResult.message ||
                  "Failed to add password to account.",
              });
            }
          } else {
            // Google login failed, show message
            setErrors({
              general:
                "This email is registered with Google/Microsoft. Please login with those methods first, or use a different email.",
            });
          }
        } catch (linkError) {
          console.error("Password linking failed:", linkError);
          setErrors({
            general:
              "Failed to add password. Please login with Google or Microsoft instead.",
          });
        }
      } else {
        setErrors({
          general:
            result.message ||
            (isSignupMode
              ? "Signup failed. Please try again."
              : "Login failed. Please check your credentials and try again."),
        });
      }
    } catch (error) {
      console.error(isSignupMode ? "Signup failed:" : "Login failed:", error);
      setErrors({
        general: isSignupMode
          ? "Signup failed. Please try again."
          : "Login failed. Please check your credentials and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrors({});
    setSuccessMessage("");

    try {
      console.log("Initiating Google login...");
      const result = await loginWithGoogle();

      console.log("Google login result:", result); // Debug

      if (result.success) {
        console.log("Google login successful");
        navigate("/scripts");
      } else if (result.needsLinking && result.credential) {
        // Account exists with different provider - need to link
        console.log(
          "Google account linking required. Attempting automatic linking...",
          {
            hasCredential: !!result.credential,
            email: result.email,
          }
        );

        // Try to login with Email/Password first to link Google
        console.log(
          "Attempting to link Google to existing email/password account..."
        );

        // Show message to user that they need to enter their password
        setErrors({
          general: `An account with ${result.email} already exists. Please enter your password to link your Google account.`,
        });

        // Pre-fill email field
        setEmail(result.email);

        // Store the credential temporarily (we'll link after email/password login)
        // Note: In a real app, you'd handle this more elegantly
        sessionStorage.setItem(
          "pendingGoogleCredential",
          JSON.stringify({
            email: result.email,
            // We can't store credential object, so we'll ask user to retry after password login
          })
        );
      } else {
        setErrors({
          general: result.message || "Google sign-in failed. Please try again.",
        });
      }
    } catch (error) {
      console.error("Google login failed:", error);
      setErrors({
        general: "Google sign-in failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOutlookLogin = async () => {
    setIsLoading(true);
    setErrors({});
    setSuccessMessage("");

    try {
      console.log("Initiating Microsoft login...");
      const result = await loginWithMicrosoft();

      console.log("Microsoft login result:", result); // Debug

      if (result.success) {
        console.log("Microsoft login successful");
        navigate("/scripts");
      } else if (result.needsLinking && result.credential) {
        // Account exists with different provider - need to link
        console.log(
          "Account linking required. Checking if user is already logged in...",
          {
            hasCredential: !!result.credential,
            email: result.email,
          }
        );

        // Check if user is already logged in (from previous Google login in same session)
        if (isAuthenticated && user) {
          // User is already logged in - directly link without popup
          console.log(
            "User already authenticated, linking Microsoft directly without popup..."
          );

          try {
            const linkResult = await linkMicrosoftAccount(result.credential);

            if (linkResult.success) {
              console.log("Microsoft account linked successfully!");
              setSuccessMessage(
                "✓ Microsoft account linked! You can now login with Microsoft, Google, or Email/Password."
              );

              // Wait 2 seconds to show success message, then navigate
              setTimeout(() => {
                navigate("/scripts");
              }, 2000);
            } else {
              setErrors({
                general:
                  linkResult.message || "Failed to link Microsoft account.",
              });
            }
          } catch (linkError) {
            console.error("Direct linking failed:", linkError);
            setErrors({
              general: "Failed to link Microsoft account. Please try again.",
            });
          }
        } else {
          // User not logged in - need to authenticate first via Google popup
          console.log(
            "User not logged in, opening Google popup for account linking..."
          );

          try {
            const googleResult = await loginWithGoogle();
            console.log("Google login result:", googleResult);

            if (googleResult.success) {
              console.log("Logged in with Google, now linking Microsoft...");

              // Now link the Microsoft credential
              const linkResult = await linkMicrosoftAccount(result.credential);

              if (linkResult.success) {
                console.log("Microsoft account linked successfully!");
                setSuccessMessage(
                  "✓ Microsoft account linked! You can now login with Microsoft, Google, or Email/Password."
                );

                // Wait 2 seconds to show success message, then navigate
                setTimeout(() => {
                  navigate("/scripts");
                }, 2000);
              } else {
                setErrors({
                  general:
                    linkResult.message || "Failed to link Microsoft account.",
                });
              }
            } else {
              // Google login failed, ask user to login manually
              setErrors({
                general:
                  result.message +
                  " Please login with Google or Email/Password first, then try Microsoft again.",
              });
            }
          } catch (linkError) {
            console.error("Linking process failed:", linkError);
            setErrors({
              general:
                "Failed to link accounts. Please login with Google or Email/Password first, then try Microsoft again.",
            });
          }
        }
      } else {
        setErrors({
          general:
            result.message || "Microsoft sign-in failed. Please try again.",
        });
      }
    } catch (error) {
      console.error("Microsoft login failed:", error);
      setErrors({
        general: "Microsoft sign-in failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot Password Handlers
  const handleForgotPasswordClick = (e) => {
    e.preventDefault();
    setShowForgotPassword(true);
    setResetEmail(email); // Pre-fill with current email if available
    setResetSent(false);
    setResetError("");
  };

  const handleCloseForgotPassword = () => {
    setShowForgotPassword(false);
    setResetEmail("");
    setResetSent(false);
    setResetError("");
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setResetError("");

    // Validate email
    if (!resetEmail.trim()) {
      setResetError("Email is required");
      return;
    }

    if (!emailRegex.test(resetEmail)) {
      setResetError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const result = await resetPassword(resetEmail);

      if (result.success) {
        setResetSent(true);
      } else {
        setResetError(result.message || "Failed to send reset email");
      }
    } catch (error) {
      console.error("Password reset failed:", error);
      setResetError("Failed to send reset email. Please try again.");
    } finally {
      setIsLoading(false);
    }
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
          {/* Toggle between Login/Signup */}
          <div className="new-user">
            <span className="new-user-text">
              {isSignupMode ? "Already have an account?" : "New User?"}
            </span>
            <a
              href="#"
              className="register-link"
              onClick={(e) => {
                e.preventDefault();
                setIsSignupMode(!isSignupMode);
                setErrors({});
                setSuccessMessage("");
                setName("");
                setEmail("");
                setPassword("");
                setConfirmPassword("");
              }}
            >
              {isSignupMode ? "Login" : "Register"}
            </a>
          </div>
          <div className="login-card">
            {/* Login/Signup form */}
            <form onSubmit={handleSubmit} className="login-form">
              {/* Name field (only for signup) */}
              {isSignupMode && (
                <div className="form-group">
                  <label htmlFor="name" className="form-label">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    className={`form-input ${errors.name ? "error" : ""}`}
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors({ ...errors, name: "" });
                      setSuccessMessage(""); // Clear success messages when typing
                    }}
                    required
                  />
                  {errors.name && (
                    <div className="error-message">{errors.name}</div>
                  )}
                </div>
              )}

              {/* Email field */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  className={`form-input ${errors.email ? "error" : ""}`}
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
                    className={`form-input password-input ${
                      errors.password ? "error" : ""
                    }`}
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
                {/* Forgot password link (only for login) */}
                {!isSignupMode && (
                  <div className="forgot-password">
                    <a
                      href="#"
                      className="forgot-password-link"
                      onClick={handleForgotPasswordClick}
                    >
                      Forgot Password?
                    </a>
                  </div>
                )}
              </div>

              {/* Confirm Password field (only for signup) */}
              {isSignupMode && (
                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm Password
                  </label>
                  <div className="password-input-container">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      className={`form-input password-input ${
                        errors.confirmPassword ? "error" : ""
                      }`}
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword)
                          setErrors({ ...errors, confirmPassword: "" });
                        setSuccessMessage(""); // Clear success messages when typing
                      }}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      <span
                        className={`eye-icon ${
                          showConfirmPassword ? "show" : "hide"
                        }`}
                      >
                        {showConfirmPassword ? (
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
                  {errors.confirmPassword && (
                    <div className="error-message">
                      {errors.confirmPassword}
                    </div>
                  )}
                </div>
              )}

              {/* General error message */}
              {errors.general && (
                <div className="general-error-message">{errors.general}</div>
              )}

              {/* Success message */}
              {successMessage && (
                <div className="general-success-message">{successMessage}</div>
              )}

              {/* Login/Signup button */}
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
                    <span>
                      {isSignupMode ? "Creating account..." : "Logging in..."}
                    </span>
                  </div>
                ) : isSignupMode ? (
                  "Create Account"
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

                <button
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
                </button>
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

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="modal-overlay" onClick={handleCloseForgotPassword}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {!resetSent ? (
              <>
                <h2 className="modal-title">Reset Password</h2>
                <p className="modal-description">
                  Enter your email address and we'll send you a link to reset
                  your password.
                </p>

                <form onSubmit={handleResetPasswordSubmit}>
                  <div className="form-group">
                    <label htmlFor="resetEmail" className="form-label">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="resetEmail"
                      className={`form-input ${resetError ? "error" : ""}`}
                      placeholder="Enter your email"
                      value={resetEmail}
                      onChange={(e) => {
                        setResetEmail(e.target.value);
                        setResetError("");
                      }}
                      required
                      autoFocus
                    />
                    {resetError && (
                      <div className="error-message">{resetError}</div>
                    )}
                  </div>

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="modal-button secondary"
                      onClick={handleCloseForgotPassword}
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="modal-button primary"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <div className="loading-spinner">
                          <div className="spinner"></div>
                          <span>Sending...</span>
                        </div>
                      ) : (
                        "Send Reset Link"
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="modal-success">
                  <div className="success-icon">✓</div>
                  <h2 className="modal-title">Check Your Email</h2>
                  <p className="modal-description">
                    We've sent a password reset link to:
                    <br />
                    <strong>{resetEmail}</strong>
                  </p>
                  <p className="modal-note">
                    Didn't receive the email? Check your spam folder or try
                    again.
                  </p>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="modal-button primary full-width"
                    onClick={handleCloseForgotPassword}
                  >
                    Back to Login
                  </button>
                  <button
                    type="button"
                    className="modal-button text"
                    onClick={() => {
                      setResetSent(false);
                      setResetError("");
                    }}
                  >
                    Resend Email
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
