import { useEffect, useState, useCallback } from 'react';

export function useParallax(speed: number = 0.5) {
  const [offset, setOffset] = useState(0);

  const handleScroll = useCallback(() => {
    setOffset(window.pageYOffset * speed);
  }, [speed]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return offset;
}

export function useElementParallax(elementRef: React.RefObject<HTMLElement>, speed: number = 0.5) {
  const [offset, setOffset] = useState(0);

  const handleScroll = useCallback(() => {
    if (!elementRef.current) return;
    
    const rect = elementRef.current.getBoundingClientRect();
    const scrollTop = window.pageYOffset;
    const elementTop = rect.top + scrollTop;
    const windowHeight = window.innerHeight;
    
    // Only apply parallax when element is in viewport
    if (rect.bottom >= 0 && rect.top <= windowHeight) {
      const parallaxOffset = (scrollTop - elementTop) * speed;
      setOffset(parallaxOffset);
    }
  }, [speed, elementRef]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial calculation
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return offset;
}

export function useIntersectionParallax(speed: number = 0.5, threshold: number = 0.1) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [offset, setOffset] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const ref = useCallback((node: HTMLElement | null) => {
    setElement(node);
  }, []);

  useEffect(() => {
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [element, threshold]);

  useEffect(() => {
    if (!isVisible) return;

    const handleScroll = () => {
      if (!element) return;
      
      const rect = element.getBoundingClientRect();
      const scrollTop = window.pageYOffset;
      const elementTop = rect.top + scrollTop;
      const parallaxOffset = (scrollTop - elementTop) * speed;
      setOffset(parallaxOffset);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [element, speed, isVisible]);

  return { ref, offset, isVisible };
}