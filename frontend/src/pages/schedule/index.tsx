import { useState, useEffect } from 'react';
import EventModal from '@/components/EventModal';
import MinutesModal from '@/components/MinutesModal';
import { Event, Member } from '@/types';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const EVENT_TYPES = {
  meeting: { label: 'Meeting', color: 'bg-blue-100 text-blue-800', icon: '👥' },
  workshop: { label: 'Workshop', color: 'bg-purple-100 text-purple-800', icon: '🎓' },
  discussion: { label: 'Discussion', color: 'bg-green-100 text-green-800', icon: '💬' },
  deadline: { label: 'Deadline', color: 'bg-red-100 text-red-800', icon: '⏰' },
  presentation: { label: 'Presentation', color: 'bg-orange-100 text-orange-800', icon: '📊' },
  review: { label: 'Review', color: 'bg-indigo-100 text-indigo-800', icon: '🔍' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-800', icon: '📌' },
};

const STATUS_STYLES = {
  scheduled: 'bg-yellow-100 text-yellow-800',
  ongoing: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function SchedulePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'upcoming' | 'today' | 'all'>('upcoming');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showMinutesModal, setShowMinutesModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [view]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [membersRes, eventsRes] = await Promise.all([
        axios.get(`${API_URL}/members/`),
        view === 'upcoming'
          ? axios.get(`${API_URL}/events/upcoming/`)
          : view === 'today'
          ? axios.get(`${API_URL}/events/today/`)
          : axios.get(`${API_URL}/events/`)
      ]);
      // Handle paginated response - extract results array
      setMembers(Array.isArray(membersRes.data) ? membersRes.data : membersRes.data.results || []);
      setEvents(Array.isArray(eventsRes.data) ? eventsRes.data : eventsRes.data.results || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setMembers([]); // Set empty array on error
      setEvents([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime);
    return date.toLocaleDateString('id-ID', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const groupEventsByDate = (events: Event[]) => {
    const groups: { [key: string]: Event[] } = {};
    
    // Handle if events is not an array or is null/undefined
    if (!events || !Array.isArray(events)) {
      return groups;
    }
    
    events.forEach(event => {
      const date = new Date(event.start_datetime).toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(event);
    });
    return groups;
  };

  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setShowEventModal(true);
  };

  const handleEditEvent = (event: Event) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const handleViewMinutes = (event: Event) => {
    setSelectedEvent(event);
    setShowMinutesModal(true);
  };

  const groupedEvents = groupEventsByDate(events);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">📅 Jadwal & Kegiatan</h1>
            <p className="text-gray-600 mt-1">Kelola jadwal meeting dan kegiatan tim</p>
          </div>
          <button
            onClick={handleCreateEvent}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            + Buat Event
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setView('today')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                view === 'today'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Hari Ini
            </button>
            <button
              onClick={() => setView('upcoming')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                view === 'upcoming'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Minggu Ini
            </button>
            <button
              onClick={() => setView('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                view === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Semua
            </button>
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-400">Loading...</div>
          </div>
        ) : Object.keys(groupedEvents).length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-400">Tidak ada event</div>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedEvents).map(([date, dateEvents]) => (
              <div key={date}>
                <h2 className="text-xl font-semibold text-gray-900 mb-3">{date}</h2>
                <div className="space-y-3">
                  {dateEvents.map((event) => {
                    const eventType = EVENT_TYPES[event.event_type];
                    return (
                      <div
                        key={event.id}
                        className="bg-white rounded-lg shadow hover:shadow-md transition p-4 cursor-pointer"
                        onClick={() => handleEditEvent(event)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-2xl">{eventType.icon}</span>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {event.title}
                              </h3>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${eventType.color}`}>
                                {eventType.label}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${STATUS_STYLES[event.status]}`}>
                                {event.status}
                              </span>
                            </div>
                            <p className="text-gray-600 text-sm mb-2">{event.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <div className="flex items-center">
                                <span className="mr-1">🕒</span>
                                {formatDateTime(event.start_datetime)}
                              </div>
                              {event.location && (
                                <div className="flex items-center">
                                  <span className="mr-1">📍</span>
                                  {event.location}
                                </div>
                              )}
                              <div className="flex items-center">
                                <span className="mr-1">👥</span>
                                {event.participants.length} peserta
                              </div>
                              {event.project_title && (
                                <div className="flex items-center">
                                  <span className="mr-1">📁</span>
                                  {event.project_title}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="ml-4 flex flex-col space-y-2">
                            {event.has_minutes && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewMinutes(event);
                                }}
                                className="bg-green-100 text-green-700 px-3 py-1 rounded text-sm hover:bg-green-200 transition"
                              >
                                📝 Lihat Notulen
                              </button>
                            )}
                            {!event.has_minutes && event.status === 'completed' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewMinutes(event);
                                }}
                                className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200 transition"
                              >
                                + Buat Notulen
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showEventModal && (
        <EventModal
          event={selectedEvent}
          members={members}
          onClose={() => setShowEventModal(false)}
          onSave={fetchData}
        />
      )}

      {showMinutesModal && selectedEvent && (
        <MinutesModal
          event={selectedEvent}
          members={members}
          onClose={() => setShowMinutesModal(false)}
          onSave={fetchData}
        />
      )}
    </>
  );
}
