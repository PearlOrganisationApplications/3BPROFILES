import axios from "axios";
import base_url from "../../base_url";

export const fetchUserProfile = async (userId, lang) => {
  try {
    const response = await axios.get(`${base_url}/api/auth/users/${userId}`, {
      params: { lang },
    });

    console.log("profile",response);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Profile fetch failed" };
  }
};

export const updateUserProfile = async (userId, data) => {
  try {
    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("number", data.number);

    if (data.profileImage && data.profileImage !== "") {
      const filename = data.profileImage.split("/").pop();
      const match = /\.(\w+)$/.exec(filename ?? "");
      const ext = match?.[1] || "jpg";

      formData.append("profileImage", {
        uri: data.profileImage,
        name: filename,
        type: `image/${ext}`,
      });
    }

    const response = await axios.put(
      `${base_url}/api/auth/update-user/${userId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Profile update failed" };
  }
};
