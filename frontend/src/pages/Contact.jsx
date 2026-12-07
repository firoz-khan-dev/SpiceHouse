import { useState } from "react";
import { motion } from "framer-motion";
import { FaInstagram, FaFacebookF, FaTwitter } from "react-icons/fa";
import toast from "react-hot-toast";
import { MapPin, Phone, Mail, Clock, Loader2, Send } from "lucide-react";
import DepthText from "../components/DepthText";
import TextType from "../components/TextType";
import ReflectiveCard from "../components/ReflectiveCard";

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const info = [
    {
      icon: MapPin,
      title: "Visit Us",
      lines: ["123 Food Street", "Mumbai, 400001"],
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Phone,
      title: "Call Us",
      lines: ["+91 98765 43210", "+91 98765 43211"],
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: Mail,
      title: "Email Us",
      lines: ["hello@spicehouse.com", "orders@spicehouse.com"],
      color: "from-orange-500 to-red-500",
    },
    {
      icon: Clock,
      title: "Open Hours",
      lines: ["Mon-Sun: 10 AM - 11 PM", "Delivery till 10:30 PM"],
      color: "from-purple-500 to-pink-500",
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success("Message sent! We will get back to you soon 🎉");
    setForm({ name: "", email: "", phone: "", message: "" });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* ═══════════ HERO ═══════════ */}
      <section className="py-20 px-6 text-center relative overflow-hidden">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary-200 rounded-full blur-3xl opacity-40" />
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-red-200 rounded-full blur-3xl opacity-30" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10"
        >
          <div className="mb-8 flex justify-center">
            <DepthText
              text="GET IN TOUCH"
              layers={16}
              depth={1.1}
              faceColor="#ea580c"
              depthColor="#9a3412"
              gradientDepth={false}
              hoverPush={0.3}
              float={false}
              tilt={6}
              pointerTracking
              smoothing={0.14}
              perspective={700}
              autoOrbit
              orbitSpeed={0.15}
              fontSize="clamp(1.75rem, 4vw, 3rem)"
              fontWeight={800}
              shadow
              outline={false}
              intro
            />
          </div>

          <h1 className="text-5xl md:text-6xl font-display font-extrabold text-gray-900 mb-4">
            We&apos;d Love to{" "}
            <span className="text-primary-600">
              <TextType
                text="Hear From You"
                typingSpeed={75}
                pauseDuration={3000}
                deletingSpeed={50}
                deleteMode="backspace"
                typeEffect="none"
                mistakes={0}
                cursorStyle="underscore"
                cursorGlide
                showCursor
                cursorColor="currentColor"
                prefixColor="currentColor"
                cursorBlinkDuration={0.5}
                cursorCharacter="_"
                prefix=""
                loop={true}
                startOnVisible
              />
            </span>
          </h1>

          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Questions, feedback, or bulk orders — our team is here to help.
            Reach out any time!
          </p>
        </motion.div>
      </section>

      {/* ═══════════ REFLECTIVE INFO CARDS ═══════════ */}
      <section className="px-6 pb-16 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
          {info.map(({ icon: Icon, title, lines, color }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="flex w-full justify-center"
            >
              <ReflectiveCard
                width={280}
                height={220}
                radius={22}
                theme="light"
                tint="#ffffff"
                metalness={0.85}
                roughness={0.45}
                blurStrength={5}
                shine={1}
                glare={0.4}
                grayscale={0.85}
                warp={0.55}
                warpScale={1}
                bevel={3}
                tiltStrength={10}
                enableTilt
                intro
                className="cursor-pointer"
              >
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                  <div
                    className={`inline-flex rounded-2xl bg-gradient-to-br p-3 shadow-lg ${color}`}
                  >
                    <Icon size={35} className="text-white" />
                  </div>
                  <h3
                    className="text-base font-bold leading-tight"
                    style={{ color: "var(--rc-ink)" }}
                  >
                    {title}
                  </h3>
                  {lines.map((line, j) => (
                    <p
                      key={j}
                      className="text-[13px] leading-snug"
                      style={{ color: "var(--rc-muted)" }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </ReflectiveCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ FORM + MAP ═══════════ */}
      <section className="px-6 pb-24 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl shadow-xl p-8 md:p-10"
          >
            <h2 className="text-3xl font-display font-extrabold mb-2">
              Send us a Message
            </h2>
            <p className="text-gray-500 mb-6">We reply within 24 hours</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Your Name"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  placeholder="Email Address"
                  className="input-field"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  className="input-field"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <textarea
                placeholder="Your message..."
                className="input-field"
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} /> Sending...
                  </>
                ) : (
                  <>
                    <Send size={18} /> Send Message
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-8 pt-8 border-t border-gray-100">
              <p className="text-sm text-gray-500 mb-3">Follow us</p>
              <div className="flex gap-3">
                {[FaInstagram, FaFacebookF, FaTwitter].map((Icon, i) => (
                  <motion.a
                    key={i}
                    href="#"
                    whileHover={{ scale: 1.1, y: -3 }}
                    className="p-3 bg-gray-100 rounded-xl hover:bg-primary-600 hover:text-white transition"
                  >
                    <Icon size={20} />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="rounded-3xl overflow-hidden shadow-xl h-[350px]">
              <iframe
                title="Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.11609823277!2d72.74109995709657!3d19.08219783958221!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="bg-gradient-to-br from-primary-600 to-red-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
              <h3 className="text-2xl font-bold mb-3 relative z-10">
                Need it urgently?
              </h3>
              <p className="text-white/90 mb-5 relative z-10">
                Call us directly for fast support and same-day delivery in your
                area.
              </p>
              <motion.a
                href="tel:+919876543210"
                whileHover={{ scale: 1.03 }}
                className="inline-flex items-center gap-2 bg-white text-primary-600 px-5 py-3 rounded-xl font-bold"
              >
                <Phone size={18} /> +91 98765 43210
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
