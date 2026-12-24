import { motion, useReducedMotion } from "motion/react";
// Adapté de https://github.com/uiverse-io/galaxy/blob/main/loaders/AHMED-MIT_cold-ape-73.html
// Uiverse.io / AHMED-MIT · MIT · public/uiverse-LICENSE.txt
export function Loader() {
  const reduce = useReducedMotion();
  return (
    <div
      className="glowLoader"
      role="status"
      aria-label="Chargement de Miraglow"
    >
      <strong>M</strong>
      {[0, 1].map((i) => (
        <motion.i
          key={i}
          initial={{ rotate: i * 180 }}
          animate={{ rotate: i * 180 + (reduce ? 0 : 360) }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  );
}
