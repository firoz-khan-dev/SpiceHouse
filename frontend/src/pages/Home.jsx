import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Clock,
  BadgeCheck,
  ChefHat,
  Star,
  Plus,
  Flame,
  Gift,
  Tag,
} from "lucide-react";
import TechText from "../components/TechText";
import OrbitImages from "../components/OrbitImages";
import LogoLoop from "../components/LogoLoop";
import StarBorder from "../components/StarBorder";
import CountUp from "../components/CountUp";
import Counter from "../components/Counter";
import Lanyard from "../components/Lanyard";

/* ===================================================
   COUNTDOWN HELPERS
   =================================================== */
const getTimeLeft = (target) => {
  const ms = target - Date.now();
  if (ms <= 0) return { d: 0, h: 0, m: 0, s: 0 };
  return {
    d: Math.floor(ms / 86400000),
    h: Math.floor((ms / 3600000) % 24),
    m: Math.floor((ms / 60000) % 60),
    s: Math.floor((ms / 1000) % 60),
  };
};

const pad2 = (n) => String(Math.max(0, n)).padStart(2, "0");

const roundRect = (ctx, x, y, w, h, r) => {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

const drawFlameIcon = (ctx, cx, cy, size) => {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 26, size / 26);
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.bezierCurveTo(7, -6, 11, -1, 11, 5);
  ctx.bezierCurveTo(11, 10.5, 6, 13.5, 0, 13.5);
  ctx.bezierCurveTo(-6, 13.5, -11, 10.5, -11, 5);
  ctx.bezierCurveTo(-11, -1, -4, -3, 0, -13);
  ctx.closePath();
  ctx.fillStyle = "#fde68a";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.bezierCurveTo(4, 1, 5.5, 3, 5.5, 6);
  ctx.bezierCurveTo(5.5, 9.5, 3, 11.5, 0, 11.5);
  ctx.bezierCurveTo(-3, 11.5, -5.5, 9.5, -5.5, 6);
  ctx.bezierCurveTo(-5.5, 3, -2.5, 1, 0, -3);
  ctx.closePath();
  ctx.fillStyle = "#f97316";
  ctx.fill();
  ctx.restore();
};

const FONT = (size, weight) =>
  `${weight} ${Math.round(size)}px ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif`;

/* ===================================================
   CANVAS PAINTER — digit roll animation ke saath
   =================================================== */
