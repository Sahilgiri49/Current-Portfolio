import React, { useState } from 'react';
import { Eye, Upload, X } from 'lucide-react';
import type { ProjectItem, ProjectStatus, ProjectVisualizerType } from '../../types/portfolio';
import {
  hasDuplicateSlug,
  normalizeSlug,
  projectSchema,
} from '../../lib/validation/schemas';
import { uploadMediaFile } from '../../lib/firebase/portfolioService';
import { ProjectVisualizer } from '../projects/ProjectVisualizer';

interface ProjectEditorModalProps {
  initialProject: ProjectItem | null;
  existingProjects: ProjectItem[];
  onSave: (projectId: string, payload: Record<string, unknown>, isNew: boolean, title: string) => Promise<void>;
  onClose: () => void;
}

function splitLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ProjectEditorModal({
  initialProject,
  existingProjects,
  onSave,
  onClose,
}: ProjectEditorModalProps) {
  const isNew = !initialProject;

  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [slug, setSlug] = useState(initialProject?.slug ?? '');
  const [subtitle, setSubtitle] = useState(initialProject?.subtitle ?? '');
  const [shortDescription, setShortDescription] = useState(initialProject?.shortDescription ?? '');
  const [detailedDescription, setDetailedDescription] = useState(initialProject?.detailedDescription ?? '');
  const [problemStatement, setProblemStatement] = useState(initialProject?.problemStatement ?? '');
  const [solution, setSolution] = useState(initialProject?.solution ?? '');
  const [contribution, setContribution] = useState(initialProject?.contribution ?? '');
  const [technicalArchitecture, setTechnicalArchitecture] = useState(
    initialProject?.technicalArchitecture ?? ''
  );
  const [techStackText, setTechStackText] = useState((initialProject?.techStack ?? []).join(', '));
  const [featuresText, setFeaturesText] = useState((initialProject?.features ?? []).join('\n'));
  const [challengesText, setChallengesText] = useState((initialProject?.challenges ?? []).join('\n'));
  const [outcomesText, setOutcomesText] = useState((initialProject?.outcomes ?? []).join('\n'));
  const [screenshots, setScreenshots] = useState<string[]>(initialProject?.screenshots ?? []);
  const [visualizerType, setVisualizerType] = useState<ProjectVisualizerType>(
    initialProject?.visualizerType ?? 'architecture'
  );
  const [githubUrl, setGithubUrl] = useState(initialProject?.githubUrl ?? '');
  const [liveDemoUrl, setLiveDemoUrl] = useState(initialProject?.liveDemoUrl ?? '');
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status ?? 'Completed');
  const [year, setYear] = useState(initialProject?.year ?? String(new Date().getFullYear()));
  const [published, setPublished] = useState(initialProject?.published ?? false);
  const [featured, setFeatured] = useState(initialProject?.featured ?? false);
  const [sortOrder, setSortOrder] = useState<number>(
    initialProject?.sortOrder ?? existingProjects.length
  );

  const [previewMode, setPreviewMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isNew) {
      setSlug(normalizeSlug(val));
    }
  };

  const handleUploadScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const uploaded = await uploadMediaFile({
        file,
        folder: 'projects',
        visibility: published ? 'public' : 'private',
        altText: `${title || 'Project'} screenshot`,
        onProgress: setUploadProgress,
      });
      setScreenshots((prev) => [...prev, uploaded.url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Screenshot upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const buildCandidatePayload = () => {
    const cleanSlug = normalizeSlug(slug || title);
    const techStack = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      slug: cleanSlug,
      title: title.trim(),
      subtitle: subtitle.trim(),
      shortDescription: shortDescription.trim(),
      detailedDescription: detailedDescription.trim(),
      problemStatement: problemStatement.trim(),
      solution: solution.trim(),
      contribution: contribution.trim(),
      technicalArchitecture: technicalArchitecture.trim(),
      techStack,
      features: splitLines(featuresText),
      challenges: splitLines(challengesText),
      outcomes: splitLines(outcomesText),
      screenshots,
      visualizerType,
      githubUrl: githubUrl.trim(),
      liveDemoUrl: liveDemoUrl.trim(),
      status,
      year: year.trim(),
      published,
      featured,
      sortOrder: Number(sortOrder) || 0,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const candidate = buildCandidatePayload();

    if (hasDuplicateSlug(candidate.slug, existingProjects, initialProject?.id)) {
      setError(`Slug "${candidate.slug}" is already used by another project. Choose a unique slug.`);
      return;
    }

    const parsed = projectSchema.safeParse(candidate);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check the project fields.');
      return;
    }

    setSaving(true);
    try {
      const docId = initialProject?.id || parsed.data.slug;
      await onSave(docId, parsed.data as Record<string, unknown>, isNew, parsed.data.title);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const previewProject: ProjectItem = {
    id: initialProject?.id ?? 'preview',
    ...buildCandidatePayload(),
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-editor-heading"
      className="fixed inset-0 z-50 bg-[#101112]/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#191B1E] border border-[#2C3035] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#2C3035]">
          <h2 id="project-editor-heading" className="font-display text-lg font-semibold text-[#E8E8E3]">
            {isNew ? 'New Engineering Project' : `Edit Project: ${initialProject.title}`}
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                previewMode
                  ? 'border-[#A8BBA8] text-[#A8BBA8] bg-[#101112]'
                  : 'border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{previewMode ? 'Back to Editor' : 'Preview'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project editor"
              className="w-9 h-9 flex items-center justify-center border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          {previewMode ? (
            <div className="space-y-6">
              <div className="border border-[#2C3035] bg-[#101112] p-6 space-y-3">
                <p className="font-mono-tech text-xs text-[#A8BBA8]">
                  {previewProject.status} · {previewProject.year} ·{' '}
                  {previewProject.published ? 'Published' : 'Draft'}
                </p>
                <h3 className="font-display text-3xl font-bold text-[#E8E8E3]">
                  {previewProject.title || 'Untitled Project'}
                </h3>
                <p className="text-sm text-[#A8BBA8]">{previewProject.subtitle}</p>
                <p className="text-sm text-[#92979F]">{previewProject.shortDescription}</p>
              </div>
              <div className="min-h-[300px]">
                <ProjectVisualizer project={previewProject} scrollProgress={0.7} />
              </div>
            </div>
          ) : (
            <form id="project-editor-form" onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div role="alert" className="p-3.5 border border-[#E5989B]/50 bg-[#1F1517] text-xs text-[#E8E8E3]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(normalizeSlug(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tech bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Subtitle</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Prototype">Prototype</option>
                    <option value="Research">Research</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Visualizer</label>
                  <select
                    value={visualizerType}
                    onChange={(e) => setVisualizerType(e.target.value as ProjectVisualizerType)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  >
                    <option value="thermofusion">ThermoFusion SR</option>
                    <option value="securevault">SecureVault Pipeline</option>
                    <option value="floatchat">FloatChat Ocean</option>
                    <option value="sar-vision">SAR-Vision Slider</option>
                    <option value="architecture">Screenshots / Architecture</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                  Short Description * (shown in showcase)
                </label>
                <textarea
                  rows={2}
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                  Detailed Engineering Overview *
                </label>
                <textarea
                  rows={4}
                  required
                  value={detailedDescription}
                  onChange={(e) => setDetailedDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Problem Statement
                  </label>
                  <textarea
                    rows={3}
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Solution</label>
                  <textarea
                    rows={3}
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    My Contribution
                  </label>
                  <textarea
                    rows={3}
                    value={contribution}
                    onChange={(e) => setContribution(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Technical Architecture Flow
                  </label>
                  <textarea
                    rows={3}
                    value={technicalArchitecture}
                    onChange={(e) => setTechnicalArchitecture(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono-tech bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Tech Stack (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={techStackText}
                    onChange={(e) => setTechStackText(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">Year</label>
                    <input
                      type="text"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Features (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Challenges (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={challengesText}
                    onChange={(e) => setChallengesText(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Verified Outcomes (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={outcomesText}
                    onChange={(e) => setOutcomesText(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/Sahilgiri49/..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs text-[#92979F] mb-1.5">
                    Live Demo URL (optional)
                  </label>
                  <input
                    type="url"
                    value={liveDemoUrl}
                    onChange={(e) => setLiveDemoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#101112] border border-[#2C3035] text-[#E8E8E3]"
                  />
                </div>
              </div>

              {/* Screenshot Upload */}
              <div className="p-4 border border-[#2C3035] bg-[#101112] space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono-tech text-xs text-[#92979F]">
                    Screenshots ({screenshots.length})
                  </span>
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{uploading ? `Uploading ${uploadProgress}%` : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      disabled={uploading}
                      onChange={handleUploadScreenshot}
                      className="hidden"
                    />
                  </label>
                </div>
                {screenshots.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {screenshots.map((url, idx) => (
                      <div key={idx} className="relative border border-[#2C3035] w-24 h-16 overflow-hidden">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setScreenshots((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label="Remove screenshot"
                          className="absolute top-1 right-1 bg-[#101112]/90 text-[#E8E8E3] p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#E8E8E3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                    className="accent-[#A8BBA8]"
                  />
                  <span>Published (visible on public portfolio)</span>
                </label>
                <label className="inline-flex items-center gap-2.5 text-sm text-[#E8E8E3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-[#A8BBA8]"
                  />
                  <span>Featured</span>
                </label>
              </div>
            </form>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#2C3035]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium border border-[#2C3035] text-[#E8E8E3] hover:border-[#92979F] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="project-editor-form"
            disabled={saving || previewMode}
            className="px-5 py-2 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {saving ? 'Saving...' : isNew ? 'Create Project' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
