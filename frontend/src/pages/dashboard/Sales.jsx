import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Alert from "../../components/ui/Alert";
import { Select } from "../../components/ui/Input";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { formatMoney } from "../../lib/currency";

const STATUS_TONE = { paid: "success", partial: "warning", unpaid: "danger" };

// PDF ko token ke sath fetch karta hai (kyunke <a href> mein token nahi ja sakta),
// phir usay naye tab mein khol deta hai.
async function openPdfInNewTab(url) {
    const win = window.open("", "_blank"); // pehle khali tab khol do, popup-blocker se bachne ke liye
    try {
        const res = await api.get(url, { responseType: "blob" });
        const blobUrl = URL.createObjectURL(res.data);
        win.location.href = blobUrl;
    } catch (err) {
        win.close();
        alert(getErrorMessage(err, "Could not open this PDF."));
    }
}

async function downloadPdf(url, filename) {
    try {
        const res = await api.get(url, { responseType: "blob" });
        const blobUrl = URL.createObjectURL(res.data);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
    } catch (err) {
        alert(getErrorMessage(err, "Could not download this PDF."));
    }
}

export default function Sales() {
    const { business, can } = useAuth();
    const currency = business?.currency || "PKR";
    const [params] = useSearchParams();
    const highlightId = params.get("highlight");

    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");

    const [detail, setDetail] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancelling, setCancelling] = useState(false);

    function load() {
        setLoading(true);
        const query = {};
        if (fromDate) query.fromDate = fromDate;
        if (toDate) query.toDate = toDate;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        api
            .get(ENDPOINTS.sales, { params: query })
            .then((res) => setSales(res.data.data))
            .catch((err) => setListError(getErrorMessage(err, "Could not load sales.")))
            .finally(() => setLoading(false));
    }

    useEffect(load, [fromDate, toDate, paymentStatus]);

    async function openDetail(sale) {
        try {
            const { data } = await api.get(ENDPOINTS.saleById(sale.id));
            setDetail(data.data);
        } catch (err) {
            setListError(getErrorMessage(err, "Could not load this invoice."));
        }
    }

    async function handleCancel() {
        setCancelling(true);
        try {
            await api.delete(ENDPOINTS.saleById(cancelTarget.id));
            setCancelTarget(null);
            setDetail(null);
            load();
        } catch (err) {
            setListError(getErrorMessage(err, "Could not cancel this sale."));
            setCancelTarget(null);
        } finally {
            setCancelling(false);
        }
    }

    const columns = [
        {
            key: "invoiceNo", label: "Invoice",
            render: (r) => (
                <span className={r.id === highlightId ? "bg-secondary/20 px-1.5 py-0.5 rounded font-mono text-xs" : "font-mono text-xs"}>
                    {r.invoiceNo}
                </span>
            ),
        },
        { key: "date", label: "Date", render: (r) => new Date(r.createdAt).toLocaleString() },
        { key: "customer", label: "Customer", render: (r) => r.customer?.name || "Walk-in" },
        { key: "total", label: "Total", align: "right", render: (r) => formatMoney(r.total, currency) },
        { key: "status", label: "Status", render: (r) => <Badge tone={STATUS_TONE[r.paymentStatus]}>{r.paymentStatus}</Badge> },
        { key: "actions", label: "", align: "right", render: (r) => <Button size="sm" variant="outline" onClick={() => openDetail(r)}>View</Button> },
    ];

    return (
        <DashboardLayout>
            <h1 className="font-display font-bold text-xl text-ink mb-6">Sales History</h1>

            <div className="flex flex-wrap gap-3 mb-4">
                <label className="flex flex-col gap-1">
                    <span className="text-xs text-on-surface-variant">From</span>
                    <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-3 py-2 rounded-lg border border-outline text-sm" />
                </label>
                <label className="flex flex-col gap-1">
                    <span className="text-xs text-on-surface-variant">To</span>
                    <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-3 py-2 rounded-lg border border-outline text-sm" />
                </label>
                <div className="flex flex-col gap-1 w-40">
                    <span className="text-xs text-on-surface-variant">Payment status</span>
                    <Select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="!py-2">
                        <option value="">All</option>
                        <option value="paid">Paid</option>
                        <option value="partial">Partial</option>
                        <option value="unpaid">Unpaid</option>
                    </Select>
                </div>
            </div>

            <Alert tone="error">{listError}</Alert>

            <Card className="mt-3">
                <Table columns={columns} rows={sales} loading={loading} emptyMessage="No sales in this range." />
            </Card>

            {/* Invoice detail */}
            <Modal
                open={!!detail}
                onClose={() => setDetail(null)}
                title={detail ? `Invoice ${detail.invoiceNo}` : ""}
                size="lg"
                footer={
                    detail && (
                        <>
                            {can("create_sales") && (
                                <Button variant="danger" onClick={() => setCancelTarget(detail)}>Cancel Sale</Button>
                            )}
                            <Button variant="outline" onClick={() => openPdfInNewTab(ENDPOINTS.saleKitchenToken(detail.id))}>
                                Kitchen Token
                            </Button>
                            <Button variant="outline" onClick={() => downloadPdf(ENDPOINTS.saleBillPdf(detail.id), `${detail.invoiceNo}.pdf`)}>
                                Download Bill
                            </Button>
                            <Button onClick={() => openPdfInNewTab(ENDPOINTS.saleBillPdf(detail.id))}>
                                Print Bill
                            </Button>
                        </>
                    )
                }
            >
                {detail && (
                    <div className="flex flex-col gap-4">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div><span className="text-on-surface-variant">Date: </span>{new Date(detail.createdAt).toLocaleString()}</div>
                            <div><span className="text-on-surface-variant">Customer: </span>{detail.customer?.name || "Walk-in"}</div>
                            <div><span className="text-on-surface-variant">Served by: </span>{detail.user?.name}</div>
                            <div><span className="text-on-surface-variant">Payment: </span>{detail.paymentMethod} · <Badge tone={STATUS_TONE[detail.paymentStatus]}>{detail.paymentStatus}</Badge></div>
                        </div>

                        <div className="border border-outline rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-surface-subtle">
                                    <tr>
                                        <th className="text-left px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Item</th>
                                        <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Qty</th>
                                        <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Price</th>
                                        <th className="text-right px-3 py-2 text-xs font-mono uppercase text-on-surface-variant">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {detail.items.map((item) => (
                                        <tr key={item.id} className="border-t border-outline">
                                            <td className="px-3 py-2">{item.product.name}</td>
                                            <td className="px-3 py-2 text-right font-mono">{item.quantity}</td>
                                            <td className="px-3 py-2 text-right font-mono">{formatMoney(item.priceAtSale, currency)}</td>
                                            <td className="px-3 py-2 text-right font-mono">{formatMoney(item.lineTotal, currency)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="text-sm space-y-1 self-end w-full max-w-xs ml-auto">
                            <div className="flex justify-between"><span className="text-on-surface-variant">Subtotal</span><span className="font-mono">{formatMoney(detail.subtotal, currency)}</span></div>
                            <div className="flex justify-between"><span className="text-on-surface-variant">Discount</span><span className="font-mono">− {formatMoney(detail.discount, currency)}</span></div>
                            <div className="flex justify-between"><span className="text-on-surface-variant">Tax</span><span className="font-mono">+ {formatMoney(detail.tax, currency)}</span></div>
                            <div className="flex justify-between font-display font-bold text-ink pt-1.5 border-t border-outline"><span>Total</span><span>{formatMoney(detail.total, currency)}</span></div>
                            <div className="flex justify-between"><span className="text-on-surface-variant">Paid</span><span className="font-mono">{formatMoney(detail.paidAmount, currency)}</span></div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Cancel confirm */}
            <Modal
                open={!!cancelTarget}
                onClose={() => setCancelTarget(null)}
                title="Cancel this sale"
                footer={
                    cancelTarget && (
                        <>
                            <Button variant="outline" onClick={() => setCancelTarget(null)}>
                                Keep Sale
                            </Button>
                            <Button variant="danger" onClick={handleCancel} disabled={cancelling}>
                                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                            </Button>
                        </>
                    )
                }
            >
                <p className="text-sm text-on-surface-variant">
                    This will remove invoice <strong>{cancelTarget?.invoiceNo}</strong> and put the sold stock back into inventory. This cannot be undone.
                </p>
            </Modal>
        </DashboardLayout>
    );
}