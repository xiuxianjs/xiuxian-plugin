import { useState, useEffect } from 'react';
import { getGameUsersStatsAPI, getAssociationsStatsAPI, getRankingsStatsAPI, getTaskStatusAPI } from '@/api/auth';
import { DashboardStats } from '@/types/types';

export const useDashboardCode = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  // 获取统计数据
  const fetchStats = async () => {
    setLoading(true);
    try {
      // 并行获取所有统计数据
      const [userStats, associationStats, rankingStats, taskStats] = await Promise.all([
        getGameUsersStatsAPI(),
        getAssociationsStatsAPI(),
        getRankingsStatsAPI(),
        getTaskStatusAPI()
      ]);

      const dashboardStats: DashboardStats = {
        users: {
          total: userStats.success ? (userStats.data?.total ?? 0) : 0,
          active: userStats.success ? (userStats.data?.total ?? 0) : 0,
          newToday: 0,
          levelDistribution: {}
        },
        associations: {
          total: associationStats.success ? (associationStats.data?.total ?? 0) : 0,
          totalMembers: associationStats.success ? (associationStats.data?.totalMembers ?? 0) : 0,
          totalPower: associationStats.success ? (associationStats.data?.totalPower ?? 0) : 0,
          totalLingshi: associationStats.success ? (associationStats.data?.totalLingshi ?? 0) : 0
        },
        najie: {
          total: 0,
          totalLingshi: 0,
          totalItems: 0,
          categoryStats: {}
        },
        rankings: {
          lastUpdate: rankingStats.success ? (rankingStats.data?.lastUpdate ?? '') : '',
          topAssociations: rankingStats.success ? (rankingStats.data?.topAssociations ?? []) : [],
          topPlayers: rankingStats.success ? (rankingStats.data?.topPlayers ?? []) : []
        },
        system: {
          uptime: '7天 12小时 30分钟',
          lastBackup: new Date().toISOString(),
          activeTasks: taskStats.success ? Object.keys(taskStats.data ?? {}).length : 0
        }
      };

      setStats(dashboardStats);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchStats();
  }, []);

  return {
    loading,
    stats,
    fetchStats
  };
};
