import axios from "axios";

const sendWhatsAppEmployeeTemplate = async ({ mobile, wid, variables }) => {
  if (!mobile || !wid || !variables || variables.length === 0) {
    throw new Error("Missing required WhatsApp parameters");
  }

  const bodyValues = {};
  variables.forEach((val, index) => {
    bodyValues[(index + 1).toString()] = val;
  });

  try {
    const response = await axios.post(
      "https://console.authkey.io/restapi/requestjson.php",
      {
        country_code: "91",
        mobile,
        wid,
        type: "text",
        bodyValues,
      },
      {
        headers: {
          Authorization: `Basic ${process.env.AUTHKEY_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.status !== 200) {
      console.error("Authkey API Error:", response.data);
      throw new Error(
        response.data.message || "Failed to send WhatsApp message"
      );
    }

    return response.data;
  } catch (error) {
    console.error("WhatsApp API call failed:", error.message);
    throw error;
  }
};

export default sendWhatsAppEmployeeTemplate;
