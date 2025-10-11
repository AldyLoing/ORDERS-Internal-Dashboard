import React from 'react';
import type { Project } from '@/types';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
  if (!project) return null;

  // Calculate payout distribution
  const kasOrdersFee = project.value_total * 0.10;
  const netAmount = project.value_total - kasOrdersFee;
  const totalWeight = project.members.reduce((sum, m) => sum + m.weight, 0);

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      planning: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Planning' },
      in_progress: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'In Progress' },
      review: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Review' },
      done: { bg: 'bg-green-100', text: 'text-green-800', label: 'Done' },
    };
    const badge = badges[status] || badges.planning;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h2>
              <p className="text-gray-600">Client: {project.client}</p>
              {project.period && (
                <p className="text-sm text-gray-500 mt-1">Period: {project.period}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          <div className="flex items-center gap-4">
            {getStatusBadge(project.status)}
            <span className="text-sm text-gray-500">
              Created: {new Date(project.created_at).toLocaleDateString('id-ID')}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Description */}
          {project.description && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600">{project.description}</p>
            </div>
          )}

          {/* Financial Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Financial Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Project Value:</span>
                <span className="font-semibold text-gray-900">{formatCurrency(project.value_total)}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Kas ORDERS Fee (10%):</span>
                <span className="font-semibold">-{formatCurrency(kasOrdersFee)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-medium text-gray-900">Net Amount for Team:</span>
                <span className="font-bold text-green-600">{formatCurrency(netAmount)}</span>
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Team Members ({project.members.length})
            </h3>
            <div className="space-y-3">
              {project.members.map((teamMember) => {
                const percentage = totalWeight > 0 ? (teamMember.weight / totalWeight) * 100 : 0;
                const memberAmount = (netAmount * teamMember.weight) / totalWeight;
                const avatarUrl = teamMember.member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teamMember.member.name)}&background=random`;
                const memberEmail = teamMember.member.email || '';

                return (
                  <div
                    key={teamMember.id}
                    className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={avatarUrl}
                        alt={teamMember.member.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <h4 className="font-semibold text-gray-900">{teamMember.member.name}</h4>
                        <p className="text-sm text-gray-600">{memberEmail}</p>
                        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded mt-1">
                          {teamMember.role}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Weight: {teamMember.weight}</div>
                      <div className="text-sm font-medium text-gray-700">{percentage.toFixed(1)}%</div>
                      <div className="font-bold text-green-600">{formatCurrency(memberAmount)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payout Status */}
          {project.status === 'done' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-green-800 font-medium">
                  Project completed! Payout has been automatically generated.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-6 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailModal;
