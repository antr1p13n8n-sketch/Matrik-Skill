import React, { useState } from 'react';
import { 
  Engineer, 
  SkillDefinition, 
  SkillCategory, 
  CurrentUser, 
  SkillLevel,
  SKILL_LEVEL_LABELS 
} from '../types/skills';
import { SKILL_CATEGORIES } from '../data/initialData';
import { DOMAIN_COLOR_MAP, getAvatarGradient } from '../utils/domainColors';
import { Search, AlertTriangle, Download, CheckCircle2, UserPlus, Edit3, Award, Crown, Zap, TrendingUp, CircleDot, Minus, ChevronDown, ChevronRight, Wrench, Cpu, ShieldCheck, ChevronsUpDown, BookOpen } from 'lucide-react';

type SkillGroupId = 'core_mechanical' | 'software_simulation' | 'regulatory';

interface SkillGroupConfig {
  id: SkillGroupId;
  label: string;
  subtitle: string;
  categories: SkillCategory[];
  headerBg: string;
  badgeClass: string;
  chipActive: string;
  chipCollapsed: string;
  icon: React.ReactNode;
}

const SKILL_GROUPS: SkillGroupConfig[] = [
  {
    id: 'core_mechanical',
    label: 'Core Mechanical',
    subtitle: 'CAD, GD&T & Manufaktur',
    categories: ['cad_design', 'materials_mfg'],
    headerBg: 'bg-linear-to-r from-sky-50/90 via-cyan-50/70 to-emerald-50/80 dark:from-sky-950/50 dark:via-cyan-950/35 dark:to-emerald-950/40',
    badgeClass: 'bg-sky-500/15 text-sky-800 dark:text-sky-200 border-sky-300/80 dark:border-sky-700/70',
    chipActive: 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700',
    chipCollapsed: 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    icon: <Wrench className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />,
  },
  {
    id: 'software_simulation',
    label: 'Software/Simulation',
    subtitle: 'FEA, CFD & Mekatronika',
    categories: ['structural_fea', 'thermal_cfd', 'mechatronics'],
    headerBg: 'bg-linear-to-r from-indigo-50/90 via-orange-50/50 to-fuchsia-50/80 dark:from-indigo-950/50 dark:via-slate-900/60 dark:to-fuchsia-950/40',
    badgeClass: 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-200 border-indigo-300/80 dark:border-indigo-700/70',
    chipActive: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700',
    chipCollapsed: 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    icon: <Cpu className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />,
  },
  {
    id: 'regulatory',
    label: 'Regulatory',
    subtitle: 'Kualitas, RAMS & Standar',
    categories: ['quality_reliability', 'standards_compliance'],
    headerBg: 'bg-linear-to-r from-teal-50/90 via-violet-50/75 to-purple-50/80 dark:from-teal-950/45 dark:via-violet-950/45 dark:to-purple-950/40',
    badgeClass: 'bg-violet-500/15 text-violet-800 dark:text-violet-200 border-violet-300/80 dark:border-violet-700/70',
    chipActive: 'bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200 border-violet-300 dark:border-violet-700',
    chipCollapsed: 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    icon: <ShieldCheck className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />,
  },
];

interface MatrixGridProps {
  engineers: Engineer[];
  skills: SkillDefinition[];
  currentUser: CurrentUser;
  isManagerUnlocked?: boolean;
  onSelectCell: (engineer: Engineer, skill: SkillDefinition) => void;
  onOpenReport: (engineer: Engineer) => void;
  onAddStaff?: () => void;
  onEditStaff?: (engineer: Engineer) => void;
  onManageCompetencies?: () => void;
  onEditCompetency?: (skill: SkillDefinition) => void;
}

