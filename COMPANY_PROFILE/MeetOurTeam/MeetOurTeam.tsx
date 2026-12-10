import Image from "next/image";

import styles from "./MeetOurTeam.module.css";

// Isi nama dan jabatan sesuai bagan organisasi.
// Tambahkan foto anggota ke public/images/team/ lalu isi image,
// misalnya: image: "/images/team/team-01.jpg".
const TEAM_MEMBERS = Array.from({ length: 18 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");

  return {
    id: `team-${number}`,
    number,
    name: `Nama Anggota ${number}`,
    role: "Jabatan",
    image: null as string | null,
  };
});

export default function MeetOurTeam() {
  const renderTeamGroup = (duplicate = false) => (
    <div
      className={styles.teamMarqueeGroup}
      aria-hidden={duplicate ? true : undefined}
      role="list"
    >
      {TEAM_MEMBERS.map((member) => (
        <article
          key={`${duplicate ? "copy" : "main"}-${member.id}`}
          className={styles.teamCard}
          role="listitem"
        >
          <div className={styles.teamPortrait}>
            {member.image ? (
              <Image
                src={member.image}
                alt={`${member.name}, ${member.role}`}
                fill
                sizes="(max-width: 767px) 78vw, (max-width: 1200px) 34vw, 310px"
                className={styles.teamPortraitImage}
              />
            ) : (
              <div
                className={styles.teamPortraitPlaceholder}
                aria-hidden="true"
              >
                <span className={styles.teamPortraitWatermark}>
                  {member.number}
                </span>
                <span className={styles.teamPortraitSilhouette} />      
              </div>
            )}

            <div className={styles.teamPortraitShade} />

            <div className={styles.teamCardCopy}>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <section
      id="meet-our-team"
      className={styles.teamSection}
      aria-labelledby="team-heading"
    >
      <header className={styles.teamHeader}>
        

        <h2 id="team-heading" className={styles.teamHeading}>
          Meet Our <em>Team.</em>
        </h2>

        <p className={styles.teamDescription}>
          Orang-orang di balik setiap proses, ide, dan solusi kemasan
          Bungkus Indonesia.
        </p>
      </header>

      <div className={styles.teamMarqueeViewport}>
        <div className={styles.teamMarqueeTrack}>
          {renderTeamGroup()}
          {renderTeamGroup(true)}
        </div>
      </div>
    </section>
  );
}
