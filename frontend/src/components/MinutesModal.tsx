import { useState, useEffect } from 'react';
import { Event, Minutes, CreateMinutesData, Member } from '@/types';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface MinutesModalProps {
  event: Event;
  members: Member[];
  onClose: () => void;
  onSave: () => void;
}

export default function MinutesModal({ event, members, onClose, onSave }: MinutesModalProps) {
  const [minutes, setMinutes] = useState<Minutes | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<CreateMinutesData>({
    event_id: event.id,
    attendee_ids: [],
    absent_ids: [],
    agenda: '',
    discussion: '',
    decisions: '',
    action_items: [],
    next_meeting_date: '',
    next_meeting_agenda: '',
    attachments: [],
  });

  const [newActionItem, setNewActionItem] = useState({
    task: '',
    assignee: '',
    deadline: '',
    status: 'pending',
  });

  useEffect(() => {
    fetchMinutes();
  }, []);

  const fetchMinutes = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/minutes/?event_id=${event.id}`);
      if (res.data.length > 0) {
        const existingMinutes = res.data[0];
        setMinutes(existingMinutes);
        setFormData({
          event_id: event.id,
          attendee_ids: existingMinutes.attendees.map((a: any) => a.id),
          absent_ids: existingMinutes.absent.map((a: any) => a.id),
          agenda: existingMinutes.agenda,
          discussion: existingMinutes.discussion,
          decisions: existingMinutes.decisions,
          action_items: existingMinutes.action_items,
          next_meeting_date: existingMinutes.next_meeting_date || '',
          next_meeting_agenda: existingMinutes.next_meeting_agenda || '',
          attachments: existingMinutes.attachments || [],
        });
      } else {
        // Pre-fill attendees with event participants
        setFormData(prev => ({
          ...prev,
          attendee_ids: event.participants.map(p => p.id),
        }));
      }
    } catch (error) {
      console.error('Failed to fetch minutes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);

    // Validation
    const newErrors: string[] = [];
    if (!formData.agenda.trim()) newErrors.push('Agenda harus diisi');
    if (!formData.discussion.trim()) newErrors.push('Pembahasan harus diisi');

    if (newErrors.length > 0) {
      setErrors(newErrors);
      setSaving(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        next_meeting_date: formData.next_meeting_date || null,
      };

      if (minutes) {
        await axios.put(`${API_URL}/minutes/${minutes.id}/`, payload);
      } else {
        await axios.post(`${API_URL}/minutes/`, payload);
      }

      onSave();
      onClose();
    } catch (error: any) {
      console.error('Failed to save minutes:', error);
      if (error.response?.data) {
        const errorMessages: string[] = [];
        Object.entries(error.response.data).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            errorMessages.push(`${key}: ${value.join(', ')}`);
          } else {
            errorMessages.push(`${key}: ${value}`);
          }
        });
        setErrors(errorMessages);
      } else {
        setErrors(['Terjadi kesalahan saat menyimpan notulensi']);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAttendeeToggle = (memberId: number) => {
    setFormData(prev => {
      const isAttendee = prev.attendee_ids?.includes(memberId);
      const isAbsent = prev.absent_ids?.includes(memberId);

      if (isAttendee) {
        // Move to absent
        return {
          ...prev,
          attendee_ids: prev.attendee_ids?.filter(id => id !== memberId),
          absent_ids: [...(prev.absent_ids || []), memberId],
        };
      } else if (isAbsent) {
        // Remove from absent (neutral)
        return {
          ...prev,
          absent_ids: prev.absent_ids?.filter(id => id !== memberId),
        };
      } else {
        // Add to attendee
        return {
          ...prev,
          attendee_ids: [...(prev.attendee_ids || []), memberId],
        };
      }
    });
  };

  const getAttendanceStatus = (memberId: number) => {
    if (formData.attendee_ids?.includes(memberId)) return 'present';
    if (formData.absent_ids?.includes(memberId)) return 'absent';
    return 'neutral';
  };

  const addActionItem = () => {
    if (!newActionItem.task.trim()) return;
    
    setFormData(prev => ({
      ...prev,
      action_items: [...(prev.action_items || []), newActionItem],
    }));
    
    setNewActionItem({
      task: '',
      assignee: '',
      deadline: '',
      status: 'pending',
    });
  };

  const removeActionItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      action_items: prev.action_items?.filter((_, i) => i !== index),
    }));
  };

  const updateActionItemStatus = (index: number, status: string) => {
    setFormData(prev => ({
      ...prev,
      action_items: prev.action_items?.map((item, i) =>
        i === index ? { ...item, status } : item
      ),
    }));
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">📝 Notulensi Meeting</h2>
            <p className="text-sm text-gray-600 mt-1">{event.title}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="text-red-800 font-medium mb-2">Error:</h3>
              <ul className="list-disc list-inside text-red-700 text-sm space-y-1">
                {errors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Attendance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kehadiran Peserta
            </label>
            <div className="border border-gray-300 rounded-lg p-3 space-y-2">
              {event.participants.map(participant => {
                const status = getAttendanceStatus(participant.id);
                return (
                  <div
                    key={participant.id}
                    onClick={() => handleAttendeeToggle(participant.id)}
                    className={`flex items-center justify-between p-2 rounded cursor-pointer transition ${
                      status === 'present'
                        ? 'bg-green-50 border border-green-200'
                        : status === 'absent'
                        ? 'bg-red-50 border border-red-200'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <span className="text-sm text-gray-700">{participant.name}</span>
                    <span className="text-xs font-medium">
                      {status === 'present' ? '✅ Hadir' : status === 'absent' ? '❌ Tidak Hadir' : '⚪ -'}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Klik untuk mengubah status: Hadir → Tidak Hadir → Netral
            </p>
          </div>

          {/* Agenda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Agenda <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.agenda}
              onChange={(e) => setFormData({ ...formData, agenda: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Daftar agenda yang dibahas..."
            />
          </div>

          {/* Discussion */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pembahasan <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.discussion}
              onChange={(e) => setFormData({ ...formData, discussion: e.target.value })}
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Isi pembahasan meeting..."
            />
          </div>

          {/* Decisions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keputusan
            </label>
            <textarea
              value={formData.decisions}
              onChange={(e) => setFormData({ ...formData, decisions: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Keputusan yang diambil..."
            />
          </div>

          {/* Action Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Action Items / Tugas Follow-up
            </label>
            
            {/* Existing Action Items */}
            {formData.action_items && formData.action_items.length > 0 && (
              <div className="space-y-2 mb-4">
                {formData.action_items.map((item, index) => (
                  <div key={index} className="border border-gray-300 rounded-lg p-3 bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.task}</p>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                          <span>👤 {item.assignee}</span>
                          <span>📅 {new Date(item.deadline).toLocaleDateString('id-ID')}</span>
                          <select
                            value={item.status}
                            onChange={(e) => updateActionItemStatus(index, e.target.value)}
                            className="text-xs px-2 py-1 border border-gray-300 rounded"
                          >
                            <option value="pending">⏳ Pending</option>
                            <option value="in_progress">🔄 In Progress</option>
                            <option value="completed">✅ Completed</option>
                          </select>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeActionItem(index)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Action Item */}
            <div className="border border-gray-300 rounded-lg p-4 space-y-3">
              <input
                type="text"
                value={newActionItem.task}
                onChange={(e) => setNewActionItem({ ...newActionItem, task: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Tugas / Action item..."
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newActionItem.assignee}
                  onChange={(e) => setNewActionItem({ ...newActionItem, assignee: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Penanggung jawab"
                />
                <input
                  type="date"
                  value={newActionItem.deadline}
                  onChange={(e) => setNewActionItem({ ...newActionItem, deadline: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={addActionItem}
                className="w-full px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
              >
                + Tambah Action Item
              </button>
            </div>
          </div>

          {/* Next Meeting */}
          <div className="border-t pt-4">
            <h3 className="font-medium text-gray-900 mb-3">Meeting Selanjutnya (Opsional)</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Meeting Selanjutnya
                </label>
                <input
                  type="date"
                  value={formData.next_meeting_date}
                  onChange={(e) => setFormData({ ...formData, next_meeting_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agenda Meeting Selanjutnya
                </label>
                <textarea
                  value={formData.next_meeting_agenda}
                  onChange={(e) => setFormData({ ...formData, next_meeting_agenda: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Agenda untuk meeting berikutnya..."
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : minutes ? 'Update Notulensi' : 'Simpan Notulensi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
