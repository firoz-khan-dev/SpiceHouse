import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, X, Sparkles, Trash2, Check } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import CountUp from "../components/CountUp";
import TechText from "../components/TechText";
import StarBorder from "../components/StarBorder";
import CircularCarousel from "../components/CircularCarousel";

/* ═══════════════════════════════════════════════════════
   COMPACT Hold-to-Delete — inline, koi dependency nahi
   Collapsed: 28×28 circle → Click → 100px rect → Hold 1s → ✓
   ═══════════════════════════════════════════════════════ */
const HoldToDelete = ({ expanded, onExpand, onComplete, holdTime = 1000 }) => {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const doneRef = useRef(false);

  const start = (e) => {
    if (doneRef.current) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    startRef.current = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - startRef.current) / holdTime);
      setProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        doneRef.current = true;
        setDone(true);
        onComplete?.();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const cancel = () => {
    if (doneRef.current) return;
    cancelAnimationFrame(rafRef.current);
    setProgress(0);
  };

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  useEffect(() => {
    if (!expanded) {
      setProgress(0);
      setDone(false);
      doneRef.current = false;
    }
  }, [expanded]);

  if (!expanded) {
    return (
      <button
        onClick={onExpand}
        className="h-7 w-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center shadow-md hover:bg-red-200 active:scale-90 transition-all cursor-pointer"
        aria-label="Delete item"
        title="Click to expand"
      >
        <Trash2 size={12} />
      </button>
    );
  }

  return (
    <div
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={(e) => {
        if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) cancel();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-7 rounded-full bg-red-100 shadow-md flex items-center justify-center px-2.5 min-w-[100px] cursor-pointer select-none overflow-hidden"
      style={{ touchAction: "none" }}
    >
      <div
        className="absolute inset-y-0 left-0 bg-red-600"
        style={{ width: `${progress * 100}%` }}
      />
      <span className="relative z-10 flex items-center gap-1 text-[11px] font-semibold text-red-600 whitespace-nowrap">
        {done ? (
          <>
            <Check size={11} /> Removed
          </>
        ) : (
          <>
            <Trash2 size={11} /> Hold
          </>
        )}
      </span>
      {!done && progress > 0 && (
        <span
          className="absolute inset-0 flex items-center justify-center gap-1 text-[11px] font-semibold text-white whitespace-nowrap pointer-events-none z-20"
          style={{ clipPath: `inset(0 ${100 - progress * 100}% 0 0)` }}
        >
          <Trash2 size={11} /> Hold
        </span>
      )}
    </div>
  );
};


