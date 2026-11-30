"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import styles from "./mountain-loader.module.css";

export function MountainLoader() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const context = gsap.context(() => {
      gsap.to(".loader-cloud-one", {
        x: 65,
        duration: 18,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".loader-cloud-two", {
        x: -55,
        duration: 23,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".loader-back-mountain", {
        y: 9,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".loader-front-mountain", {
        y: -5,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".loader-glow", {
        opacity: 0.75,
        scale: 1.12,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".loader-star", {
        opacity: 0.2,
        duration: 1.8,
        stagger: {
          each: 0.35,
          repeat: -1,
          yoyo: true,
        },
        ease: "sine.inOut",
      });

      gsap.fromTo(
        ".loader-route",
        { strokeDashoffset: 420 },
        {
          strokeDashoffset: 0,
          duration: 3.5,
          repeat: -1,
          ease: "none",
        },
      );

      gsap.fromTo(
        ".loader-content",
        { y: 18, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.1,
          ease: "power3.out",
        },
      );
    }, scene);

    return () => context.revert();
  }, []);

  return (
    <main
      ref={sceneRef}
      className={styles.screen}
      role="status"
      aria-live="polite"
      aria-label="Safarnama Tours is loading"
    >
      <div className={styles.skyGlow} />

      <div className={styles.scene}>
        <svg
          className={styles.landscape}
          viewBox="0 0 1440 760"
          preserveAspectRatio="xMidYMax slice"
          role="presentation"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mountainSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#002358" />
              <stop offset="58%" stopColor="#04439A" />
              <stop offset="100%" stopColor="#578398" />
            </linearGradient>

            <radialGradient id="mountainGlow">
              <stop offset="0%" stopColor="#B6AA4E" stopOpacity=".5" />
              <stop offset="100%" stopColor="#B6AA4E" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="backPeak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8BA6C0" />
              <stop offset="100%" stopColor="#576277" />
            </linearGradient>

            <linearGradient id="middlePeak" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#576277" />
              <stop offset="100%" stopColor="#0B1E38" />
            </linearGradient>

            <linearGradient id="frontPeak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#04439A" />
              <stop offset="100%" stopColor="#002358" />
            </linearGradient>
          </defs>

          <rect width="1440" height="760" fill="url(#mountainSky)" />

          <circle className="loader-glow" cx="1060" cy="250" r="250" fill="url(#mountainGlow)" />

          <circle cx="1060" cy="250" r="43" fill="#F9FDFD" opacity=".88" />
          <circle cx="1076" cy="238" r="43" fill="#04439A" opacity=".65" />

          <g fill="#F9FDFD">
            <circle className="loader-star" cx="190" cy="135" r="2.5" />
            <circle className="loader-star" cx="360" cy="220" r="2" />
            <circle className="loader-star" cx="570" cy="105" r="2.5" />
            <circle className="loader-star" cx="760" cy="175" r="2" />
            <circle className="loader-star" cx="1210" cy="110" r="2.5" />
            <circle className="loader-star" cx="1340" cy="265" r="2" />
            <circle className="loader-star" cx="880" cy="75" r="2" />
          </g>

          <g className="loader-cloud-one" fill="#F9FDFD" opacity=".13">
            <ellipse cx="310" cy="290" rx="100" ry="19" />
            <ellipse cx="360" cy="280" rx="72" ry="25" />
            <ellipse cx="255" cy="282" rx="60" ry="17" />
          </g>

          <g className="loader-cloud-two" fill="#F9FDFD" opacity=".16">
            <ellipse cx="1100" cy="390" rx="120" ry="18" />
            <ellipse cx="1150" cy="378" rx="70" ry="24" />
            <ellipse cx="1030" cy="382" rx="70" ry="17" />
          </g>

          <g className="loader-back-mountain">
            <path
              d="M0 570 L190 330 L280 430 L440 230 L610 460 L770 280 L940 490 L1100 300 L1300 480 L1440 350 L1440 760 L0 760Z"
              fill="url(#backPeak)"
              opacity=".76"
            />
            <path
              d="M440 230 L400 340 L440 320 L475 355 L510 322 L540 365 L610 460 L440 230Z"
              fill="#F9FDFD"
              opacity=".72"
            />
            <path
              d="M770 280 L730 370 L770 350 L805 385 L840 350 L870 390 L940 490 L770 280Z"
              fill="#F9FDFD"
              opacity=".55"
            />
          </g>

          <path
            d="M0 610 L170 455 L300 555 L510 360 L700 575 L890 400 L1080 570 L1250 425 L1440 590 L1440 760 L0 760Z"
            fill="url(#middlePeak)"
          />

          <g className="loader-front-mountain">
            <path
              d="M0 680 L230 510 L390 630 L640 440 L850 660 L1090 465 L1270 610 L1440 520 L1440 760 L0 760Z"
              fill="url(#frontPeak)"
            />
            <path
              d="M640 440 L595 535 L640 510 L675 545 L715 510 L750 550 L850 660 L640 440Z"
              fill="#F9FDFD"
              opacity=".55"
            />
            <path
              d="M1090 465 L1050 550 L1090 530 L1125 560 L1160 530 L1190 570 L1270 610 L1090 465Z"
              fill="#F9FDFD"
              opacity=".4"
            />
          </g>

          <path
            className="loader-route"
            d="M0 710 C250 650 350 740 570 680 S930 660 1100 700 S1320 720 1440 650"
            fill="none"
            stroke="#B6AA4E"
            strokeWidth="2"
            strokeDasharray="8 12"
            strokeLinecap="round"
            opacity=".9"
          />
        </svg>
      </div>

      <div className={`${styles.content} loader-content`}>
        <div className={styles.brandMark}>
          <span className={styles.brandIcon}>S</span>
        </div>

        <p className={styles.brandName}>SAFARNAMA</p>
        <span className={styles.brandSubtitle}>TOURS</span>

        <div className={styles.loadingLine}>
          <span />
        </div>

        <p className={styles.loadingText}>Preparing your journey</p>
        <p className={styles.tagline}>THE HOME OF HOSPITALITY</p>
      </div>

      <div className={styles.bottomNote}>
        <span>DISCOVER</span>
        <span className={styles.noteDot} />
        <span>EXPLORE</span>
        <span className={styles.noteDot} />
        <span>EXPERIENCE</span>
      </div>
    </main>
  );
}