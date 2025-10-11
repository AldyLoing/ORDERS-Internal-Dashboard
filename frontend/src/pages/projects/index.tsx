import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatRupiah, formatDateShort, getStatusColor, getStatusLabel } from '@/lib/utils';
import ProjectModal from '@/components/ProjectModal';
import type { Project } from '@/types';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, [filter]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await api.getProjects(filter ? { status: filter } : undefined);
      setProjects(data);
    } catch (err) {
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = () => {
    setSelectedProject(null);
    setShowModal(true);
  };

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setShowModal(true);
  };

  const handleDeleteProject = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus proyek ini?')) return;
    
    try {
      await api.deleteProject(id);
      loadProjects();
    } catch (err) {
      console.error('Error deleting project:', err);
      alert('Gagal menghapus proyek');
    }
  };

  const handleModalSuccess = () => {
    loadProjects();
  };

  return (
    <>
      <Head>
        <title>Proyek - ORDERS Internal</title>
      </Head>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Proyek</h1>
            <p className="mt-1 text-sm text-gray-500">
              Kelola semua proyek ORDERS
            </p>
          </div>
          <button 
            onClick={handleAddProject}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            ➕ Tambah Proyek
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {['', 'draft', 'running', 'done'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              {status === '' ? 'Semua' : getStatusLabel(status)}
            </button>
          ))}
        </div>

        {/* Projects List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-500">Tidak ada proyek ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    {project.title}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                      project.status
                    )}`}
                  >
                    {getStatusLabel(project.status)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Klien:</span> {project.client}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Nilai:</span>{' '}
                  {formatRupiah(project.value_total)}
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  <span className="font-medium">Tim:</span>{' '}
                  {project.members.length} orang
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditProject(project)}
                    className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 text-sm"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 text-sm"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <ProjectModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleModalSuccess}
        project={selectedProject}
      />
    </>
  );
}