const DISHES = [
  { id: 1, name: "Paneer Tikka", description: "Grilled cottage cheese with spices and mint chutney", price: 220, category: "Starters", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600", is_available: true },
  { id: 2, name: "Chicken 65", description: "Spicy deep-fried chicken with curry leaves", price: 260, category: "Starters", image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600", is_available: true },
  { id: 3, name: "Veg Spring Rolls", description: "Crispy rolls stuffed with fresh vegetables", price: 180, category: "Starters", image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600", is_available: true },
  { id: 4, name: "Chilli Paneer", description: "Indo-Chinese paneer tossed in spicy sauce", price: 240, category: "Starters", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600", is_available: true },
  { id: 5, name: "Butter Chicken", description: "Tender chicken in creamy tomato gravy", price: 320, category: "Main Course", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600", is_available: true },
  { id: 6, name: "Paneer Butter Masala", description: "Paneer cubes in rich buttery tomato gravy", price: 280, category: "Main Course", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600", is_available: true },
  { id: 7, name: "Dal Makhani", description: "Slow-cooked black lentils with butter and cream", price: 220, category: "Main Course", image: "https://static.wixstatic.com/media/55a0a9_6eccecabd6b443799997930036a4380b~mv2.png", is_available: true },
  { id: 8, name: "Veg Biryani", description: "Fragrant basmati rice with mixed vegetables and spices", price: 250, category: "Main Course", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600", is_available: true },
  { id: 9, name: "Chicken Biryani", description: "Aromatic basmati rice with tender chicken pieces", price: 320, category: "Main Course", image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600", is_available: true },
  { id: 10, name: "Chole Bhature", description: "Spicy chickpeas served with fluffy fried bread", price: 180, category: "Main Course", image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600", is_available: true },
  { id: 11, name: "Gulab Jamun", description: "Soft sweet dumplings in sugar syrup (2 pcs)", price: 80, category: "Desserts", image: "https://www.myindianproducts.com/images/travel/food/gulab-jamun-madhya-pradesh.webp", is_available: true },
  { id: 12, name: "Rasmalai", description: "Cottage cheese discs in sweetened milk (2 pcs)", price: 100, category: "Desserts", image: "https://upload.wikimedia.org/wikipedia/commons/6/62/Rasmalai-_Indian_dessert.JPG", is_available: true },
  { id: 13, name: "Chocolate Brownie", description: "Warm brownie with chocolate sauce", price: 150, category: "Desserts", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600", is_available: true },
  { id: 14, name: "Masala Chai", description: "Indian spiced tea", price: 40, category: "Drinks", image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600", is_available: true },
  { id: 15, name: "Mango Lassi", description: "Sweet yogurt-based mango drink", price: 80, category: "Drinks", image: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=600", is_available: true },
  { id: 16, name: "Cold Coffee", description: "Chilled coffee with ice cream", price: 120, category: "Drinks", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600", is_available: true },
  { id: 17, name: "Fresh Lime Soda", description: "Refreshing lime with soda (sweet or salted)", price: 60, category: "Drinks", image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600", is_available: true },
  { id: 18, name: "Hara Bhara Kebab", description: "Healthy spinach and green peas kebabs", price: 180, category: "Starters", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600", is_available: true },
  { id: 19, name: "Veg Manchurian", description: "Crispy vegetable balls tossed in spicy Chinese sauce", price: 190, category: "Starters", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600", is_available: true },
  { id: 20, name: "Chicken Lollipop", description: "Crispy fried chicken wings with spicy coating", price: 240, category: "Starters", image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600", is_available: true },
  { id: 21, name: "Crispy Corn", description: "Crunchy sweet corn tossed with spices", price: 160, category: "Starters", image: "https://upload.wikimedia.org/wikipedia/commons/b/be/Crispy_corn_made_by_me.jpg", is_available: true },
  { id: 22, name: "Tandoori Chicken", description: "Juicy chicken marinated in yogurt and Indian spices", price: 320, category: "Starters", image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600", is_available: true },
  { id: 23, name: "Paneer 65", description: "Spicy fried paneer tossed with curry leaves", price: 230, category: "Starters", image: "https://www.maggi.in/sites/default/files/srh_recipes/438121a9e0860e365fadc5791fbf689c.jpg", is_available: true },
   { id: 24, name: "Shahi Paneer", description: "Paneer cooked in rich creamy cashew gravy", price: 290, category: "Main Course", image: "https://www.sanjanafeasts.co.uk/wp-content/uploads/2020/01/Restaurant-Style-Shahi-Paneer-540x720.jpg", is_available: true },
  { id: 25, name: "Kadai Paneer", description: "Paneer cooked with capsicum and kadai masala", price: 270, category: "Main Course", image: "https://image.cdn.shpy.in/474920/KadaiPaneer-1771759978294.png?format=webp&width=1200", is_available: true },
  { id: 26, name: "Palak Paneer", description: "Fresh paneer cubes in creamy spinach gravy", price: 250, category: "Main Course", image: "https://images.slurrp.com/prod/recipe_images/transcribe/main%20course/Palak-Paneer.webp?height=675&impolicy=slurrp-20210601&width=1200", is_available: true },
  { id: 27, name: "Malai Kofta", description: "Soft potato and paneer dumplings in creamy gravy", price: 280, category: "Main Course", image: "https://static-content.owner.com/menu-items/items/zyjiEXV7G3qu.png?auto=format&q=80&v=1731528169&w=750", is_available: true },
  { id: 28, name: "Mix Veg", description: "Seasonal vegetables cooked with Indian spices", price: 210, category: "Main Course", image: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Mix_veg.jpg", is_available: true },
  { id: 29, name: "Jeera Rice", description: "Basmati rice tempered with cumin seeds", price: 150, category: "Main Course", image: "https://static.toiimg.com/thumb/53542259.cms?height=800&imgsize=133039&width=800", is_available: true },
  { id: 30, name: "Garlic Naan", description: "Soft naan topped with butter and fresh garlic", price: 60, category: "Main Course", image: "https://upload.wikimedia.org/wikipedia/commons/8/81/Garlic_naan_1.jpg", is_available: true },
  { id: 31, name: "Tandoori Roti", description: "Traditional whole wheat bread cooked in tandoor", price: 30, category: "Main Course", image: "https://sinfullyspicy.com/wp-content/uploads/2024/05/1200-by-1200-images.jpg", is_available: true },
  { id: 32, name: "Hyderabadi Biryani", description: "Traditional aromatic biryani with rich spices", price: 300, category: "Main Course", image: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/FOOD_CATALOG/IMAGES/CMS/2025/9/4/a3c6d798-37c1-4ee4-97a8-1672f62f71c5_21d213b4-c29c-47f4-8be6-040254c03a04.jpg", is_available: true },
  { id: 33, name: "Egg Biryani", description: "Flavourful basmati rice served with boiled eggs", price: 230, category: "Main Course", image: "https://static-content.owner.com/funnel/images/5b1328ef-c1f6-4dad-9132-56c4cdede40c?auto=format&q=80&v=9742055874&w=3840", is_available: true },
  { id: 34, name: "Mutton Curry", description: "Tender mutton pieces cooked in spicy Indian gravy", price: 380, category: "Main Course", image: "https://www.livehindustan.com/lh-img/uploadimage/library/2022/07/08/16_9/16_9_6/mutton_curry_1657285905.jpg", is_available: true },
  { id: 35, name: "Chicken Fried Rice", description: "Wok-fried rice with chicken, eggs and vegetables", price: 220, category: "Main Course", image: "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/chinese_chicken_fried_rice.jpg", is_available: true },
  { id: 36, name: "Veg Hakka Noodles", description: "Stir-fried noodles with fresh vegetables", price: 180, category: "Main Course", image: "https://thehiddenveggies.com/wp-content/uploads/2021/09/vegetable-hakka-noodles-sq-1024x1024.jpg", is_available: true },
  { id: 37, name: "Rasgulla", description: "Soft and spongy cottage cheese balls in sugar syrup", price: 70, category: "Desserts", image: "https://newindiansupermarket.com/cdn/shop/articles/rasgulla-rosogulla-indian-sweet-food.jpg?v=1723452265&width=1200", is_available: true },
  { id: 38, name: "Jalebi", description: "Crispy golden spirals dipped in sugar syrup", price: 80, category: "Desserts", image: "https://arorasweets.co.in/images/jalebi.webp", is_available: true },
  { id: 39, name: "Kheer", description: "Traditional creamy rice pudding with dry fruits", price: 90, category: "Desserts", image: "https://sadiastiffinservice.ca/cdn/shop/products/Indian-Rice-Kheer-500x500.jpg?v=1643735198", is_available: true },
  { id: 40, name: "Gajar Ka Halwa", description: "Rich carrot pudding prepared with milk and ghee", price: 110, category: "Desserts", image: "https://images.slurrp.com/prod/recipe_images/transcribe/dessert/Gujrela.webp", is_available: true },
  { id: 41, name: "Vanilla Ice Cream", description: "Classic creamy vanilla ice cream", price: 80, category: "Desserts", image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600", is_available: true },
  { id: 42, name: "Chocolate Brownie Sundae", description: "Chocolate brownie served with vanilla ice cream", price: 180, category: "Desserts", image: "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/brownie_sundae.jpg", is_available: true },
  { id: 43, name: "Sweet Lassi", description: "Traditional chilled sweet yogurt drink", price: 70, category: "Drinks", image: "https://www.indianveggiedelight.com/wp-content/uploads/2023/01/sweet-lassi-recipe.jpg", is_available: true },
  { id: 44, name: "Strawberry Milkshake", description: "Fresh strawberry blended with chilled milk", price: 130, category: "Drinks", image: "https://www.skinnymixes.com/cdn/shop/files/1_520x500_e6f5d198-da55-4750-b47f-de1e7ab947cc_1024x1024.jpg?v=1724445853", is_available: true },
  { id: 45, name: "Oreo Shake", description: "Creamy milkshake blended with Oreo cookies", price: 150, category: "Drinks", image: "https://assets.touch2success.com/static/c5da8c3b32b8cc9fc8d76de87e85ec0a/img/1763397327phpKNHVPV.jpg", is_available: true },
  { id: 46, name: "Fresh Orange Juice", description: "Freshly squeezed orange juice", price: 90, category: "Drinks", image: "https://cdn.pixabay.com/photo/2016/08/23/15/52/fresh-orange-juice-1614822_1280.jpg", is_available: true },
  { id: 47, name: "Watermelon Juice", description: "Refreshing fresh watermelon juice", price: 80, category: "Drinks", image: "https://cdn.pixabay.com/photo/2017/06/24/18/59/melon-2438503_1280.jpg", is_available: true }
];

const CAROUSEL_ITEMS = [
  DISHES[4], DISHES[8], DISHES[0], DISHES[10],
  DISHES[14], DISHES[5], DISHES[15], DISHES[21],
].map((d) => ({
  src: d.image,
  alt: d.description,
  title: d.name,
  subtitle: d.category,
}));

/* ═══════════════════════════════════════════════════════ */
const Menu = () => {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const { cartItems, addToCart, removeFromCart } = useCart();

  const categories = ["All", ...new Set(DISHES.map((i) => i.category))];

  const filtered = DISHES.filter((item) => {
    const matchCategory = category === "All" || item.category === category;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase().trim());
    return matchCategory && matchSearch;
  });

  const getQty = (id) => cartItems.find((i) => i.id === id)?.qty || 0;

  const handleAdd = (item) => {
    addToCart(item);
    toast.success(`${item.name} added!`);
  };

  const handleRemove = (item) => {
    removeFromCart(item.id);
    toast.success(`${item.name} removed`);
    setExpandedId(null);
  };

  // Auto-collapse jab item cart se hat jaye
  useEffect(() => {
    if (expandedId !== null && !cartItems.find((i) => i.id === expandedId)) {
      setExpandedId(null);
    }
  }, [cartItems, expandedId]);

  // Click outside → collapse
  useEffect(() => {
    if (expandedId === null) return;
    const handler = (e) => {
      if (!e.target.closest(`[data-hold-wrap="${expandedId}"]`)) {
        setExpandedId(null);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [expandedId]);

  return (
    <div className="relative min-h-screen bg-[#fafaf9]">
      {/* HERO */}
      <section className="relative xl:h-110">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-amber-50" />
          <div className="absolute -top-32 left-1/4 w-[34rem] h-[34rem] bg-gradient-to-br from-orange-300/40 to-rose-300/25 rounded-full blur-3xl" />
          <div className="absolute top-10 -right-20 w-96 h-96 bg-amber-300/30 rounded-full blur-3xl" />
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle, #ea580c 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 xl:mx-20 items-center">
            <div className="flex flex-col items-start text-left order-2 lg:order-1">
              <motion.span initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="inline-flex items-center gap-2 px-4 py-2 -mt-20 rounded-full bg-white/80 backdrop-blur-md border border-white shadow-[0_4px_24px_-6px_rgba(234,88,12,0.4)] text-xs font-semibold text-orange-700">
                <Sparkles size={14} className="text-orange-500" />
                Freshly prepared · Served with love
              </motion.span>
              <div className="relative w-full h-[100px] md:h-[130px] overflow-visible mt-3">
                <TechText text="Our Menu" fontSize={80} intro="metrics" color="#111827" accentColor="#ea580c" align="left" />
              </div>
              <p className="text-gray-600 text-base md:text-lg max-w-lg mt-1">
                Choose from our delicious selection — crafted with love and the finest spices.
              </p>
            </div>

            <div className="relative order-1 lg:order-2 w-full min-h-[360px] h-[360px] sm:min-h-[440px] sm:h-[440px] lg:min-h-[500px] lg:h-[500px]">
              <CircularCarousel items={CAROUSEL_ITEMS} preset="cylinder" intro="rise" cardWidth={200} aspectRatio={1} speed={14} captions={false} gap={30} tilt={-5} curve={1} perspective={2500} autoplay="drift" interval={3} direction="left" momentum={0.6} snap pauseOnHover focusOnClick draggable parallax={0.3} stretch={0.5} fadeColor="#000000" depthFade={0.55} innerShade={0.6} cornerRadius={16} />
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <div className="w-[calc(100%-2.5rem)] max-w-[500px] lg:max-w-[700px] xl:max-w-[1200px] mt-6 mb-2 mx-auto">
        <StarBorder as="div" className="w-full block cursor-text" backgroundColor="#ffffff" textColor="#111827" color="#ea580c" trailColor="#ff8a3d" duration={6} direction="clockwise" stars={2} trailLength={0.35} thickness={1} radius={16} glow={0.5} hover="lap" sparkle={false} theme="light">
          <div className="relative w-full flex items-center">
            <Search size={20} className="ml-4 text-orange-400 pointer-events-none" />
            <input type="text" placeholder="Search dishes... (e.g., biryani, paneer)" className="flex-1 px-3 py-1 bg-transparent border-none outline-none text-gray-900 placeholder-gray-400" value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && (
              <button onClick={() => setSearch("")} className="mr-4 text-gray-400 hover:text-gray-700 transition-colors" aria-label="Clear search">
                <X size={18} />
              </button>
            )}
          </div>
        </StarBorder>
      </div>

      {/* CATEGORIES */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-y border-gray-200/70">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex flex-wrap gap-1.5 justify-center">
            {categories.map((c, i) => {
              const active = category === c;
              return (
                <motion.button key={c} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} onClick={() => setCategory(c)} className={`relative px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${active ? "text-white" : "text-gray-600 hover:text-orange-600"}`}>
                  {active && (
                    <motion.span layoutId="activeCategory" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 bg-gradient-to-r from-orange-600 to-orange-500 rounded-xl shadow-lg shadow-orange-500/30" />
                  )}
                  <span className="relative z-10">{c}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* DISHES GRID */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-8 ">
          <div>
            <motion.h2 key={`${category}-${search}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
              {search ? (<>Results for <span className="text-orange-600">"{search}"</span></>) : category === "All" ? "All Dishes" : category}
            </motion.h2>
            <p className="text-sm text-gray-500 mt-1">
              {filtered.length} {filtered.length === 1 ? "dish" : "dishes"} {search ? "found" : "available"}
            </p>
          </div>
          {search && (
            <button onClick={() => setSearch("")} className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors ">
              <X size={14} /> Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, i) => {
              const qty = getQty(item.id);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative flex flex-col bg-white rounded-3xl overflow-hidden ring-1 ring-gray-100 hover:ring-orange-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_50px_-12px_rgba(234,88,12,0.28)] transition-all duration-300"
                >
                  <div className="relative overflow-hidden aspect-[4/3]">
                    <motion.div whileHover={{ scale: 1.07, rotateX: -3, rotateY: 3 }} transition={{ type: "spring", stiffness: 240, damping: 20 }} style={{ transformStyle: "preserve-3d", perspective: 1000 }} className="relative w-full h-full">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" draggable={false} onError={(e) => (e.target.src = "https://via.placeholder.com/600x400?text=Food")} />
                    </motion.div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-semibold text-gray-700 shadow-sm">
                      {item.category}
                    </div>

                    {/* ─── COMPACT CLICK → EXPAND → HOLD TO DELETE ─── */}
                    {qty > 0 && (
                      <div data-hold-wrap={item.id} className="absolute top-3 right-3 z-30 flex justify-end">
                        <AnimatePresence mode="wait" initial={false}>
                          {expandedId === item.id ? (
                            <motion.div key="expanded" initial={{ opacity: 0, scale: 0.5, x: 20 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, scale: 0.5, x: 20 }} transition={{ type: "spring", stiffness: 340, damping: 26 }} style={{ transformOrigin: "right center" }}>
                              <HoldToDelete expanded onComplete={() => { setTimeout(() => handleRemove(item), 650); }} />
                            </motion.div>
                          ) : (
                            <motion.div key="collapsed" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ type: "spring", stiffness: 320, damping: 22 }}>
                              <HoldToDelete expanded={false} onExpand={() => setExpandedId(item.id)} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    <div className="absolute bottom-3 right-3 bg-white px-3 py-1.5 rounded-xl shadow-lg shadow-black/10">
                      <span className="text-orange-600 font-extrabold text-base">
                        <CountUp to={item.price} prefix="₹" duration={1.5} decimals={0} trigger="view" />
                      </span>
                    </div>

                    {qty > 0 && (
                      <div className="absolute bottom-3 left-3 bg-orange-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md shadow-orange-600/40">
                        {qty} in cart
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col flex-1 p-5">
                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-600 transition-colors leading-tight">
                      {item.name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1.5 line-clamp-2 min-h-[40px]">
                      {item.description}
                    </p>
                    <button
                      onClick={() => handleAdd(item)}
                      disabled={!item.is_available}
                     className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.97]"
                    >
                      <Plus size={16} />
                      {item.is_available ? (qty > 0 ? `Add More (${qty})` : "Add to Cart") : "Unavailable"}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 border border-orange-200 mb-6 shadow-lg shadow-orange-200/40">
              <div className="absolute inset-2 rounded-full bg-white/60" />
              <Search size={36} className="relative text-orange-500" />
            </motion.div>
            <p className="text-gray-900 text-lg font-semibold mb-2">
              {search ? `No results for "${search}"` : "No items in this category"}
            </p>
            <p className="text-gray-500 text-sm mb-6">
              Try adjusting your search or browse a different category.
            </p>
            {search && (
              <button onClick={() => setSearch("")} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-gray-200 text-orange-600 font-semibold text-sm hover:bg-orange-50 hover:border-orange-200 transition-all shadow-sm">
                <X size={14} /> Clear search
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Menu;