export const MatrixGrid: React.FC<MatrixGridProps> = ({
  engineers,
  skills,
  currentUser,
  isManagerUnlocked = false,
  onSelectCell,
  onOpenReport,
  onAddStaff,
  onEditStaff,
  onManageCompetencies,
  onEditCompetency,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBottlenecksOnly, setFilterBottlenecksOnly] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<SkillGroupId, boolean>>({
    core_mechanical: false,
    software_simulation: false,
    regulatory: false,
  });

  const toggleGroup = (groupId: SkillGroupId) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleSelectCategory = (cat: SkillCategory | 'all') => {
    setSelectedCategory(cat);
    if (cat !== 'all') {
      const parentGroup = SKILL_GROUPS.find((g) => g.categories.includes(cat));
      if (parentGroup) {
        setCollapsedGroups((prev) => ({ ...prev, [parentGroup.id]: false }));
      }
    }
  };

  // Filter skills based on category and search
  const filteredSkills = skills.filter((skill) => {
    const matchesCategory = selectedCategory === 'all' || skill.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      skill.name.toLowerCase().includes(q) ||
      (skill.nameId || '').toLowerCase().includes(q) ||
      skill.description.toLowerCase().includes(q) ||
      skill.unitOrStandard?.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  // Calculate single point of failure (SPOF): skills where only 0 or 1 engineer has Level >= 3
  const spofSkillIds = new Set<string>();
  if (engineers.length > 0) {
    skills.forEach((skill) => {
      const competentCount = engineers.filter((eng) => (eng.skills[skill.id] ?? 0) >= 3).length;
      if (competentCount <= 1) {
        spofSkillIds.add(skill.id);
      }
    });
  }

  const displayedSkills = filterBottlenecksOnly 
    ? filteredSkills.filter((s) => spofSkillIds.has(s.id))
    : filteredSkills;

  // Group displayed skills under collapsible domain headers
  const groupedColumns = SKILL_GROUPS.map((group) => ({
    ...group,
    skills: displayedSkills.filter((s) => group.categories.includes(s.category)),
  })).filter((g) => g.skills.length > 0);

  const hasExpandedGroup = groupedColumns.some((g) => !collapsedGroups[g.id]);
  const areAllCollapsed = groupedColumns.length > 0 && groupedColumns.every((g) => collapsedGroups[g.id]);

  const handleToggleAllGroups = () => {
    const nextState = !areAllCollapsed;
    setCollapsedGroups({
      core_mechanical: nextState,
      software_simulation: nextState,
      regulatory: nextState,
    });
  };

  // Level cell style helper
  const getLevelBadgeStyle = (level: SkillLevel) => {
    switch (level) {
      case 5:
        return 'bg-linear-to-br from-fuchsia-500/20 via-purple-500/20 to-indigo-500/20 dark:from-fuchsia-600/35 dark:to-purple-600/35 text-purple-800 dark:text-purple-200 border-purple-300/90 dark:border-purple-600/70 font-bold';
      case 4:
        return 'bg-linear-to-br from-indigo-500/15 to-blue-500/20 dark:from-indigo-600/30 dark:to-blue-600/30 text-indigo-800 dark:text-indigo-200 border-indigo-300/80 dark:border-indigo-600/60 font-bold';
      case 3:
        return 'bg-linear-to-br from-emerald-500/15 to-teal-500/20 dark:from-emerald-600/30 dark:to-teal-600/30 text-emerald-800 dark:text-emerald-200 border-emerald-300/80 dark:border-emerald-600/60 font-semibold';
      case 2:
        return 'bg-linear-to-br from-sky-500/15 to-cyan-500/15 dark:from-sky-600/25 dark:to-cyan-600/25 text-sky-800 dark:text-sky-200 border-sky-300/80 dark:border-sky-700/60 font-medium';
      case 1:
        return 'bg-linear-to-br from-amber-500/15 to-orange-500/15 dark:from-amber-600/25 dark:to-orange-600/25 text-amber-800 dark:text-amber-300 border-amber-300/80 dark:border-amber-700/60 font-medium';
      default:
        return 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 border-slate-200/80 dark:border-slate-700';
    }
  };

  // Visual proficiency badge metadata mapped to skill level
  const getProficiencyMeta = (level: SkillLevel) => {
    switch (level) {
      case 5:
        return {
          label: 'Expert',
          badgeClass: 'bg-purple-600/15 dark:bg-purple-400/20 text-purple-900 dark:text-purple-100 border-purple-400/45 dark:border-purple-400/40',
          icon: <Crown className="w-2.5 h-2.5 text-purple-600 dark:text-purple-300 shrink-0" />,
        };
      case 4:
        return {
          label: 'Lead',
          badgeClass: 'bg-indigo-600/15 dark:bg-indigo-400/20 text-indigo-900 dark:text-indigo-100 border-indigo-400/45 dark:border-indigo-400/40',
          icon: <Zap className="w-2.5 h-2.5 text-indigo-600 dark:text-indigo-300 shrink-0" />,
        };
      case 3:
        return {
          label: 'Senior',
          badgeClass: 'bg-emerald-600/15 dark:bg-emerald-400/20 text-emerald-900 dark:text-emerald-100 border-emerald-400/45 dark:border-emerald-400/40',
          icon: <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-300 shrink-0" />,
        };
      case 2:
        return {
          label: 'Mid',
          badgeClass: 'bg-sky-600/15 dark:bg-sky-400/20 text-sky-900 dark:text-sky-100 border-sky-400/45 dark:border-sky-400/40',
          icon: <TrendingUp className="w-2.5 h-2.5 text-sky-600 dark:text-sky-300 shrink-0" />,
        };
      case 1:
        return {
          label: 'Junior',
          badgeClass: 'bg-amber-600/15 dark:bg-amber-400/20 text-amber-900 dark:text-amber-100 border-amber-400/45 dark:border-amber-400/40',
          icon: <CircleDot className="w-2.5 h-2.5 text-amber-600 dark:text-amber-300 shrink-0" />,
        };
      default:
        return {
          label: 'None',
          badgeClass: 'bg-slate-200/80 dark:bg-slate-700/60 text-slate-500 dark:text-slate-400 border-slate-300/70 dark:border-slate-600/60',
          icon: <Minus className="w-2.5 h-2.5 text-slate-400 dark:text-slate-500 shrink-0" />,
        };
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID Insinyur', 'Nama Lengkap', 'Jabatan', 'Departemen', ...skills.map((s) => `"${s.name}"`)];
    const rows = engineers.map((eng) => [
      eng.id,
      `"${eng.name}"`,
      `"${eng.roleTitle}"`,
      `"${eng.department}"`,
      ...skills.map((s) => eng.skills[s.id] ?? 0),
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MechMatrix_Kompetensi_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-4">
      {/* Bottleneck Warning Banner */}
      {spofSkillIds.size > 0 && (
        <div className="p-3.5 rounded-xl border border-amber-300/80 dark:border-amber-700/70 bg-linear-to-r from-amber-50 via-orange-50/70 to-rose-50/60 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-rose-950/20 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-linear-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <span className="font-bold text-amber-900 dark:text-amber-200">
                Deteksi Risiko Bottleneck Rekayasa (Single Point of Failure):
              </span>{' '}
              <span className="text-amber-800 dark:text-amber-300">
                Ditemukan <strong>{spofSkillIds.size} kompetensi</strong> di mana hanya ada &le; 1 insinyur mandiri (Level &ge; 3). Risiko ketergantungan personil tinggi.
              </span>
            </div>
          </div>
          <button
            onClick={() => setFilterBottlenecksOnly(!filterBottlenecksOnly)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              filterBottlenecksOnly
                ? 'bg-linear-to-r from-amber-500 to-orange-600 text-white shadow-sm'
                : 'bg-white/90 dark:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-100/70'
            }`}
          >
            {filterBottlenecksOnly ? 'Tampilkan Semua Kompetensi' : 'Filter Kritis (SPOF Saja)'}
          </button>
        </div>
      )}

      {/* Filter and Control Bar */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-cyan-600 dark:text-cyan-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari keahlian teknis (GD&T, FEA, CFD, PLC)..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-cyan-500/60 focus:border-cyan-500"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => handleSelectCategory('all')}
            className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-linear-to-r from-cyan-500 via-sky-500 to-indigo-600 text-white border-transparent shadow-sm shadow-cyan-500/25'
                : 'bg-slate-100/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200/70'
            }`}
          >
            Semua ({skills.length})
          </button>
          {SKILL_CATEGORIES.map((cat) => {
            const theme = DOMAIN_COLOR_MAP[cat.id];
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                className={`px-2.5 py-1.5 text-xs rounded-lg font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border flex items-center gap-1.5 ${
                  isSelected ? theme.pillActive : theme.pillIdle
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : theme.dot}`} />
                <span>{cat.shortName}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {currentUser.roleType === 'manager' && isManagerUnlocked && onManageCompetencies && (
            <button
              type="button"
              onClick={onManageCompetencies}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-linear-to-r from-amber-500/15 to-orange-500/15 hover:from-amber-500/25 hover:to-orange-500/25 text-amber-800 dark:text-amber-300 border border-amber-400/60 dark:border-amber-700/70 text-xs font-semibold transition-all whitespace-nowrap shadow-2xs cursor-pointer"
              title="Penjelasan detail kompetensi serta tambah, edit, & hapus kompetensi (Khusus Manager)"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Kelola / Edit Kompetensi</span>
            </button>
          )}

          {currentUser.roleType === 'manager' && onAddStaff && (
            <button
              onClick={onAddStaff}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-linear-to-r from-cyan-600 to-indigo-600 hover:brightness-110 text-white text-xs font-semibold transition-all whitespace-nowrap shadow-sm shadow-cyan-500/25 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Input Staff Baru</span>
            </button>
          )}

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300/80 dark:border-emerald-700/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* High-Density Matrix Table */}
      <div className="border border-slate-200/90 dark:border-slate-800 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm overflow-hidden shadow-sm">
        {/* Group Collapse / Expand Quick Bar */}
        {groupedColumns.length > 0 && (
          <div className="px-3.5 py-2.5 bg-slate-50/80 dark:bg-slate-850/80 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-600 dark:text-slate-300">Grup Kompetensi:</span>
              {groupedColumns.map((group) => {
                const isCollapsed = collapsedGroups[group.id];
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                      isCollapsed ? group.chipCollapsed : group.chipActive
                    }`}
                    title={isCollapsed ? `Buka grup ${group.label}` : `Tutup (collapse) grup ${group.label}`}
                  >
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {group.icon}
                    <span>{group.label}</span>
                    <span className="px-1.5 py-0.2 rounded bg-white/75 dark:bg-slate-900/60 font-mono text-[10px]">
                      {group.skills.length}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleToggleAllGroups}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-cyan-400 font-semibold transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>{areAllCollapsed ? 'Expand Semua' : 'Collapse Semua'}</span>
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              {/* Tier 1: Collapsible Skill Group Headers */}
              <tr className="bg-linear-to-r from-slate-50 via-cyan-50/40 to-indigo-50/40 dark:from-slate-850 dark:via-slate-900 dark:to-slate-900 border-b border-slate-200 dark:border-slate-800">
                {/* Fixed column: Engineer info */}
                <th
                  rowSpan={hasExpandedGroup ? 2 : 1}
                  className="p-3 font-bold text-slate-800 dark:text-slate-200 sticky left-0 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-sm z-20 min-w-[240px] shadow-xs align-middle"
                >
                  Insinyur & Peran Jabatan
                </th>
                <th
                  rowSpan={hasExpandedGroup ? 2 : 1}
                  className="p-3 font-bold text-slate-800 dark:text-slate-200 text-center min-w-[116px] border-r border-slate-200/80 dark:border-slate-800 align-middle"
                >
                  Laporan IDP
                </th>

                {groupedColumns.length === 0 ? (
                  <th className="p-3 font-semibold text-slate-400 dark:text-slate-500 text-center border-l border-slate-200/90 dark:border-slate-800">
                    Hasil Pencarian Kompetensi
                  </th>
                ) : (
                  groupedColumns.map((group) => {
                    const isCollapsed = collapsedGroups[group.id];
                    const groupSpofCount = group.skills.filter((s) => spofSkillIds.has(s.id)).length;

                    return (
                      <th
                        key={`group-hdr-${group.id}`}
                        colSpan={isCollapsed ? 1 : group.skills.length}
                        rowSpan={isCollapsed && hasExpandedGroup ? 2 : 1}
                        className={`p-0 border-l border-slate-200/90 dark:border-slate-800 align-middle ${group.headerBg} ${
                          isCollapsed ? 'min-w-[164px]' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.id)}
                          className="w-full h-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:brightness-95 dark:hover:brightness-110 transition-all cursor-pointer"
                          title={
                            isCollapsed
                              ? `Klik untuk membuka ${group.skills.length} kompetensi di ${group.label}`
                              : `Klik untuk menyembunyikan kolom ${group.label}`
                          }
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="p-1 rounded-md bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/70 shadow-2xs shrink-0">
                              {group.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="font-extrabold text-slate-900 dark:text-slate-100 text-xs flex items-center gap-1.5 truncate">
                                <span className="truncate">{group.label}</span>
                                <span className={`px-1.5 py-0.2 rounded border text-[10px] font-mono font-bold shrink-0 ${group.badgeClass}`}>
                                  {group.skills.length}
                                </span>
                                {groupSpofCount > 0 && (
                                  <span
                                    className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 text-[9.5px] font-bold shrink-0"
                                    title={`${groupSpofCount} kompetensi kritis (SPOF)`}
                                  >
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    {groupSpofCount}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                                {isCollapsed ? 'Terkumpul • Klik untuk buka' : group.subtitle}
                              </div>
                            </div>
                          </div>
                          <span className="p-1 rounded-md text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-slate-900/50 shrink-0">
                            {isCollapsed ? (
                              <ChevronRight className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </button>
                      </th>
                    );
                  })
                )}
              </tr>

              {/* Tier 2: Individual Skill Columns for Expanded Groups */}
              {hasExpandedGroup && (
                <tr className="bg-slate-50/70 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                  {groupedColumns.map((group) => {
                    if (collapsedGroups[group.id]) return null;
                    return group.skills.map((skill) => {
                      const isSPOF = spofSkillIds.has(skill.id);
                      const catTheme = DOMAIN_COLOR_MAP[skill.category];
                      return (
                        <th
                          key={skill.id}
                          className={`p-2.5 font-medium border-l border-slate-200/80 dark:border-slate-800 min-w-[136px] max-w-[166px] ${
                            isSPOF ? 'bg-amber-50/70 dark:bg-amber-950/25' : catTheme.headerTint
                          }`}
                        >
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${catTheme.dot}`} />
                                {isSPOF && (
                                  <span title="Kritis: Single point of failure (SPOF)">
                                    <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                                  </span>
                                )}
                                <span className="font-bold text-slate-900 dark:text-slate-100 truncate" title={skill.nameId || skill.name}>
                                  {skill.name}
                                </span>
                              </div>
                              {currentUser.roleType === 'manager' && isManagerUnlocked && onEditCompetency && (
                                <button
                                  type="button"
                                  onClick={() => onEditCompetency(skill)}
                                  className="p-0.5 rounded hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors shrink-0 cursor-pointer"
                                  title={`Edit kompetensi "${skill.nameId || skill.name}" (Khusus Manager)`}
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate pl-3.5">
                              {skill.unitOrStandard || skill.category}
                            </div>
                          </div>
                        </th>
                      );
                    });
                  })}
                </tr>
              )}
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {engineers.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      2 +
                      Math.max(
                        1,
                        groupedColumns.reduce(
                          (acc, g) => acc + (collapsedGroups[g.id] ? 1 : g.skills.length),
                          0
                        )
                      )
                    }
                    className="p-8 text-center"
                  >
                    <div className="max-w-md mx-auto space-y-2.5">
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        Belum Ada Anggota / Insinyur Terdaftar
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Daftar personil masih kosong. Tambahkan insinyur baru untuk mulai memetakan matriks kompetensi teknis.
                      </p>
                      {currentUser.roleType === 'manager' && onAddStaff && (
                        <button
                          type="button"
                          onClick={onAddStaff}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-cyan-600 to-indigo-600 hover:brightness-110 text-white text-xs font-semibold transition-all shadow-sm cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Input Staff Baru</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                engineers.map((engineer) => {
                  const isCurrentSelf = currentUser.engineerId === engineer.id;

                return (
                  <tr
                    key={engineer.id}
                    className={`transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                      isCurrentSelf ? 'bg-cyan-50/30 dark:bg-cyan-950/10' : ''
                    }`}
                  >
                    {/* Engineer Row Header */}
                    <td className="p-3 sticky left-0 bg-white dark:bg-slate-900 z-10 shadow-xs border-r border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        {engineer.avatarUrl ? (
                          <img
                            src={engineer.avatarUrl}
                            alt={engineer.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                          />
                        ) : (
                          <div className={`w-9 h-9 rounded-full bg-linear-to-br ${getAvatarGradient(engineer.name)} flex items-center justify-center text-white font-bold shrink-0 text-xs shadow-xs`}>
                            {engineer.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                          </div>
                        )}
                        <div className="truncate flex-1">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-1.5 truncate">
                            <span className="truncate">{engineer.name}</span>
                            {(currentUser.roleType === 'manager' || currentUser.roleType === 'supervisor') && onEditStaff && (
                              <button
                                onClick={() => onEditStaff(engineer)}
                                className="p-1 rounded-md hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-slate-400 hover:text-cyan-600 transition-colors shrink-0 cursor-pointer"
                                title={currentUser.roleType === 'supervisor' ? 'Ajukan Edit Data Staff (Perlu Persetujuan Manager)' : 'Edit Data Staff Insinyur'}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            <span className="truncate">{engineer.roleTitle}</span>
                            {engineer.certificates && engineer.certificates.length > 0 && (
                              <span 
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[9px] font-semibold shrink-0" 
                                title={`${engineer.certificates.length} Sertifikat Terverifikasi`}
                              >
                                <Award className="w-2.5 h-2.5" />
                                <span>{engineer.certificates.length}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Report Trigger Button */}
                    <td className="p-2 text-center border-r border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => onOpenReport(engineer)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-linear-to-r from-cyan-50 to-indigo-50 dark:from-cyan-950/40 dark:to-indigo-950/40 hover:from-cyan-500 hover:to-indigo-600 hover:text-white text-cyan-700 dark:text-cyan-300 border border-cyan-200/80 dark:border-cyan-800/60 transition-all whitespace-nowrap cursor-pointer"
                        title="Buka Laporan Pengembangan Otomatis"
                      >
                        Lihat IDP
                      </button>
                    </td>

                    {/* Grouped Skill Matrix Cells (Expanded Skills or Collapsed Summary) */}
                    {groupedColumns.length === 0 ? (
                      <td className="p-4 text-center text-slate-400 dark:text-slate-500 italic">
                        Tidak ada kompetensi yang sesuai filter
                      </td>
                    ) : (
                      groupedColumns.map((group) => {
                        const isCollapsed = collapsedGroups[group.id];

                        if (isCollapsed) {
                          const totalGroupScore = group.skills.reduce(
                            (acc, s) => acc + (engineer.skills[s.id] ?? 0),
                            0
                          );
                          const avgGroupScore = group.skills.length > 0 ? totalGroupScore / group.skills.length : 0;
                          const roundedLevel = Math.min(5, Math.max(0, Math.round(avgGroupScore))) as SkillLevel;
                          const hasPendingInGroup = group.skills.some(
                            (s) => engineer.selfAssessments?.[s.id]?.status === 'pending'
                          );
                          const badgeStyle = getLevelBadgeStyle(roundedLevel);
                          const profMeta = getProficiencyMeta(roundedLevel);

                          return (
                            <td
                              key={`collapsed-${group.id}`}
                              className="p-1.5 text-center border-l border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/30"
                            >
                              <button
                                type="button"
                                onClick={() => toggleGroup(group.id)}
                                title={`Rata-rata ${group.label}: L${avgGroupScore.toFixed(1)} (${profMeta.label}) dari ${group.skills.length} kompetensi. Klik untuk membuka rincian.`}
                                className={`w-full py-1.5 px-2.5 rounded-lg border text-xs transition-all flex items-center justify-between gap-1.5 relative cursor-pointer hover:brightness-95 ${badgeStyle}`}
                              >
                                <span className="font-mono font-bold tabular-nums text-[11px] shrink-0">
                                  Avg {avgGroupScore.toFixed(1)}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap ${profMeta.badgeClass}`}
                                >
                                  {profMeta.icon}
                                  <span>{profMeta.label}</span>
                                </span>
                                {hasPendingInGroup && (
                                  <span
                                    className="w-2.5 h-2.5 rounded-full bg-linear-to-r from-rose-500 to-amber-500 absolute -top-1 -right-1 ring-2 ring-white dark:ring-slate-900"
                                    title="Ada pengajuan mandiri menunggu review di grup ini"
                                  />
                                )}
                              </button>
                            </td>
                          );
                        }

                        return group.skills.map((skill) => {
                          const level = (engineer.skills[skill.id] ?? 0) as SkillLevel;
                          const hasPendingSelf = engineer.selfAssessments?.[skill.id]?.status === 'pending';
                          const badgeStyle = getLevelBadgeStyle(level);
                          const profMeta = getProficiencyMeta(level);
                          const levelLabel = SKILL_LEVEL_LABELS[level]?.labelId || `L${level}`;
                          const isManager = currentUser.roleType === 'manager';
                          const isSupervisor = currentUser.roleType === 'supervisor';
                          const canEditThis = isManager || isSupervisor;

                          return (
                            <td
                              key={skill.id}
                              className="p-1.5 text-center border-l border-slate-100 dark:border-slate-800/60"
                            >
                              <button
                                onClick={() => onSelectCell(engineer, skill)}
                                title={
                                  canEditThis
                                    ? `${levelLabel} (${profMeta.label}) — Klik untuk evaluasi kompetensi (${isManager ? 'Manager' : 'Supervisor'})`
                                    : `${levelLabel} (${profMeta.label}) — Lihat rincian keahlian ${skill.name}`
                                }
                                className={`w-full py-1.5 px-2 rounded-lg border text-xs transition-all flex items-center justify-between gap-1.5 relative ${badgeStyle} ${
                                  canEditThis ? 'hover:scale-[1.03] cursor-pointer shadow-2xs' : 'cursor-pointer hover:opacity-85'
                                }`}
                              >
                                <span className="font-mono font-bold tabular-nums text-[11px] shrink-0">L{level}</span>
                                <span
                                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap ${profMeta.badgeClass}`}
                                >
                                  {profMeta.icon}
                                  <span>{profMeta.label}</span>
                                </span>
                                {hasPendingSelf && (
                                  <span
                                    className="w-2.5 h-2.5 rounded-full bg-linear-to-r from-rose-500 to-amber-500 absolute -top-1 -right-1 ring-2 ring-white dark:ring-slate-900"
                                    title="Pengajuan mandiri menunggu review"
                                  />
                                )}
                              </button>
                            </td>
                          );
                        });
                      })
                    )}
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>

        {/* Matrix Legend Footer */}
        <div className="p-3.5 bg-linear-to-r from-slate-50 via-cyan-50/30 to-violet-50/30 dark:from-slate-850 dark:via-slate-900 dark:to-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-700 dark:text-slate-300">Skala Kompetensi:</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 font-medium">
              <Minus className="w-2.5 h-2.5" /> L0 None
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-linear-to-r from-amber-500/15 to-orange-500/15 text-amber-800 dark:text-amber-300 border border-amber-300/70 font-medium">
              <CircleDot className="w-2.5 h-2.5" /> L1 Junior (Dasar)
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-linear-to-r from-sky-500/15 to-cyan-500/15 text-sky-800 dark:text-sky-300 border border-sky-300/70 font-medium">
              <TrendingUp className="w-2.5 h-2.5" /> L2 Mid (Berkembang)
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-linear-to-r from-emerald-500/15 to-teal-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-300/70 font-semibold">
              <CheckCircle2 className="w-2.5 h-2.5" /> L3 Senior (Mandiri)
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-linear-to-r from-indigo-500/15 to-blue-500/15 text-indigo-800 dark:text-indigo-300 border border-indigo-300/70 font-semibold">
              <Zap className="w-2.5 h-2.5" /> L4 Lead (Mahir)
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-linear-to-r from-fuchsia-500/20 to-purple-500/20 text-purple-800 dark:text-purple-200 border border-purple-300/80 font-bold">
              <Crown className="w-2.5 h-2.5" /> L5 Expert (Ahli/Mentor)
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Ikon Segitiga = Single Point of Failure (SPOF)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
