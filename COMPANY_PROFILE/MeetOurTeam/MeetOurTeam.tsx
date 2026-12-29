
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

import styles from "./MeetOurTeam.module.css";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image_url: string;
  is_active: boolean;
  display_order: number;
}

export default function MeetOurTeam() {
  const supabase = useMemo(() => createClient(), []);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH TEAM MEMBERS FROM SUPABASE
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const fetchTeamMembers = async () => {
      try {
        setLoading(true);
        setError("");

        const { data, error } = await supabase
          .from("team_members")
          .select(
            "id, name, role, image_url, is_active, display_order"
          )
          .eq("is_active", true)
          .order("display_order", { ascending: true })
          .order("created_at", { ascending: true });

        if (error) {
          throw error;
        }

        if (!cancelled) {
          setTeamMembers((data ?? []) as TeamMember[]);
        }
      } catch (err) {
        console.error("Gagal mengambil data anggota tim:", err);

        if (!cancelled) {
          setError("Data anggota tim belum dapat dimuat.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchTeamMembers();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  // ========================================
  // RENDER TEAM GROUP
  // ========================================

  const renderTeamGroup = (duplicate = false) => (
    <div
      className={styles.teamMarqueeGroup}
      aria-hidden={duplicate ? true : undefined}
      role={duplicate ? undefined : "list"}
    >
      {teamMembers.map((member, index) => {
        const number = String(
          member.display_order || index + 1
        ).padStart(2, "0");

        return (
          <article
            key={`${duplicate ? "copy" : "main"}-${member.id}`}
            className={styles.teamCard}
            role={duplicate ? undefined : "listitem"}
          >
            <div className={styles.teamPortrait}>
              {member.image_url ? (
                <img
                  src={member.image_url}
                  alt={`${member.name}, ${member.role}`}
                  className={styles.teamPortraitImage}
                  loading="lazy"
                />
              ) : (
                <div
                  className={styles.teamPortraitPlaceholder}
                  aria-hidden="true"
                >
                  <span className={styles.teamPortraitWatermark}>
                    {number}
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
        );
      })}
    </div>
  );

  // ========================================
  // MAIN COMPONENT
  // ========================================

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

      {loading ? (
        <div className={styles.teamLoading}>
          Memuat anggota tim...
        </div>
      ) : error ? (
        <div className={styles.teamError} role="alert">
          {error}
        </div>
      ) : teamMembers.length === 0 ? (
        <div className={styles.teamLoading}>
          Anggota tim belum tersedia.
        </div>
      ) : (
        <div className={styles.teamMarqueeViewport}>
          <div className={styles.teamMarqueeTrack}>
            {renderTeamGroup()}
             {renderTeamGroup(true)}
          </div>
        </div>
      )}
    </section>
  );
}
