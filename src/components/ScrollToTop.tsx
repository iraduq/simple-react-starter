import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollInstantToTop } from "./delight/SmoothScrollProvider";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    scrollInstantToTop();
  }, [pathname]);

  return null;
}
