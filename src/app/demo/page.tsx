"use client";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Demo() {
  const [loading, setLoading] = useState(false);

  const handleBlocking = async () => {
    setLoading(true);
    const response = await fetch("/api/demo/blocking", { method: "POST" });
    console.log(await response.json());
    setLoading(false);
  };

  const handleBackground = async () => {
    setLoading(true);
    const response = await fetch("/api/demo/background", { method: "POST" });
    console.log(await response.json());
    setLoading(false);
  };

  return (
    <div className="p-8 space-x-4">
      <Button disabled={loading} variant="outline" onClick={handleBlocking}>
        {loading ? "Loading..." : "Blocking"}
      </Button>
      <Button disabled={loading} variant="outline" onClick={handleBackground}>
        {loading ? "Loading..." : "Background"}
      </Button>
    </div>
  );
}
