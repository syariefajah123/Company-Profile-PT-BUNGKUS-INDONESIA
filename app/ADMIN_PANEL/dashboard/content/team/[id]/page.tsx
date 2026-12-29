"use client";

import { useParams } from "next/navigation";

import TeamForm from "../TeamForm";

export default function EditTeamMemberPage() {
  const params = useParams<{ id: string }>();

  const memberId = params.id;

  return (
    <TeamForm
      key={memberId}
      memberId={memberId}
    />
  );
}