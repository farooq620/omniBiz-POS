const prisma = require("../prisma");
const ExcelJS = require("exceljs");


function dateFilter(fromDate, toDate) {
  const filter = {};
  if (fromDate || toDate) {
    filter.createdAt = {};
    if (fromDate) filter.createdAt.gte = new Date(fromDate);
    if (toDate) filter.createdAt.lte = new Date(toDate);
  }
  return filter;
}

// SALES REPORT (JSON — summary + list)
async function getSalesReport(req, res) {
  try {
    const businessId = req.user.businessId;
    const { fromDate, toDate } = req.query;

    const sales = await prisma.sale.findMany({
      where: { businessId, ...dateFilter(fromDate, toDate) },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const totalSales = sales.length;
    const totalItemsSold = sales.reduce((sum, s) => sum + s.items.reduce((a, i) => a + i.quantity, 0), 0);

    return res.status(200).json({
      success: true,
      data: { totalRevenue, totalSales, totalItemsSold, sales },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// PROFIT / LOSS REPORT
async function getProfitLossReport(req, res) {
  try {
    const businessId = req.user.businessId;
    const { fromDate, toDate } = req.query;

    const sales = await prisma.sale.findMany({
      where: { businessId, ...dateFilter(fromDate, toDate) },
      include: { items: { include: { product: true } } },
    });
    const expenses = await prisma.expense.findMany({ where: { businessId, ...dateFilter(fromDate, toDate) } });

    const revenue = sales.reduce((sum, s) => sum + s.total, 0);
    const costOfGoods = sales.reduce(
      (sum, s) => sum + s.items.reduce((a, i) => a + i.product.costPrice * i.quantity, 0), 0
    );
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const grossProfit = revenue - costOfGoods;
    const netProfit = grossProfit - totalExpenses;

    return res.status(200).json({
      success: true,
      data: { revenue, costOfGoods, grossProfit, totalExpenses, netProfit },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// INVENTORY REPORT
async function getInventoryReport(req, res) {
  try {
    const businessId = req.user.businessId;
    const products = await prisma.product.findMany({
      where: { businessId, isActive: true },
      include: { category: true },
      orderBy: { stockQty: "asc" },
    });

    const totalStockValue = products.reduce((sum, p) => sum + p.costPrice * p.stockQty, 0);
    const lowStockCount = products.filter((p) => p.stockQty <= 5).length;

    return res.status(200).json({
      success: true,
      data: { totalProducts: products.length, totalStockValue, lowStockCount, products },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// EXCEL EXPORT — Sales Report
async function exportSalesExcel(req, res) {
  try {
    const businessId = req.user.businessId;
    const { fromDate, toDate } = req.query;

    const sales = await prisma.sale.findMany({
      where: { businessId, ...dateFilter(fromDate, toDate) },
      include: { items: { include: { product: true } }, customer: true },
      orderBy: { createdAt: "desc" },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Sales Report");

    sheet.columns = [
      { header: "Invoice No", key: "invoiceNo", width: 22 },
      { header: "Date", key: "date", width: 20 },
      { header: "Customer", key: "customer", width: 20 },
      { header: "Items", key: "items", width: 35 },
      { header: "Subtotal", key: "subtotal", width: 12 },
      { header: "Discount", key: "discount", width: 12 },
      { header: "Total", key: "total", width: 12 },
      { header: "Payment Status", key: "paymentStatus", width: 15 },
    ];
    sheet.getRow(1).font = { bold: true };

    sales.forEach((sale) => {
      sheet.addRow({
        invoiceNo: sale.invoiceNo,
        date: new Date(sale.createdAt).toLocaleString(),
        customer: sale.customer ? sale.customer.name : "Walk-in",
        items: sale.items.map((i) => `${i.product.name} x${i.quantity}`).join(", "),
        subtotal: sale.subtotal,
        discount: sale.discount,
        total: sale.total,
        paymentStatus: sale.paymentStatus,
      });
    });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=sales-report.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export Sales Excel Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// EXCEL EXPORT — Inventory Report
async function exportInventoryExcel(req, res) {
  try {
    const businessId = req.user.businessId;
    const products = await prisma.product.findMany({
      where: { businessId, isActive: true },
      include: { category: true },
      orderBy: { name: "asc" },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Inventory Report");

    sheet.columns = [
      { header: "Product Name", key: "name", width: 25 },
      { header: "Category", key: "category", width: 18 },
      { header: "Barcode", key: "barcode", width: 20 },
      { header: "Cost Price", key: "costPrice", width: 12 },
      { header: "Selling Price", key: "sellingPrice", width: 14 },
      { header: "Stock Qty", key: "stockQty", width: 12 },
      { header: "Stock Value", key: "stockValue", width: 14 },
    ];
    sheet.getRow(1).font = { bold: true };

    products.forEach((p) => {
      sheet.addRow({
        name: p.name,
        category: p.category.name,
        barcode: p.barcode,
        costPrice: p.costPrice,
        sellingPrice: p.sellingPrice,
        stockQty: p.stockQty,
        stockValue: p.costPrice * p.stockQty,
      });
    });

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", "attachment; filename=inventory-report.xlsx");

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export Inventory Excel Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = {
  getSalesReport, getProfitLossReport, getInventoryReport,
  exportSalesExcel, exportInventoryExcel,
};