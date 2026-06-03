import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setActiveApplicationId, updateApplication, deleteApplication, addTask, toggleTask, deleteTask, addContact, deleteContact, addInterview, deleteInterview } from "@/store/jobsSlice";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Briefcase, Calendar, CheckSquare, Users, Edit2, Trash, Plus, Check, Link, MapPin, DollarSign, Clock, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import JobForm from "../form/JobForm";

export default function JobDetailSheet() {
  const dispatch = useAppDispatch();
  const activeJobId = useAppSelector((state) => state.jobs.activeApplicationId);
  const job = useAppSelector((state) => 
    state.jobs.applications.find((a) => a.id === activeJobId)
  );

  const [activeTab, setActiveTab] = useState<"overview" | "tasks" | "interviews" | "contacts">("overview");
  const [isEditing, setIsEditing] = useState(false);

  // Sub-resource states
  const [newTaskTitle, setNewTaskTitle] = useState("");
  
  const [newContact, setNewContact] = useState({ name: "", role: "", email: "", phone: "", notes: "" });
  const [isAddingContact, setIsAddingContact] = useState(false);

  const [newInterview, setNewInterview] = useState({ title: "", date: "", type: "video" as any, notes: "" });
  const [isAddingInterview, setIsAddingInterview] = useState(false);

  const [notesText, setNotesText] = useState(job?.notes || "");
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  if (!job) return null;

  const handleClose = () => {
    dispatch(setActiveApplicationId(null));
    setIsEditing(false);
    setIsAddingContact(false);
    setIsAddingInterview(false);
    setIsEditingNotes(false);
  };

  const handleSaveNotes = () => {
    dispatch(updateApplication({ id: job.id, notes: notesText }));
    setIsEditingNotes(false);
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    dispatch(addTask({ applicationId: job.id, title: newTaskTitle.trim() }));
    setNewTaskTitle("");
  };

  const handleAddContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.name.trim()) return;
    dispatch(addContact({ applicationId: job.id, contact: newContact }));
    setNewContact({ name: "", role: "", email: "", phone: "", notes: "" });
    setIsAddingContact(false);
  };

  const handleAddInterviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInterview.title.trim() || !newInterview.date) return;
    dispatch(addInterview({ applicationId: job.id, interview: { ...newInterview, completed: false } }));
    setNewInterview({ title: "", date: "", type: "video", notes: "" });
    setIsAddingInterview(false);
  };



  // Format date relative to user locale
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Sheet open={!!activeJobId} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent className="sm:max-w-lg md:max-w-xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 p-0 overflow-y-auto flex flex-col h-full">
        {isEditing ? (
          <div className="p-6">
            <SheetHeader className="p-0 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
              <SheetTitle className="text-base font-bold">Edit Job Details</SheetTitle>
            </SheetHeader>
            <JobForm job={job} onClose={() => setIsEditing(false)} />
          </div>
        ) : (
          <>
            {/* Header section with company title and actions */}
            <div className="p-6 pb-4 bg-slate-50/50 dark:bg-slate-950/20 border-b border-slate-150 dark:border-slate-850">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {job.phase}
                    </span>
                    <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      job.status === "offered" ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40" :
                      job.status === "rejected" ? "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/40" :
                      "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/40"
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                    {job.role}
                  </h3>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                    {job.companyName}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pt-1">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                    title="Edit Job Info"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete the application for ${job.companyName}?`)) {
                        dispatch(setActiveApplicationId(null));
                        dispatch(deleteApplication(job.id));
                      }
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
                    title="Delete Application"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-1 mt-6 border-b border-slate-200 dark:border-slate-800">
                {[
                  { id: "overview", label: "Overview", icon: Briefcase },
                  { id: "tasks", label: "Checklist", icon: CheckSquare },
                  { id: "interviews", label: "Interviews", icon: Calendar },
                  { id: "contacts", label: "Contacts", icon: Users },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-2 px-3 py-2 border-b-2 font-medium text-xs transition-all ${
                        activeTab === tab.id
                          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                          : "border-transparent text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-350"
                      }`}
                    >
                      <Icon size={13} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content body based on active tab */}
            <div className="flex-1 p-6 overflow-y-auto">
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Grid details */}
                  <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/30 p-4 rounded-xl border border-slate-100 dark:border-slate-850/50">
                    <div className="flex items-center gap-3">
                      <Clock size={16} className="text-slate-400" />
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Applied On</span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{formatDate(job.appliedDate)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <MapPin size={16} className="text-slate-400" />
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Location</span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate block">
                          {job.location || "Not Specified"} ({job.locationType})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <DollarSign size={16} className="text-slate-400" />
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Salary / Comp</span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{job.salaryRange || "Not Listed"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link size={16} className="text-slate-400" />
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Job Posting</span>
                        {job.jobUrl ? (
                          <a
                            href={job.jobUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                          >
                            <span>Link</span>
                            <ExternalLink size={10} />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-500">None</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  {job.tags.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tags</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {job.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes Editor */}
                  <div className="border-t border-slate-150 dark:border-slate-800/80 pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Application Notes</h4>
                      {!isEditingNotes ? (
                        <button
                          onClick={() => {
                            setNotesText(job.notes || "");
                            setIsEditingNotes(true);
                          }}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          Edit Notes
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setIsEditingNotes(false)}
                            className="text-xs text-slate-400 hover:text-slate-600 font-medium"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleSaveNotes}
                            className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditingNotes ? (
                      <textarea
                        value={notesText}
                        onChange={(e) => setNotesText(e.target.value)}
                        placeholder="Add preparation details, link cover letter drafts, or write down hiring notes here..."
                        rows={8}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 p-3 text-xs outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    ) : (
                      <div className="rounded-xl bg-slate-50/40 dark:bg-slate-950/10 border border-slate-100 dark:border-slate-850 p-4 text-xs font-sans text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed min-h-[100px]">
                        {job.notes ? job.notes : "No notes yet. Click Edit to add some notes."}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: TASKS CHECKLIST */}
              {activeTab === "tasks" && (
                <div className="space-y-4">
                  {/* Task Add Form */}
                  <form onSubmit={handleAddTaskSubmit} className="flex gap-2">
                    <Input
                      placeholder="Add follow-up task, prep step..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="flex-1"
                    />
                    <button
                      type="submit"
                      className="px-3 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center shadow-xs"
                    >
                      <Plus size={14} />
                    </button>
                  </form>

                  {/* Tasks List */}
                  <div className="space-y-2 mt-4">
                    {job.tasks.length === 0 ? (
                      <div className="text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        <p className="text-xs text-slate-400">No checklist items defined yet.</p>
                      </div>
                    ) : (
                      job.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between p-3 border border-slate-200/60 dark:border-slate-800/80 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950/30 group"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              onClick={() => dispatch(toggleTask({ applicationId: job.id, taskId: task.id }))}
                              className={`h-4.5 w-4.5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                                task.completed
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "border-slate-300 dark:border-slate-700 hover:border-indigo-500"
                              }`}
                            >
                              {task.completed && <Check size={12} />}
                            </button>
                            <span
                              className={`text-xs truncate font-medium ${
                                task.completed
                                  ? "line-through text-slate-400 dark:text-slate-500"
                                  : "text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {task.title}
                            </span>
                          </div>
                          <button
                            onClick={() => dispatch(deleteTask({ applicationId: job.id, taskId: task.id }))}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Remove Task"
                          >
                            <Trash size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: INTERVIEWS */}
              {activeTab === "interviews" && (
                <div className="space-y-4">
                  {/* Interview Add Form Trigger */}
                  {!isAddingInterview ? (
                    <button
                      onClick={() => setIsAddingInterview(true)}
                      className="w-full py-2 border border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Plus size={14} />
                      <span>Schedule Interview Session</span>
                    </button>
                  ) : (
                    <form onSubmit={handleAddInterviewSubmit} className="space-y-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 p-4 rounded-xl">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Interview Title</label>
                        <Input
                          placeholder="e.g. Technical Coding, HM Screen"
                          value={newInterview.title}
                          onChange={(e) => setNewInterview({ ...newInterview, title: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Date & Time</label>
                          <Input
                            type="datetime-local"
                            value={newInterview.date}
                            onChange={(e) => setNewInterview({ ...newInterview, date: e.target.value })}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Session Type</label>
                          <select
                            value={newInterview.type}
                            onChange={(e) => setNewInterview({ ...newInterview, type: e.target.value as any })}
                            className="h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent px-2.5 py-1 text-xs outline-none text-slate-800 dark:text-slate-100"
                          >
                            <option value="video">Video Call</option>
                            <option value="phone">Phone Call</option>
                            <option value="onsite">Onsite Panel</option>
                            <option value="take-home">Take Home Project</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Preparation / Notes</label>
                        <Input
                          placeholder="Interviewer names, focus topics..."
                          value={newInterview.notes}
                          onChange={(e) => setNewInterview({ ...newInterview, notes: e.target.value })}
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsAddingInterview(false)}
                          className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
                        >
                          Add Session
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Interviews List */}
                  <div className="space-y-3 mt-4">
                    {job.interviews.length === 0 ? (
                      <div className="text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        <p className="text-xs text-slate-400">No interviews logged yet.</p>
                      </div>
                    ) : (
                      job.interviews.map((interview) => (
                        <div
                          key={interview.id}
                          className="p-4 border border-slate-200/60 dark:border-slate-800/80 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950/20 relative group"
                        >
                          <button
                            onClick={() => dispatch(deleteInterview({ applicationId: job.id, interviewId: interview.id }))}
                            className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-1"
                            title="Delete Interview"
                          >
                            <Trash size={12} />
                          </button>
                          
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{interview.title}</span>
                            <span className="text-[9px] font-semibold bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 px-2 py-0.5 rounded uppercase">
                              {interview.type}
                            </span>
                          </div>

                          <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mb-2">
                            {formatDateTime(interview.date)}
                          </div>

                          {interview.notes && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans pl-2 border-l-2 border-slate-200 dark:border-slate-800">
                              {interview.notes}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: CONTACTS */}
              {activeTab === "contacts" && (
                <div className="space-y-4">
                  {/* Contact Add Form Trigger */}
                  {!isAddingContact ? (
                    <button
                      onClick={() => setIsAddingContact(true)}
                      className="w-full py-2 border border-dashed border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Plus size={14} />
                      <span>Add Network Contact</span>
                    </button>
                  ) : (
                    <form onSubmit={handleAddContactSubmit} className="space-y-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 p-4 rounded-xl">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Contact Name *</label>
                        <Input
                          placeholder="e.g. John Doe"
                          value={newContact.name}
                          onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Company Role</label>
                          <Input
                            placeholder="e.g. Recruiter, Engineer"
                            value={newContact.role}
                            onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Email</label>
                          <Input
                            placeholder="e.g. email@company.com"
                            value={newContact.email}
                            onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Phone</label>
                          <Input
                            placeholder="e.g. +1..."
                            value={newContact.phone}
                            onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Notes</label>
                          <Input
                            placeholder="Met on LinkedIn, referrer..."
                            value={newContact.notes}
                            onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsAddingContact(false)}
                          className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
                        >
                          Save Contact
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Contacts List */}
                  <div className="space-y-3 mt-4">
                    {job.contacts.length === 0 ? (
                      <div className="text-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                        <p className="text-xs text-slate-400">No contacts saved for this company.</p>
                      </div>
                    ) : (
                      job.contacts.map((contact) => (
                        <div
                          key={contact.id}
                          className="p-4 border border-slate-200/60 dark:border-slate-800/80 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950/20 relative group text-left"
                        >
                          <button
                            onClick={() => dispatch(deleteContact({ applicationId: job.id, contactId: contact.id }))}
                            className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-1"
                            title="Delete Contact"
                          >
                            <Trash size={12} />
                          </button>

                          <div className="mb-2">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">{contact.name}</span>
                            {contact.role && (
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{contact.role}</span>
                            )}
                          </div>

                          <div className="space-y-1 text-xs">
                            {contact.email && (
                              <div className="flex items-center gap-1.5 text-slate-650 dark:text-slate-400">
                                <span className="text-slate-400 font-semibold">Email:</span>
                                <a href={`mailto:${contact.email}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">{contact.email}</a>
                              </div>
                            )}
                            {contact.phone && (
                              <div className="flex items-center gap-1.5 text-slate-650 dark:text-slate-400">
                                <span className="text-slate-400 font-semibold">Phone:</span>
                                <span>{contact.phone}</span>
                              </div>
                            )}
                            {contact.notes && (
                              <div className="mt-2 text-slate-500 dark:text-slate-405 leading-relaxed bg-slate-50/50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850">
                                {contact.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
