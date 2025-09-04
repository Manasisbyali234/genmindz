import HelpSupport from "../models/helpSupportModel.js";

// Admin submits a help ticket
export const submitHelpTicket = async (req, res) => {
  const { type, description } = req.body;
  const adminId = req.admin.id; // assuming you're using JWT middleware

  try {
    const newTicket = new HelpSupport({ adminId, type, description });
    await newTicket.save();

    res.status(200).json({ message: "Ticket submitted successfully." });
  } catch (error) {
    console.error("Help ticket error:", error.message);
    res.status(500).json({ message: "Failed to submit ticket." });
  }
};

// Super Admin views all tickets
export const getAllHelpTickets = async (req, res) => {
  try {
    const tickets = await HelpSupport.find()
      .populate("adminId", "cid name email cmobile createdAt") // populate necessary fields
      .sort({ createdAt: -1 });

    res.status(200).json(tickets);
  } catch (error) {
    console.error("Fetch tickets error:", error.message);
    res.status(500).json({ message: "Failed to fetch tickets." });
  }
};
