import React, { useState, useEffect } from 'react';
import { ArrowUp01Icon } from 'hugeicons-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FloatingScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          transition={{ duration: 0.2 }}
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-40 p-2.5 sm:p-3 rounded-full bg-emerald-600 dark:bg-emerald-500 text-white shadow-xl hover:bg-emerald-700 dark:hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all cursor-pointer border border-emerald-400/30"
        >
          <ArrowUp01Icon size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
