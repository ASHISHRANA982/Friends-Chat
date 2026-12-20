import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api from "../../services/api"

export const getConversations = createAsyncThunk(
  "message/getMessages",
  async (request, { rejectWithValue }) => {


    try {
      const res = await api.post(`/message/conversation`, request
      )
      return res.data;
    }
    catch (error) {
      return rejectWithValue(
        error.response?.data ||
        {
          status: 500,
          message: "something went wrong",
          errors: null
        }

      );
    }
  }

)
export const deleteAllMessages = createAsyncThunk(
  "message/deleteAllMessage",
  async (friendId, { rejectWithValue }) => {
    try {

      const res = await api.put(`/message/deleteAllMessage/${friendId}`);
      return res.data;

    }
    catch (error) {
      return rejectWithValue(
        error.response?.data ||
        {
          status: 500,
          message: "something went wrong",
          errors: null
        }
      )
    }
  }
);



const messageSlice = createSlice({
  name: "message",

  initialState: {
    loading: false,
    conversations: [],
    error: null,

    deleteAllLoading: false,
    deleteAllMessage: null,
    deleteAllError: null,
  },

  reducers: {
    clearConversation: (state) => {
      state.loading = false;
      state.conversations = [];
      state.error = null;
    },
    addMessage: (state, action) => {
      
      if (!state.conversations) {
        state.conversations = [];
      }
      state.conversations.push(action.payload);
    },

    removeMessage: (state, action) => {
      const deletedId = String(action.payload);

      state.conversations = state.conversations.filter(
        (msg) => String(msg.id ?? msg.messageId) !== deletedId
      );
    },

    clearAllDelete: (state) => {
      state.deleteAllLoading = false;
      state.deleteAllMessage = null;
      state.deleteAllError = null;
    },
   
  },

  extraReducers: (builder) => {

    builder
      .addCase(getConversations.pending, (state) => {
        state.loading = true;
        state.conversations = [];
      })
      .addCase(getConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload.data;
      })
      .addCase(getConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(deleteAllMessages.pending, (state) => {
        state.deleteAllLoading = true;
        state.deleteAllMessage = null;
        state.deleteAllError = null;
      })
      .addCase(deleteAllMessages.fulfilled, (state, action) => {
        state.deleteAllLoading = false;
        state.deleteAllMessage = action.payload;
        state.deleteAllError = null;
        state.conversations = [];
      })
      .addCase(deleteAllMessages.rejected, (state, action) => {
        state.deleteAllLoading = false;
        state.deleteAllMessage = null;
        state.deleteAllError = action.payload;
      })


  }

})

export const { clearConversation, removeMessage, addMessage, clearSingleDelete, clearAllDelete } = messageSlice.actions;
export default messageSlice.reducer;