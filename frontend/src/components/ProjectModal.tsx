import React, { useState, useEffect, useMemo } from 'react';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/utils';
import type { Project, Member } from '@/types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  project?: Project | null;
}

const KAS_ORDERS_FEE = 0.10; // 10% untuk Kas ORDERS

export default function ProjectModal({ isOpen, onClose, onSuccess, project }: ProjectModalProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    client: '',
    value_total: '',
    status: 'draft' as 'draft' | 'running' | 'done' | 'cancelled',
    deadline: '',
    period: '',
    notes: '',
    team_members: [] as Array<{ member_id: number; role: string; weight: number }>,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Perhitungan otomatis pembagian hasil
  const calculations = useMemo(() => {
    const projectValue = parseInt(formData.value_total) || 0;
    const kasOrdersAmount = projectValue * KAS_ORDERS_FEE;
    const netAmount = projectValue - kasOrdersAmount;
    
    const totalWeight = formData.team_members.reduce((sum, tm) => sum + tm.weight, 0);
    
    const distributions = formData.team_members.map(tm => {
      const percentage = totalWeight > 0 ? (tm.weight / totalWeight) * 100 : 0;
      const amount = totalWeight > 0 ? (tm.weight / totalWeight) * netAmount : 0;
      const member = members.find(m => m.id === tm.member_id);
      
      return {
        member_id: tm.member_id,
        member_name: member?.name || '',
        role: tm.role,
        weight: tm.weight,
        percentage: percentage,
        amount: amount,
      };
    });

    return {
      projectValue,
      kasOrdersAmount,
      kasOrdersPercentage: KAS_ORDERS_FEE * 100,
      netAmount,
      totalWeight,
      distributions,
    };
  }, [formData.value_total, formData.team_members, members]);

  useEffect(() => {
    if (isOpen) {
      loadMembers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        client: project.client,
        value_total: project.value_total.toString(),
        status: project.status as any,
        deadline: project.deadline || '',
        period: project.period || '',
        notes: project.notes || '',
        team_members: project.members?.map(m => ({
          member_id: m.member.id,
          role: m.role,
          weight: m.weight
        })) || [],
      });
    } else {
      setFormData({
        title: '',
        client: '',
        value_total: '',
        status: 'draft',
        deadline: '',
        period: '',
        notes: '',
        team_members: [],
      });
    }
    setError('');
  }, [project, isOpen]);

  const loadMembers = async () => {
    try {
      const data = await api.getMembers();
      setMembers(data);
    } catch (err) {
      console.error('Error loading members:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title || !formData.client || !formData.value_total) {
      setError('❌ Mohon isi semua field yang wajib (*):\n- Judul Proyek\n- Klien\n- Nilai Proyek');
      return;
    }

    if (formData.team_members.length === 0) {
      setError('❌ WAJIB: Mohon tambahkan minimal 1 anggota tim!\n\nScroll ke bawah dan klik tombol "+ Tambah Anggota" untuk menambahkan anggota tim.');
      // Scroll to team members section
      setTimeout(() => {
        const teamSection = document.querySelector('[data-section="team-members"]');
        teamSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    // Validate team members have role
    const emptyRoles = formData.team_members.filter(tm => !tm.role || tm.role.trim() === '');
    if (emptyRoles.length > 0) {
      setError('❌ Semua anggota tim harus memiliki Peran/Role!\n\nMohon isi kolom "Peran" untuk semua anggota tim.');
      setTimeout(() => {
        const teamSection = document.querySelector('[data-section="team-members"]');
        teamSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    // Validate weight > 0
    const invalidWeight = formData.team_members.filter(tm => tm.weight <= 0);
    if (invalidWeight.length > 0) {
      setError('❌ Bobot anggota tim harus lebih dari 0!\n\nMohon isi kolom "Bobot" dengan angka positif.');
      return;
    }

    // Check if status is changing to 'done'
    const isMarkingAsDone = !project || (project.status !== 'done' && formData.status === 'done');
    
    if (isMarkingAsDone && formData.status === 'done') {
      const confirmed = window.confirm(
        `Apakah Anda yakin menandai proyek ini sebagai SELESAI?\n\n` +
        `Sistem akan otomatis:\n` +
        `✓ Generate pembagian hasil (payout)\n` +
        `✓ Menambah ${calculations.kasOrdersPercentage}% (${formatRupiah(calculations.kasOrdersAmount)}) ke Kas ORDERS\n` +
        `✓ Mendistribusikan ${formatRupiah(calculations.netAmount)} ke ${formData.team_members.length} anggota tim`
      );
      
      if (!confirmed) {
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      // Prepare data for API - rename team_members to members
      const submitData: any = {
        title: formData.title,
        client: formData.client,
        value_total: parseInt(formData.value_total) || 0,
        status: formData.status,
        deadline: formData.deadline || undefined,
        period: formData.period,
        notes: formData.notes,
        members: formData.team_members, // Backend expects 'members' not 'team_members'
      };

      console.log('Submitting project data:', submitData);

      if (project) {
        await api.updateProject(project.id, submitData);
        
        // Show success message if marked as done
        if (isMarkingAsDone && formData.status === 'done') {
          alert(
            '✅ Proyek berhasil diselesaikan!\n\n' +
            'Pembagian hasil telah dibuat secara otomatis.\n' +
            'Periksa halaman Finance untuk melihat transaksi masuk ke Kas ORDERS.'
          );
        }
      } else {
        await api.createProject(submitData);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error submitting project:', err);
      console.error('Error response:', err.response?.data);
      
      // Parse error message from backend
      let errorMessage = 'Terjadi kesalahan';
      
      if (err.response?.data) {
        const data = err.response.data;
        
        // Check for specific field errors
        if (data.members) {
          if (Array.isArray(data.members)) {
            errorMessage = `❌ Error pada Anggota Tim:\n${data.members.join('\n')}`;
          } else if (typeof data.members === 'object') {
            const memberErrors = Object.entries(data.members).map(([key, value]) => {
              if (Array.isArray(value)) {
                return `${key}: ${value.join(', ')}`;
              }
              return `${key}: ${value}`;
            });
            errorMessage = `❌ Error pada Anggota Tim:\n${memberErrors.join('\n')}`;
          } else {
            errorMessage = `❌ Error Anggota Tim: ${data.members}`;
          }
        } else if (data.detail) {
          errorMessage = `❌ ${data.detail}`;
        } else if (data.message) {
          errorMessage = `❌ ${data.message}`;
        } else if (data.error) {
          errorMessage = `❌ ${data.error}`;
        } else {
          // Try to format all errors
          const allErrors = Object.entries(data).map(([key, value]) => {
            if (Array.isArray(value)) {
              return `${key}: ${value.join(', ')}`;
            }
            return `${key}: ${value}`;
          });
          if (allErrors.length > 0) {
            errorMessage = `❌ Error:\n${allErrors.join('\n')}`;
          }
        }
      } else if (err.message) {
        errorMessage = `❌ ${err.message}`;
      }
      
      console.log('Final error message:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const addTeamMember = () => {
    if (members.length === 0) return;
    setFormData(prev => ({
      ...prev,
      team_members: [...prev.team_members, {
        member_id: members[0].id,
        role: '',
        weight: 1.0
      }]
    }));
  };

  const removeTeamMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      team_members: prev.team_members.filter((_, i) => i !== index)
    }));
  };

  const updateTeamMember = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      team_members: prev.team_members.map((tm, i) => 
        i === index ? { ...tm, [field]: value } : tm
      )
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full my-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {project ? 'Edit Proyek' : 'Tambah Proyek Baru'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="bg-red-50 border-2 border-red-400 text-red-800 px-4 py-3 rounded-lg shadow-md">
              <div className="flex items-start gap-2">
                <span className="text-2xl">⚠️</span>
                <div className="flex-1">
                  <p className="font-bold text-lg mb-1">Terjadi Kesalahan!</p>
                  <p className="whitespace-pre-line">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Judul Proyek *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Nama proyek"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Klien *
              </label>
              <input
                type="text"
                required
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Nama klien"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nilai Proyek (Rp) *
              </label>
              <input
                type="number"
                required
                value={formData.value_total}
                onChange={(e) => setFormData({ ...formData, value_total: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                required
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="draft">Draft</option>
                <option value="running">Berjalan</option>
                <option value="done">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deadline
              </label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Periode (Optional)
              </label>
              <input
                type="text"
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Q1 2025"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catatan
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Catatan tambahan"
              />
            </div>
          </div>

          {/* Team Members */}
          <div className="border-t pt-4" data-section="team-members">
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-gray-700">
                ⭐ Anggota Tim & Pembagian Hasil *
              </label>
              <button
                type="button"
                onClick={addTeamMember}
                disabled={members.length === 0}
                className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200 disabled:opacity-50 font-medium"
              >
                ➕ Tambah Anggota
              </button>
            </div>
            
            {members.length === 0 && (
              <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4 mb-4">
                <p className="text-red-800 font-bold text-center">
                  🚫 Tidak ada data anggota! Buat member terlebih dahulu di menu "Anggota"
                </p>
              </div>
            )}
            
            {members.length > 0 && formData.team_members.length === 0 && (
              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 mb-4 animate-pulse">
                <p className="text-yellow-800 font-bold text-center text-lg">
                  👇 Belum ada anggota tim! Klik tombol "➕ Tambah Anggota" di atas 👆
                </p>
              </div>
            )}

            {/* Info Kas ORDERS */}
            <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                💡 <strong>Kas ORDERS:</strong> {calculations.kasOrdersPercentage}% ({formatRupiah(calculations.kasOrdersAmount)}) dari total nilai proyek akan otomatis masuk ke Kas ORDERS.
              </p>
              <p className="text-sm text-yellow-800 mt-1">
                <strong>Sisa untuk dibagi:</strong> {formatRupiah(calculations.netAmount)}
              </p>
            </div>

            <div className="space-y-3">
              {formData.team_members.map((tm, index) => {
                const dist = calculations.distributions[index];
                return (
                  <div key={index} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                    <div className="grid grid-cols-12 gap-2 items-start">
                      {/* Member Selection */}
                      <div className="col-span-4">
                        <label className="block text-xs text-gray-600 mb-1">Anggota</label>
                        <select
                          value={tm.member_id}
                          onChange={(e) => updateTeamMember(index, 'member_id', parseInt(e.target.value))}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-primary-500"
                        >
                          {members.map(member => (
                            <option key={member.id} value={member.id}>{member.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Role */}
                      <div className="col-span-3">
                        <label className="block text-xs text-gray-600 mb-1">Peran</label>
                        <input
                          type="text"
                          placeholder="e.g., Developer"
                          value={tm.role}
                          onChange={(e) => updateTeamMember(index, 'role', e.target.value)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      {/* Weight/Bobot */}
                      <div className="col-span-2">
                        <label className="block text-xs text-gray-600 mb-1">Bobot</label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          placeholder="1.0"
                          value={tm.weight || ''}
                          onChange={(e) => updateTeamMember(index, 'weight', parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      {/* Percentage Display */}
                      <div className="col-span-2">
                        <label className="block text-xs text-gray-600 mb-1">%</label>
                        <div className="px-2 py-1.5 bg-blue-50 border border-blue-200 rounded text-sm font-medium text-blue-700 text-center">
                          {dist?.percentage.toFixed(1)}%
                        </div>
                      </div>

                      {/* Delete Button */}
                      <div className="col-span-1 flex items-end">
                        <button
                          type="button"
                          onClick={() => removeTeamMember(index)}
                          className="w-full px-2 py-1.5 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                          title="Hapus"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    {/* Amount Display */}
                    {dist && calculations.projectValue > 0 && (
                      <div className="mt-2 pt-2 border-t border-gray-300">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-600">Jumlah yang diterima:</span>
                          <span className="text-sm font-bold text-green-600">
                            {formatRupiah(dist.amount)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {formData.team_members.length === 0 && (
                <p className="text-sm text-gray-500 italic text-center py-4">
                  Belum ada anggota tim. Klik "Tambah Anggota" untuk menambahkan.
                </p>
              )}
            </div>

            {/* Summary */}
            {formData.team_members.length > 0 && calculations.projectValue > 0 && (
              <div className="mt-4 p-4 bg-primary-50 border border-primary-200 rounded-lg">
                <h4 className="font-bold text-primary-900 mb-2">📊 Ringkasan Pembagian</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Total Nilai Proyek:</span>
                    <span className="font-bold">{formatRupiah(calculations.projectValue)}</span>
                  </div>
                  <div className="flex justify-between text-yellow-700">
                    <span>Kas ORDERS ({calculations.kasOrdersPercentage}%):</span>
                    <span className="font-bold">- {formatRupiah(calculations.kasOrdersAmount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-primary-300 pt-1">
                    <span className="text-gray-700">Total untuk Anggota:</span>
                    <span className="font-bold">{formatRupiah(calculations.netAmount)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Total Bobot:</span>
                    <span>{calculations.totalWeight.toFixed(1)}</span>
                  </div>
                </div>

                {calculations.distributions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-primary-300">
                    <p className="text-xs font-medium text-primary-900 mb-2">Pembagian per Anggota:</p>
                    <div className="space-y-1">
                      {calculations.distributions.map((dist, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-gray-700">
                            {dist.member_name} ({dist.percentage.toFixed(1)}%):
                          </span>
                          <span className="font-medium text-green-600">
                            {formatRupiah(dist.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : project ? 'Update' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
