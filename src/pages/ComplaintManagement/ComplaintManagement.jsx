import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Eye,
  Reply,
  Paperclip,
  Upload,
  Send,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';

const STORAGE_KEY = 'codespark_complaints_module_v3';

const CATEGORIES = ['Food', 'Room', 'Electricity', 'Water', 'Wi-Fi', 'Others'];
const STATUSES = ['Pending', 'In Progress', 'Resolved'];
const STAFF_LIST = [
  'Unassigned',
  'Hostel Warden',
  'Mess Supervisor',
  'Electrician Team',
  'Plumbing Team',
  'Wi-Fi / IT Support',
  'Housekeeping Staff',
];

const INITIAL_COMPLAINTS = [
  {
    id: 'CMP-1005',
    studentId: 'usr-student',
    studentName: 'Rahul Verma',
    roomNumber: 'A-104',
    category: 'Food',
    subject: 'Poor lunch quality in mess',
    description:
      'Food quality is not good again today. Rice was undercooked and sambar was too watery during afternoon lunch.',
    date: '2026-12-29',
    time: '01:15 PM',
    status: 'Pending',
    assignedTo: 'Mess Supervisor',
    attachmentName: '',
    attachmentData: null,
    response: '',
    respondedBy: '',
    respondedAt: '',
  },
  {
    id: 'CMP-1004',
    studentId: 'usr-student',
    studentName: 'Rahul Verma',
    roomNumber: 'A-104',
    category: 'Wi-Fi',
    subject: 'Frequent Wi-Fi disconnection',
    description:
      'Wi-Fi signal drops every 10 minutes near Room A-104 study desk during evening hours.',
    date: '2026-12-27',
    time: '07:45 PM',
    status: 'In Progress',
    assignedTo: 'Wi-Fi / IT Support',
    attachmentName: 'speedtest.png',
    attachmentData: null,
    response:
      'IT team checked the Block A access point and scheduled a firmware upgrade for tomorrow morning.',
    respondedBy: 'Arjun Mehta (Warden)',
    respondedAt: '28 Dec 2026 · 10:15 AM',
  },
  {
    id: 'CMP-1003',
    studentId: 'STU-102',
    studentName: 'Vignesh S',
    roomNumber: 'B-203',
    category: 'Electricity',
    subject: 'Ceiling fan not working',
    description:
      'The ceiling fan in Room B-203 stopped rotating last night. Please send an electrician to repair it.',
    date: '2026-12-27',
    time: '03:20 PM',
    status: 'Resolved',
    assignedTo: 'Electrician Team',
    attachmentName: '',
    attachmentData: null,
    response:
      'Electrician replaced the faulty capacitor and tested the fan. Working normally now.',
    respondedBy: 'Vikram Nair (Admin)',
    respondedAt: '27 Dec 2026 · 05:10 PM',
  },
  {
    id: 'CMP-1002',
    studentId: 'STU-103',
    studentName: 'Deepak M',
    roomNumber: 'C-105',
    category: 'Room',
    subject: 'Request for extra blanket',
    description:
      'Nights are getting cold in Block C. Requesting one extra blanket for Room C-105.',
    date: '2026-12-26',
    time: '09:12 PM',
    status: 'Resolved',
    assignedTo: 'Housekeeping Staff',
    attachmentName: '',
    attachmentData: null,
    response: 'One extra blanket has been issued from the hostel store to Room C-105.',
    respondedBy: 'Vikram Nair (Admin)',
    respondedAt: '27 Dec 2026 · 09:30 AM',
  },
  {
    id: 'CMP-1001',
    studentId: 'usr-student',
    studentName: 'Rahul Verma',
    roomNumber: 'A-104',
    category: 'Water',
    subject: 'Low washroom water pressure',
    description: 'Water pressure in the washroom tap is very low during morning peak hours.',
    date: '2026-12-20',
    time: '08:10 AM',
    status: 'Resolved',
    assignedTo: 'Plumbing Team',
    attachmentName: '',
    attachmentData: null,
    response:
      'Plumber cleared the blocked valve on the 1st-floor pipeline. Pressure is restored.',
    respondedBy: 'Vikram Nair (Admin)',
    respondedAt: '20 Dec 2026 · 02:40 PM',
  },
];

