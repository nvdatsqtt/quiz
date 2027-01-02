"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const PointsContext = createContext();

/**
 * Provider quản lý tổng xu tích lũy thực của người dùng đang đăng nhập.
 * Dữ liệu được đồng bộ trực tiếp từ bảng quiz_history (SUM(score)) trên máy chủ
 * thay vì dùng chung với điểm tạm của lượt làm bài hiện tại.
 */
export const PointsProvider = ({ children }) => {
  const { user } = useAuth();
  const [points, setPoints] = useState(0);
  const [loadingPoints, setLoadingPoints] = useState(false);

  const refreshPoints = useCallback(async () => {
    const username = user?.username?.trim();
    if (!username) {
      setPoints(0);
      return 0;
    }
    setLoadingPoints(true);
    try {
      const params = new URLSearchParams({
        summary: "1",
        viewer: username,
      });
      const res = await fetch(`/api/history?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = await res.json();
      const total = Number(data?.totalPoints ?? 0);
      const safeTotal = Number.isFinite(total) ? Math.max(0, Math.round(total)) : 0;
      setPoints(safeTotal);
      return safeTotal;
    } catch (error) {
      console.error("[PointsContext Error]: Không thể đồng bộ tổng xu:", error);
      return null;
    } finally {
      setLoadingPoints(false);
    }
  }, [user?.username]);

  // Tự động tải tổng xu khi đăng nhập, tải lại trang hoặc chuyển tài khoản.
  useEffect(() => {
    if (!user?.username) {
      setPoints(0);
      return;
    }
    refreshPoints();
  }, [user?.username, refreshPoints]);

  return (
    <PointsContext.Provider value={{ points, setPoints, refreshPoints, loadingPoints }}>
      {children}
    </PointsContext.Provider>
  );
};

export const usePoints = () => {
  return useContext(PointsContext);
};
