import React from 'react';
import { useAgency } from '../context/AgencyContext';
import {
  Calendar,
  Clock,
  Users,
  Video,
  CheckCircle2,
  ExternalLink,
  Briefcase,
} from 'lucide-react';

export const MeetingsView: React.FC = () => {
  const { meetings, addToast } = useAgency();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E8E4DA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141413] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#141413]" />
            <span>Meetings & Client Review Calendar</span>
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#5C5852] mt-1">
            <span>Sprint Planning</span>
            <span aria-hidden="true">·</span>
            <span>Client Q4 Reviews</span>
            <span aria-hidden="true">·</span>
            <span>Security & Access Audits</span>
          </div>
        </div>
      </div>

      {/* Meetings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {meetings.map((meet) => (
          <div
            key={meet.id}
            className="p-5 bg-white border border-[#E8E4DA] rounded-xl space-y-4 hover:border-[#D6D0C4] transition-colors flex flex-col justify-between shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-semibold ${
                    meet.type === 'client_review'
                      ? 'bg-[#FAF8F5] text-[#141413] border-[#E8E4DA]'
                      : meet.type === 'credential_audit'
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {meet.type.replace('_', ' ')}
                </span>
                <span className="text-xs font-mono text-[#5C5852] font-bold">{meet.date}</span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#141413]">{meet.title}</h3>
                {meet.client_name && (
                  <div className="text-[11px] text-[#5C5852] font-semibold mt-0.5">
                    Client: {meet.client_name}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-[#57534E] font-mono">
                <Clock className="w-3.5 h-3.5 text-[#A8A29E]" />
                <span>{meet.time} ({meet.duration_minutes} min)</span>
              </div>

              {/* Attendees */}
              <div className="space-y-1">
                <span className="text-[10px] text-[#78716C] uppercase tracking-wider font-bold">
                  Attendees ({meet.attendees.length}):
                </span>
                <div className="flex flex-wrap gap-1">
                  {meet.attendees.map((attendee) => (
                    <span
                      key={attendee}
                      className="text-[11px] text-[#292524] bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#E8E4DA] font-medium"
                    >
                      {attendee}
                    </span>
                  ))}
                </div>
              </div>

              {/* Agenda Items */}
              <div className="p-3 bg-[#FAF8F5] border border-[#E8E4DA] rounded-lg space-y-1.5 text-xs">
                <span className="text-[10px] text-[#78716C] uppercase tracking-wider font-bold">
                  Scheduled Agenda:
                </span>
                <ul className="space-y-1 text-[11px] text-[#292524]">
                  {meet.agenda.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-[#141413] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Launch Button */}
            <div className="pt-3 border-t border-[#E8E4DA] flex items-center justify-between text-xs">
              <button
                onClick={() => {
                  window.open(meet.meet_url, '_blank');
                  addToast(`Opening meeting room: ${meet.meet_url}`, 'info');
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-[#141413] hover:bg-[#292524] rounded-lg transition-colors shadow-xs"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Join Google Meet Session</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
