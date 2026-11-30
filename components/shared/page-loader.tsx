"use client";

import { useEffect, useState } from "react";
import { MountainLoader } from "@/components/shared/mountain-loader";
import styles from "./page-loader.module.css";

export function PageLoader({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setLeaving(true);
    }, 2200);

    const removeTimer = window.setTimeout(() => {
      setVisible(false);
    }, 2700);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      {children}

      {visible && (
        <div
          className={`${styles.overlay} ${leaving ? styles.leaving : ""}`}
          aria-hidden={leaving}
        >
          <MountainLoader />
        </div>
      )}
    </>
  );
}