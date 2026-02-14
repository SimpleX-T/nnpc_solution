"use client";

import useSWR from "swr";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  isRead: boolean;
  link?: string;
  createdAt: string;
}

interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function useNotifications() {
  const { data, error, isLoading, mutate } = useSWR<NotificationsResponse>(
    "/api/notifications",
    fetcher,
    {
      refreshInterval: 30000, // Poll every 30 seconds
    },
  );

  const markAsRead = async (ids: string[]) => {
    if (!ids.length) return;

    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });

      // Optimistic update
      mutate(
        (currentData) => {
          if (!currentData) return undefined;
          return {
            ...currentData,
            notifications: currentData.notifications.map((n) =>
              ids.includes(n.id) ? { ...n, isRead: true } : n,
            ),
            unreadCount: Math.max(0, currentData.unreadCount - ids.length),
          };
        },
        false, // Do not revalidate immediately
      );
    } catch (error) {
      console.error("Failed to mark notifications as read", error);
    }
  };

  return {
    notifications: data?.notifications || [],
    unreadCount: data?.unreadCount || 0,
    isLoading,
    isError: error,
    markAsRead,
  };
}
