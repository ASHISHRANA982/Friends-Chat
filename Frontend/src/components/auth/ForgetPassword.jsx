
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  forgetPasswordAuth,
  resetForgetPassword
} from "../../api-calls/auth/mfaSlice";

import "./style/forgetPassword.css";
import { toastStyles } from "../../components/common/toastStyles";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const ForgetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { forgetLoading } = useSelector(
    (state) => state.mfaSlice
  );

  const [formData, setFormData] = useState({
    phoneNo: "",
    code: "",
    password: "",
    confirmPassword: ""
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validate = () => {
    if (!/^[6-9]\d{9}$/.test(formData.phoneNo)) {
      setErrorMessage("Enter a valid 10-digit phone number.");
      return false;
    }

    if (!/^\d{6}$/.test(formData.code)) {
      setErrorMessage("MFA code must contain exactly 6 digits.");
      return false;
    }

    if (
      !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@#$%^&+=!]).{8,}$/.test(
        formData.password
      )
    ) {
      setErrorMessage(
        "Password must contain at least 8 characters, a letter, a number and a special character."
      );
      return false;
    }

    if (!formData.confirmPassword) {
      setErrorMessage("Please confirm your password.");
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return false;
    }

    setErrorMessage("");
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedValue = value;

    if (name === "phoneNo") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "code") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue
    }));

    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (forgetLoading || !validate()) return;

    try {
      const result = await dispatch(
        forgetPasswordAuth({
          phoneNo: formData.phoneNo,
          code: formData.code,
          password: formData.password
        })
      ).unwrap();

      toast.success(
        result?.message || "Password reset successfully",
        {
          style: toastStyles.success
        }
      );

      dispatch(resetForgetPassword());
      navigate("/login");
    } catch (error) {
      setErrorMessage(
        error?.errors?.code ||
        error?.message ||
        "Unable to reset password. Please try again."
      );
    }
  };

  return (
    <main className="forgetPage">
      <section className="forgetCard">
        <header className="forgetHeader">
          <h2>Forgot Password?</h2>

          <p>
            Verify your identity and create a new password
            to continue chatting with your friends.
          </p>
        </header>

        {errorMessage && (
          <div className="forgetErrorBox" role="alert">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="forgetField">
            <label htmlFor="phoneNo">Phone Number</label>

            <div className="forgetInputBox">
              <i className="fa-solid fa-phone"></i>

              <input
                id="phoneNo"
                type="tel"
                name="phoneNo"
                placeholder="Enter phone number"
                value={formData.phoneNo}
                onChange={handleChange}
                maxLength={10}
                inputMode="numeric"
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="forgetField">
            <label htmlFor="code">MFA Verification Code</label>

            <div className="forgetInputBox">
              <i className="fa-solid fa-shield-halved"></i>

              <input
                id="code"
                type="text"
                name="code"
                placeholder="Enter 6-digit MFA code"
                value={formData.code}
                onChange={handleChange}
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
              />
            </div>
          </div>

          <div className="forgetField">
            <label htmlFor="password">New Password</label>

            <div className="forgetInputBox">
              <i className="fa-solid fa-lock"></i>

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter new password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="forgetEye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </button>
            </div>
          </div>

          <div className="forgetField">
            <label htmlFor="confirmPassword">Confirm Password</label>

            <div className="forgetInputBox">
              <i className="fa-solid fa-lock"></i>

              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="forgetEye"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
              </button>

            </div>
          </div>

          <button
            type="submit"
            className="forgetSubmit"
            disabled={forgetLoading}
          >
            {forgetLoading ? "Resetting Password..." : "Reset Password"}
          </button>
        </form>

        <footer className="forgetFooter">
          Remember your password?{" "}
          <button type="button" onClick={() => navigate("/login")}>
            Login
          </button>
        </footer>
      </section>
    </main>
  );
};

export default ForgetPassword;
