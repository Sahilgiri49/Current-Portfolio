import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Code2,
  Database,
  ExternalLink,
  FileCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { usePageMetadata } from '../hooks/usePageMetadata';
import { usePortfolioData } from '../hooks/usePortfolioData';
import {
  deleteCollectionItem,
  deleteMediaAsset,
  fetchAdminSnapshot,
  saveCollectionItem,
  seedInitialPortfolioIdempotently,
  swapSortOrder,
  updateContactMessageStatus,
  upsertSingletonDoc,
  type AdminSnapshotData,
} from '../lib/firebase/portfolioService';
import type { ProjectItem } from '../types/portfolio';
import { AdminAuthGate, type VerifiedAdminSession } from '../components/admin/AdminAuthGate';
import { ConfirmDialog } from '../components/admin/ConfirmDialog';
import { ProjectEditorModal } from '../components/admin/ProjectEditorModal';
import {
  ContactMessagesManager,
  EducationManager,
  ExperienceManager,
  MediaAndResumeManager,
  MilestoneManager,
  ProfileEditor,
  SiteSettingsManager,
  SkillsManager,
  SocialLinksManager,
} from '../components/admin/CollectionEditors';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'achievements'
  | 'certificates'
  | 'socialLinks'
  | 'media'
  | 'resume'
  | 'messages'
  | 'settings';

const SIDEBAR_MODULES: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'certificates', label: 'Certificates', icon: FileCheck },
  { id: 'socialLinks', label: 'Social Links', icon: Link2 },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Site Settings', icon: Settings },
];

