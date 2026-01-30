import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const Preloader: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 800); // Allow exit animation to finish
    }, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background-light"
        >
          <div className="relative flex flex-col items-center">
             <motion.div 
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               transition={{ duration: 0.5 }}
               className="mb-8"
             >
                <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center relative overflow-hidden">
                    <motion.span 
                        initial={{ y: 50 }}
                        animate={{ y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
                        className="material-symbols-outlined text-6xl text-primary"
                    >
                        smart_toy
                    </motion.span>
                </div>
             </motion.div>

             <div className="overflow-hidden h-12">
                <motion.h1
                    initial={{ y: 50 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4, type: "spring" }}
                    className="text-3xl font-bold text-corporate-blue tracking-tight"
                >
                    Inwe <span className="text-primary">未来</span>
                </motion.h1>
             </div>
             
             <motion.div 
                initial={{ width: 0 }}
                animate={{ width: 200 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="h-1 bg-primary mt-4 rounded-full"
             />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};