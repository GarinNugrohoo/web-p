import { useEffect, useState, useRef, useCallback } from "react";
import { supabase } from "../../../../lib/supabase";
import type { RealtimeStatus } from "../types";

interface UseRealtimeProps {
  onRefresh: () => Promise<void>;
  isManualRefresh: boolean;
  onShowStatus?: (
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

export const useRealtime = ({
  onRefresh,
  isManualRefresh,
  onShowStatus,
}: UseRealtimeProps) => {
  const [supabaseEnabled, setSupabaseEnabled] = useState(false);
  const [realtimeStatus, setRealtimeStatus] =
    useState<RealtimeStatus>("checking");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const channelRef = useRef<any>(null);
  const isSubscribedRef = useRef(false);

  useEffect(() => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey && supabase) {
      setSupabaseEnabled(true);
      testDirectQuery();
    } else {
      setSupabaseEnabled(false);
      setRealtimeStatus("disabled");
    }
  }, []);

  const testDirectQuery = useCallback(async () => {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from("Participants")
        .select("*", { count: "exact", head: true });

      if (error) {
        setErrorMessage(`Query error: ${error.message}`);
        setRealtimeStatus("error");
        return;
      }

      setupRealtimeSubscription();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setErrorMessage(`Connection error: ${message}`);
      setRealtimeStatus("error");
    }
  }, []);

  const setupRealtimeSubscription = useCallback(() => {
    if (!supabase) return;

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channel = supabase.channel("participants-changes");

    channel.on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "Participants",
      },
      (payload) => {
        if (!isManualRefresh && isSubscribedRef.current) {
          onRefresh();
          if (onShowStatus) {
            const action = payload.eventType.toLowerCase();
            onShowStatus(`Data berhasil di-${action} (Realtime)`, "info");
          }
        }
      },
    );

    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        isSubscribedRef.current = true;
        setRealtimeStatus("active");
        setErrorMessage(null);
        if (onShowStatus) {
          onShowStatus("Realtime connected", "success");
        }
      } else if (status === "CHANNEL_ERROR") {
        setRealtimeStatus("error");
        setErrorMessage("Channel error - realtime cannot connect");
        if (onShowStatus) {
          onShowStatus("Realtime connection failed", "warning");
        }
      } else if (status === "CLOSED") {
        isSubscribedRef.current = false;
      }
    });

    channelRef.current = channel;
  }, [isManualRefresh, onRefresh, onShowStatus]);

  useEffect(() => {
    return () => {
      if (channelRef.current && supabase) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      isSubscribedRef.current = false;
    };
  }, []);

  return {
    supabaseEnabled,
    realtimeStatus,
    errorMessage,
    isRealtimeActive: realtimeStatus === "active",
  };
};
