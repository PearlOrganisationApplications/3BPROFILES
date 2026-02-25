import axios from "axios";

const base__url = "https://threebapi-1067354145699.asia-south1.run.app";

const sendMessageAPI = async ({ senderId, receiverId, message, file }) => {
  const formData = new FormData();

  console.log("Preparing to send message:");
  console.log("Sender ID:", senderId);
  console.log("Receiver ID:", receiverId);
  console.log("Message:", message);
  console.log("File:", file);

  formData.append("senderId", senderId);
  formData.append("receiverId", receiverId);
  formData.append("message", message || "");

  if (file) {
    formData.append("file", {
      uri: file.uri,
      type: file.mimeType || "image/jpeg",
      name: file.fileName || `photo_${Date.now()}.jpg`,
    });
  }

  try {
    const response = await axios.post(`${base__url}/api/chat/send`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    console.log("✅ Message sent:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "❌ Error sending message:",
      error.response?.data || error.message
    );
    throw error;
  }
};

const getMessagesAPI = async (userId) => {
  try {
    const response = await axios.get(`${base__url}/api/chat/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error("❌ Error fetching chat messages:", error);
    return [];
  }
};

export { sendMessageAPI, getMessagesAPI };
