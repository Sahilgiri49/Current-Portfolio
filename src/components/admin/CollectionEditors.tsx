import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FileText,
  Mail,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AchievementItem,
  AuditLogItem,
  CertificateItem,
  ContactMessageItem,
  EducationItem,
  ExperienceItem,
  ExperienceTrack,
  MediaItem,
  ProfileData,
  SiteSettingsItem,
  SkillCategoryItem,
  SkillItem,
  SocialLinkItem,
} from '../../types/portfolio';
import { normalizeSlug, sanitizeUrl } from '../../lib/validation/schemas';
import { uploadMediaFile } from '../../lib/firebase/portfolioService';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3] focus:border-[#A8BBA8] focus:outline-none';
const LABEL_CLASS = 'block font-mono-tech text-xs text-[#92979F] mb-1.5';

// ============================================================================
// 1. Profile & Hero Editor
// ============================================================================
export function ProfileEditor({
  profile,
  onSave,
}: {
  profile: ProfileData;
  onSave: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { id: _id, updatedAt: _u, updatedBy: _ub, ...payload } = form;
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Full Name</label>
          <input
            className={INPUT_CLASS}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Location</label>
          <input
            className={INPUT_CLASS}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Professional Positioning</label>
          <input
            className={INPUT_CLASS}
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            required
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Hero Role Subtitle</label>
          <input
            className={INPUT_CLASS}
            value={form.roleSubtitle}
            onChange={(e) => setForm({ ...form, roleSubtitle: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Personal Brand Tagline</label>
          <input
            className={INPUT_CLASS}
            value={form.brandTagline}
            onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Public Contact Email</label>
          <input
            type="email"
            className={INPUT_CLASS}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Hero Introduction</label>
        <textarea
          rows={3}
          className={INPUT_CLASS}
          value={form.heroIntro}
          onChange={(e) => setForm({ ...form, heroIntro: e.target.value })}
          required
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>About Opening Statement (Word-Illuminated)</label>
        <textarea
          rows={2}
          className={INPUT_CLASS}
          value={form.aboutLead}
          onChange={(e) => setForm({ ...form, aboutLead: e.target.value })}
          required
        />
      </div>

      <div>
        <label className={LABEL_CLASS}>About Engineering Narrative</label>
        <textarea
          rows={6}
          className={INPUT_CLASS}
          value={form.aboutStory}
          onChange={(e) => setForm({ ...form, aboutStory: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Preserved Portrait Image URL</label>
          <input
            className={INPUT_CLASS}
            value={form.avatarUrl}
            onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Resume PDF URL</label>
          <input
            className={INPUT_CLASS}
            value={form.resumeUrl}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] disabled:opacity-50 transition-colors cursor-pointer"
      >
        {saving ? 'Saving Profile...' : 'Save Profile & Hero'}
      </button>
    </form>
  );
}

// ============================================================================
// 2. Skills & Categories Manager
// ============================================================================
export function SkillsManager({
  categories,
  skills,
  onSaveCategory,
  onDeleteCategory,
  onSaveSkill,
  onDeleteSkill,
}: {
  categories: SkillCategoryItem[];
  skills: SkillItem[];
  onSaveCategory: (id: string, payload: Record<string, unknown>, isNew: boolean, label: string) => Promise<void>;
  onDeleteCategory: (cat: SkillCategoryItem) => void;
  onSaveSkill: (id: string, payload: Record<string, unknown>, isNew: boolean, label: string) => Promise<void>;
  onDeleteSkill: (skill: SkillItem) => void;
}) {
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id ?? '');
  const [skillName, setSkillName] = useState('');
  const [skillNote, setSkillNote] = useState('');

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const id = normalizeSlug(catName) || `cat-${Date.now()}`;
    await onSaveCategory(
      id,
      {
        name: catName.trim(),
        description: catDesc.trim(),
        published: true,
        sortOrder: categories.length,
      },
      true,
      catName.trim()
    );
    setCatName('');
    setCatDesc('');
    setSelectedCatId(id);
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCat = selectedCatId || categories[0]?.id;
    if (!targetCat || !skillName.trim()) return;
    const id = `skill-${normalizeSlug(skillName)}-${Date.now().toString(36).slice(-4)}`;
    await onSaveSkill(
      id,
      {
        categoryId: targetCat,
        name: skillName.trim(),
        proficiencyNote: skillNote.trim(),
        published: true,
        sortOrder: skills.filter((s) => s.categoryId === targetCat).length,
      },
      true,
      skillName.trim()
    );
    setSkillName('');
    setSkillNote('');
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAddCategory} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
          <h3 className="font-display text-base font-semibold">Add Skill Category</h3>
          <div>
            <label className={LABEL_CLASS}>Category Name</label>
            <input
              className={INPUT_CLASS}
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g., Cloud Infrastructure"
              required
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Description</label>
            <input
              className={INPUT_CLASS}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Concise editorial note"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </form>

        <form onSubmit={handleAddSkill} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
          <h3 className="font-display text-base font-semibold">Add Technology</h3>
          <div>
            <label className={LABEL_CLASS}>Category</label>
            <select
              className={INPUT_CLASS}
              value={selectedCatId || categories[0]?.id || ''}
              onChange={(e) => setSelectedCatId(e.target.value)}
              required
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Technology Name</label>
              <input
                className={INPUT_CLASS}
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="e.g., PostgreSQL"
                required
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Scope Note (optional)</label>
              <input
                className={INPUT_CLASS}
                value={skillNote}
                onChange={(e) => setSkillNote(e.target.value)}
                placeholder="e.g., Fundamentals"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={categories.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Technology</span>
          </button>
        </form>
      </div>

      {/* Directory List */}
      <div className="space-y-4">
        {categories.map((cat) => {
          const catSkills = skills.filter((s) => s.categoryId === cat.id);
          return (
            <div key={cat.id} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-[#2C3035] pb-3">
                <div>
                  <h4 className="font-display text-base font-semibold text-[#E8E8E3]">{cat.name}</h4>
                  <p className="text-xs text-[#92979F]">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat)}
                  aria-label={`Delete category ${cat.name}`}
                  className="p-2 text-[#92979F] hover:text-[#E5989B] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {catSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 border border-[#2C3035] bg-[#101112] text-xs"
                  >
                    <span className="text-[#E8E8E3] truncate">
                      {sk.name}
                      {sk.proficiencyNote ? (
                        <span className="text-[#92979F] ml-1.5">· {sk.proficiencyNote}</span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteSkill(sk)}
                      aria-label={`Delete ${sk.name}`}
                      className="text-[#92979F] hover:text-[#E5989B] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 3. Experience Manager
// ============================================================================
export function ExperienceManager({
  experiences,
  onSave,
  onDelete,
  onReorder,
}: {
  experiences: ExperienceItem[];
  onSave: (id: string, payload: Record<string, unknown>, isNew: boolean, label: string) => Promise<void>;
  onDelete: (item: ExperienceItem) => void;
  onReorder: (a: ExperienceItem, b: ExperienceItem) => Promise<void>;
}) {
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [track, setTrack] = useState<ExperienceTrack>('Technical Experience');
  const [period, setPeriod] = useState('');
  const [statusLabel, setStatusLabel] = useState('');
  const [location, setLocation] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [published, setPublished] = useState(true);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `${normalizeSlug(organization)}-${Date.now().toString(36).slice(-4)}`;
    await onSave(
      id,
      {
        role: role.trim(),
        organization: organization.trim(),
        track,
        period: period.trim(),
        statusLabel: statusLabel.trim(),
        location: location.trim(),
        responsibilities: responsibilities
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        published,
        featured: false,
        sortOrder: experiences.length,
      },
      true,
      `${role.trim()} at ${organization.trim()}`
    );
    setRole('');
    setOrganization('');
    setPeriod('');
    setStatusLabel('');
    setLocation('');
    setResponsibilities('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
        <h3 className="font-display text-base font-semibold">Add Experience or Leadership Role</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Role *</label>
            <input className={INPUT_CLASS} value={role} onChange={(e) => setRole(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>Organization *</label>
            <input
              className={INPUT_CLASS}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              required
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Track</label>
            <select
              className={INPUT_CLASS}
              value={track}
              onChange={(e) => setTrack(e.target.value as ExperienceTrack)}
            >
              <option value="Technical Experience">Technical Experience</option>
              <option value="Community & Leadership">Community &amp; Leadership</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Period *</label>
            <input
              className={INPUT_CLASS}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g., Current or May 2025 – July 2025"
              required
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Status Label</label>
            <input
              className={INPUT_CLASS}
              value={statusLabel}
              onChange={(e) => setStatusLabel(e.target.value)}
              placeholder="Internship / Community"
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Location</label>
            <input className={INPUT_CLASS} value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Responsibilities (1 bullet per line) *</label>
          <textarea
            rows={3}
            className={INPUT_CLASS}
            value={responsibilities}
            onChange={(e) => setResponsibilities(e.target.value)}
            required
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs text-[#E8E8E3]">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published</span>
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {experiences.map((exp, idx) => (
          <div
            key={exp.id}
            className="border border-[#2C3035] bg-[#191B1E] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="font-mono-tech text-xs text-[#A8BBA8]">
                {exp.period} · {exp.track} · {exp.published ? 'Published' : 'Draft'}
              </p>
              <h4 className="font-display text-lg font-semibold text-[#E8E8E3]">
                {exp.role} — {exp.organization}
              </h4>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => onReorder(exp, experiences[idx - 1])}
                aria-label={`Move ${exp.role} up`}
                className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === experiences.length - 1}
                onClick={() => onReorder(exp, experiences[idx + 1])}
                aria-label={`Move ${exp.role} down`}
                className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onSave(
                    exp.id,
                    { ...exp, published: !exp.published },
                    false,
                    `${exp.published ? 'Unpublished' : 'Published'} ${exp.role}`
                  )
                }
                className="px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
              >
                {exp.published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => onDelete(exp)}
                aria-label={`Delete ${exp.role}`}
                className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E5989B] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 4. Education Manager
// ============================================================================
export function EducationManager({
  education,
  onSave,
  onDelete,
}: {
  education: EducationItem[];
  onSave: (id: string, payload: Record<string, unknown>, isNew: boolean, label: string) => Promise<void>;
  onDelete: (item: EducationItem) => void;
}) {
  const [institution, setInstitution] = useState('');
  const [degree, setDegree] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [grade, setGrade] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `edu-${normalizeSlug(degree)}-${Date.now().toString(36).slice(-4)}`;
    await onSave(
      id,
      {
        institution: institution.trim(),
        degree: degree.trim(),
        specialization: specialization.trim(),
        location: location.trim(),
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        grade: grade.trim(),
        description: description.trim(),
        logoUrl: '',
        published: true,
        sortOrder: education.length,
      },
      true,
      degree.trim()
    );
    setInstitution('');
    setDegree('');
    setSpecialization('');
    setLocation('');
    setStartDate('');
    setEndDate('');
    setGrade('');
    setDescription('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
        <h3 className="font-display text-base font-semibold">Add Education Entry</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Degree / Program *</label>
            <input className={INPUT_CLASS} value={degree} onChange={(e) => setDegree(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>Institution *</label>
            <input
              className={INPUT_CLASS}
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className={LABEL_CLASS}>Specialization</label>
            <input
              className={INPUT_CLASS}
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Start Date</label>
            <input className={INPUT_CLASS} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLASS}>End / Expected *</label>
            <input className={INPUT_CLASS} value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>Grade / Percentage</label>
            <input className={INPUT_CLASS} value={grade} onChange={(e) => setGrade(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Description</label>
          <textarea
            rows={2}
            className={INPUT_CLASS}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Education</span>
        </button>
      </form>

      <div className="space-y-3">
        {education.map((edu) => (
          <div
            key={edu.id}
            className="border border-[#2C3035] bg-[#191B1E] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-mono-tech text-xs text-[#A8BBA8]">
                {edu.endDate} · {edu.grade || 'Verified'}
              </p>
              <h4 className="font-display text-lg font-semibold">{edu.degree}</h4>
              <p className="text-xs text-[#92979F]">{edu.institution}</p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(edu)}
              aria-label={`Delete ${edu.degree}`}
              className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E5989B] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 5. Achievements & Certificates Manager
// ============================================================================
export function MilestoneManager({
  kind,
  items,
  onSave,
  onDelete,
}: {
  kind: 'achievements' | 'certificates';
  items: Array<AchievementItem | CertificateItem>;
  onSave: (id: string, payload: Record<string, unknown>, isNew: boolean, label: string) => Promise<void>;
  onDelete: (item: AchievementItem | CertificateItem) => void;
}) {
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [category, setCategory] = useState(kind === 'certificates' ? 'Certification' : 'Cloud Milestone');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [verificationUrl, setVerificationUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile({
        file,
        folder: kind === 'certificates' ? 'certificates' : 'achievements',
        visibility: 'public',
        altText: title || file.name,
      });
      if (file.type === 'application/pdf') {
        setPdfUrl(uploaded.url);
      } else {
        setImageUrl(uploaded.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `${kind.slice(0, 4)}-${normalizeSlug(title)}-${Date.now().toString(36).slice(-4)}`;
    await onSave(
      id,
      {
        title: title.trim(),
        issuer: issuer.trim(),
        category: category.trim(),
        date: date.trim(),
        description: description.trim(),
        imageUrl: sanitizeUrl(imageUrl),
        pdfUrl: sanitizeUrl(pdfUrl),
        credentialId: credentialId.trim(),
        verificationUrl: sanitizeUrl(verificationUrl),
        published: true,
        featured: false,
        sortOrder: items.length,
      },
      true,
      title.trim()
    );
    setTitle('');
    setIssuer('');
    setDate('');
    setDescription('');
    setCredentialId('');
    setVerificationUrl('');
    setImageUrl('');
    setPdfUrl('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
        <h3 className="font-display text-base font-semibold capitalize">
          Add {kind === 'certificates' ? 'Verified Certificate' : 'Achievement'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Title *</label>
            <input className={INPUT_CLASS} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>Issuer *</label>
            <input className={INPUT_CLASS} value={issuer} onChange={(e) => setIssuer(e.target.value)} required />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Category *</label>
            <input className={INPUT_CLASS} value={category} onChange={(e) => setCategory(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>Date / Standing</label>
            <input className={INPUT_CLASS} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Credential ID</label>
            <input
              className={INPUT_CLASS}
              value={credentialId}
              onChange={(e) => setCredentialId(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>Verification URL</label>
          <input
            type="url"
            className={INPUT_CLASS}
            value={verificationUrl}
            onChange={(e) => setVerificationUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Description</label>
          <textarea
            rows={2}
            className={INPUT_CLASS}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Certificate Image / PDF'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save Entry</span>
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <p className="text-sm text-[#92979F]">No entries stored in this collection yet.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="border border-[#2C3035] bg-[#191B1E] p-5 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-mono-tech text-xs text-[#A8BBA8]">
                  {item.category} · {item.issuer} {item.date ? `· ${item.date}` : ''}
                </p>
                <h4 className="font-display text-base font-semibold">{item.title}</h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSave(
                      item.id,
                      { ...item, published: !item.published },
                      false,
                      `Toggled publish state for ${item.title}`
                    )
                  }
                  className="px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
                >
                  {item.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  aria-label={`Delete ${item.title}`}
                  className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E5989B] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. Social Links Manager
// ============================================================================
export function SocialLinksManager({
  links,
  onSave,
  onDelete,
}: {
  links: SocialLinkItem[];
  onSave: (id: string, payload: Record<string, unknown>, isNew: boolean, label: string) => Promise<void>;
  onDelete: (item: SocialLinkItem) => void;
}) {
  const [platform, setPlatform] = useState('');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const safe = sanitizeUrl(url);
    if (!safe) return;
    const id = normalizeSlug(platform) || `link-${Date.now()}`;
    await onSave(
      id,
      {
        platform: platform.trim(),
        label: label.trim(),
        url: safe,
        published: true,
        sortOrder: links.length,
      },
      true,
      platform.trim()
    );
    setPlatform('');
    setLabel('');
    setUrl('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleAdd} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
        <h3 className="font-display text-base font-semibold">Add Verified Social Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Platform *</label>
            <input className={INPUT_CLASS} value={platform} onChange={(e) => setPlatform(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>Display Label *</label>
            <input className={INPUT_CLASS} value={label} onChange={(e) => setLabel(e.target.value)} required />
          </div>
          <div>
            <label className={LABEL_CLASS}>URL (https:// or mailto:) *</label>
            <input className={INPUT_CLASS} value={url} onChange={(e) => setUrl(e.target.value)} required />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Social Link</span>
        </button>
      </form>

      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link.id}
            className="border border-[#2C3035] bg-[#191B1E] p-4 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-sm font-medium text-[#E8E8E3]">{link.platform}</p>
              <p className="font-mono-tech text-xs text-[#92979F]">{link.url}</p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(link)}
              aria-label={`Delete ${link.platform}`}
              className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E5989B] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 7. Media Library & Resume Management
// ============================================================================
export function MediaAndResumeManager({
  mode,
  media,
  profile,
  onUploaded,
  onDeleteMedia,
  onUpdateResumeUrl,
}: {
  mode: 'media' | 'resume';
  media: MediaItem[];
  profile: ProfileData;
  onUploaded: () => Promise<void>;
  onDeleteMedia: (item: MediaItem) => void;
  onUpdateResumeUrl: (url: string) => Promise<void>;
}) {
  const [folder, setFolder] = useState<'profile' | 'projects' | 'achievements' | 'certificates' | 'documents'>(
    mode === 'resume' ? 'documents' : 'projects'
  );
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [altText, setAltText] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrMsg('');
    try {
      const uploaded = await uploadMediaFile({
        file,
        folder: mode === 'resume' ? 'documents' : folder,
        visibility: mode === 'resume' ? 'public' : visibility,
        altText: altText || file.name,
        onProgress: setProgress,
      });
      if (mode === 'resume') {
        await onUpdateResumeUrl(uploaded.url);
      }
      await onUploaded();
      setAltText('');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  if (mode === 'resume') {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="border border-[#2C3035] bg-[#191B1E] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold">Active Resume PDF</h3>
              <p className="font-mono-tech text-xs text-[#92979F] break-all mt-1">
                {profile.resumeUrl}
              </p>
            </div>
            <a
              href={sanitizeUrl(profile.resumeUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Open PDF</span>
            </a>
          </div>

          {errMsg && <p className="text-xs text-[#E5989B]">{errMsg}</p>}

          <div className="pt-4 border-t border-[#2C3035]">
            <label className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{uploading ? `Uploading Resume (${progress}%)` : 'Upload Replacement Resume PDF'}</span>
              <input
                type="file"
                accept="application/pdf"
                disabled={uploading}
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-4">
        <h3 className="font-display text-base font-semibold">Upload Media Asset</h3>
        {errMsg && <p className="text-xs text-[#E5989B]">{errMsg}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Folder</label>
            <select
              className={INPUT_CLASS}
              value={folder}
              onChange={(e) => setFolder(e.target.value as typeof folder)}
            >
              <option value="projects">Projects</option>
              <option value="profile">Profile</option>
              <option value="achievements">Achievements</option>
              <option value="certificates">Certificates</option>
              <option value="documents">Documents</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Visibility</label>
            <select
              className={INPUT_CLASS}
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
            >
              <option value="public">Public (Published)</option>
              <option value="private">Private (Admin Drafts Only)</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Accessible Alt Text</label>
            <input
              className={INPUT_CLASS}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive image alternative text"
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? `Uploading ${progress}%` : 'Choose Image or PDF (Max 5–10MB)'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
            disabled={uploading}
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {media.map((item) => (
          <div key={item.id} className="border border-[#2C3035] bg-[#191B1E] p-4 space-y-3">
            {item.mimeType.startsWith('image/') ? (
              <img
                src={item.url}
                alt={item.altText || item.fileName}
                className="w-full h-36 object-cover border border-[#2C3035]"
              />
            ) : (
              <div className="w-full h-36 border border-[#2C3035] bg-[#101112] flex items-center justify-center font-mono-tech text-xs text-[#92979F]">
                PDF Document
              </div>
            )}
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#E8E8E3] truncate">{item.fileName}</p>
              <p className="font-mono-tech text-[11px] text-[#92979F]">
                {item.visibility} · {Math.round(item.sizeBytes / 1024)} KB
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#2C3035]">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(item.url);
                  setCopiedId(item.id);
                  setTimeout(() => setCopiedId(''), 1500);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#A8BBA8] hover:underline cursor-pointer"
              >
                {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === item.id ? 'Copied' : 'Copy URL'}</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteMedia(item)}
                aria-label={`Delete ${item.fileName}`}
                className="text-[#92979F] hover:text-[#E5989B] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 8. Contact Messages Inbox
// ============================================================================
export function ContactMessagesManager({
  messages,
  onMarkStatus,
  onDelete,
}: {
  messages: ContactMessageItem[];
  onMarkStatus: (id: string, status: 'unread' | 'read' | 'archived') => Promise<void>;
  onDelete: (item: ContactMessageItem) => void;
}) {
  if (messages.length === 0) {
    return (
      <div className="border border-[#2C3035] bg-[#191B1E] p-8 text-sm text-[#92979F]">
        No visitor contact messages recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg) => (
        <article key={msg.id} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C3035] pb-3">
            <div>
              <p className="font-display text-base font-semibold text-[#E8E8E3]">
                {msg.subject || msg.name}
              </p>
              <p className="font-mono-tech text-xs text-[#92979F]">
                {msg.subject ? `${msg.name} · ` : ''}
                {msg.email} · {msg.status}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onMarkStatus(msg.id, msg.status === 'read' ? 'unread' : 'read')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Mark {msg.status === 'read' ? 'Unread' : 'Read'}</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(msg)}
                aria-label={`Delete message from ${msg.name}`}
                className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E5989B] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <p className="text-sm text-[#E8E8E3]/88 whitespace-pre-wrap leading-relaxed">
            {msg.message}
          </p>
        </article>
      ))}
    </div>
  );
}

// ============================================================================
// 9. Site Settings & Audit Log Viewer
// ============================================================================
export function SiteSettingsManager({
  settings,
  auditLogs,
  emailJsConfigured,
  onSave,
}: {
  settings: SiteSettingsItem;
  auditLogs: AuditLogItem[];
  emailJsConfigured: boolean;
  onSave: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { id: _id, updatedAt: _u, updatedBy: _ub, ...payload } = form;
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10 max-w-3xl">
      <form onSubmit={handleSubmit} className="border border-[#2C3035] bg-[#191B1E] p-6 space-y-5">
        <h3 className="font-display text-base font-semibold">SEO &amp; Site Settings</h3>
        <div>
          <label className={LABEL_CLASS}>Site Title</label>
          <input
            className={INPUT_CLASS}
            value={form.siteTitle}
            onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
            required
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Meta Description</label>
          <textarea
            rows={3}
            className={INPUT_CLASS}
            value={form.metaDescription}
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            required
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Canonical URL</label>
          <input
            className={INPUT_CLASS}
            value={form.canonicalUrl}
            onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
          />
        </div>
        <div className="p-4 border border-[#2C3035] bg-[#101112] font-mono-tech text-xs text-[#92979F]">
          EmailJS Integration:{' '}
          <span className={emailJsConfigured ? 'text-[#A8BBA8]' : 'text-[#D4B483]'}>
            {emailJsConfigured ? 'Active (Contact Us + Auto-Reply)' : 'Pending Configuration'}
          </span>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Site Settings'}
        </button>
      </form>

      <div className="space-y-3">
        <h3 className="font-display text-base font-semibold">Recent Administrative Audit Logs</h3>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[#92979F]">No administrative mutations logged yet.</p>
        ) : (
          <div className="border border-[#2C3035] divide-y divide-[#2C3035] bg-[#191B1E]">
            {auditLogs.slice(0, 15).map((log) => (
              <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-mono-tech text-[#A8BBA8] mr-2">{log.action}</span>
                  <span className="text-[#E8E8E3]">{log.summary}</span>
                </div>
                <span className="font-mono-tech text-[#92979F] shrink-0">
                  {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
