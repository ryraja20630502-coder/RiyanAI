import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: [],
    artifacts: [],
    loading: false
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload
    },
    addMessage: (state, action) => {
  state.messages.push(action.payload);
},
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setArtifacts: (state, action) => {
  state.artifacts = action.payload;
},
  }
})

export const { setMessages,addMessage,setLoading,setArtifacts } = messageSlice.actions
export default messageSlice.reducer