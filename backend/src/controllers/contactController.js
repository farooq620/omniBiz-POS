const prisma = require("../prisma");
const { sendContactNotification } = require("../utils/email");

async function submitContactMessage(req, res) {
  const { name, phone, email, message } = req.body;

  if (!name || !phone || !email || !message) {
    return res.status(400).json({ success: false, message: "Name, phone, email and message are required" });
  }

  try {
    const contactMessage = await prisma.contactMessage.create({
      data: { name: name.trim(), phone: phone.trim(), email: email.trim(), message: message.trim() },
    });
    sendContactNotification({ name, phone, email, message }).catch((e) =>
      console.error("Contact email failed:", e.message)
    );

    return res.status(201).json({ success: true, data: contactMessage });
  } catch (error) {
    console.error("Submit contact message error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getContactMessages(req, res) {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
    return res.status(200).json({ success: true, data: messages });
  } catch (error) {
    console.error("Get contact messages error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateContactMessageStatus(req, res) {
  const { status } = req.body;
  const allowedStatuses = ["new", "in_progress", "resolved"];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid contact message status" });
  }

  try {
    const message = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data: { status },
    });
    return res.status(200).json({ success: true, data: message });
  } catch (error) {
    console.error("Update contact message status error:", error);
    return res.status(404).json({ success: false, message: "Contact message not found" });
  }
}

module.exports = { submitContactMessage, getContactMessages, updateContactMessageStatus };