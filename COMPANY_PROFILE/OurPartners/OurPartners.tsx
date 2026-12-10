import Image from "next/image";

import styles from "./OurPartners.module.css";

const PARTNER_LOGOS = Array.from({ length: 10 }, (_, index) => {
  const number = index + 1;

  return {
    id: `partner-${number}`,
    src: `/images/clients/logo${number}.png`,
    alt: `Logo partner ${number}`,
  };
});

export default function OurPartners() {
  const renderLogoGroup = (reverse = false, duplicate = false) => {
    const logos = reverse
      ? [...PARTNER_LOGOS].reverse()
      : PARTNER_LOGOS;

    return (
      <div
        className={styles.partnersMarqueeGroup}
        aria-hidden={duplicate ? true : undefined}
      >
        {logos.map((logo) => (
          <div
            key={`${duplicate ? "copy" : "main"}-${logo.id}`}
            className={styles.partnerLogoItem}
          >
            <Image
              src={logo.src}
              alt={duplicate ? "" : logo.alt}
              fill
              sizes="(max-width: 767px) 150px, (max-width: 1200px) 190px, 230px"
              className={styles.partnerLogoImage}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <section
      id="our-partners"
      className={styles.partnersSection}
      aria-labelledby="partners-heading"
    >
      <header className={styles.partnersHeader}>

        <h2 id="partners-heading" className={styles.partnersHeading}>
          Our <em>Partners.</em>
        </h2>

        <p className={styles.partnersDescription}>
          Terima kasih kepada para brand dan mitra yang telah mempercayakan
          kebutuhan kemasannya kepada Bungkus Indonesia.
        </p>
      </header>

      <div className={styles.partnersMarqueeStack}>
        <div
          className={styles.partnersMarqueeViewport}
          role="group"
          aria-label="Logo partner bergerak ke kiri"
        >
          <div className={`${styles.partnersMarqueeTrack} ${styles.partnersTrackLeft}`}>
            {renderLogoGroup()}
            {renderLogoGroup(false, true)}
          </div>
        </div>

        <div
          className={styles.partnersMarqueeViewport}
          role="group"
          aria-label="Logo partner bergerak ke kanan"
        >
          <div className={`${styles.partnersMarqueeTrack} ${styles.partnersTrackRight}`}>
            {renderLogoGroup(true)}
            {renderLogoGroup(true, true)}
          </div>
        </div>
      </div>
    </section>
  );
}