function AdminDashboardShell({
  session,
  onLogout,
}: {
  session: VerifiedAdminSession;
  onLogout: () => Promise<void>;
}) {
  const { refresh: refreshPublicPortfolio } = usePortfolioData();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<AdminSnapshotData | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [editingProject, setEditingProject] = useState<ProjectItem | null | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<{
    title: string;
    description: string;
    action: () => Promise<void>;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showNotice = (kind: 'ok' | 'err', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 4500);
  };

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    try {
      const next = await fetchAdminSnapshot();
      setSnapshot(next);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to load Firestore records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const syncAll = async (successMessage: string) => {
    await loadSnapshot();
    await refreshPublicPortfolio(true);
    showNotice('ok', successMessage);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const result = await seedInitialPortfolioIdempotently();
      await syncAll(
        result.createdCount > 0
          ? `Seeded ${result.createdCount} initial portfolio documents without overwriting existing edits.`
          : 'All initial portfolio documents already exist in Firestore.'
      );
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Seeding failed.');
    } finally {
      setSeeding(false);
    }
  };

  const runDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await pendingDelete.action();
      setPendingDelete(null);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Delete operation failed.');
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = snapshot?.contactMessages.filter((m) => m.status === 'unread').length ?? 0;

  return (
    <div className="min-h-screen bg-[#101112] text-[#E8E8E3] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-[#2C3035] bg-[#191B1E]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle admin sidebar"
            className="w-10 h-10 flex items-center justify-center border border-[#2C3035] cursor-pointer"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <span className="font-display font-bold text-base">
            SG<span className="text-[#A8BBA8]">.</span> Admin
          </span>
        </div>
        <Link to="/" className="text-xs font-mono-tech text-[#A8BBA8]">
          View Site
        </Link>
      </div>

      {/* Responsive Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#2C3035] bg-[#141619]`}
      >
        <div className="hidden lg:flex items-center justify-between px-6 h-16 border-b border-[#2C3035]">
          <span className="font-display text-lg font-bold tracking-tight">
            SG<span className="text-[#A8BBA8]">.</span> CMS
          </span>
          <Link
            to="/"
            title="Open public portfolio"
            className="inline-flex items-center gap-1 text-xs font-mono-tech text-[#92979F] hover:text-[#A8BBA8]"
          >
            <span>Public</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <nav aria-label="Admin sections" className="p-3 space-y-0.5 flex-1 overflow-y-auto">
          {SIDEBAR_MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveTab(mod.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#191B1E] text-[#E8E8E3] border border-[#A8BBA8]/50'
                    : 'text-[#92979F] hover:text-[#E8E8E3] border border-transparent'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#A8BBA8]" aria-hidden="true" />
                  <span>{mod.label}</span>
                </span>
                {mod.id === 'messages' && unreadCount > 0 && (
                  <span className="font-mono-tech text-[11px] text-[#A8BBA8]">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#2C3035] space-y-3">
          <p className="font-mono-tech text-[11px] text-[#92979F] truncate">{session.email}</p>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#E5989B] hover:text-[#E5989B] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#2C3035]">
            <div>
              <p className="font-mono-tech text-xs text-[#A8BBA8] mb-1">Portfolio CMS</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold capitalize">
                {SIDEBAR_MODULES.find((m) => m.id === activeTab)?.label}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => void loadSnapshot()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs border border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync Firestore</span>
            </button>
          </div>

          {notice && (
            <div
              role="status"
              className={`p-4 border text-xs ${
                notice.kind === 'ok'
                  ? 'border-[#A8BBA8]/60 bg-[#141715] text-[#E8E8E3]'
                  : 'border-[#E5989B]/60 bg-[#1F1517] text-[#E8E8E3]'
              }`}
            >
              {notice.text}
            </div>
          )}

          {loading || !snapshot ? (
            <div className="py-12 font-mono-tech text-xs text-[#92979F]">
              Loading Firestore collections...
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="border border-[#2C3035] bg-[#191B1E] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-mono-tech text-xs text-[#A8BBA8]">
                        Firestore Database Sync
                      </p>
                      <h2 className="font-display text-lg font-semibold">
                        {snapshot.isSeededInFirestore
                          ? 'Portfolio collections are active in Firestore.'
                          : 'Seed verified resume content into Firestore'}
                      </h2>
                      <p className="text-xs text-[#92979F]">
                        Idempotent seed adds missing baseline documents and never overwrites edits
                        you have already saved.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeed}
                      className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Database className="w-4 h-4" />
                      <span>{seeding ? 'Seeding...' : 'Seed Missing Resume Data'}</span>
                    </button>
                  </div>

                  {/* Real Content Counts (Zero Fake Visitor Analytics) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: 'Projects',
                        total: snapshot.projects.length,
                        sub: `${snapshot.projects.filter((p) => p.published).length} published · ${snapshot.projects.filter((p) => !p.published).length} drafts`,
                      },
                      {
                        label: 'Skills & Categories',
                        total: snapshot.skills.length,
                        sub: `${snapshot.skillCategories.length} categories`,
                      },
                      {
                        label: 'Experience & Edu',
                        total: snapshot.experiences.length + snapshot.education.length,
                        sub: `${snapshot.experiences.length} roles · ${snapshot.education.length} degrees`,
                      },
                      {
                        label: 'Inbox Messages',
                        total: snapshot.contactMessages.length,
                        sub: `${unreadCount} unread`,
                      },
                    ].map((stat) => (
                      <div key={stat.label} className="border border-[#2C3035] bg-[#191B1E] p-5 space-y-2">
                        <p className="font-mono-tech text-xs text-[#92979F]">{stat.label}</p>
                        <p className="font-display text-3xl font-bold tabular-nums text-[#E8E8E3]">
                          {stat.total}
                        </p>
                        <p className="font-mono-tech text-[11px] text-[#A8BBA8]">{stat.sub}</p>
                      </div>
                    ))}
                  </div>

                  {/* Recent Audit Changes */}
                  <div className="space-y-3">
                    <h2 className="font-display text-base font-semibold">Recent Administrative Changes</h2>
                    {snapshot.auditLogs.length === 0 ? (
                      <p className="text-xs text-[#92979F]">
                        No administrative changes logged in Firestore yet.
                      </p>
                    ) : (
                      <div className="border border-[#2C3035] bg-[#191B1E] divide-y divide-[#2C3035]">
                        {snapshot.auditLogs.slice(0, 8).map((log) => (
                          <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                            <span className="truncate">
                              <span className="font-mono-tech text-[#A8BBA8] mr-2">
                                {log.action}
                              </span>
                              <span>{log.summary}</span>
                            </span>
                            <span className="font-mono-tech text-[#92979F] shrink-0">
                              {log.collectionName}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. PROFILE & HERO */}
              {activeTab === 'profile' && (
                <ProfileEditor
                  profile={snapshot.profile}
                  onSave={async (payload) => {
                    await upsertSingletonDoc('profile', 'main', payload, 'Updated profile & hero copy');
                    await syncAll('Profile and hero copy saved to Firestore.');
                  }}
                />
              )}

              {/* 3. PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#92979F]">
                      Adding, reordering, or unpublishing projects automatically updates the
                      horizontal GSAP showcase distances.
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {snapshot.projects.length === 0 ? (
                    <div className="border border-[#2C3035] bg-[#191B1E] p-8 text-sm text-[#92979F]">
                      No projects in Firestore yet. Use “Seed Missing Resume Data” in Overview or
                      click “Add Project”.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {snapshot.projects.map((proj, idx) => (
                        <div
                          key={proj.id}
                          className="border border-[#2C3035] bg-[#191B1E] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="font-mono-tech text-xs text-[#A8BBA8]">
                              /{proj.slug} · {proj.status} · {proj.published ? 'Published' : 'Draft'}
                              {proj.featured ? ' · Featured' : ''}
                            </p>
                            <h3 className="font-display text-lg font-semibold text-[#E8E8E3]">
                              {proj.title}
                            </h3>
                            <p className="text-xs text-[#92979F]">{proj.subtitle}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={async () => {
                                await swapSortOrder('projects', proj, snapshot.projects[idx - 1]);
                                await syncAll(`Moved ${proj.title} up.`);
                              }}
                              aria-label={`Move ${proj.title} up`}
                              className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === snapshot.projects.length - 1}
                              onClick={async () => {
                                await swapSortOrder('projects', proj, snapshot.projects[idx + 1]);
                                await syncAll(`Moved ${proj.title} down.`);
                              }}
                              aria-label={`Move ${proj.title} down`}
                              className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E8E8E3] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const { id: _id, createdAt: _c, createdBy: _cb, updatedAt: _u, updatedBy: _ub, ...rest } = proj;
                                await saveCollectionItem(
                                  'projects',
                                  proj.id,
                                  { ...rest, published: !proj.published },
                                  false,
                                  `${proj.published ? 'Unpublished' : 'Published'} ${proj.title}`
                                );
                                await syncAll(
                                  `${proj.title} is now ${proj.published ? 'a draft' : 'published'}.`
                                );
                              }}
                              className="px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
                            >
                              {proj.published ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProject(proj)}
                              className="px-3 py-1.5 text-xs border border-[#2C3035] text-[#E8E8E3] hover:border-[#A8BBA8] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  title: `Delete "${proj.title}"?`,
                                  description:
                                    'This permanently removes the project from Firestore and recalculates the portfolio showcase.',
                                  action: async () => {
                                    await deleteCollectionItem('projects', proj.id, `Deleted project ${proj.title}`);
                                    await syncAll(`Deleted project ${proj.title}.`);
                                  },
                                })
                              }
                              aria-label={`Delete ${proj.title}`}
                              className="p-2 border border-[#2C3035] text-[#92979F] hover:text-[#E5989B] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4. SKILLS */}
              {activeTab === 'skills' && (
                <SkillsManager
                  categories={snapshot.skillCategories}
                  skills={snapshot.skills}
                  onSaveCategory={async (id, payload, isNew, label) => {
                    await saveCollectionItem('skillCategories', id, payload, isNew, `Saved category ${label}`);
                    await syncAll(`Saved skill category ${label}.`);
                  }}
                  onDeleteCategory={(cat) =>
                    setPendingDelete({
                      title: `Delete category "${cat.name}"?`,
                      description: 'This removes the category document from Firestore.',
                      action: async () => {
                        await deleteCollectionItem('skillCategories', cat.id, `Deleted skill category ${cat.name}`);
                        await syncAll(`Deleted category ${cat.name}.`);
                      },
                    })
                  }
                  onSaveSkill={async (id, payload, isNew, label) => {
                    await saveCollectionItem('skills', id, payload, isNew, `Saved skill ${label}`);
                    await syncAll(`Added technology ${label}.`);
                  }}
                  onDeleteSkill={(sk) =>
                    setPendingDelete({
                      title: `Remove "${sk.name}"?`,
                      description: 'This removes the skill from the technical directory.',
                      action: async () => {
                        await deleteCollectionItem('skills', sk.id, `Deleted skill ${sk.name}`);
                        await syncAll(`Removed ${sk.name}.`);
                      },
                    })
                  }
                />
              )}

              {/* 5. EXPERIENCE */}
              {activeTab === 'experience' && (
                <ExperienceManager
                  experiences={snapshot.experiences}
                  onSave={async (id, payload, isNew, label) => {
                    const { id: _i, createdAt: _c, createdBy: _cb, updatedAt: _u, updatedBy: _ub, ...clean } = payload;
                    await saveCollectionItem('experiences', id, clean, isNew, label);
                    await syncAll(`Saved experience entry.`);
                  }}
                  onReorder={async (a, b) => {
                    await swapSortOrder('experiences', a, b);
                    await syncAll('Reordered experience timeline.');
                  }}
                  onDelete={(item) =>
                    setPendingDelete({
                      title: `Delete "${item.role}"?`,
                      description: `Remove ${item.role} at ${item.organization} from the career timeline?`,
                      action: async () => {
                        await deleteCollectionItem('experiences', item.id, `Deleted experience ${item.role}`);
                        await syncAll(`Deleted ${item.role}.`);
                      },
                    })
                  }
                />
              )}

              {/* 6. EDUCATION */}
              {activeTab === 'education' && (
                <EducationManager
                  education={snapshot.education}
                  onSave={async (id, payload, isNew, label) => {
                    await saveCollectionItem('education', id, payload, isNew, `Saved education ${label}`);
                    await syncAll(`Saved ${label}.`);
                  }}
                  onDelete={(item) =>
                    setPendingDelete({
                      title: `Delete "${item.degree}"?`,
                      description: 'This permanently removes the education panel from Firestore.',
                      action: async () => {
                        await deleteCollectionItem('education', item.id, `Deleted education ${item.degree}`);
                        await syncAll(`Deleted ${item.degree}.`);
                      },
                    })
                  }
                />
              )}

              {/* 7. ACHIEVEMENTS */}
              {activeTab === 'achievements' && (
                <MilestoneManager
                  kind="achievements"
                  items={snapshot.achievements}
                  onSave={async (id, payload, isNew, label) => {
                    const { id: _i, createdAt: _c, createdBy: _cb, updatedAt: _u, updatedBy: _ub, ...clean } = payload;
                    await saveCollectionItem('achievements', id, clean, isNew, label);
                    await syncAll(`Saved achievement ${label}.`);
                  }}
                  onDelete={(item) =>
                    setPendingDelete({
                      title: `Delete "${item.title}"?`,
                      description: 'Remove this achievement from Firestore?',
                      action: async () => {
                        await deleteCollectionItem('achievements', item.id, `Deleted achievement ${item.title}`);
                        await syncAll(`Deleted ${item.title}.`);
                      },
                    })
                  }
                />
              )}

              {/* 8. CERTIFICATES */}
              {activeTab === 'certificates' && (
                <MilestoneManager
                  kind="certificates"
                  items={snapshot.certificates}
                  onSave={async (id, payload, isNew, label) => {
                    const { id: _i, createdAt: _c, createdBy: _cb, updatedAt: _u, updatedBy: _ub, ...clean } = payload;
                    await saveCollectionItem('certificates', id, clean, isNew, label);
                    await syncAll(`Saved certificate ${label}.`);
                  }}
                  onDelete={(item) =>
                    setPendingDelete({
                      title: `Delete certificate "${item.title}"?`,
                      description: 'Remove this certificate entry from Firestore?',
                      action: async () => {
                        await deleteCollectionItem('certificates', item.id, `Deleted certificate ${item.title}`);
                        await syncAll(`Deleted ${item.title}.`);
                      },
                    })
                  }
                />
              )}

              {/* 9. SOCIAL LINKS */}
              {activeTab === 'socialLinks' && (
                <SocialLinksManager
                  links={snapshot.socialLinks}
                  onSave={async (id, payload, isNew, label) => {
                    await saveCollectionItem('socialLinks', id, payload, isNew, `Saved social link ${label}`);
                    await syncAll(`Saved ${label} link.`);
                  }}
                  onDelete={(item) =>
                    setPendingDelete({
                      title: `Delete "${item.platform}" link?`,
                      description: 'Remove this profile link from Hero and Contact sections?',
                      action: async () => {
                        await deleteCollectionItem('socialLinks', item.id, `Deleted social link ${item.platform}`);
                        await syncAll(`Deleted ${item.platform} link.`);
                      },
                    })
                  }
                />
              )}

              {/* 10 & 11. MEDIA LIBRARY & RESUME */}
              {(activeTab === 'media' || activeTab === 'resume') && (
                <MediaAndResumeManager
                  mode={activeTab}
                  media={snapshot.media}
                  profile={snapshot.profile}
                  onUploaded={() => syncAll('Media asset uploaded successfully.')}
                  onDeleteMedia={(item) =>
                    setPendingDelete({
                      title: `Delete "${item.fileName}"?`,
                      description: 'Deletes the file from Firebase Storage and removes its media record.',
                      action: async () => {
                        await deleteMediaAsset(item);
                        await syncAll(`Deleted ${item.fileName}.`);
                      },
                    })
                  }
                  onUpdateResumeUrl={async (url) => {
                    const { id: _i, updatedAt: _u, updatedBy: _ub, ...rest } = snapshot.profile;
                    await upsertSingletonDoc(
                      'profile',
                      'main',
                      { ...rest, resumeUrl: url },
                      'Replaced active resume PDF'
                    );
                  }}
                />
              )}

              {/* 12. CONTACT MESSAGES */}
              {activeTab === 'messages' && (
                <ContactMessagesManager
                  messages={snapshot.contactMessages}
                  onMarkStatus={async (id, status) => {
                    await updateContactMessageStatus(id, status);
                    await loadSnapshot();
                    showNotice('ok', `Message marked as ${status}.`);
                  }}
                  onDelete={(msg) =>
                    setPendingDelete({
                      title: `Delete message from ${msg.name}?`,
                      description: 'This permanently deletes the contact inquiry from Firestore.',
                      action: async () => {
                        await deleteCollectionItem(
                          'contactMessages',
                          msg.id,
                          `Deleted contact message from ${msg.name}`
                        );
                        await loadSnapshot();
                        showNotice('ok', 'Contact message deleted.');
                      },
                    })
                  }
                />
              )}

              {/* 13. SITE SETTINGS */}
              {activeTab === 'settings' && (
                <SiteSettingsManager
                  settings={snapshot.siteSettings}
                  auditLogs={snapshot.auditLogs}
                  emailJsConfigured={session.emailJsConfigured}
                  onSave={async (payload) => {
                    await upsertSingletonDoc('siteSettings', 'public', payload, 'Updated site SEO settings');
                    await syncAll('Site settings updated.');
                  }}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Modals */}
      {editingProject !== undefined && snapshot && (
        <ProjectEditorModal
          initialProject={editingProject}
          existingProjects={snapshot.projects}
          onSave={async (docId, payload, isNew, title) => {
            await saveCollectionItem(
              'projects',
              docId,
              payload,
              isNew,
              `${isNew ? 'Created' : 'Updated'} project ${title}`
            );
            await syncAll(`Saved project "${title}".`);
          }}
          onClose={() => setEditingProject(undefined)}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title ?? ''}
        description={pendingDelete?.description ?? ''}
        busy={deleting}
        onConfirm={runDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default function AdminPage() {
  usePageMetadata({
    title: 'Admin CMS | Sahil Giri Portfolio',
    description: 'Protected content management dashboard.',
    noIndex: true,
  });

  return (
    <AdminAuthGate>
      {(session, handleLogout) => (
        <AdminDashboardShell session={session} onLogout={handleLogout} />
      )}
    </AdminAuthGate>
  );
}
