const axios = require("axios");

exports.chatWithBot = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // 🔥 Call Flask API
    const response = await axios.post(
      "http://localhost:5000/chat",
      { message }
    );

    res.json({
      reply: response.data.reply,
    });

  } catch (error) {
    console.error("Chatbot Error:", error.message);
    res.status(500).json({
      error: "Failed to get response from chatbot",
    });
  }
};