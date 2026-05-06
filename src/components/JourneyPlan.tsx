import React, { useState } from 'react';
import { Calendar, Plus, Trash2, Tag, Compass, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { Member, Division, JourneyEvent } from '../data/mockData';

interface JourneyPlanProps {
  members: Member[];
  divisions: Division[];
  journeyEvents: JourneyEvent[];
  activePeriodId: string;
  onAddEvent: (event: Omit<JourneyEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

export const JourneyPlan: React.FC<JourneyPlanProps> = ({
  members,
  divisions,
  journeyEvents,
  activePeriodId,
  onAddEvent,
  onDeleteEvent,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Add Event Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    divisionId: divisions[0]?.id || '',
    title: '',
    date: '',
    description: '',
    targetAudience: '',
  });

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  // Filter events belonging to current period, selected month, selected year, and optionally filtered by division
  const filteredEvents = journeyEvents.filter((ev) => {
    const matchesPeriod = ev.periodId === activePeriodId;
    const matchesMonth = ev.month === selectedMonth;
    const matchesYear = ev.year === selectedYear;
    const matchesDivision = selectedDivisionId === 'all' || ev.divisionId === selectedDivisionId;
    return matchesPeriod && matchesMonth && matchesYear && matchesDivision;
  });

  const firstDayOfMonth = new Date(selectedYear, selectedMonth - 1, 1).getDay();
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const calendarCells = [
    ...Array.from({ length: firstDayOfMonth }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const eventsByDate = filteredEvents.reduce<Record<string, JourneyEvent[]>>((acc, ev) => {
    if (!acc[ev.date]) acc[ev.date] = [];
    acc[ev.date].push(ev);
    return acc;
  }, {});

  const displayedEvents = selectedDate
    ? filteredEvents.filter((ev) => ev.date === selectedDate)
    : filteredEvents;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.date) {
      alert('Judul acara dan Tanggal wajib diisi!');
      return;
    }

    // Extract month and year from the chosen date
    const dateObj = new Date(formData.date);
    const month = dateObj.getMonth() + 1;
    const year = dateObj.getFullYear();

    onAddEvent({
      divisionId: formData.divisionId,
      periodId: activePeriodId,
      title: formData.title,
      month,
      year,
      date: formData.date,
      description: formData.description,
      targetAudience: formData.targetAudience || 'Seluruh Anggota',
    });

    setSelectedMonth(month);
    setSelectedYear(year);
    setSelectedDate(formData.date);

    // Reset Form
    setFormData({
      divisionId: divisions[0]?.id || '',
      title: '',
      date: '',
      description: '',
      targetAudience: '',
    });
    setShowAddForm(false);
    alert('Acara Journey Plan berhasil ditambahkan!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Journey Plan & Kalender Acara</h1>
          <p className="text-slate-500 text-sm">Rencanakan, kelola, dan saksikan alur program kerja divisi dari bulan ke bulan.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-md transition-all cursor-pointer border border-red-500/20"
        >
          <Plus size={14} />
          <span>{showAddForm ? 'Tutup Form' : 'Tambah Acara'}</span>
        </button>
      </div>

      {/* Add Event Form Modal/Section */}
      {showAddForm && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 max-w-2xl space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Form Tambah Rencana Acara</h3>
          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Divisi Pelaksana</label>
              <select
                value={formData.divisionId}
                onChange={(e) => setFormData({ ...formData, divisionId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {divisions.map((div) => (
                  <option key={div.id} value={div.id}>{div.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Judul Acara *</label>
              <input
                type="text"
                required
                placeholder="Contoh: Welcoming Party 2026"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Tanggal Pelaksanaan *</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Target Audiens</label>
              <input
                type="text"
                placeholder="Contoh: Pengurus / Mahasiswa Umum"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-500">Deskripsi Ringkas</label>
              <textarea
                rows={2}
                placeholder="Tuliskan tujuan acara, pembicara, atau garis besar operasional..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 rounded-lg p-2.5 text-xs font-medium focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                Simpan ke Rencana
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Date Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Month Year Selector */}
          <div className="flex flex-wrap items-center gap-3">
            <Calendar size={18} className="text-red-600 shrink-0" />
            <span className="text-sm font-bold text-slate-700">Fokus Rencana:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const nextMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
                  const nextYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;
                  setSelectedMonth(nextMonth);
                  setSelectedYear(nextYear);
                  setSelectedDate(null);
                }}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                title="Bulan Sebelumnya"
              >
                <ChevronLeft size={14} />
              </button>
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(parseInt(e.target.value));
                  setSelectedDate(null);
                }}
                className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {monthNames.map((name, i) => (
                  <option key={i + 1} value={i + 1}>{name}</option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(parseInt(e.target.value));
                  setSelectedDate(null);
                }}
                className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  const nextMonth = selectedMonth === 12 ? 1 : selectedMonth + 1;
                  const nextYear = selectedMonth === 12 ? selectedYear + 1 : selectedYear;
                  setSelectedMonth(nextMonth);
                  setSelectedYear(nextYear);
                  setSelectedDate(null);
                }}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                title="Bulan Berikutnya"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Division Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Saring Pelaksana:</span>
            <select
              value={selectedDivisionId}
              onChange={(e) => {
                setSelectedDivisionId(e.target.value);
                setSelectedDate(null);
              }}
              className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer"
            >
              <option value="all">Semua Divisi</option>
              {divisions.map((div) => (
                <option key={div.id} value={div.id}>{div.name} ({div.code})</option>
              ))}
            </select>
            {selectedDate && (
              <button
                onClick={() => setSelectedDate(null)}
                className="px-2.5 py-1.5 text-[10px] font-bold bg-red-50 text-red-700 border border-red-100 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
              >
                Tampilkan Semua Agenda Bulan Ini
              </button>
            )}
          </div>
        </div>

        {/* Monthly Calendar Grid */}
        <div className="bg-gradient-to-br from-red-50 via-white to-red-50 border border-red-100 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Kalender Agenda {monthNames[selectedMonth - 1]} {selectedYear}</h3>
              <p className="text-slate-500 text-xs">Klik tanggal untuk fokus melihat agenda pada hari tersebut.</p>
            </div>
            <div className="text-[10px] font-semibold text-slate-500 bg-white px-2.5 py-1 rounded-full border border-slate-200">
              {filteredEvents.length} agenda bulan ini
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {dayNames.map((day) => (
              <div key={day} className="text-center text-[10px] font-extrabold uppercase tracking-wider text-slate-400 py-1">
                {day}
              </div>
            ))}

            {calendarCells.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="h-24 rounded-xl bg-transparent" />;
              }

              const dateKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = eventsByDate[dateKey] || [];
              const isSelected = selectedDate === dateKey;
              const isToday = new Date().toISOString().slice(0, 10) === dateKey;

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(isSelected ? null : dateKey)}
                  className={`h-24 rounded-xl border p-2 text-left transition-all cursor-pointer flex flex-col justify-between ${isSelected ? 'border-red-500 bg-red-50 shadow-sm shadow-red-100' : dayEvents.length > 0 ? 'border-red-200 bg-white hover:border-red-300 hover:bg-red-50/40' : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-extrabold ${isSelected ? 'text-red-700' : isToday ? 'text-red-600' : 'text-slate-700'}`}>
                      {day}
                    </span>
                    {isToday && <span className="text-[9px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded-full">Today</span>}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.length > 0 ? (
                      <>
                        <div className="flex flex-wrap gap-1">
                          {dayEvents.slice(0, 3).map((ev) => {
                            const div = divisions.find((d) => d.id === ev.divisionId);
                            return (
                              <span key={ev.id} className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-red-100 text-red-700 border border-red-200 truncate max-w-full">
                                {div?.code || 'EV'}
                              </span>
                            );
                          })}
                          {dayEvents.length > 3 && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                              +{dayEvents.length - 3}
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-slate-500 font-medium leading-tight line-clamp-2">
                          {dayEvents[0].title}
                        </p>
                      </>
                    ) : (
                      <span className="text-[9px] text-slate-300 font-medium">No agenda</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Rencana Calendar View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Events List for Selected Month */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              {selectedDate
                ? `Agenda Tanggal ${new Date(selectedDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} (${displayedEvents.length})`
                : `Agenda Bulan ${monthNames[selectedMonth - 1]} ${selectedYear} (${displayedEvents.length})`}
            </h3>

            <div className="space-y-3">
              {displayedEvents.length > 0 ? (
                displayedEvents.map((ev) => {
                  const div = divisions.find((d) => d.id === ev.divisionId);
                  const director = members.find((m) => m.divisionId === ev.divisionId && m.role === 'Director');
                  
                  return (
                    <div key={ev.id} className="p-4 bg-slate-50 hover:bg-slate-100/50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-extrabold bg-red-100 text-red-800 border border-red-200 px-2 py-0.5 rounded-md">
                            {div ? div.code : 'Non-Divisi'}
                          </span>
                          <span className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                            <Tag size={12} className="text-slate-400 mr-0.5" />
                            <span>Target: {ev.targetAudience}</span>
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{ev.title}</h4>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{ev.description}</p>
                        
                        <div className="text-[10px] text-slate-400 font-semibold flex items-center space-x-1">
                          <Compass size={10} />
                          <span>Pelaksana: {div?.name || 'Direktorat Utama'} • PJ: {director?.name || 'TBD'}</span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tanggal</span>
                          <span className="text-xs font-extrabold text-red-700 bg-red-50 border border-red-100 px-2 py-0.5 rounded-lg">
                            {new Date(ev.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            if (confirm(`Hapus rencana acara "${ev.title}"?`)) {
                              onDeleteEvent(ev.id);
                            }
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Rencana"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs font-medium flex flex-col items-center justify-center space-y-2 border border-dashed border-slate-200 rounded-xl">
                  <Calendar size={28} className="text-slate-300" />
                  <p className="font-bold">Belum Ada Rencana Acara</p>
                  <p className="max-w-[240px] leading-relaxed mx-auto">
                    {selectedDate
                      ? 'Tanggal yang dipilih belum memiliki agenda. Pilih tanggal lain di kalender atau tambahkan acara baru.'
                      : 'Klik tombol "Tambah Acara" di kanan atas untuk memetakan rencana bulan ini.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Timeline / Journey Flow */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center space-x-2">
            <Users size={16} className="text-red-600" />
            <h3 className="font-bold text-slate-900 text-sm">Alur Timeline Tahun Ini</h3>
          </div>
          <p className="text-slate-500 text-xs">Journey plan memberikan kejelasan timeline kepada President & Vice President agar program kerja tidak bentrok.</p>

          {/* Quick Year Journey steps */}
          <div className="relative border-l border-slate-200 ml-2.5 pl-4 space-y-5 py-2">
            {monthNames.map((month, index) => {
              const monthIndex = index + 1;
              const hasEvents = journeyEvents.some((ev) => ev.month === monthIndex && ev.year === selectedYear && ev.periodId === activePeriodId);
              
              return (
                <div key={month} className="relative">
                  <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 ${hasEvents ? 'bg-red-600 border-red-100 scale-125' : 'bg-slate-200 border-white'}`} />
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">{month}</span>
                    {hasEvents ? (
                      <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">
                        {journeyEvents.filter((ev) => ev.month === monthIndex && ev.year === selectedYear && ev.periodId === activePeriodId).length} Acara Rencana
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium block">Belum ada agenda</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
