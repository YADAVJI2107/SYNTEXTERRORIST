import '../styles/globals.css';
import { useEffect } from 'react';
import { motion } from 'framer-motion';

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    // Add scan line effect
    const scanLine = document.createElement('div');
    scanLine.className = 'scan-line';
    document.body.appendChild(scanLine);

    // Add grid overlay
    const gridOverlay = document.createElement('div');
    gridOverlay.className = 'grid-overlay';
    document.body.appendChild(gridOverlay);

    return () => {
      document.body.removeChild(scanLine);
      document.body.removeChild(gridOverlay);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Component {...pageProps} />
    </motion.div>
  );
}

export default MyApp;