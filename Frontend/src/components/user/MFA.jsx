
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { FiCopy } from "react-icons/fi";
import { toastStyles } from '../../components/common/toastStyles';
import { userProfile } from "../../api-calls/user/profileSlice";


import {
  generateMfaQr,
  verifyMfaCode,
  resetMfa
} from "../../api-calls/auth/mfaSlice";

import "./style/mfa.css";

const MFA = ({ setOpenMfaAuth, openMfaAuth }) => {
  const dispatch = useDispatch();

  const { qrUrl, loading, submitting, error } = useSelector(
    (state) => state.mfaSlice
  );

  const [code, setCode] = useState("");
  const [showSecret, setShowSecret] = useState(true);

  useEffect(() => {
    if (openMfaAuth) {
      setCode("");
      setShowSecret(false);
      dispatch(resetMfa());
      dispatch(generateMfaQr());
    }
  }, [openMfaAuth, dispatch]);

  const handleClose = () => {
    setOpenMfaAuth(false);
    setCode("");
    setShowSecret(false);
    dispatch(resetMfa());
  };

  const handleCopySecret = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl.secret);
      toast.success("Secret key copied successfully",{style:toastStyles.success});
    } catch {
      toast.error("Unable to copy secret key",{style:toastStyles.error});
    }
  };

  const handleSubmit = async () => {
    if (code.length !== 6 || submitting) return;

    const result = await dispatch(verifyMfaCode({ code }));

    if (verifyMfaCode.fulfilled.match(result)) {
      toast.success(
        "Two-Factor Authentication enabled successfully!"
        ,{style:toastStyles.success}
      );
      dispatch(userProfile());
      handleClose();
    } else {
      toast.error(
        result.payload?.errors?.code ||
        result.payload?.message ||
        "Invalid authenticator code",{style:toastStyles.error}
      );
    }
  };

  const handleRetry = () => {
    dispatch(resetMfa());
    dispatch(generateMfaQr());
  };


  if (!openMfaAuth) return null;

  return (
    <div className="mfaOverlay">
      <div className="mfaPopup">

        <button
          className="mfaClose"
          onClick={handleClose}
          disabled={submitting}
        >
          &times;
        </button>

        <div className="mfaHeader">

          <h2>Enable Two-Factor Authentication</h2>

          <p>
            Add an extra layer of security to your account.
          </p>
        </div>

        {loading ? (
          <div className="mfaLoading">
            <div className="mfaSpinner"></div>
            <h3>Generating QR Code</h3>
            <p>Please wait...</p>
          </div>

        ) : qrUrl?.uri && qrUrl?.secret ? (
          <>
            <div className="mfaQrSection">
              <p>
                Scan this QR code using Google Authenticator
                or Microsoft Authenticator.
              </p>

              <div className="mfaQrBox">
                <QRCodeSVG
                  value={qrUrl.uri}
                  size={190}
                  level="H"
                />
              </div>

              <span className="mfaScanText">
                Scan the code to get your verification code.
              </span>
            </div>

            <div className="mfaSecretSection">
              <label>Can't scan the QR code?</label>

              <p>
                Enter this setup key manually in your
                authenticator app.
              </p>

              <div className="mfaSecretBox">
                <span>
                  {showSecret
                    ? qrUrl.secret
                    : "••••••••••••••••••••••••••••"}
                </span>

                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  title={showSecret ? "Hide secret" : "Show secret"}
                >
                  <i className={`fa-solid ${showSecret ? "fa-eye-slash" : "fa-eye"
                    }`}></i>
                </button>

                <button
                  type="button"
                  className="mfaCopyBtn"
                  onClick={handleCopySecret}
                  title="Copy secret key"
                >
                  <FiCopy size={18} />
                </button>


              </div>

              <span className="mfaScanText">
                Select Time-based (TOTP) when adding the key.
              </span>
            </div>

            <div className="mfaVerifySection">
              <label>6-Digit Verification Code</label>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                value={code}
                maxLength={6}
                onChange={(e) =>
                  setCode(
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
              />

              <p>
                Enter the code from your authenticator app.
              </p>

              {error && (
                <span className="mfaError">
                  {error?.message || error}
                </span>
              )}

              <button
                className="mfaSubmit"
                disabled={code.length !== 6 || submitting}
                onClick={handleSubmit}
              >
                {submitting
                  ? "Verifying..."
                  : "Verify & Enable MFA"}
              </button>
            </div>
          </>

        ) : (
          <div className="mfaLoading">
            <p className="mfaError">
              {error?.message || error || "Unable to generate QR code."}
            </p>

            <button
              className="mfaSubmit"
              onClick={handleRetry}
            >
              Retry
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default MFA;
