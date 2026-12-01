import React, { useState, useMemo, useEffect } from 'react';
import {
  SkillDefinition,
  SkillCategory,
  Engineer,
} from '../types/skills';
import { SKILL_CATEGORIES } from '../data/initialData';
import { getDetailedSkillGuide } from '../data/competencyDetails';
import { DOMAIN_COLOR_MAP } from '../utils/domainColors';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Award,
  CheckCircle2,
  BookOpen,
  Target,
  FileCheck2,
  AlertTriangle,
  Sparkles,
  X,
  Lock,
  Save,
} from 'lucide-react';

interface CompetencyCatalogPanelProps {
  skills: SkillDefinition[];
  engineers: Engineer[];
  isManagerAuthorized: boolean;
  initialEditSkillId?: string | null;
  initialOpenAddForm?: boolean;
  onAddSkill: (newSkill: SkillDefinition) => void;
  onUpdateSkill: (updatedSkill: SkillDefinition) => void;
  onDeleteSkill: (skillId: string) => void;
}

interface SkillFormDraft {
  nameId: string;
  nameEn: string;
  category: SkillCategory;
  unitOrStandard: string;
  description: string;
  detailedExplanation: string;
  targetJunior: number;
  targetMid: number;
  targetSenior: number;
  targetLead: number;
  certificationsText: string;
  deliverablesText: string;
  l1Text: string;
  l2Text: string;
  l3Text: string;
  l4Text: string;
  l5Text: string;
}

const createEmptyDraft = (): SkillFormDraft => ({
  nameId: '',
  nameEn: '',
  category: 'cad_design',
  unitOrStandard: '',
  description: '',
  detailedExplanation: '',
  targetJunior: 2,
  targetMid: 3,
  targetSenior: 4,
  targetLead: 5,
  certificationsText: '',
  deliverablesText: '',
  l1Text: '',
  l2Text: '',
  l3Text: '',
  l4Text: '',
  l5Text: '',
});

const createDraftFromSkill = (skill: SkillDefinition): SkillFormDraft => {
  const guide = getDetailedSkillGuide(skill);
  return {
    nameId: skill.nameId || skill.name || '',
    nameEn: skill.name || skill.nameId || '',
    category: skill.category,
    unitOrStandard: skill.unitOrStandard || '',
    description: skill.description || '',
    detailedExplanation: guide.detailedExplanation || '',
    targetJunior: skill.targetByRole?.junior ?? 2,
    targetMid: skill.targetByRole?.mid ?? 3,
    targetSenior: skill.targetByRole?.senior ?? 4,
    targetLead: skill.targetByRole?.lead ?? 5,
    certificationsText: (skill.certifications || []).join(', '),
    deliverablesText: (guide.deliverables || []).join('\n'),
    l1Text: guide.levelCriteria[1] || '',
    l2Text: guide.levelCriteria[2] || '',
    l3Text: guide.levelCriteria[3] || '',
    l4Text: guide.levelCriteria[4] || '',
    l5Text: guide.levelCriteria[5] || '',
  };
};

