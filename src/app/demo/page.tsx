"use client";
import { Button } from "@/components/ui/button";
import { useState } from "react";

import * as Sentry from "@sentry/nextjs";
import { useAuth } from "@clerk/nextjs";

export default function Demo() {
  const [loading, setLoading] = useState(false);

  const { userId } = useAuth();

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

  const handleClientError = () => {
    Sentry.logger.info("User attempt to click on client", { userId });
    throw new Error(
      "This is a client-side error something went wrong in the browser",
    );
  };

  const handleAPIError = async () => {
    await fetch("/api/demo/error", { method: "POST" });
  };

  const handleInngestError = async () => {
    await fetch("/api/demo/inngest-error", { method: "POST" });
  };

  return (
    <div className="p-8 space-x-4">
      <Button disabled={loading} variant="outline" onClick={handleBlocking}>
        {loading ? "Loading..." : "Blocking"}
      </Button>
      <Button disabled={loading} variant="outline" onClick={handleBackground}>
        {loading ? "Loading..." : "Background"}
      </Button>

      <Button variant="destructive" onClick={handleClientError}>
        Client Error
      </Button>

      <Button variant="destructive" onClick={handleAPIError}>
        API Error
      </Button>

      <Button variant="destructive" onClick={handleInngestError}>
        Inngest Error
      </Button>
    </div>
  );
}
