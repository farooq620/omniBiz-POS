import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/ui/Card";
import BarcodeScanInput from "../../components/billing/BarcodeScanInput";
import ScanFeedbackToast from "../../components/billing/ScanFeedbackToast";
import ManualProductSearch from "../../components/billing/ManualProductSearch";
import CustomerSelect from "../../components/billing/CustomerSelect";
import CartList from "../../components/billing/CartList";
import BillSummary from "../../components/billing/BillSummary";
import api from "../../api/client";
import { ENDPOINTS } from "../../api/endpoints";
import { getErrorMessage } from "../../lib/errors";
import { useAuth } from "../../context/AuthContext";
import { useOffline } from "../../context/OfflineContext";
import {
  saveProducts, findCachedByBarcode, adjustCachedStock, queueSale, newClientRef,
} from "../../lib/offlineDb";

export default function Billing() {
  const { business } = useAuth();
  const { refreshCount } = useOffline();
  const navigate = useNavigate();
  const currency = business?.currency || "PKR";

  const [scanValue, setScanValue] = useState("");
  const [scanning, setScanning] = useState(false);
  const [toast, setToast] = useState(null);

  const [cartItems, setCartItems] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  function showToast(type, message, ms = 2000) {
    setToast({ type, message });
    setTimeout(() => setToast(null), ms);
  }

  // Online hote hue products device par save karo, taake offline mein bhi scan/search ho sake
  async function refreshProductCache() {
    if (!navigator.onLine || !business?.id) return;
    try {
      const res = await api.get(ENDPOINTS.products);
      await saveProducts(business.id, res.data.data);
    } catch (err) {
      if (err.response) console.error("Could not refresh saved products:", err);
    }
  }

  useEffect(() => {
    refreshProductCache();
    window.addEventListener("online", refreshProductCache);
    return () => window.removeEventListener("online", refreshProductCache);
  }, [business?.id]);

  function addProductToCart(product) {
    if (product.stockQty <= 0) {
      showToast("error", `${product.name} is out of stock`);
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stockQty) {
          showToast("warning", `Only ${product.stockQty} ${product.unit || "pcs"} of ${product.name} available`);
          return prev;
        }
        return prev.map((i) => (i.productId === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          productId: product.id, name: product.name, price: product.sellingPrice,
          qty: 1, stockQty: product.stockQty, unit: product.unit,
        },
      ];
    });
    showToast("success", `${product.name} added`);
  }

  async function handleScanSubmit(barcode) {
    setScanning(true);
    try {
      if (!navigator.onLine) {
        const cached = await findCachedByBarcode(business.id, barcode);
        if (cached) addProductToCart(cached);
        else showToast("error", "Offline: this product is not saved on this device", 3000);
        return;
      }
      const res = await api.get(ENDPOINTS.productByBarcode(barcode));
      addProductToCart(res.data.data);
    } catch (err) {
      if (!err.response) {
        const cached = await findCachedByBarcode(business.id, barcode);
        if (cached) addProductToCart(cached);
        else showToast("error", "Offline: this product is not saved on this device", 3000);
      } else {
        showToast("error", err.response.status === 404 ? "Product not found for this barcode" : getErrorMessage(err));
      }
    } finally {
      setScanning(false);
      setScanValue("");
    }
  }

  function changeQty(productId, qty) {
    setCartItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) => {
        if (i.productId !== productId) return i;
        if (qty > i.stockQty) {
          showToast("warning", `Only ${i.stockQty} ${i.unit || "pcs"} available`);
          return i;
        }
        return { ...i, qty };
      });
    });
  }

  function removeItem(productId) {
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setCartItems([]);
    setCustomer(null);
    setDiscount("");
    setTax("");
    setPaidAmount("");
  }

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  async function handleCheckout() {
    if (cartItems.length === 0) return;
    setCheckoutError("");
    setCheckingOut(true);

    // Ye ID pehli koshish se hi bhejte hain. Agar server ne sale bana li aur jawab raste mein kho gaya,
    // to baad mein dobara bhejne par server ise pehchan kar dobara nahi banata.
    const clientRef = newClientRef();
    const payload = {
      clientRef,
      customerId: customer?.id,
      items: cartItems.map((i) => ({ productId: i.productId, quantity: i.qty })),
      discount: Number(discount || 0),
      tax: Number(tax || 0),
      paidAmount: paidAmount === "" ? undefined : Number(paidAmount),
      paymentMethod,
    };

    async function saveOfflineSale() {
      const total = Math.max(subtotal - Number(discount || 0) + Number(tax || 0), 0);
      await queueSale({
        clientRef,
        businessId: business.id,
        payload,
        summary: {
          itemCount: cartItems.reduce((n, i) => n + i.qty, 0),
          total,
          customerName: customer?.name || "Walk-in",
        },
      });
      for (const i of cartItems) await adjustCachedStock(i.productId, -i.qty);
      await refreshCount();
      clearCart();
      showToast("warning", "No connection. Sale saved on this device and will sync automatically.", 4500);
    }

    try {
      if (!navigator.onLine) {
        await saveOfflineSale();
        return;
      }
      const { data } = await api.post(ENDPOINTS.sales, payload);
      refreshProductCache();
      clearCart();
      navigate(`/app/sales?highlight=${data.data.id}`);
    } catch (err) {
      if (!err.response) {
        await saveOfflineSale();
      } else {
        setCheckoutError(getErrorMessage(err, "Could not complete this sale."));
      }
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <DashboardLayout>
      <ScanFeedbackToast toast={toast} />
      <h1 className="font-display font-bold text-xl text-ink mb-4">Billing</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <Card className="p-4">
            <BarcodeScanInput value={scanValue} onChange={setScanValue} onSubmit={handleScanSubmit} disabled={scanning} />
            <div className="mt-3">
              <ManualProductSearch currency={currency} onAdd={addProductToCart} />
            </div>
          </Card>

          <Card className="p-4">
            <CartList items={cartItems} currency={currency} onQtyChange={changeQty} onRemove={removeItem} onClear={clearCart} />
          </Card>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <Card className="p-4">
            <span className="text-sm font-medium text-ink block mb-1.5">Customer</span>
            <CustomerSelect selected={customer} onSelect={setCustomer} />
          </Card>

          <Card className="p-4">
            <BillSummary
              subtotal={subtotal}
              discount={discount} onDiscountChange={setDiscount}
              tax={tax} onTaxChange={setTax}
              paidAmount={paidAmount} onPaidAmountChange={setPaidAmount}
              paymentMethod={paymentMethod} onPaymentMethodChange={setPaymentMethod}
              currency={currency}
              onCheckout={handleCheckout}
              checkingOut={checkingOut}
              disabled={cartItems.length === 0}
            />
            {checkoutError && <div className="text-sm text-status-danger mt-3">{checkoutError}</div>}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}