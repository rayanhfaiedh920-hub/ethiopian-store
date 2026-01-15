"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProductUploader from "@/components/ProductUploader";
import { User } from "@supabase/supabase-js";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user || data.user.email !== "rayanhfaiedh920@gmail.com") {
        router.push("/admin-portal");
      } else {
        setUser(data.user);
      }
    };
    checkUser();
  }, [router, supabase.auth]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/admin-portal");
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container p-4 mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={handleSignOut}
          className="px-4 py-2 font-bold text-white bg-red-500 rounded hover:bg-red-700"
        >
          Sign Out
        </button>
      </div>
      <p className="mt-4">Welcome, {user.email}!</p>
      <ProductUploader />
    </div>
  );
}
