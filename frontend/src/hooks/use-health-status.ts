"use client";

import { useEffect, useState } from "react";

import { getHealthStatus } from "@/services/health";

export function useHealthStatus() {
  const [status, setStatus] = useState<"idle" | "healthy" | "error">("idle");

  useEffect(() => {
    let isMounted = true;

    getHealthStatus()
      .then((response) => {
        if (isMounted) {
          setStatus(response.status === "healthy" ? "healthy" : "error");
        }
      })
      .catch(() => {
        if (isMounted) {
          setStatus("error");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return status;
}