function loadComplaints() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to seed data
  }
  return INITIAL_COMPLAINTS;
}

function formatDate(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${parts[2]} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
}

function getNow() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  const date = `${yyyy}-${mm}-${dd}`;
  const time = `${String(h).padStart(2, '0')}:${m} ${ampm}`;
  return { date, time, label: `${formatDate(date)} · ${time}` };
}

function getStatusBadgeStyle(status) {
  if (status === 'Resolved') {
    return {
      backgroundColor: '#ecfdf3',
      color: '#067647',
      border: '1px solid #abefc6',
    };
  }
  if (status === 'In Progress') {
    return {
      backgroundColor: '#ecf3ff',
      color: '#1662e8',
      border: '1px solid #cfe0ff',
    };
  }
  return {
    backgroundColor: '#fff6e5',
    color: '#b54708',
    border: '1px solid #fde3a7',
  };
}

export default function ComplaintManagement({ currentUser }) {
  const [complaints, setComplaints] = useState(loadComplaints);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Student Submit Form state
  const [category, setCategory] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Modal state
  const [viewComplaint, setViewComplaint] = useState(null);
  const [respondComplaint, setRespondComplaint] = useState(null);
  const [respondAssign, setRespondAssign] = useState('Unassigned');
  const [respondStatus, setRespondStatus] = useState('Pending');
  const [respondText, setRespondText] = useState('');
  const [respondError, setRespondError] = useState('');

  const isStaff = currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER';
  const roleLabel =
    currentUser?.role === 'ADMIN'
      ? 'Admin'
      : currentUser?.role === 'MANAGER'
      ? 'Warden'
      : 'Student';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    } catch {
      const slim = complaints.map((c) => ({ ...c, attachmentData: null }));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch {
        // Ignore storage errors
      }
    }
  }, [complaints]);

  const counts = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === 'Pending').length;
    const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    return { total, pending, inProgress, resolved };
  }, [complaints]);

  const filteredStaffComplaints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      const okCat = categoryFilter === 'All' || c.category === categoryFilter;
      const okStatus = statusFilter === 'All' || c.status === statusFilter;
      const okQuery =
        !q ||
        c.studentName.toLowerCase().includes(q) ||
        c.roomNumber.toLowerCase().includes(q) ||
        (c.subject || '').toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q);
      return okCat && okStatus && okQuery;
    });
  }, [complaints, search, categoryFilter, statusFilter]);

  const myComplaints = useMemo(() => {
    if (!currentUser) return [];
    return complaints.filter(
      (c) =>
        c.studentId === currentUser.id ||
        c.studentName.toLowerCase() === (currentUser.name || '').toLowerCase()
    );
  }, [complaints, currentUser]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('File exceeds the 5 MB limit. Please choose a smaller file.');
      e.target.value = '';
      return;
    }
    setFormError('');
    if (file.type.startsWith('image/') && file.size <= 450 * 1024) {
      const reader = new FileReader();
      reader.onload = () => setAttachment({ name: file.name, dataUrl: reader.result });
      reader.readAsDataURL(file);
    } else {
      setAttachment({ name: file.name, dataUrl: null });
    }
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!category) {
      setFormError('Please select a complaint category.');
      return;
    }
    if (subject.trim().length < 4) {
      setFormError('Please enter a brief complaint subject (at least 4 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Please enter a complaint description (at least 10 characters).');
      return;
    }

    setFormError('');
    const now = getNow();
    const maxNum = complaints.reduce((acc, item) => {
      const m = String(item.id).match(/(\d+)$/);
      const n = m ? parseInt(m[1], 10) : 1000;
      return n > acc ? n : acc;
    }, 1000);

    const newRecord = {
      id: `CMP-${maxNum + 1}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      roomNumber: 'A-104',
      category,
      subject: subject.trim(),
      description: description.trim(),
      date: now.date,
      time: now.time,
      status: 'Pending',
      assignedTo: 'Unassigned',
      attachmentName: attachment ? attachment.name : '',
      attachmentData: attachment ? attachment.dataUrl : null,
      response: '',
      respondedBy: '',
      respondedAt: '',
    };

    setComplaints((prev) => [newRecord, ...prev]);
    setCategory('');
    setSubject('');
    setDescription('');
    setAttachment(null);
    setFormSuccess(`Complaint ${newRecord.id} submitted successfully!`);
    setTimeout(() => setFormSuccess(''), 3500);
  };

  const handleInlineStatusChange = (id, newStatus) => {
    if (!isStaff || !STATUSES.includes(newStatus)) return;
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
  };

  const openRespondModal = (complaint) => {
    if (!isStaff) return;
    setRespondComplaint(complaint);
    setRespondAssign(complaint.assignedTo || 'Unassigned');
    setRespondStatus(complaint.status || 'Pending');
    setRespondText(complaint.response || '');
    setRespondError('');
  };

  const handleSaveResponse = (e) => {
    e.preventDefault();
    if (!isStaff || !respondComplaint) return;
    if (!respondText.trim()) {
      setRespondError('Please write a response before saving.');
      return;
    }

    const now = getNow();
    const updatedBy = `${currentUser.name} (${roleLabel})`;

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === respondComplaint.id
          ? {
              ...c,
              assignedTo: respondAssign,
              status: respondStatus,
              response: respondText.trim(),
              respondedBy: updatedBy,
              respondedAt: now.label,
            }
          : c
      )
    );
    setRespondComplaint(null);
  };

  return (
    <div className="d-flex flex-column gap-4">
      {isStaff ? (
        <>
          {/* ADMIN / WARDEN SUMMARY CARDS */}
          <div className="row g-3">
            {[
              { label: 'Total Complaints', value: counts.total, unit: 'total', dot: '#1662e8' },
              { label: 'Pending Complaints', value: counts.pending, unit: 'pending', dot: '#dc2626' },
              { label: 'In Progress Complaints', value: counts.inProgress, unit: 'active', dot: '#f59e0b' },
              { label: 'Resolved Complaints', value: counts.resolved, unit: 'closed', dot: '#16a34a' },
            ].map((m) => (
              <div key={m.label} className="col-6 col-md-3">
                <div className="ta-card p-3 h-100 d-flex flex-column justify-content-center">
                  <div
                    className="d-flex align-items-center gap-2 text-muted mb-2"
                    style={{ fontSize: '0.78rem', fontWeight: 600 }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '9999px',
                        backgroundColor: m.dot,
                        display: 'inline-block',
                      }}
                    />
                    <span>{m.label}</span>
                  </div>
                  <div className="d-flex align-items-baseline gap-2">
                    <span className="fs-4 fw-bold text-dark ta-tabular">{m.value}</span>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {m.unit}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ADMIN / WARDEN COMPLAINT DETAILS TABLE */}
          <div className="ta-card p-0 overflow-hidden">
            <div className="p-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div>
                <h2 className="h6 fw-bold text-dark mb-1">Complaint Details</h2>
                <p className="text-muted small mb-0">
                  {roleLabel} View · Manage student complaints, respond, and update status.
                </p>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <div className="position-relative" style={{ minWidth: '210px' }}>
                  <Search
                    size={15}
                    className="text-muted position-absolute"
                    style={{ left: '10px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="search"
                    className="form-control form-control-sm ps-4"
                    placeholder="Search student, room, subject..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 'auto' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ minWidth: '900px' }}>
                <thead style={{ backgroundColor: '#f9fafb' }}>
                  <tr className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    <th className="px-3 py-3">Student Name</th>
                    <th className="px-3 py-3">Room Number</th>
                    <th className="px-3 py-3">Complaint Category</th>
                    <th className="px-3 py-3">Complaint Description</th>
                    <th className="px-3 py-3">Submitted Date</th>
                    <th className="px-3 py-3">Complaint Status</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaffComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-5">
                        No complaints match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStaffComplaints.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-3">
                          <div className="fw-semibold text-dark">{c.studentName}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {c.id}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="badge bg-light text-dark border">{c.roomNumber}</span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className="badge"
                            style={{ backgroundColor: '#ecf3ff', color: '#1662e8' }}
                          >
                            {c.category}
                          </span>
                        </td>
                        <td className="px-3 py-3" style={{ maxWidth: '280px' }}>
                          <div className="fw-semibold text-dark" style={{ fontSize: '0.85rem' }}>
                            {c.subject}
                          </div>
                          <div
                            className="text-muted text-truncate"
                            style={{ fontSize: '0.78rem', maxWidth: '260px' }}
                          >
                            {c.description}
                          </div>
                          {c.attachmentName && (
                            <div
                              className="d-inline-flex align-items-center gap-1 mt-1"
                              style={{ fontSize: '0.72rem', color: '#1662e8' }}
                            >
                              <Paperclip size={11} /> {c.attachmentName}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 text-nowrap">
                          <div className="fw-medium text-dark" style={{ fontSize: '0.82rem' }}>
                            {formatDate(c.date)}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {c.time}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className="badge rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1"
                            style={getStatusBadgeStyle(c.status)}
                          >
                            {c.status === 'Resolved' ? (
                              <CheckCircle2 size={12} />
                            ) : (
                              <Clock size={12} />
                            )}
                            {c.status}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="d-flex align-items-center gap-2">
                            <button
                              type="button"
                              className="btn btn-ta-outline btn-sm d-inline-flex align-items-center gap-1"
                              onClick={() => setViewComplaint(c)}
                            >
                              <Eye size={13} /> View
                            </button>
                            <button
                              type="button"
                              className="btn btn-ta-primary btn-sm d-inline-flex align-items-center gap-1"
                              onClick={() => openRespondModal(c)}
                            >
                              <Reply size={13} /> Respond
                            </button>
                            <select
                              className="form-select form-select-sm"
                              style={{ width: 'auto', fontSize: '0.78rem' }}
                              value={c.status}
                              onChange={(e) => handleInlineStatusChange(c.id, e.target.value)}
                              aria-label={`Update status for ${c.id}`}
                            >
                              {STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* STUDENT SUBMIT COMPLAINT FORM */}
          <div className="ta-card p-4">
            <div className="mb-3">
              <h2 className="h6 fw-bold text-dark mb-1">Submit Complaint</h2>
              <p className="text-muted small mb-0">
                Report a hostel issue ({currentUser?.name} · Block A)
              </p>
            </div>

            {formError && <div className="alert alert-danger py-2 small">{formError}</div>}
            {formSuccess && <div className="alert alert-success py-2 small">{formSuccess}</div>}

            <form onSubmit={handleStudentSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold text-dark">
                    Complaint Category <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-md-8">
                  <label className="form-label small fw-semibold text-dark">
                    Complaint Subject <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    maxLength={100}
                    placeholder="Short title (e.g., Ceiling fan not working)"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label small fw-semibold text-dark mb-0">
                    Complaint Description <span className="text-danger">*</span>
                  </label>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {description.length} / 600
                  </span>
                </div>
                <textarea
                  className="form-control"
                  rows={4}
                  maxLength={600}
                  placeholder="Describe your issue clearly (location, timing, urgency)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-dark">
                  Attach Image / File <span className="text-muted fw-normal">(Optional, Max 5MB)</span>
                </label>
                <div
                  className="p-3 rounded-3 d-flex align-items-center justify-content-between flex-wrap gap-2"
                  style={{
                    border: '1.5px dashed #d0d5dd',
                    backgroundColor: '#f9fafb',
                  }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <Upload size={18} style={{ color: '#1662e8' }} />
                    <span className="small text-dark fw-medium">
                      {attachment ? attachment.name : 'Choose an image or PDF file (optional)'}
                    </span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {attachment && (
                      <button
                        type="button"
                        className="btn btn-ta-outline btn-sm"
                        onClick={() => setAttachment(null)}
                      >
                        Remove
                      </button>
                    )}
                    <label className="btn btn-ta-outline btn-sm mb-0" style={{ cursor: 'pointer' }}>
                      Browse File
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="d-none"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <span className="text-muted small">
                  Your complaint will be reviewed by the Hostel Admin &amp; Warden.
                </span>
                <button
                  type="submit"
                  className="btn btn-ta-primary px-4 py-2 d-inline-flex align-items-center gap-2"
                >
                  <Send size={15} /> Submit Complaint
                </button>
              </div>
            </form>
          </div>

          {/* STUDENT MY COMPLAINTS (READ-ONLY) */}
          <div className="ta-card p-0 overflow-hidden">
            <div className="p-4 border-bottom">
              <h2 className="h6 fw-bold text-dark mb-1">
                My Complaints ({myComplaints.length})
              </h2>
              <p className="text-muted small mb-0">
                Track status and read Admin / Warden responses for your submitted complaints.
              </p>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0" style={{ minWidth: '680px' }}>
                <thead style={{ backgroundColor: '#f9fafb' }}>
                  <tr className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    <th className="px-3 py-3">Complaint</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Submitted Date</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Admin / Warden Response</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-5">
                        You have not submitted any complaints yet.
                      </td>
                    </tr>
                  ) : (
                    myComplaints.map((c) => (
                      <tr key={c.id}>
                        <td className="px-3 py-3" style={{ maxWidth: '280px' }}>
                          <div className="fw-semibold text-dark" style={{ fontSize: '0.85rem' }}>
                            {c.subject}
                          </div>
                          <div
                            className="text-muted text-truncate"
                            style={{ fontSize: '0.78rem', maxWidth: '260px' }}
                          >
                            {c.description}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className="badge"
                            style={{ backgroundColor: '#ecf3ff', color: '#1662e8' }}
                          >
                            {c.category}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-nowrap">
                          <div className="fw-medium text-dark" style={{ fontSize: '0.82rem' }}>
                            {formatDate(c.date)}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {c.time}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className="badge rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1"
                            style={getStatusBadgeStyle(c.status)}
                          >
                            {c.status === 'Resolved' ? (
                              <CheckCircle2 size={12} />
                            ) : (
                              <Clock size={12} />
                            )}
                            {c.status}
                          </span>
                        </td>
                        <td className="px-3 py-3" style={{ maxWidth: '230px' }}>
                          {c.response ? (
                            <div
                              className="text-secondary text-truncate"
                              style={{ fontSize: '0.8rem', maxWidth: '220px' }}
                            >
                              {c.response}
                            </div>
                          ) : (
                            <span style={{ fontSize: '0.78rem', color: '#b54708', fontWeight: 600 }}>
                              Awaiting response
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            className="btn btn-ta-outline btn-sm d-inline-flex align-items-center gap-1"
                            onClick={() => setViewComplaint(c)}
                          >
                            <Eye size={13} /> View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* VIEW COMPLAINT MODAL (Read-Only for Student, Actionable for Admin/Warden) */}
      {viewComplaint && (
        <div
          className="modal d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(16, 24, 40, 0.45)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewComplaint(null);
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom">
                <div>
                  <div className="fw-bold" style={{ fontSize: '0.7rem', color: '#1662e8' }}>
                    COMPLAINT DETAILS
                  </div>
                  <h5 className="modal-title fw-bold text-dark">
                    {viewComplaint.id} · {viewComplaint.subject}
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setViewComplaint(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <div className="modal-body d-flex flex-column gap-3">
                <div className="row g-2">
                  <div className="col-6">
                    <div className="p-2 rounded bg-light border">
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        STUDENT
                      </div>
                      <div className="fw-semibold small text-dark">
                        {viewComplaint.studentName}
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 rounded bg-light border">
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        ROOM &amp; CATEGORY
                      </div>
                      <div className="fw-semibold small text-dark">
                        {viewComplaint.roomNumber} · {viewComplaint.category}
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 rounded bg-light border">
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        SUBMITTED DATE
                      </div>
                      <div className="fw-semibold small text-dark">
                        {formatDate(viewComplaint.date)} · {viewComplaint.time}
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 rounded bg-light border">
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        STATUS
                      </div>
                      <span
                        className="badge rounded-pill mt-1"
                        style={getStatusBadgeStyle(viewComplaint.status)}
                      >
                        {viewComplaint.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded border bg-white">
                  <div className="text-muted fw-bold mb-1" style={{ fontSize: '0.72rem' }}>
                    COMPLAINT DESCRIPTION
                  </div>
                  <p className="mb-0 small text-dark">{viewComplaint.description}</p>
                </div>

                {viewComplaint.attachmentName && (
                  <div className="p-2 rounded border bg-light small">
                    <Paperclip size={13} className="me-1" />
                    <strong>Attachment:</strong> {viewComplaint.attachmentName}
                    {viewComplaint.attachmentData && (
                      <img
                        src={viewComplaint.attachmentData}
                        alt={viewComplaint.attachmentName}
                        className="img-fluid rounded mt-2 d-block"
                        style={{ maxHeight: '200px' }}
                      />
                    )}
                  </div>
                )}

                {viewComplaint.response ? (
                  <div
                    className="p-3 rounded"
                    style={{
                      backgroundColor: '#ecf3ff',
                      border: '1px solid #cfe0ff',
                      borderLeft: '4px solid #1662e8',
                    }}
                  >
                    <div
                      className="d-flex justify-content-between flex-wrap gap-1 mb-1 fw-bold"
                      style={{ fontSize: '0.75rem', color: '#1662e8' }}
                    >
                      <span>Response · {viewComplaint.respondedBy || 'Hostel Staff'}</span>
                      <span>{viewComplaint.respondedAt}</span>
                    </div>
                    <p className="mb-0 small text-dark">{viewComplaint.response}</p>
                  </div>
                ) : (
                  <div
                    className="p-3 rounded small"
                    style={{
                      backgroundColor: '#fff6e5',
                      border: '1px solid #fde3a7',
                      color: '#b54708',
                    }}
                  >
                    No response yet. Pending review from Admin / Warden.
                  </div>
                )}
              </div>
              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-ta-outline btn-sm"
                  onClick={() => setViewComplaint(null)}
                >
                  Close
                </button>
                {isStaff && (
                  <button
                    type="button"
                    className="btn btn-ta-primary btn-sm"
                    onClick={() => {
                      const target = viewComplaint;
                      setViewComplaint(null);
                      openRespondModal(target);
                    }}
                  >
                    Respond / Update Status
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESPOND MODAL (ADMIN / WARDEN ONLY) */}
      {isStaff && respondComplaint && (
        <div
          className="modal d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(16, 24, 40, 0.45)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setRespondComplaint(null);
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form onSubmit={handleSaveResponse} className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom">
                <div>
                  <div className="fw-bold" style={{ fontSize: '0.7rem', color: '#1662e8' }}>
                    RESPOND TO COMPLAINT
                  </div>
                  <h5 className="modal-title fw-bold text-dark">
                    {respondComplaint.id} · {respondComplaint.studentName}
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setRespondComplaint(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <div className="modal-body d-flex flex-column gap-3">
                <div
                  className="p-2 rounded small"
                  style={{ backgroundColor: '#ecf3ff', border: '1px solid #cfe0ff' }}
                >
                  <strong>{respondComplaint.subject}:</strong> {respondComplaint.description}
                </div>

                {respondError && (
                  <div className="alert alert-danger py-2 small mb-0">{respondError}</div>
                )}

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Assign Staff</label>
                    <select
                      className="form-select form-select-sm"
                      value={respondAssign}
                      onChange={(e) => setRespondAssign(e.target.value)}
                    >
                      {STAFF_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold">Complaint Status</label>
                    <select
                      className="form-select form-select-sm"
                      value={respondStatus}
                      onChange={(e) => setRespondStatus(e.target.value)}
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label small fw-semibold">
                    {roleLabel} Response <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Write your response or resolution notes for the student..."
                    value={respondText}
                    onChange={(e) => setRespondText(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-ta-outline btn-sm"
                  onClick={() => setRespondComplaint(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-ta-primary btn-sm">
                  Save Response
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
