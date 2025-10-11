import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { api } from '@/lib/api';
import { formatRupiah, formatDateShort, getStatusColor, getStatusLabel } from '@/lib/utils';
import StatCard from '@/components/StatCard';
import ProjectDetailModal from '@/components/ProjectDetailModal';
import type { DashboardSummary, Project } from '@/types';

export default function Home() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showProjectDetail, setShowProjectDetail] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [dashboardData, projectsData] = await Promise.all([
        api.getDashboardSummary(),
        api.getProjects()
      ]);
      setSummary(dashboardData);
      setAllProjects(projectsData);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data dashboard');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectClick = (project: Project) => {
    setSelectedProject(project);
    setShowProjectDetail(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600 font-medium">⚠️ {error}</p>
          <button
            onClick={loadDashboard}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Dashboard - ORDERS Internal</title>
        <meta name="description" content="ORDERS Internal Dashboard" />
      </Head>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Ringkasan aktivitas tim ORDERS
            </p>
          </div>
          <button
            onClick={loadDashboard}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Saldo Kas ORDERS"
            value={formatRupiah(summary?.kas_balance || 0)}
            icon="💰"
            subtitle="Total saldo kas"
          />
          <StatCard
            title="Proyek Aktif"
            value={summary?.active_projects || 0}
            icon="📁"
            subtitle="Sedang berjalan"
          />
          <StatCard
            title="Total Pendapatan 2025"
            value={formatRupiah(summary?.total_revenue_ytd || 0)}
            icon="📈"
            subtitle={`Dari ${summary?.total_projects_ytd || 0} proyek`}
          />
          <StatCard
            title="Total Proyek 2025"
            value={summary?.total_projects_ytd || 0}
            icon="🎯"
            subtitle="Tahun ini"
          />
        </div>

        {/* All Projects Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              📋 Semua Proyek ({allProjects.length})
            </h2>
            <a
              href="/projects"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Lihat Semua →
            </a>
          </div>
          {allProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allProjects.slice(0, 6).map((project) => (
                <div
                  key={project.id}
                  onClick={() => handleProjectClick(project)}
                  className="border rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer bg-gray-50 hover:bg-gray-100"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 flex-1">
                      {project.title}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {getStatusLabel(project.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{project.client}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      👥 {project.members?.length || 0} members
                    </span>
                    <span className="font-bold text-primary-600">
                      {formatRupiah(project.value_total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Belum ada proyek
            </p>
          )}
        </div>

        {/* Top Contributors */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            🚀 Top Contributors
          </h2>
          {summary?.top_contributors && summary.top_contributors.length > 0 ? (
            <div className="space-y-3">
              {summary.top_contributors.map((contributor, index) => (
                <div
                  key={contributor.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {contributor.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {contributor.project_count} proyek
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary-600">
                      {formatRupiah(contributor.total_earned)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              Belum ada data kontributor
            </p>
          )}
        </div>

        {/* Recent Payouts */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            💸 Pembagian Hasil Terbaru
          </h2>
          {summary?.recent_payouts && summary.recent_payouts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Proyek
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fee (10%)
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {summary.recent_payouts.map((payout) => (
                    <tr key={payout.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {payout.project.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {payout.project.client}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {formatRupiah(payout.total_amount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 font-medium">
                        {formatRupiah(payout.fee_amount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {formatDateShort(payout.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              Belum ada pembagian hasil
            </p>
          )}
        </div>
      </div>

      {/* Project Detail Modal */}
      {showProjectDetail && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => {
            setShowProjectDetail(false);
            setSelectedProject(null);
          }}
        />
      )}
    </>
  );
}
