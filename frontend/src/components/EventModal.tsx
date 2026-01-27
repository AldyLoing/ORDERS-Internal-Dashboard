import { useState, useEffect } from 'react';
import { Event, CreateEventData, Member, Project } from '@/types';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface EventModalProps {
  event?: Event | null;
  members: Member[];
  onClose: () => void;
  onSave: () => void;
}

const EVENT_TYPE_OPTIONS = [
  { value: 'meeting', label: 'Meeting' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'discussion', label: 'Discussion' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'presentation', label: 'Presentation' },
  { value: 'review', label: 'Review' },
  { value: 'other', label: 'Other' },
];

const STATUS_OPTIONS = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function EventModal({ event, members, onClose, onSave }: EventModalProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [formData, setFormData] = useState<CreateEventData>({
    title: '',
    description: '',
    event_type: 'meeting',
    start_datetime: '',
    end_datetime: '',
    location: '',
    participant_ids: [],
    project: undefined,
    status: 'scheduled',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
    if (event) {
      setFormData({
        title: event.title,
        description: event.description,
        event_type: event.event_type,
        start_datetime: event.start_datetime.slice(0, 16), // Format for datetime-local input
        end_datetime: event.end_datetime.slice(0, 16),
        location: event.location,
        participant_ids: event.participants.map(p => p.id),
        project: event.project,
        status: event.status,
      });
    }
  }, [event]);

  const fetchProjects = async () => {
    try {
      const res = await axios.get(`${API_URL}/projects/`);
      // Handle paginated response
      setProjects(Array.isArray(res.data) ? res.data : res.data.results || []);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      setProjects([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setSaving(true);

    // Validation
    const newErrors: string[] = [];
    if (!formData.title.trim()) newErrors.push('Judul harus diisi');
    if (!formData.start_datetime) newErrors.push('Waktu mulai harus diisi');
    if (!formData.end_datetime) newErrors.push('Waktu selesai harus diisi');
    if (formData.start_datetime && formData.end_datetime) {
      if (new Date(formData.start_datetime) >= new Date(formData.end_datetime)) {
        newErrors.push('Waktu selesai harus setelah waktu mulai');
      }
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      setSaving(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        project: formData.project || null,
      };

      if (event) {
        await axios.put(`${API_URL}/events/${event.id}/`, payload);
      } else {
        await axios.post(`${API_URL}/events/`, payload);
      }

      onSave();
      onClose();
    } catch (error: any) {
      console.error('Failed to save event:', error);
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
        setErrors(['Terjadi kesalahan saat menyimpan event']);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleParticipantToggle = (memberId: number) => {
    setFormData(prev => ({
      ...prev,
      participant_ids: prev.participant_ids?.includes(memberId)
        ? prev.participant_ids.filter(id => id !== memberId)
        : [...(prev.participant_ids || []), memberId]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {event ? 'Edit Event' : 'Buat Event Baru'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Judul Event <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Sprint Planning Meeting"
            />
          </div>

          {/* Event Type & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipe Event <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.event_type}
                onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {EVENT_TYPE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {STATUS_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Deskripsi event..."
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Waktu Mulai <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.start_datetime}
                onChange={(e) => setFormData({ ...formData, start_datetime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Waktu Selesai <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.end_datetime}
                onChange={(e) => setFormData({ ...formData, end_datetime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lokasi
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Zoom, Ruang Meeting, Google Meet"
            />
          </div>

          {/* Project */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Terkait Proyek (Opsional)
            </label>
            <select
              value={formData.project || ''}
              onChange={(e) => setFormData({ ...formData, project: e.target.value ? Number(e.target.value) : undefined })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Tidak terkait proyek --</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.title} ({project.client})
                </option>
              ))}
            </select>
          </div>

          {/* Participants */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Peserta ({formData.participant_ids?.length || 0} dipilih)
            </label>
            <div className="border border-gray-300 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
              {members.map(member => (
                <label
                  key={member.id}
                  className="flex items-center space-x-2 hover:bg-gray-50 p-2 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.participant_ids?.includes(member.id) || false}
                    onChange={() => handleParticipantToggle(member.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="flex-1 text-sm text-gray-700">
                    {member.name}
                    {member.email && <span className="text-gray-500 ml-2">({member.email})</span>}
                  </span>
                </label>
              ))}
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
              {saving ? 'Menyimpan...' : event ? 'Simpan Perubahan' : 'Buat Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
