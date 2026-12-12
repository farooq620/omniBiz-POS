const bwipjs = require("bwip-js");
const crypto = require("crypto");

// Unique barcode number generate karta hai (business_id + product ke liye)
// Format: businessPrefix (4 chars) + timestamp + random digits
function generateBarcodeNumber(businessId) {
  const prefix = businessId.replace(/-/g, "").slice(0, 4).toUpperCase();
  const timestamp = Date.now().toString().slice(-8);
  const random = crypto.randomInt(100, 999);
  return `${prefix}${timestamp}${random}`; // e.g. A1B212345678456
}

// Barcode number ko scannable image (PNG buffer) mein convert karta hai
async function generateBarcodeImage(barcodeText) {
  const png = await bwipjs.toBuffer({
    bcid: "code128",       // CODE-128 format (PDF ke mutabiq)
    text: barcodeText,
    scale: 3,
    height: 12,
    includetext: true,
    textxalign: "center",
  });
  return png; // Buffer — seedha response mein bhej sakte hain ya file save kar sakte hain
}

module.exports = { generateBarcodeNumber, generateBarcodeImage };