import { motion } from "framer-motion";
import DepthText from "./DepthText";
import TextType from "./TextType";

const ContactHero = () => {
  return (
    <section className="py-20 px-6 text-center relative overflow-hidden">
      <div className="absolute top-10 left-10 w-64 h-64 bg-primary-200 rounded-full blur-3xl opacity-40" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-red-200 rounded-full blur-3xl opacity-30" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10"
      >
        {/* ─── DepthText badge replacing the plain label ─── */}
        <div className="mb-2 flex justify-center">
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
            fontSize="clamp(0.8rem, 1.6vw, 1.05rem)"
            fontWeight={800}
            shadow
            outline={false}
            intro
          />
        </div>

        {/* ─── Heading with TextType on the highlight ─── */}
        <h1 className="text-5xl md:text-6xl font-display font-extrabold text-gray-900 mb-4">
          We&apos;d Love to{" "}
          <span className="text-primary-600">
            <TextType
              text="Hear From You"
              typingSpeed={75}
              pauseDuration={1500}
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
              loop={false}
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
  );
};

export default ContactHero;