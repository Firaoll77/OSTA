'use client';

import { useEffect } from 'react';

export default function ClientLayout() {
  useEffect(() => {
    // This will run on the client side after the component mounts
    const hideNextLogo = () => {
      const nextLogo = document.querySelector('a[title*="Next.js"], div[class*="NextLogo"]') as HTMLElement | null;
      if (nextLogo && 'style' in nextLogo) {
        nextLogo.style.display = 'none';
      }
      
      // Also try to find and hide any dev overlay
      const devOverlay = document.querySelector('div[class*="dev-overlay"], div[class*="nextjs-toast-errors"]') as HTMLElement | null;
      if (devOverlay && 'style' in devOverlay) {
        devOverlay.style.display = 'none';
      }
    };

    // Run immediately and set up a mutation observer to catch dynamic additions
    hideNextLogo();
    
    const observer = new MutationObserver(hideNextLogo);
    observer.observe(document.body, { childList: true, subtree: true });
    
    // Clean up the observer when the component unmounts
    return () => {
      observer.disconnect();
    };
  }, []);

  return null; // This component doesn't render anything
}
