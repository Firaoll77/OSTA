"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// /admin/review is now part of the Applications page (Pending Review tab).
export default function AdminReviewRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin/applications?status=submitted");
  }, [router]);
  return null;
}
