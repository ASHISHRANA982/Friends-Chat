import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const generateMfaQr = createAsyncThunk(
  "mfa/generateQr",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/getAuthQr");
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "QR generation failed"
        }
      );
    }
  }
);

export const verifyMfaCode = createAsyncThunk(
  "mfa/verify",
  async ({ code }, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/registerSecretAuth", { code });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Invalid authenticator code"
        }
      );
    }
  }
);

export const forgetPasswordAuth = createAsyncThunk(
  "mfa/forgetPasswordAuth",
  async ({ code, phoneNo, password }, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/forgetPasswordAuthCode", {
        code,
        phoneNo,
        password
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          message: "Password reset failed"
        }
      );
    }
  }
);

const mfaSlice = createSlice({
  name: "mfa",

  initialState: {
    qrUrl: null,
    loading: false,
    submitting: false,
    error: null,

    forgetLoading: false,
    forgetSuccess: false,
    forgetMessage: null,
    forgetError: null
  },

  reducers: {
    resetMfa: (state) => {
      state.qrUrl = null;
      state.loading = false;
      state.submitting = false;
      state.error = null;
    },

    resetForgetPassword: (state) => {
      state.forgetLoading = false;
      state.forgetSuccess = false;
      state.forgetMessage = null;
      state.forgetError = null;
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(generateMfaQr.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.qrUrl = null;
      })
      .addCase(generateMfaQr.fulfilled, (state, action) => {
        state.loading = false;
        state.qrUrl = action.payload;
      })
      .addCase(generateMfaQr.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message || "QR generation failed";
      })

      .addCase(verifyMfaCode.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(verifyMfaCode.fulfilled, (state) => {
        state.submitting = false;
        state.qrUrl = null;
      })
      .addCase(verifyMfaCode.rejected, (state, action) => {
        state.submitting = false;
        state.error =
          action.payload?.message || "Verification failed";
      })

      .addCase(forgetPasswordAuth.pending, (state) => {
        state.forgetLoading = true;
        state.forgetSuccess = false;
        state.forgetMessage = null;
        state.forgetError = null;
      })
      .addCase(forgetPasswordAuth.fulfilled, (state, action) => {
        state.forgetLoading = false;
        state.forgetSuccess = true;
        state.forgetMessage =
          action.payload?.message || "Password reset successfully";
      })
      .addCase(forgetPasswordAuth.rejected, (state, action) => {
        state.forgetLoading = false;
        state.forgetSuccess = false;
        state.forgetError =
          action.payload?.errors?.code ||
          action.payload?.message ||
          "Password reset failed";
      });
  }
});

export const { resetMfa, resetForgetPassword } = mfaSlice.actions;

export default mfaSlice.reducer;
