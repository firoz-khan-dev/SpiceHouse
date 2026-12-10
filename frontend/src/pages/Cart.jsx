import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {Minus,Plus,Trash2,ShoppingBag,ArrowLeft,ArrowRight,MapPin,Phone,User,X,CheckCircle2,Copy,Smartphone,ChevronLeft,Check,} from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import HoldButton from "../components/HoldButton";
import SlideCommit from "../components/SlideCommit";

//  .env se
const UPI_ID = import.meta.env.VITE_UPI_ID;
const PAYEE_NAME = import.meta.env.VITE_PAYEE_NAME;
const QR_API_URL = import.meta.env.VITE_QR_API_URL;

const DELIVERY_FEE = Number(import.meta.env.VITE_DELIVERY_FEE) || 40;
const FREE_DELIVERY_ABOVE =
  Number(import.meta.env.VITE_FREE_DELIVERY_ABOVE) || 499;
const PHONE_LENGTH = Number(import.meta.env.VITE_PHONE_LENGTH) || 10;

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, updateQuantity, clearCart, cartCount, cartTotal } =
    useCart();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [step, setStep] = useState("details");
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [orderId, setOrderId] = useState("");
  const [slideWidth, setSlideWidth] = useState(340);

  useEffect(() => {
    const update = () => setSlideWidth(Math.min(340, window.innerWidth - 100));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const delivery = cartTotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const grandTotal = cartTotal + delivery;

  const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(
    PAYEE_NAME,
  )}&am=${grandTotal}&cu=INR&tn=${encodeURIComponent(`Order ${orderId || ""}`)}`;

  const qrUrl = `${QR_API_URL}?size=320x320&data=${encodeURIComponent(upiLink)}`;

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      toast.success("UPI ID copied");
    } catch {
      toast.error("Could not copy UPI ID");
    }
  };

  const finishOrder = () => {
    clearCart();
    setCheckoutOpen(false);
    setTimeout(() => {
      setStep("details");
      setForm({ name: "", phone: "", address: "" });
      setOrderId("");
    }, 300);
    navigate("/");
  };

  useEffect(() => {
    if (step !== "success") return;
    const t = setTimeout(finishOrder, 6000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const closeModal = () => {
    if (step === "success") {
      finishOrder();
      return;
    }
    setCheckoutOpen(false);
    setTimeout(() => setStep("details"), 300);
  };

  const handleUpdate = (item, delta) => {
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      if (window.confirm(`Remove ${item.name} from cart?`)) {
        updateQuantity(item.id, 0);
        toast.success(`${item.name} removed`);
      }
    } else {
      updateQuantity(item.id, nextQty);
    }
  };

  // HoldButton se call hoga
  const handleRemove = (item) => {
    updateQuantity(item.id, 0);
    toast.success(`${item.name} removed`);
  };

  // HoldButton se call hoga
  const handleClear = () => {
    clearCart();
    toast.success("Cart cleared");
  };

  const openCheckout = () => {
    if (cartItems.length === 0) return;
    setCheckoutOpen(true);
  };

  const confirmDetails = () => {
    return new Promise((resolve, reject) => {
      if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
        reject("Please fill all fields");
        return;
      }
      const digits = form.phone.replace(/\D/g, "");
      if (digits.length !== PHONE_LENGTH) {
        reject(`Enter a valid ${PHONE_LENGTH}-digit phone`);
        return;
      }
      setOrderId(`ORD${Date.now().toString().slice(-6)}`);
      setTimeout(() => resolve(), 400);
    });
  };

  const handlePaymentDone = () => {
    setStep("success");
    toast.success("Order placed successfully! ");
  };

  // ─── EMPTY CART ───
  if (cartItems.length === 0 && !checkoutOpen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-b from-white to-orange-50/30">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="inline-flex p-6 rounded-full bg-orange-100 mb-6">
            <ShoppingBag size={56} className="text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold text-gray-900 mb-3">
            Your cart is empty
          </h1>
          <p className="text-gray-500 mb-8">
            Add some delicious dishes from our menu and come back!
          </p>
          <Link
            to="/menu"
            className="btn-primary inline-flex items-center gap-2"
          >
            Browse Menu <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50/30 pb-24 pt-24">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
          <div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm text-primary-600 font-semibold hover:underline mb-2"
            >
              <ArrowLeft size={16} /> Back to Menu
            </Link>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold text-gray-900">
              Your <span className="text-primary-600">Cart</span>
            </h1>
            <p className="text-gray-500 mt-1">
              {cartCount} item{cartCount > 1 ? "s" : ""} ready to order
            </p>
          </div>

          {/* CLEAR — HoldButton */}
          <HoldButton
            icon={<Trash2 size={13} />}
            doneIcon={<Check size={13} />}
            children="Hold to clear"
            doneLabel="Cleared"
            backgroundColor="#fef2f2"
            fillColor="#dc2626"
            textColor="#dc2626"
            fillTextColor="#ffffff"
            size="sm"
            radius={10}
            fillDirection="right"
            holdTime={1500}
            releaseTime={200}
            pressScale={0.97}
            wave
            waveAmplitude={4}
            glow={false}
            resetAfter={1000}
            onHold={handleClear}
          />
        </div>

        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
          {/* ITEMS */}
          <div className="space-y-4 cursor-pointer">
            <AnimatePresence>
              {cartItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="card flex items-center gap-4 p-4 rounded-2xl"
                >
                  <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-xl overflow-hidden bg-orange-100 flex items-center justify-center not-only-of-type: ">
                    {item.img || item.image || item.imageUrl ? (
                      <img
                        src={item.img || item.image || item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover "
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src =
                            "https://via.placeholder.com/100x100/fef3c7/ea580c?text=Food";
                        }}
                      />
                    ) : (
                      <ShoppingBag size={28} className="text-orange-400" />
                    )}
                  </div>

                  <div className="flex-grow min-w-0">
                    <h3 className="font-bold text-gray-900 mb-1 truncate">
                      {item.name}
                    </h3>
                    <p className="text-primary-600 font-extrabold">
                      ₹{item.price}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {/*  PER-ITEM DELETE — HoldButton */}
                    <HoldButton
                      icon={<Trash2 size={12} />}
                      doneIcon={<Check size={12} />}
                      children=""
                      doneLabel=""
                      backgroundColor="rgba(254, 226, 226, 1)"
                      fillColor="#dc2626"
                      textColor="#dc2626"
                      fillTextColor="#ffffff"
                      holdTime={1000}
                      releaseTime={180}
                      pressScale={0.9}
                      radius={999}
                      fillDirection="right"
                      wave
                      waveAmplitude={3}
                      glow={false}
                      resetAfter={500}
                      size="sm"
                      className="!h-8 !w-8 !min-w-0 !p-0 !px-0"
                      onHold={() => handleRemove(item)}
                    />

                    {/* Qty stepper */}
                    <div className="flex items-center gap-1 bg-primary-50 rounded-lg">
                      <button
                        onClick={() => handleUpdate(item, -1)}
                        className="w-8 h-8 flex items-center justify-center text-primary-600 hover:bg-primary-100 rounded-l-lg transition cursor-pointer"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-bold text-primary-600 min-w-[24px] text-center text-sm  ">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => handleUpdate(item, 1)}
                        className="w-8 h-8 flex items-center justify-center text-primary-600 hover:bg-primary-100 rounded-r-lg transition cursor-pointer"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* SUMMARY */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="card p-6 rounded-2xl">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Order Summary
              </h2>
              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{cartTotal}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery</span>
                  <span
                    className={`font-semibold ${
                      delivery === 0 ? "text-green-600" : "text-gray-900"
                    }`}
                  >
                    {delivery === 0 ? "FREE" : `₹${delivery}`}
                  </span>
                </div>
                {cartTotal < FREE_DELIVERY_ABOVE && (
                  <p className="text-xs text-orange-600 bg-orange-50 p-2 rounded-lg">
                    Add ₹{FREE_DELIVERY_ABOVE - cartTotal} more for FREE
                    delivery 
                  </p>
                )}
              </div>
              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-extrabold text-primary-600">
                  ₹{grandTotal}
                </span>
              </div>
              <button
                onClick={openCheckout}
                className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                Proceed to Checkout <ArrowRight size={20} />
              </button>
              <p className="text-xs text-center text-gray-500 mt-3">
                 Safe & secure • Pay via UPI
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto overflow-x-hidden"
            >
              {step !== "success" && (
                <button
                  onClick={closeModal}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
                >
                  <X size={22} />
                </button>
              )}

              {/* STEP 1 */}
              {step === "details" && (
                <>
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-primary-600 tracking-[0.2em] uppercase mb-1">
                      Step 1 of 2
                    </p>
                    <h2 className="text-2xl font-display font-extrabold text-gray-900">
                      Delivery Details
                    </h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                        <User size={14} /> Name
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                        <Phone size={14} /> Phone
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        placeholder={`${PHONE_LENGTH}-digit mobile number`}
                        maxLength={PHONE_LENGTH}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
                        <MapPin size={14} /> Delivery Address
                      </label>
                      <textarea
                        value={form.address}
                        onChange={(e) =>
                          setForm({ ...form, address: e.target.value })
                        }
                        placeholder="House no., street, area, landmark"
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                      />
                    </div>

                    <div className="bg-orange-50 rounded-xl p-3 text-sm">
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">
                          Items ({cartCount})
                        </span>
                        <span className="font-semibold">₹{cartTotal}</span>
                      </div>
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">Delivery</span>
                        <span className="font-semibold">
                          {delivery === 0 ? "FREE" : `₹${delivery}`}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-orange-200 mt-2">
                        <span className="font-bold">Total</span>
                        <span className="font-extrabold text-primary-600">
                          ₹{grandTotal}
                        </span>
                      </div>
                    </div>

                    {/* SLIDE COMMIT */}
                    <div className="flex justify-center pt-1 overflow-hidden">
                      <SlideCommit
                        label={
                          <span style={{ color: "#e4e4e7" }}>
                            Slide to pay ₹{grandTotal}
                          </span>
                        }
                        doneLabel="Proceeding..."
                        errorLabel="Fill details first"
                        onConfirm={confirmDetails}
                        onDone={() => {
                          toast.success("Details confirmed! Scan QR to pay");
                          setStep("payment");
                        }}
                        onError={(reason) =>
                          toast.error(reason || "Please check your details")
                        }
                        trackColor="#262626"
                        handleColor="#ea580c"
                        successColor="#22c55e"
                        dangerColor="#e5484d"
                        width={slideWidth}
                        height={56}
                        radius={28}
                        speed={55}
                        returnBounce={0.35}
                        landingDip={0.026}
                        holdMs={1200}
                      />
                    </div>
                    <p className="text-xs text-center text-gray-400 -mt-1">
                      ← Slide the arrow to proceed →
                    </p>
                  </div>
                </>
              )}

              {/* STEP 2 — PAYMENT */}
              {step === "payment" && (
                <>
                  <button
                    onClick={() => setStep("details")}
                    className="inline-flex items-center gap-1 text-sm text-gray-600 font-semibold mb-3 hover:text-primary-600"
                  >
                    <ChevronLeft size={16} /> Back
                  </button>

                  <div className="text-center mb-4">
                    <p className="text-xs font-semibold text-primary-600 tracking-[0.2em] uppercase mb-1">
                      Step 2 of 2
                    </p>
                    <h2 className="text-2xl font-display font-extrabold text-gray-900">
                      Scan & Pay
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      GPay • PhonePe • Paytm • any UPI app
                    </p>
                  </div>

                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-white rounded-2xl border-2 border-primary-100 shadow-sm">
                      <img
                        src={qrUrl}
                        alt="UPI QR Code"
                        className="w-64 h-64 object-contain"
                      />
                    </div>
                  </div>

                  <div className="text-center mb-4">
                    <p className="text-sm text-gray-500">Amount to pay</p>
                    <p className="text-4xl font-extrabold text-primary-600">
                      ₹{grandTotal}
                    </p>
                    {orderId && (
                      <p className="text-xs text-gray-400 mt-1">
                        Order Ref: {orderId}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-2 mb-4 text-sm">
                    <span className="text-gray-600">UPI ID:</span>
                    <span className="font-mono font-semibold text-gray-900">
                      {UPI_ID}
                    </span>
                    <button
                      onClick={copyUpiId}
                      className="text-primary-600 hover:text-primary-700"
                      aria-label="Copy UPI ID"
                    >
                      <Copy size={14} />
                    </button>
                  </div>

                  <a
                    href={upiLink}
                    className="w-full bg-primary-50 text-primary-700 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 mb-3 hover:bg-primary-100 transition"
                  >
                    <Smartphone size={18} /> Open UPI App (mobile)
                  </a>

                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-3 text-xs text-green-800">
                    Payment karne ke baad niche wala button dabayein
                  </div>

                  <button
                    onClick={handlePaymentDone}
                    className="w-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-95"
                  >
                    <CheckCircle2 size={20} /> I have paid ₹{grandTotal}
                  </button>
                </>
              )}

              {/* STEP 3 — SUCCESS */}
              {step === "success" && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-6"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 12,
                      delay: 0.1,
                    }}
                    className="inline-flex p-5 rounded-full bg-green-100 mb-4"
                  >
                    <CheckCircle2 size={56} className="text-green-600" />
                  </motion.div>
                  <h2 className="text-2xl font-display font-extrabold text-gray-900 mb-2">
                    Order Placed Successfully!
                  </h2>
                  <p className="text-gray-600 mb-1">
                    Thank you,{" "}
                    <span className="font-semibold">{form.name}</span>! 🎉
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    We'll contact you on{" "}
                    <span className="font-semibold">{form.phone}</span> to
                    confirm your delivery.
                  </p>
                  <div className="bg-orange-50 rounded-xl p-4 text-sm mb-6 text-left">
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-600">Order ID</span>
                      <span className="font-mono font-semibold">{orderId}</span>
                    </div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-600">Items</span>
                      <span className="font-semibold">{cartCount}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-orange-200 mt-2">
                      <span className="font-bold">Amount Paid</span>
                      <span className="font-extrabold text-primary-600">
                        ₹{grandTotal}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={finishOrder}
                    className="w-full btn-primary py-3"
                  >
                    Back to Home
                  </button>
                  <p className="text-xs text-gray-400 mt-3">
                    Auto redirecting in a few seconds…
                  </p>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Cart;
