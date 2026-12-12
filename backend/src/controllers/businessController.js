const prisma = require("../prisma");
const { getCurrencyFromCountry } = require("../utils/currency");


// Owner apna business profile update kar sake (naam, currency, country)
async function updateBusiness(req, res) {
  try {
    const businessId = req.user.businessId;
    if (req.user.role !== "owner") {
      return res.status(403).json({ success: false, message: "Only the business owner can edit settings" });
    }

    const { name, country, currency } = req.body;
    const data = {};
    if (name) data.name = name;
    if (country) {
      data.country = country;
      data.currency = getCurrencyFromCountry(country, currency);
    } else if (currency) {
      data.currency = currency;
    }

    const business = await prisma.business.update({ where: { id: businessId }, data });
    return res.status(200).json({ success: true, data: business });
  } catch (error) {
    console.error("Update Business Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getMyBusiness(req, res) {
  try {
    const business = await prisma.business.findUnique({ where: { id: req.user.businessId } });
    return res.status(200).json({ success: true, data: business });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { updateBusiness, getMyBusiness };