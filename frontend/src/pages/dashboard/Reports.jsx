import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { formatMoney } from "../../lib/currency";
import { downloadFile } from "../../lib/fileDownload";

function Bar({ label, value, max, colorClass }) {
  const pct = max > 0 ? Math.max((value / max) * 100, 2) : 0;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 text-on-surface-variant shrink-0">{label}</span>
      <div className="flex-1 bg-surface-subtle rounded-full h-3 overflow-hidden">
        <div className={`h-full rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-28 text-right font-mono text-xs shrink-0">{value}</span>
    </div>
  );
}

export default function Reports() {
  const { business } = useAuth();
  const currency = business?.currency || "PKR";

  const [sales, setSales] = useState(null);
  const [pl, setPl] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState("");

  useEffect(() => {
    Promise.all([
      api.get(ENDPOINTS.reportSales),
      api.get(ENDPOINTS.reportProfitLoss),
      api.get(ENDPOINTS.reportInventory),
    ])
      .then(([s, p, i]) => {
        setSales(s.data.data);
        setPl(p.data.data);
        setInventory(i.data.data);
      })
      .catch((err) => setError(getErrorMessage(err, "Could not load reports.")));
  }, []);

  async function exportExcel(url, filename) {
    setDownloading(filename);
    await downloadFile(api, url, filename, (err) => alert(getErrorMessage(err, "Could not export this report.")));
    setDownloading("");
  }

  const plMax = pl ? Math.max(pl.revenue, pl.costOfGoods, pl.totalExpenses, Math.abs(pl.netProfit)) : 0;

  return (
    <DashboardLayout>
      <h1 className="font-display font-bold text-xl text-ink mb-6">Reports</h1>
      <Alert tone="error">{error}</Alert>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <Card className="p-5">
          <h3 className="font-display font-semibold text-ink mb-3">Sales Summary</h3>
          {sales ? (
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-on-surface-variant">Total Revenue</span><span className="font-mono font-semibold">{formatMoney(sales.totalRevenue, currency)}</span></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Total Sales</span><span className="font-mono">{sales.totalSales}</span></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Items Sold</span><span className="font-mono">{sales.totalItemsSold}</span></div>
            </div>
          ) : <div className="text-sm text-on-surface-variant">Loading…</div>}
          <Button
            variant="outline" size="sm" className="w-full mt-4"
            disabled={downloading === "sales-report.xlsx"}
            onClick={() => exportExcel(ENDPOINTS.reportSalesExport, "sales-report.xlsx")}
          >
            {downloading === "sales-report.xlsx" ? "Preparing…" : "📊 Export to Excel"}
          </Button>
        </Card>

        <Card className="p-5">
          <h3 className="font-display font-semibold text-ink mb-3">Profit &amp; Loss</h3>
          {pl ? (
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-on-surface-variant">Revenue</span><span className="font-mono">{formatMoney(pl.revenue, currency)}</span></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Cost of Goods</span><span className="font-mono">{formatMoney(pl.costOfGoods, currency)}</span></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Expenses</span><span className="font-mono">{formatMoney(pl.totalExpenses, currency)}</span></div>
              <div className="flex justify-between pt-1.5 border-t border-outline">
                <span className="font-semibold text-ink">Net Profit</span>
                <span className={`font-mono font-bold ${pl.netProfit >= 0 ? "text-status-success" : "text-status-danger"}`}>
                  {formatMoney(pl.netProfit, currency)}
                </span>
              </div>
            </div>
          ) : <div className="text-sm text-on-surface-variant">Loading…</div>}
        </Card>

        <Card className="p-5">
          <h3 className="font-display font-semibold text-ink mb-3">Inventory</h3>
          {inventory ? (
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-on-surface-variant">Total Products</span><span className="font-mono">{inventory.totalProducts}</span></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Stock Value</span><span className="font-mono">{formatMoney(inventory.totalStockValue, currency)}</span></div>
              <div className="flex justify-between"><span className="text-on-surface-variant">Low Stock Items</span><span className="font-mono text-status-warning">{inventory.lowStockCount}</span></div>
            </div>
          ) : <div className="text-sm text-on-surface-variant">Loading…</div>}
          <Button
            variant="outline" size="sm" className="w-full mt-4"
            disabled={downloading === "inventory-report.xlsx"}
            onClick={() => exportExcel(ENDPOINTS.reportInventoryExport, "inventory-report.xlsx")}
          >
            {downloading === "inventory-report.xlsx" ? "Preparing…" : "📊 Export to Excel"}
          </Button>
        </Card>
      </div>

      {pl && (
        <Card className="p-5">
          <h3 className="font-display font-semibold text-ink mb-4">Profit &amp; Loss Breakdown</h3>
          <div className="flex flex-col gap-3">
            <Bar label="Revenue" value={pl.revenue} max={plMax} colorClass="bg-primary" />
            <Bar label="Cost of Goods" value={pl.costOfGoods} max={plMax} colorClass="bg-secondary" />
            <Bar label="Expenses" value={pl.totalExpenses} max={plMax} colorClass="bg-status-warning" />
            <Bar label="Net Profit" value={Math.max(pl.netProfit, 0)} max={plMax} colorClass="bg-status-success" />
          </div>
        </Card>
      )}
    </DashboardLayout>
  );
}