const drawCountdownCard = (ctx, W, H, time, prevTime, progress) => {
  const p = Math.min(1, Math.max(0, progress));

  /* ---- background ---- */
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#fb923c");
  bg.addColorStop(0.45, "#ef4444");
  bg.addColorStop(1, "#be123c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  /* ---- top glow ---- */
  const glow = ctx.createRadialGradient(
    W * 0.16,
    -H * 0.15,
    0,
    W * 0.16,
    -H * 0.15,
    W * 1.05,
  );
  glow.addColorStop(0, "rgba(255,226,140,0.55)");
  glow.addColorStop(0.5, "rgba(255,170,60,0.14)");
  glow.addColorStop(1, "rgba(255,170,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  /* ---- bottom shade ---- */
  const shade = ctx.createLinearGradient(0, H * 0.45, 0, H);
  shade.addColorStop(0, "rgba(80,6,26,0)");
  shade.addColorStop(1, "rgba(80,6,26,0.5)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  /* ---- dots ---- */
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  for (let i = 0; i < 60; i++) {
    ctx.beginPath();
    ctx.arc((i * 137.5) % W, (i * 89.3) % H, 1 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---- header pill ---- */
  const pillW = W * 0.52;
  const pillH = H * 0.11;
  const pillX = (W - pillW) / 2;
  const pillY = H * 0.13;

  roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, W * 0.0022);
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.stroke();

  const flameSize = pillH * 0.55;
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = FONT(pillH * 0.6, 800);

  const label = "OFFERS END IN";
  const labelW = ctx.measureText(label).width;
  const contentW = flameSize + pillH * 0.2 + labelW;
  const startX = W / 2 - contentW / 2;
  drawFlameIcon(ctx, startX + flameSize / 2, pillY + pillH / 2, flameSize);
  ctx.fillStyle = "#000000";
  ctx.fillText(label, startX + flameSize + pillH * 0.2, pillY + pillH / 2 + 1);
  ctx.restore();

  /* ---- 4 time boxes ---- */
  const P = W * 0.05;
  const gap = W * 0.025;
  const totalW = W - P * 2;
  const boxW = (totalW - gap * 3) / 4;
  const boxH = H * 0.38;
  const boxY = H * 0.33;

  const items = [
    { cur: time.d, prev: prevTime.d, label: "DAYS" },
    { cur: time.h, prev: prevTime.h, label: "HRS" },
    { cur: time.m, prev: prevTime.m, label: "MIN" },
    { cur: time.s, prev: prevTime.s, label: "SEC" },
  ];

  items.forEach((item, i) => {
    const x = P + i * (boxW + gap);
    const y = boxY;

    /* glass box */
    roundRect(ctx, x, y, boxW, boxH, boxW * 0.14);
    const glass = ctx.createLinearGradient(x, y, x, y + boxH);
    glass.addColorStop(0, "rgba(255,255,255,0.34)");
    glass.addColorStop(0.5, "rgba(255,255,255,0.16)");
    glass.addColorStop(1, "rgba(255,255,255,0.10)");
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, W * 0.0022);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.stroke();

    /* clip for digit roll */
    roundRect(ctx, x, y, boxW, boxH, boxW * 0.14);
    ctx.save();
    ctx.clip();

    const curStr = pad2(item.cur);
    const prevStr = pad2(item.prev);
    const dy = y + boxH * 0.44;
    const rollDist = boxH * 0.55;

    ctx.font = FONT(boxH * 0.44, 900);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000000";

    for (let d = 0; d < 2; d++) {
      const curDigit = curStr[d];
      const prevDigit = prevStr[d];
      const dx = x + boxW * (0.25 + d * 0.5);

      if (curDigit !== prevDigit && p < 1) {
        /* purana digit upar jaata hai + fade out */
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.fillText(prevDigit, dx, dy - rollDist * p);

        /* naya digit neeche se upar aata hai + fade in */
        ctx.globalAlpha = Math.min(1, p);
        ctx.fillText(curDigit, dx, dy + rollDist * (1 - p));
      } else {
        ctx.globalAlpha = 1;
        ctx.fillText(curDigit, dx, dy);
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    /* label */
    ctx.save();
    ctx.font = FONT(boxH * 0.15, 700);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.fillText(item.label, x + boxW / 2, y + boxH * 0.82);
    ctx.restore();
  });

  /* ---- footer ---- */
  ctx.save();
  ctx.font = FONT(H * 0.08, 700);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000000";
  ctx.fillText("GRAB BEFORE THEY'RE GONE", W / 2, H * 0.87);
  ctx.restore();
};

/* ===================================================
   HANGING LANYARD COUNTER (navbar ke neeche)
   =================================================== */
const HangingLanyardCounter = () => {
  const target = useMemo(
    () =>
      Date.now() +
      2 * 24 * 60 * 60 * 1000 +
      14 * 60 * 60 * 1000 +
      33 * 60 * 1000 +
      45 * 1000,
    [],
  );

  const [paintKey, setPaintKey] = useState(0);
  const timeRef = useRef(getTimeLeft(target));
  const prevTimeRef = useRef(getTimeLeft(target));
  const progressRef = useRef(1);

  useEffect(() => {
    let alive = true;
    let rafId = 0;

    const id = setInterval(() => {
      if (!alive) return;
      prevTimeRef.current = timeRef.current;
      timeRef.current = getTimeLeft(target);
      progressRef.current = 0;

      const start = performance.now();
      const animate = () => {
        if (!alive) return;
        const elapsed = performance.now() - start;
        const pr = Math.min(1, elapsed / 500);
        progressRef.current = pr;
        setPaintKey((k) => k + 1);
        if (pr < 1) rafId = requestAnimationFrame(animate);
      };
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(animate);
    }, 1000);

    return () => {
      alive = false;
      clearInterval(id);
      cancelAnimationFrame(rafId);
    };
  }, [target]);

  const frontPainter = useCallback((ctx, w, h) => {
    drawCountdownCard(
      ctx,
      w,
      h,
      timeRef.current,
      prevTimeRef.current,
      progressRef.current,
    );
  }, []);

  return (
    <div
      className="fixed z-40 pointer-events-none
               top-[60px] right-2
               w-[155px] h-[268px]
               min-[400px]:w-[175px] min-[400px]:h-[303px]
               sm:top-[62px] sm:right-1 sm:w-[195px] sm:h-[338px]
               md:top-16     md:right-2 md:w-[220px] md:h-[381px]
               lg:top-16     lg:right-4 lg:w-[250px] lg:h-[433px]
               xl:top-4      xl:right-0 xl:w-[285px] xl:h-[493px]
               2xl:right-8             2xl:w-[320px] 2xl:h-[554px]"
    >
      <div className="w-full h-full pointer-events-auto">
        <Lanyard
          frontPainter={frontPainter}
          paintKey={paintKey}
          orientation="landscape"
          cardColor="#7c2d12"
          finish="glossy"
          cornerRadius={0.35}
          size={0.6}
          anchor="center"
          strapLength={0.32}
          strapColor="#111111"
          strapWidth={0.85}
          metal="silver"
          gravity={1}
          damping={0.55}
          elasticity={0.5}
          breeze={0.22}
          interactive
          intro
        />
      </div>
    </div>
  );
};

/* ===================================================
   HOME
   =================================================== */
const Home = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const features = [
    {
      icon: ChefHat,
      title: "Fresh Ingredients",
      desc: "Handpicked quality ingredients, cooked to perfection daily.",
    },
    {
      icon: Clock,
      title: "30-Min Delivery",
      desc: "Hot food at your doorstep in under 30 minutes. Guaranteed.",
    },
    {
      icon: BadgeCheck,
      title: "100% Hygienic",
      desc: "FSSAI certified kitchen with strict hygiene standards.",
    },
  ];

  const dishes = [
    {
      id: 1,
      name: "Butter Chicken",
      price: 320,
      img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=400&fit=crop&q=80",
      category: "main",
    },
    {
      id: 2,
      name: "Paneer Tikka",
      price: 220,
      img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&h=400&fit=crop&q=80",
      category: "starter",
    },
    {
      id: 3,
      name: "Chicken Biryani",
      price: 320,
      img: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&h=400&fit=crop&q=80",
      category: "main",
    },
    {
      id: 4,
      name: "Gulab Jamun",
      price: 80,
      img: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=400&fit=crop&q=80",
      category: "dessert",
    },
  ];

  const heroOrbitImages = [
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400",
    "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400",
    "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400",
    "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400",
  ];

  const foodLogos = [
    {
      src: dishes[0].img,
      alt: "Butter Chicken",
      title: "Butter Chicken",
      href: "/menu",
    },
    {
      src: dishes[1].img,
      alt: "Paneer Tikka",
      title: "Paneer Tikka",
      href: "/menu",
    },
    {
      src: dishes[2].img,
      alt: "Chicken Biryani",
      title: "Chicken Biryani",
      href: "/menu",
    },
    {
      src: dishes[3].img,
      alt: "Gulab Jamun",
      title: "Gulab Jamun",
      href: "/menu",
    },
    {
      src: heroOrbitImages[0],
      alt: "Fresh Salad",
      title: "Fresh Salad",
      href: "/menu",
    },
    { src: heroOrbitImages[4], alt: "Pizza", title: "Pizza", href: "/menu" },
    {
      src: heroOrbitImages[5],
      alt: "Special Plate",
      title: "Special Plate",
      href: "/menu",
    },
    {
      src: heroOrbitImages[6],
      alt: "Dessert",
      title: "Dessert",
      href: "/menu",
    },
  ];

  const handleDishClick = (dish) =>
    navigate(`/menu?dish=${encodeURIComponent(dish.name)}`);
  const handleQuickAdd = (e, dish) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(dish);
    toast.success(`${dish.name} added to cart`);
  };

  return (
    <div className="overflow-hidden">
      <HangingLanyardCounter />

      {/* HERO */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-primary-50 via-orange-50 to-red-50 overflow-hidden">
        <div className="absolute top-20 right-10 w-96 h-96 bg-primary-200 rounded-full blur-3xl opacity-40 animate-float" />
        <div
          className="absolute bottom-10 left-10 w-80 h-80 bg-red-200 rounded-full blur-3xl opacity-30 animate-float"
          style={{ animationDelay: "1s" }}
        />

        <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-[1fr_1.15fr] gap-10 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full min-w-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md mb-6"
            >
              <Sparkles size={16} className="text-primary-600" />
              <span className="text-sm font-semibold text-gray-700">
                Rated #1 in your city
              </span>
            </motion.div>

            <div className="relative w-full h-[110px] md:h-[130px] overflow-visible">
              <TechText
                text="Delicious Food"
                fontSize={85}
                intro="metrics"
                color="#111827"
                accentColor="#ea580c"
              />
            </div>
            <div className="relative w-full h-[110px] md:h-[130px] -mt-6 md:-mt-8 overflow-visible">
              <TechText
                text="Delivered Fast"
                fontSize={85}
                intro="metrics"
                color="#ea580c"
                accentColor="#ea580c"
              />
            </div>

            <p className="text-lg text-gray-600 mb-10 max-w-md">
              Order your favorite dishes from our kitchen — freshly prepared and
              delivered hot to your door.
            </p>

            <div className="flex flex-wrap gap-4">
              <StarBorder
                as={Link}
                to="/menu"
                className="cursor-pointer text-lg px-8 py-4"
                backgroundColor="#ea580c"
                textColor="#ffffff"
                color="#ffffff"
                trailColor="#ffb366"
                duration={10}
                direction="clockwise"
                stars={2}
                trailLength={0.35}
                thickness={1}
                radius={16}
                glow={0.8}
                hover="lap"
                sparkle
                clickPulse
                theme="dark"
              >
                <span className="flex items-center gap-2">
                  Order Now <ArrowRight size={20} />
                </span>
              </StarBorder>
              <StarBorder
                as={Link}
                to="/menu"
                className="cursor-pointer text-lg px-8 py-4"
                backgroundColor="#ffffff"
                textColor="#ea580c"
                color="#ea580c"
                trailColor="#ff8a3d"
                duration={10}
                direction="clockwise"
                stars={1}
                trailLength={0.3}
                thickness={1}
                radius={16}
                glow={0.6}
                hover="lap"
                sparkle={false}
                clickPulse
                theme="light"
                borderColor="rgba(234,88,12,0.35)"
              >
                View Menu
              </StarBorder>
            </div>

            <div className="flex items-center gap-8 mt-12">
              <div>
                <p className="text-2xl font-extrabold text-gray-900">
                  <CountUp
                    to={15000}
                    format="compact"
                    suffix="+"
                    duration={2}
                  />
                </p>
                <p className="text-sm text-gray-500">Happy Customers</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900">
                  <CountUp to={50} suffix="+" duration={2} />
                </p>
                <p className="text-sm text-gray-500">Dishes</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-gray-900 flex items-center gap-1">
                  <CountUp to={4.9} decimals={1} duration={2} />
                  <Star size={18} className="text-yellow-500 fill-yellow-500" />
                </p>
                <p className="text-sm text-gray-500">Rating</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative w-full min-w-0"
          >
            <div className="relative w-full h-[420px] sm:h-[480px] lg:h-[500px] rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-white via-orange-50 to-red-50">
              <OrbitImages
                images={heroOrbitImages}
                altPrefix="Delicious dish"
                shape="ellipse"
                radiusX={360}
                radiusY={215}
                rotation={-8}
                duration={30}
                itemSize={135}
                depth={1}
                showPath
                pathColor="rgba(234,88,12,0.25)"
                pathWidth={2}
                pathDash={0}
                direction="normal"
                easing="linear"
                fill
                alignToPath={false}
                draggable
                clickToFront
                paused={false}
                intro
                width="100%"
                height="100%"
                itemRadius={16}
                shadow={0.35}
                hoverScale={1.08}
                hoverSpeed={0.3}
                onItemClick={() => navigate("/menu")}
                centerContent={
                  <div className="text-center px-6 py-4 rounded-2xl bg-white/85 backdrop-blur-md shadow-lg border border-orange-100">
                    <p className="text-[10px] md:text-xs font-semibold text-primary-600 tracking-[0.2em] uppercase">
                      Today&apos;s Special
                    </p>
                    <h3 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">
                      Fresh &amp; Hot
                    </h3>
                  </div>
                }
              />
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3"
            >
              <div className="bg-green-100 p-2 rounded-lg">
                <Clock size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Delivery in</p>
                <p className="font-bold text-gray-900">25 minutes</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FOOD STRIP */}
      <section className="pt-12 pb-16 bg-gradient-to-b from-orange-50/50 to-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <p className="text-xs md:text-sm font-semibold text-primary-600 tracking-[0.3em] uppercase">
              Fresh from our kitchen
            </p>
            <h3 className="text-2xl md:text-3xl font-display font-extrabold text-gray-900 mt-2">
              Today's Favorites
            </h3>
          </motion.div>
        </div>

        <LogoLoop
          logos={foodLogos}
          speed={80}
          direction="left"
          logoHeight={140}
          gap={40}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          fadeOutWidth={0.15}
          ariaLabel="Popular dishes"
          renderItem={(item, key) => (
            <div
              key={key}
              className="block aspect-square h-[var(--logoloop-logoHeight)] w-[var(--logoloop-logoHeight)] overflow-hidden rounded-2xl shadow-md transition-transform duration-300 hover:scale-105"
            >
              <img
                src={item.src}
                alt={item.alt}
                className="h-full w-full object-cover"
                loading="lazy"
                draggable={false}
              />
            </div>
          )}
        />

        <div className="max-w-7xl mx-auto px-6 text-center mt-12">
          <StarBorder
            as={Link}
            to="/menu"
            className="cursor-pointer px-8 py-4 text-lg"
            backgroundColor="#ffffff"
            textColor="#ea580c"
            color="#ea580c"
            trailColor="#ea580c"
            duration={4}
            direction="clockwise"
            stars={1}
            trailLength={0.3}
            thickness={2}
            radius={12}
            glow={0.6}
            hover="lap"
            sparkle={false}
            clickPulse
            theme="light"
          >
            Explore Full Menu
          </StarBorder>
        </div>
      </section>

      {/* POPULAR */}
      <section className="py-24 px-6 bg-gradient-to-b from-white to-orange-50/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-extrabold text-gray-900 mb-4">
              Popular <span className="text-primary-600">Dishes</span>
            </h2>
            <p className="text-gray-500 text-lg">
              Customer favorites you'll love
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 justify-items-center">
            {dishes.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center gap-4 cursor-pointer"
                onClick={() => handleDishClick(d)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleDishClick(d);
                  }
                }}
              >
                <motion.div
                  whileHover={{ scale: 1.04, rotateX: -6, rotateY: 6 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  style={{
                    width: 260,
                    height: 260,
                    transformStyle: "preserve-3d",
                    perspective: 1000,
                  }}
                  className="relative rounded-2xl overflow-hidden shadow-xl group"
                >
                  <img
                    src={d.img}
                    alt={d.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    draggable={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </motion.div>
                <div className="text-center">
                  <h3 className="font-bold mb-1 text-gray-900">{d.name}</h3>
                  <div className="flex items-center gap-3 justify-center">
                    <p className="text-primary-600 font-extrabold text-lg">
                      ₹{d.price}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, d)}
                      className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-lg hover:bg-primary-700 active:scale-95 transition"
                      aria-label={`Add ${d.name} to cart`}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <StarBorder
              as={Link}
              to="/menu"
              className="cursor-pointer px-8 py-4 text-lg"
              color="#ea580c"
              trailColor="#ea580c"
              duration={4}
              direction="clockwise"
              stars={1}
              trailLength={0.3}
              thickness={1}
              radius={12}
              glow={0.6}
              hover="lap"
              sparkle={false}
              clickPulse
              theme="dark"
            >
              View Full Menu
            </StarBorder>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-display font-extrabold text-gray-900 mb-4">
            Why Choose <span className="text-primary-600">Us?</span>
          </h2>
          <p className="text-gray-500 text-lg">
            We deliver more than just food
          </p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              whileHover={{ y: -8 }}
              className="card p-8 text-center group"
            >
              <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary-100 to-orange-100 mb-6 group-hover:scale-110 transition">
                <f.icon size={32} className="text-primary-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-gray-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* OFFERS */}
      <section className="relative py-20 px-6 overflow-hidden bg-gradient-to-br from-orange-500 via-red-500 to-rose-600">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-20 w-80 h-80 bg-yellow-300/20 rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle, #ffffff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative max-w-4xl mx-auto text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-4 py-2 rounded-full mb-6 border border-white/25"
          >
            <Flame size={16} className="text-yellow-300" />
            <span className="text-xs font-bold tracking-[0.25em] uppercase">
              Live right now
            </span>
          </motion.div>

          <div className="flex items-center justify-center gap-3 md:gap-5 flex-wrap mb-4">
            <div
              className="font-display leading-none"
              style={{ textShadow: "0 6px 40px rgba(0,0,0,0.35)" }}
            >
              <Counter
                value={24}
                fontSize={140}
                fontWeight={900}
                textColor="#ffffff"
                suffix="+"
                duration={1.2}
                bounce={0.25}
                stagger={0.06}
                fade={0.35}
                motionBlur
                intro
                tabular
              />
            </div>
            <h2 className="text-4xl md:text-6xl font-display font-extrabold leading-none">
              Active
              <br />
              <span className="text-yellow-300">Offers</span>
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-white/90 max-w-xl mx-auto mb-10"
          >
            Exclusive deals on your favorite dishes — grab them before they're
            gone! 🔥
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl mx-auto mb-12"
          >
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 md:p-6">
              <div className="flex items-center justify-center mb-2">
                <Gift size={22} className="text-yellow-300" />
              </div>
              <div className="text-2xl md:text-3xl font-extrabold">
                <Counter
                  value={50}
                  suffix="%"
                  fontSize={30}
                  fontWeight={800}
                  textColor="#ffffff"
                  duration={1}
                />
              </div>
              <p className="text-xs text-white/80 mt-1">Up to OFF</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 md:p-6">
              <div className="flex items-center justify-center mb-2">
                <Tag size={22} className="text-yellow-300" />
              </div>
              <div className="text-2xl md:text-3xl font-extrabold">
                <Counter
                  value={199}
                  prefix="₹"
                  fontSize={30}
                  fontWeight={800}
                  textColor="#ffffff"
                  duration={1}
                />
              </div>
              <p className="text-xs text-white/80 mt-1">Starting from</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 md:p-6">
              <div className="flex items-center justify-center mb-2">
                <Clock size={22} className="text-yellow-300" />
              </div>
              <div className="text-2xl md:text-3xl font-extrabold">
                <Counter
                  value={2}
                  suffix="h"
                  fontSize={30}
                  fontWeight={800}
                  textColor="#ffffff"
                  duration={1}
                />
              </div>
              <p className="text-xs text-white/80 mt-1">Limited time</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Link to="/menu">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-orange-600 px-8 py-4 rounded-xl font-bold text-lg shadow-2xl inline-flex items-center gap-2"
              >
                Explore Offers <ArrowRight size={20} />
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="pt-16 pb-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto bg-gradient-to-br from-primary-600 to-red-600 rounded-3xl p-12 md:p-16 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <h2 className="text-3xl md:text-5xl font-display font-extrabold text-white mb-4 relative z-10">
            Hungry Already? 🤤
          </h2>
          <p className="text-white/90 text-lg mb-8 relative z-10">
            Get 20% off on your first order
          </p>
          <div className="relative z-10">
            <StarBorder
              as={Link}
              to="/menu"
              className="cursor-pointer px-8 py-4 text-lg"
              color="#ffffff"
              trailColor="#ffffff"
              duration={4}
              direction="clockwise"
              stars={1}
              trailLength={0.3}
              thickness={1}
              radius={12}
              glow={0.6}
              hover="lap"
              sparkle={false}
              clickPulse
              theme="dark"
            >
              Order Now
            </StarBorder>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