interface SkillEditorFormProps {
  mode: 'add' | 'edit';
  draft: SkillFormDraft;
  onChangeDraft: React.Dispatch<React.SetStateAction<SkillFormDraft>>;
  showAdvancedLevels: boolean;
  onToggleAdvancedLevels: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const SkillEditorForm: React.FC<SkillEditorFormProps> = ({
  mode,
  draft,
  onChangeDraft,
  showAdvancedLevels,
  onToggleAdvancedLevels,
  onSubmit,
  onCancel,
}) => {
  const isEdit = mode === 'edit';

  return (
    <form
      onSubmit={onSubmit}
      className={`p-5 rounded-2xl border-2 ${
        isEdit
          ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/20 dark:bg-slate-900'
          : 'border-cyan-300 dark:border-cyan-700 bg-white dark:bg-slate-900 shadow-md'
      } space-y-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
        <div className="flex items-center gap-2">
          {isEdit ? (
            <Pencil className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <Sparkles className="w-4 h-4 text-cyan-600" />
          )}
          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isEdit ? 'Edit Detail & Parameter Kompetensi' : 'Tambah Kompetensi Teknis Baru'}
          </h5>
        </div>
        <span className="text-[11px] text-slate-500">
          Otomatis tersinkron ke Matriks, Spider Chart, Analisis Gap &amp; IDP
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Nama Kompetensi (Bahasa Indonesia) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={draft.nameId}
            onChange={(e) => onChangeDraft((prev) => ({ ...prev, nameId: e.target.value }))}
            placeholder="Contoh: Desain Sistem Perpipaan & P&ID"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
            required
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Nama Kompetensi (Global / Inggris)
          </label>
          <input
            type="text"
            value={draft.nameEn}
            onChange={(e) => onChangeDraft((prev) => ({ ...prev, nameEn: e.target.value }))}
            placeholder="Contoh: Piping Layout & P&ID Engineering"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Domain / Grup Kompetensi <span className="text-rose-500">*</span>
          </label>
          <select
            value={draft.category}
            onChange={(e) =>
              onChangeDraft((prev) => ({ ...prev, category: e.target.value as SkillCategory }))
            }
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nameId} ({cat.shortName})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Standar Kode / Perangkat Lunak Acuan
          </label>
          <input
            type="text"
            value={draft.unitOrStandard}
            onChange={(e) => onChangeDraft((prev) => ({ ...prev, unitOrStandard: e.target.value }))}
            placeholder="Contoh: ASME B31.3 / AutoCAD Plant 3D"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      <div>
        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Ringkasan Singkat (Ditampilkan di Tabel &amp; Pencarian)
        </label>
        <input
          type="text"
          value={draft.description}
          onChange={(e) => onChangeDraft((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Ringkasan 1 kalimat mengenai fokus kemampuan teknis ini..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
        />
      </div>

      <div>
        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Penjelasan Teknis Detail &amp; Lengkap (Khusus Manager)
        </label>
        <textarea
          rows={3}
          value={draft.detailedExplanation}
          onChange={(e) =>
            onChangeDraft((prev) => ({ ...prev, detailedExplanation: e.target.value }))
          }
          placeholder="Jelaskan prinsip teori, metodologi kerja, standar teknis, risiko kesalahan desain, serta konteks penerapannya di proyek..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
        />
      </div>

      {/* Target by Role */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="font-semibold text-slate-800 dark:text-slate-200">
          Target Level Minimum per Peran Jabatan (L1–L5):
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: 'Junior Mechanical', key: 'targetJunior' as const, val: draft.targetJunior },
            { label: 'Mid Mechanical', key: 'targetMid' as const, val: draft.targetMid },
            { label: 'Senior Mechanical', key: 'targetSenior' as const, val: draft.targetSenior },
            { label: 'Lead Specialist', key: 'targetLead' as const, val: draft.targetLead },
          ].map((role) => (
            <div key={role.key}>
              <label className="block text-[11px] text-slate-500 mb-1">{role.label}</label>
              <select
                value={role.val}
                onChange={(e) =>
                  onChangeDraft((prev) => ({
                    ...prev,
                    [role.key]: Number(e.target.value),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold text-cyan-700 dark:text-cyan-400"
              >
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Target L{lvl}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Sertifikasi / Kredensial Terkait (pisahkan dengan koma)
          </label>
          <input
            type="text"
            value={draft.certificationsText}
            onChange={(e) =>
              onChangeDraft((prev) => ({ ...prev, certificationsText: e.target.value }))
            }
            placeholder="Contoh: ASME B31.3 Certified, Plant 3D Specialist"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Bukti Kerja / Deliverables Audit (1 per baris)
          </label>
          <textarea
            rows={2}
            value={draft.deliverablesText}
            onChange={(e) =>
              onChangeDraft((prev) => ({ ...prev, deliverablesText: e.target.value }))
            }
            placeholder="Dokumen Isometrik Pipa&#10;Laporan Uji Hidrostatik"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Optional L1-L5 criteria customization */}
      <div>
        <button
          type="button"
          onClick={onToggleAdvancedLevels}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
        >
          {showAdvancedLevels ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
          <span>
            {showAdvancedLevels
              ? 'Sembunyikan Kustomisasi Kriteria Level L1–L5'
              : 'Kustomisasi Kriteria Indikator Level L1–L5 (Opsional)'}
          </span>
        </button>

        {showAdvancedLevels && (
          <div className="mt-3 grid grid-cols-1 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            {[
              { lvl: 'L1 (Dasar)', key: 'l1Text' as const, val: draft.l1Text },
              { lvl: 'L2 (Berkembang)', key: 'l2Text' as const, val: draft.l2Text },
              { lvl: 'L3 (Mandiri)', key: 'l3Text' as const, val: draft.l3Text },
              { lvl: 'L4 (Mahir)', key: 'l4Text' as const, val: draft.l4Text },
              { lvl: 'L5 (Pakar)', key: 'l5Text' as const, val: draft.l5Text },
            ].map((item) => (
              <div key={item.key} className="flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="w-32 shrink-0 font-mono font-bold text-slate-700 dark:text-slate-300">
                  {item.lvl}
                </span>
                <input
                  type="text"
                  value={item.val}
                  onChange={(e) =>
                    onChangeDraft((prev) => ({ ...prev, [item.key]: e.target.value }))
                  }
                  placeholder={`Indikator pencapaian spesifik untuk ${item.lvl}...`}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          className={`px-4 py-1.5 rounded-lg text-white font-semibold flex items-center gap-1.5 cursor-pointer ${
            isEdit ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-cyan-600 hover:bg-cyan-700'
          }`}
        >
          {isEdit ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{isEdit ? 'Simpan Perubahan Kompetensi' : 'Simpan Kompetensi ke Matriks'}</span>
        </button>
      </div>
    </form>
  );
};

export const CompetencyCatalogPanel: React.FC<CompetencyCatalogPanelProps> = ({
  skills,
  engineers,
  isManagerAuthorized,
  initialEditSkillId = null,
  initialOpenAddForm = false,
  onAddSkill,
  onUpdateSkill,
  onDeleteSkill,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'all'>('all');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add Competency Form State
  const [isAddFormOpen, setIsAddFormOpen] = useState(initialOpenAddForm);
  const [showAddAdvancedLevels, setShowAddAdvancedLevels] = useState(false);
  const [addDraft, setAddDraft] = useState<SkillFormDraft>(createEmptyDraft);

  // Edit Competency Form State
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [showEditAdvancedLevels, setShowEditAdvancedLevels] = useState(true);
  const [editDraft, setEditDraft] = useState<SkillFormDraft>(createEmptyDraft);

  useEffect(() => {
    if (initialOpenAddForm) {
      setIsAddFormOpen(true);
      setEditingSkillId(null);
    }
  }, [initialOpenAddForm]);

  useEffect(() => {
    if (initialEditSkillId) {
      const target = skills.find((s) => s.id === initialEditSkillId);
      if (target) {
        setEditingSkillId(target.id);
        setEditDraft(createDraftFromSkill(target));
        setShowEditAdvancedLevels(true);
        setIsAddFormOpen(false);
        setSelectedCategory('all');
        setSearchQuery('');
        setCollapsedIds((prev) => ({ ...prev, [target.id]: false }));
      }
    }
  }, [initialEditSkillId, skills]);

  if (!isManagerAuthorized) {
    return (
      <div className="p-8 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-center space-y-2">
        <Lock className="w-8 h-8 text-amber-600 mx-auto" />
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Akses Dibatasi — Khusus Manager
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Penjelasan detail kompetensi teknis serta pengelolaan tambah/edit/hapus kompetensi hanya dapat dilihat oleh Manager yang telah terotentikasi.
        </p>
      </div>
    );
  }

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skills.filter((skill) => {
      if (selectedCategory !== 'all' && skill.category !== selectedCategory) return false;
      if (!q) return true;
      const guide = getDetailedSkillGuide(skill);
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.nameId.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q) ||
        (skill.unitOrStandard || '').toLowerCase().includes(q) ||
        guide.detailedExplanation.toLowerCase().includes(q) ||
        skill.certifications.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [skills, searchQuery, selectedCategory]);

  const areAllCollapsed =
    filteredSkills.length > 0 && filteredSkills.every((s) => Boolean(collapsedIds[s.id]));

  const toggleExpandAll = () => {
    if (areAllCollapsed) {
      setCollapsedIds({});
    } else {
      const next: Record<string, boolean> = {};
      filteredSkills.forEach((s) => {
        next[s.id] = true;
      });
      setCollapsedIds(next);
    }
  };

  const toggleCard = (id: string) => {
    setCollapsedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const buildSkillFromDraft = (
    draft: SkillFormDraft,
    id: string,
    isCustom: boolean
  ): SkillDefinition | null => {
    const cleanNameId = draft.nameId.trim();
    const cleanNameEn = draft.nameEn.trim() || cleanNameId;

    if (!cleanNameId) {
      setStatusNotice({ type: 'error', text: 'Nama kompetensi wajib diisi sebelum menyimpan.' });
      return null;
    }

    const certs = draft.certificationsText
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const deliverables = draft.deliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const levelCriteria: Partial<Record<1 | 2 | 3 | 4 | 5, string>> = {};
    if (draft.l1Text.trim()) levelCriteria[1] = draft.l1Text.trim();
    if (draft.l2Text.trim()) levelCriteria[2] = draft.l2Text.trim();
    if (draft.l3Text.trim()) levelCriteria[3] = draft.l3Text.trim();
    if (draft.l4Text.trim()) levelCriteria[4] = draft.l4Text.trim();
    if (draft.l5Text.trim()) levelCriteria[5] = draft.l5Text.trim();

    const cleanSummary =
      draft.description.trim() ||
      draft.detailedExplanation.trim().slice(0, 220) ||
      `Kompetensi teknis ${cleanNameId} pada standar ${draft.unitOrStandard.trim() || 'rekayasa mekanikal'}.`;

    return {
      id,
      name: cleanNameEn,
      nameId: cleanNameId,
      category: draft.category,
      description: cleanSummary,
      detailedExplanation: draft.detailedExplanation.trim() || undefined,
      levelCriteria: Object.keys(levelCriteria).length > 0 ? levelCriteria : undefined,
      deliverables: deliverables.length > 0 ? deliverables : undefined,
      isCustom,
      unitOrStandard: draft.unitOrStandard.trim() || 'Standar Internal Divisi',
      targetByRole: {
        junior: draft.targetJunior,
        mid: draft.targetMid,
        senior: draft.targetSenior,
        lead: draft.targetLead,
      },
      certifications: certs.length > 0 ? certs : ['Sertifikasi Internal Engineering'],
    };
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNameEn = addDraft.nameEn.trim() || addDraft.nameId.trim();
    const slug = cleanNameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 36);
    const id = `custom_${slug || 'skill'}_${Date.now().toString(36)}`;

    const newSkill = buildSkillFromDraft(addDraft, id, true);
    if (!newSkill) return;

    onAddSkill(newSkill);
    setAddDraft(createEmptyDraft());
    setShowAddAdvancedLevels(false);
    setIsAddFormOpen(false);
    setStatusNotice({
      type: 'success',
      text: `Kompetensi "${newSkill.nameId}" berhasil ditambahkan ke matriks dan katalog.`,
    });
  };

  const handleStartEditSkill = (skill: SkillDefinition) => {
    if (editingSkillId === skill.id) {
      setEditingSkillId(null);
      return;
    }
    setEditingSkillId(skill.id);
    setEditDraft(createDraftFromSkill(skill));
    setShowEditAdvancedLevels(true);
    setIsAddFormOpen(false);
    setConfirmDeleteId(null);
    setStatusNotice(null);
    setCollapsedIds((prev) => ({ ...prev, [skill.id]: false }));
  };

  const handleSaveEditSkill = (e: React.FormEvent, originalSkill: SkillDefinition) => {
    e.preventDefault();
    const updated = buildSkillFromDraft(editDraft, originalSkill.id, Boolean(originalSkill.isCustom));
    if (!updated) return;

    onUpdateSkill(updated);
    setEditingSkillId(null);
    setStatusNotice({
      type: 'success',
      text: `Perubahan kompetensi "${updated.nameId}" berhasil disimpan ke matriks dan katalog.`,
    });
  };

  const handleConfirmDelete = (skill: SkillDefinition) => {
    if (skills.length <= 1) {
      setStatusNotice({
        type: 'error',
        text: 'Minimal harus terdapat 1 kompetensi aktif di dalam matriks.',
      });
      setConfirmDeleteId(null);
      return;
    }
    onDeleteSkill(skill.id);
    if (editingSkillId === skill.id) {
      setEditingSkillId(null);
    }
    setConfirmDeleteId(null);
    setStatusNotice({
      type: 'success',
      text: `Kompetensi "${skill.nameId || skill.name}" telah dihapus dari matriks.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Intro Banner */}
      <div className="p-4 rounded-xl bg-linear-to-r from-cyan-50 via-indigo-50/60 to-amber-50/50 dark:from-cyan-950/35 dark:via-indigo-950/25 dark:to-amber-950/25 border border-cyan-200/80 dark:border-cyan-800/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Ensiklopedia & Manajemen Kompetensi Teknis ({skills.length} Kompetensi Aktif)
            </h4>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 text-[10px] font-bold">
              Rahasia Manager
            </span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            Memuat penjelasan teknis menyeluruh, acuan standar kode industri, indikator kapabilitas Level L1–L5, artefak verifikasi audit, target per peran, serta kontrol tambah, edit, &amp; hapus kompetensi matriks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsAddFormOpen((prev) => !prev);
            setEditingSkillId(null);
            setStatusNotice(null);
          }}
          className="px-3.5 py-2 rounded-xl bg-linear-to-r from-cyan-600 to-indigo-600 hover:brightness-110 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm shrink-0 self-start md:self-auto cursor-pointer"
        >
          {isAddFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{isAddFormOpen ? 'Tutup Form Tambah' : 'Tambah Kompetensi Baru'}</span>
        </button>
      </div>

      {/* Status Notice */}
      {statusNotice && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            statusNotice.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {statusNotice.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{statusNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Add New Competency Form */}
      {isAddFormOpen && (
        <SkillEditorForm
          mode="add"
          draft={addDraft}
          onChangeDraft={setAddDraft}
          showAdvancedLevels={showAddAdvancedLevels}
          onToggleAdvancedLevels={() => setShowAddAdvancedLevels((prev) => !prev)}
          onSubmit={handleCreateSkill}
          onCancel={() => {
            setAddDraft(createEmptyDraft());
            setShowAddAdvancedLevels(false);
            setIsAddFormOpen(false);
          }}
        />
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kompetensi, standar (ASME/ISO/FEA), atau sertifikat..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] border cursor-pointer transition-colors ${
              selectedCategory === 'all'
                ? 'bg-cyan-600 text-white border-cyan-600'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Semua ({skills.length})
          </button>
          {SKILL_CATEGORIES.map((cat) => {
            const count = skills.filter((s) => s.category === cat.id).length;
            const theme = DOMAIN_COLOR_MAP[cat.id];
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] border flex items-center gap-1 cursor-pointer transition-colors ${
                  active ? theme.pillActive : theme.pillIdle
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white' : theme.dot}`} />
                <span>{cat.shortName}</span>
                <span className="opacity-75 font-mono">({count})</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleExpandAll}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-400 font-semibold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <ChevronsUpDown className="w-3.5 h-3.5 text-cyan-600" />
          <span>{areAllCollapsed ? 'Buka Semua Detail' : 'Ringkas Semua'}</span>
        </button>
      </div>

      {/* Detailed Competency Cards */}
      {filteredSkills.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-500">
          Tidak ditemukan kompetensi yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSkills.map((skill, idx) => {
            const catInfo = SKILL_CATEGORIES.find((c) => c.id === skill.category);
            const domainTheme = DOMAIN_COLOR_MAP[skill.category];
            const guide = getDetailedSkillGuide(skill);
            const isCollapsed = Boolean(collapsedIds[skill.id]);
            const assessedCount = engineers.filter((e) => (e.skills[skill.id] ?? 0) > 0).length;
            const isConfirmingDelete = confirmDeleteId === skill.id;
            const isEditingThis = editingSkillId === skill.id;

            return (
              <div
                key={skill.id}
                className={`rounded-xl border ${
                  isEditingThis
                    ? 'border-indigo-400 dark:border-indigo-600 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                } bg-white dark:bg-slate-900 overflow-hidden shadow-2xs`}
              >
                {/* Card Header */}
                <div className={`px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${domainTheme.headerTint} border-b border-slate-100 dark:border-slate-800`}>
                  <div
                    onClick={() => toggleCard(skill.id)}
                    className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer"
                  >
                    <span className="w-6 h-6 rounded-lg bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold text-[11px] text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {skill.nameId || skill.name}
                        </h5>
                        {skill.isCustom && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/40 text-[10px] font-bold">
                            Kustom
                          </span>
                        )}
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold ${domainTheme.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${domainTheme.dot}`} />
                          {catInfo?.shortName || skill.category}
                        </span>
                        {skill.unitOrStandard && (
                          <span className="px-2 py-0.5 rounded bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                            Acuan: {skill.unitOrStandard}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                        <span className="font-medium">{skill.name}</span>
                        <span>·</span>
                        <span className="font-mono">
                          Target Role: Jr L{skill.targetByRole.junior} · Mid L{skill.targetByRole.mid} · Sr L{skill.targetByRole.senior} · Lead L{skill.targetByRole.lead}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Header Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleStartEditSkill(skill)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                        isEditingThis
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-indigo-200 dark:border-indigo-800/70 bg-white/90 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                      }`}
                      title="Edit detail, target, dan indikator kompetensi ini"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{isEditingThis ? 'Tutup Edit' : 'Edit'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(isConfirmingDelete ? null : skill.id);
                        if (isEditingThis) setEditingSkillId(null);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800/70 bg-white/90 dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      title="Hapus kompetensi ini dari matriks"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCard(skill.id)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                      title={isCollapsed ? 'Tampilkan penjelasan lengkap' : 'Sembunyikan penjelasan'}
                    >
                      {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Inline Delete Confirmation */}
                {isConfirmingDelete && (
                  <div className="px-4 py-3 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>
                        Hapus kompetensi <strong>{skill.nameId || skill.name}</strong>?
                        {assessedCount > 0 && ` (${assessedCount} insinyur memiliki skor pada kompetensi ini dan akan dibersihkan dari matriks.)`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(skill)}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                      >
                        Konfirmasi Hapus
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Edit Form */}
                {isEditingThis && (
                  <div className="p-4 border-b border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/30 dark:bg-slate-900">
                    <SkillEditorForm
                      mode="edit"
                      draft={editDraft}
                      onChangeDraft={setEditDraft}
                      showAdvancedLevels={showEditAdvancedLevels}
                      onToggleAdvancedLevels={() => setShowEditAdvancedLevels((prev) => !prev)}
                      onSubmit={(e) => handleSaveEditSkill(e, skill)}
                      onCancel={() => setEditingSkillId(null)}
                    />
                  </div>
                )}

                {/* Expanded Comprehensive Details */}
                {!isCollapsed && !isEditingThis && (
                  <div className="p-4 space-y-4 text-xs">
                    {/* 1. Full Technical Explanation */}
                    <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                      <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                        <span>Penjelasan Teknis Mendalam &amp; Ruang Lingkup Aplikasi</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {guide.detailedExplanation}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                        <strong className="text-slate-600 dark:text-slate-300">Ringkasan Matriks:</strong> {skill.description}
                      </p>
                    </div>

                    {/* 2. Target by Role */}
                    <div className="space-y-1.5">
                      <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>Target Minimum Berdasarkan Jenjang Jabatan</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { label: 'Junior Mechanical', lvl: skill.targetByRole.junior, cls: 'border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/25 text-amber-800 dark:text-amber-300' },
                          { label: 'Mid Mechanical', lvl: skill.targetByRole.mid, cls: 'border-sky-200 dark:border-sky-800/60 bg-sky-50/60 dark:bg-sky-950/25 text-sky-800 dark:text-sky-300' },
                          { label: 'Senior Mechanical', lvl: skill.targetByRole.senior, cls: 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-300' },
                          { label: 'Lead Specialist', lvl: skill.targetByRole.lead, cls: 'border-purple-200 dark:border-purple-800/60 bg-purple-50/60 dark:bg-purple-950/25 text-purple-800 dark:text-purple-300' },
                        ].map((t) => (
                          <div key={t.label} className={`px-3 py-2 rounded-lg border flex items-center justify-between ${t.cls}`}>
                            <span className="text-[11px] font-medium">{t.label}</span>
                            <span className="font-mono font-extrabold text-xs">L{t.lvl}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3. Specific Criteria L1 - L5 */}
                    <div className="space-y-1.5">
                      <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Indikator Kemampuan Spesifik per Tingkat (L1 – L5)</span>
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                        {([
                          { lvl: 1 as const, badge: 'L1 Dasar', color: 'text-amber-700 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30' },
                          { lvl: 2 as const, badge: 'L2 Berkembang', color: 'text-sky-700 dark:text-sky-300 bg-sky-50/70 dark:bg-sky-950/30' },
                          { lvl: 3 as const, badge: 'L3 Mandiri', color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30' },
                          { lvl: 4 as const, badge: 'L4 Mahir', color: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/30' },
                          { lvl: 5 as const, badge: 'L5 Pakar', color: 'text-purple-700 dark:text-purple-300 bg-purple-50/70 dark:bg-purple-950/30' },
                        ]).map((row) => (
                          <div key={row.lvl} className="p-2.5 flex flex-col sm:flex-row sm:items-start gap-2 bg-white dark:bg-slate-900">
                            <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] shrink-0 w-28 text-center ${row.color}`}>
                              {row.badge}
                            </span>
                            <span className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              {guide.levelCriteria[row.lvl]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 4 & 5. Deliverables + Certifications */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                        <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <FileCheck2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                          <span>Bukti Kerja Wajib (Audit Deliverables)</span>
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                          {guide.deliverables.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                        <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-amber-500" />
                          <span>Jalur Sertifikasi &amp; Kredensial Resmi</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {(skill.certifications || []).map((cert, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-400/30 text-[11px] font-medium"
                            >
                              {cert}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
