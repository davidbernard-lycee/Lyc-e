import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  FileUp,
  ImagePlus,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  Unlock,
  User,
  Users,
  X
} from 'lucide-react';
import {
  AthleteProfile,
  ClassroomRoster,
  CompetencyId,
  CompetencyLevel,
  CurriculumGateId,
  ParcoursId,
  StoredStudentResult,
  StudentProgressRecord,
  TeacherConfig
} from '../types/game';
import {
  calculateDEJ,
  calculateIMC,
  calculateMB,
  getMacroTargetsForSport,
  parseBulkAthletesText
} from '../data/athletes';
import { PARCOURS_LIST, REMAINING_CURRICULUM_PLAN } from '../data/cadenas';
import { MODULE_EXERCISES } from '../data/exercises';
import { getCompetencies } from '../i18n/curriculumEn';
import { PANORAMA_REGIMES } from '../data/regimes';
import {
  fetchClassroomCourses,
  fetchClassroomCourseStudents,
  getCachedAccessToken,
  signInWithGoogleClassroom
} from '../lib/firebaseAuth';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useLang } from '../i18n/LanguageContext';

interface TeacherPanelProps {
  config: TeacherConfig;
  athletes: AthleteProfile[];
  onUpdateConfig: (next: TeacherConfig) => void;
  onUpdateAthletes: (next: AthleteProfile[]) => void;
  onResetAthletes: () => void;
  onClose: () => void;
}

type TeacherTab = 'progress' | 'config' | 'athletes' | 'curriculum';

const MODULE_COLUMNS: { id: import('../types/game').ModuleProgressId; shortLabel: string; fullLabel: string }[] = [
  { id: 'unit1', shortLabel: 'U1', fullLabel: 'Unit 1 · Intro Perf' },
  { id: 'unit2', shortLabel: 'U2', fullLabel: '1. Nutrition · Unit 2' },
  { id: 'unit3', shortLabel: 'U3', fullLabel: '1. Nutrition · Unit 3' },
  { id: 'unit4', shortLabel: 'U4', fullLabel: '1. Nutrition · Unit 4' },
  { id: 'unit5', shortLabel: 'U5', fullLabel: '1. Nutrition · Unit 5' },
  { id: 'mod_sommeil_recup', shortLabel: 'M2', fullLabel: '2. Sommeil & Récup.' },
  { id: 'mod_mental', shortLabel: 'M3', fullLabel: '3. Santé Mentale' },
  { id: 'mod_finance', shortLabel: 'M4', fullLabel: '4. Finance & Social' }
];

const GATE_LABELS: { id: CurriculumGateId; label: string; desc: string }[] = [
  { id: 'unit1', label: 'Unit 1 · Introduction (à part) : Performance sportive', desc: 'Équation Charge/Fatigue, 5 exercices séquentiels & Fiche sportif' },
  { id: 'unit2', label: '1. Alimentation et Nutrition · Unit 2', desc: 'Jeu Alimentation vs Nutrition, étiquettes, régimes & QCM' },
  { id: 'unit3', label: '1. Alimentation et Nutrition · Unit 3', desc: 'Énergie, calculs MB/DEJ (Maude) et limites IMC' },
  { id: 'unit4', label: '1. Alimentation et Nutrition · Unit 4', desc: 'Macronutriments g/kg/j, minéraux, vitamines & EPS' },
  { id: 'unit5', label: '1. Alimentation et Nutrition · Unit 5', desc: 'Esprit critique TikTok, salubrité et budget 10 $' },
  { id: 'mod_sommeil_recup', label: '2. Sommeil & Récupération active', desc: 'Sommeil 8–10h, écrans, activité douce, repos & affûtage (5 ex.)' },
  { id: 'mod_mental', label: '3. Santé Mentale', desc: 'Zone optimale de stress, routine et réseaux sociaux (5 ex.)' },
  { id: 'mod_finance', label: '4. Écosystème financier et social', desc: 'Revenus sport/genre, impôt S31, budget & double projet (5 ex.)' },
  { id: 'project', label: 'Projet Final · Dossier Coach 360°', desc: 'Synthèse annuelle sur l’un des 20 profils d’athlètes' },
  { id: 'escape', label: 'Grand Escape Game final', desc: 'Évaluation à 5 cadenas et 3 parcours anti-copie' }
];

const COMP_LEVEL_OPTIONS: { value: CompetencyLevel; label: string }[] = [
  { value: 'non_evalue', label: 'Non évalué' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'maitrise', label: 'Maîtrisé' },
  { value: 'depasse', label: 'Dépassé' }
];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  config,
  athletes,
  onUpdateConfig,
  onUpdateAthletes,
  onResetAthletes,
  onClose
}) => {
  const { lang, tr } = useLang();
  const competencies = useMemo(() => getCompetencies(lang), [lang]);
  const moduleColumns = useMemo(
    () =>
      MODULE_COLUMNS.map((m) => ({
        ...m,
        fullLabel:
          lang === 'en'
            ? m.id === 'unit1'
              ? 'Unit 1 · Sports Performance'
              : m.id === 'unit2'
              ? '1. Nutrition · Unit 2'
              : m.id === 'unit3'
              ? '1. Nutrition · Unit 3'
              : m.id === 'unit4'
              ? '1. Nutrition · Unit 4'
              : m.id === 'unit5'
              ? '1. Nutrition · Unit 5'
              : m.id === 'mod_sommeil_recup'
              ? '2. Sleep & Active Recovery'
              : m.id === 'mod_mental'
              ? '3. Mental Health'
              : '4. Finance & Social'
            : m.id === 'unit1'
            ? 'Unité 1 · La performance sportive'
            : m.fullLabel
      })),
    [lang]
  );
  const gateLabels = useMemo(
    () =>
      GATE_LABELS.map((g) => {
        if (lang !== 'en') {
          if (g.id === 'unit1') {
            return {
              ...g,
              label: 'Unité 1 · La performance sportive',
              desc: 'Équation Charge/Fatigue, laboratoire, 5 exercices séquentiels & Fiche sportif'
            };
          }
          return g;
        }
        const enMap: Record<CurriculumGateId, { label: string; desc: string }> = {
          unit1: {
            label: 'Unit 1 · Sports Performance',
            desc: 'Load/Fatigue equation, lab, 5 sequential exercises & Athlete Sheet'
          },
          unit2: {
            label: '1. Food & Nutrition · Unit 2',
            desc: 'Gas Station vs Engine game, labels, diets & MCQ'
          },
          unit3: {
            label: '1. Food & Nutrition · Unit 3',
            desc: 'Energy, BMR/TDEE calculations (Maude) & BMI limits'
          },
          unit4: {
            label: '1. Food & Nutrition · Unit 4',
            desc: 'Macronutrients g/kg/day, minerals, vitamins & PE hydration'
          },
          unit5: {
            label: '1. Food & Nutrition · Unit 5',
            desc: 'TikTok critical thinking, food safety & $10 budget'
          },
          mod_sommeil_recup: {
            label: '2. Sleep & Active Recovery',
            desc: 'Sleep 8–10h, screens, light activity, rest & tapering (5 ex.)'
          },
          mod_mental: {
            label: '3. Mental Health',
            desc: 'Optimal stress zone, routine & social media (5 ex.)'
          },
          mod_finance: {
            label: '4. Financial & Social Ecosystem',
            desc: 'Sport/gender income, S31 tax, budget & dual project (5 ex.)'
          },
          project: {
            label: 'Final Project · 360° Coach Dossier',
            desc: 'Annual synthesis on one of the 20 athlete profiles'
          },
          escape: {
            label: 'Final Escape Game',
            desc: '5-lock assessment with 3 anti-cheat tracks'
          }
        };
        return { id: g.id, ...enMap[g.id] };
      }),
    [lang]
  );
  const compLevelOptions = useMemo(
    () =>
      COMP_LEVEL_OPTIONS.map((o) => ({
        ...o,
        label:
          lang === 'en'
            ? o.value === 'non_evalue'
              ? 'Not assessed'
              : o.value === 'en_cours'
              ? 'Developing'
              : o.value === 'maitrise'
              ? 'Mastered'
              : 'Exceeded'
            : o.label
      })),
    [lang]
  );
  const [authStatus, setAuthStatus] = useState<{
    loaded: boolean;
    hasPasscode: boolean;
    usesEnv: boolean;
  }>({ loaded: false, hasPasscode: true, usesEnv: false });
  const [token, setToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<TeacherTab>('progress');
  const [results, setResults] = useState<StoredStudentResult[]>([]);
  const [progressRecords, setProgressRecords] = useState<StudentProgressRecord[]>([]);
  const [rosters, setRosters] = useState<ClassroomRoster[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [classFilter, setClassFilter] = useState<string>('all');
  const [parcoursFilter, setParcoursFilter] = useState<'all' | ParcoursId>('all');

  // Competency modal / inline editor state
  const [inspectedStudent, setInspectedStudent] = useState<StudentProgressRecord | null>(null);
  const [compSavingKey, setCompSavingKey] = useState('');
  const [teacherEmailsText, setTeacherEmailsText] = useState(
    (config.teacherEmails ?? ['david.bernard@lycee.ca']).join(', ')
  );

  const [classroomSyncBusy, setClassroomSyncBusy] = useState(false);
  const [classroomSyncMsg, setClassroomSyncMsg] = useState('');

  const [saveConfigStatus, setSaveConfigStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveAthletesStatus, setSaveAthletesStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [photoUploadingId, setPhotoUploadingId] = useState<string | null>(null);
  const [photoUploadMsg, setPhotoUploadMsg] = useState('');
  const [heroImgUploading, setHeroImgUploading] = useState(false);
  const [heroImgMsg, setHeroImgMsg] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [answerParcoursTab, setAnswerParcoursTab] = useState<ParcoursId>('A');

  const [newClassInput, setNewClassInput] = useState('');
  const [athleteSearch, setAthleteSearch] = useState('');
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkMode, setBulkMode] = useState<'append' | 'replace'>('append');
  const [bulkError, setBulkError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAthlete, setNewAthlete] = useState({
    name: '',
    age: 18,
    sex: 'M' as 'M' | 'F',
    sport: 'Basketball',
    level: 'Amateur' as AthleteProfile['level'],
    weightKg: 70,
    heightCm: 178,
    nap: 1.7,
    dietaryRegime: 'Standard équilibré'
  });
  const [backupNotice, setBackupNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/teacher/status')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setAuthStatus({
          loaded: true,
          hasPasscode: Boolean(data?.hasPasscode),
          usesEnv: Boolean(data?.usesEnv)
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loaded: true, hasPasscode: true, usesEnv: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchAllTeacherData = useCallback(
    async (authToken: string) => {
      setDataLoading(true);
      try {
        const headers = { Authorization: `Bearer ${authToken}` };
        const [resResults, resProgress, resRosters, resCfg] = await Promise.all([
          fetch('/api/results', { headers }),
          fetch('/api/progress/all', { headers }),
          fetch('/api/rosters', { headers }),
          fetch('/api/teacher/config', { headers })
        ]);

        if (resResults.status === 401) {
          setToken(null);
          setAuthError('Session expirée. Reconnectez-vous.');
          return;
        }
        if (resResults.ok) {
          const data = await resResults.json();
          setResults(Array.isArray(data) ? data : []);
        }
        if (resProgress.ok) {
          const data = await resProgress.json();
          setProgressRecords(Array.isArray(data) ? data : []);
        }
        if (resRosters.ok) {
          const data = await resRosters.json();
          setRosters(Array.isArray(data) ? data : []);
        }
        if (resCfg.ok) {
          const fullCfg = (await resCfg.json()) as TeacherConfig;
          onUpdateConfig(fullCfg);
          if (Array.isArray(fullCfg.teacherEmails)) {
            setTeacherEmailsText(fullCfg.teacherEmails.join(', '));
          }
        }
      } finally {
        setDataLoading(false);
      }
    },
    [onUpdateConfig]
  );

  useEffect(() => {
    if (token) {
      fetchAllTeacherData(token);
    }
  }, [token, fetchAllTeacherData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const code = passcodeInput.trim();
    if (code.length < 4) {
      setAuthError('Saisissez un code d’au moins 4 caractères.');
      return;
    }
    setAuthBusy(true);
    try {
      const endpoint = authStatus.hasPasscode ? '/api/teacher/login' : '/api/teacher/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: code })
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        setAuthError(data?.error ?? 'Code refusé.');
        return;
      }
      setToken(data.token);
      setPasscodeInput('');
      setAuthStatus((s) => ({ ...s, hasPasscode: true }));
    } catch {
      setAuthError('Erreur de connexion au serveur.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleTeacherGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const user = await signInWithGoogleClassroom();
      if (!user.idToken) {
        setAuthError('Impossible de vérifier le compte Google.');
        return;
      }
      const res = await fetch('/api/teacher/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: user.idToken })
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        setAuthError(data?.error ?? 'Compte Google non autorisé comme enseignant.');
        return;
      }
      setToken(data.token);
    } catch {
      setAuthError('Connexion Google annulée ou bloquée par le navigateur.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSyncClassroom = async () => {
    if (!token) return;
    setClassroomSyncMsg('');
    setClassroomSyncBusy(true);
    try {
      let accessToken = getCachedAccessToken();
      if (!accessToken) {
        const user = await signInWithGoogleClassroom();
        accessToken = user.accessToken;
      }
      if (!accessToken) {
        setClassroomSyncMsg(
          'Jeton Google Classroom manquant. Reconnectez votre compte Google enseignant.'
        );
        return;
      }

      const courses = await fetchClassroomCourses(accessToken, 'teacher');
      if (courses.length === 0) {
        setClassroomSyncMsg(
          'Aucun cours actif trouvé dans Google Classroom pour ce compte enseignant.'
        );
        return;
      }

      const nextRosters: ClassroomRoster[] = [];
      for (const course of courses) {
        const students = await fetchClassroomCourseStudents(accessToken, course.id);
        nextRosters.push({
          courseId: course.id,
          courseName: course.section ? `${course.name} (${course.section})` : course.name,
          section: course.section,
          syncedAt: new Date().toISOString(),
          students
        });
      }

      const res = await fetch('/api/rosters', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rosters: nextRosters })
      });

      if (!res.ok) throw new Error('Sync save failed');
      const data = await res.json();
      setRosters(data.rosters ?? nextRosters);
      if (Array.isArray(data.classes)) {
        onUpdateConfig({ ...config, classes: data.classes });
      }
      const totalStudents = nextRosters.reduce((sum, r) => sum + r.students.length, 0);
      setClassroomSyncMsg(
        `${nextRosters.length} classe(s) et ${totalStudents} élève(s) importés depuis Google Classroom.`
      );
    } catch (err) {
      setClassroomSyncMsg(
        err instanceof Error ? err.message : 'Erreur lors de la synchronisation Google Classroom.'
      );
    } finally {
      setClassroomSyncBusy(false);
    }
  };

  const handleDeleteRoster = async (courseId: string, courseName: string) => {
    if (!token) return;
    setClassroomSyncMsg('');
    try {
      const targetId = encodeURIComponent(courseId || courseName);
      const res = await fetch(`/api/rosters/${targetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Suppression impossible');
      const data = await res.json();
      setRosters(Array.isArray(data.rosters) ? data.rosters : []);
      if (Array.isArray(data.classes)) {
        onUpdateConfig({ ...config, classes: data.classes });
      }
      if (classFilter === courseName) {
        setClassFilter('all');
      }
      setClassroomSyncMsg(`Classe importée « ${courseName} » supprimée.`);
    } catch {
      setClassroomSyncMsg('Erreur lors de la suppression de la classe Classroom.');
    }
  };

  const handleClearAllRosters = async () => {
    if (!token || rosters.length === 0) return;
    setClassroomSyncMsg('');
    try {
      const res = await fetch('/api/rosters', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Suppression impossible');
      const data = await res.json();
      setRosters([]);
      if (Array.isArray(data.classes)) {
        onUpdateConfig({ ...config, classes: data.classes });
      }
      setClassFilter('all');
      setClassroomSyncMsg('Toutes les classes importées depuis Google Classroom ont été supprimées.');
    } catch {
      setClassroomSyncMsg('Erreur lors de la suppression des classes Classroom.');
    }
  };

  const persistConfigToServer = async (cfg: TeacherConfig) => {
    if (!token) return;
    setSaveConfigStatus('saving');
    const parsedEmails = teacherEmailsText
      .split(/[,;\n]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const payload: TeacherConfig = {
      ...cfg,
      teacherEmails: parsedEmails.length > 0 ? parsedEmails : cfg.teacherEmails
    };
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Save failed');
      const saved = (await res.json()) as TeacherConfig;
      onUpdateConfig(saved);
      setSaveConfigStatus('saved');
      setTimeout(() => setSaveConfigStatus('idle'), 2500);
    } catch {
      setSaveConfigStatus('error');
    }
  };

  const persistAthletesToServer = async (list: AthleteProfile[]) => {
    if (!token) return;
    setSaveAthletesStatus('saving');
    try {
      const res = await fetch('/api/athletes', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ athletes: list })
      });
      if (!res.ok) throw new Error('Save athletes failed');
      const saved = (await res.json()) as AthleteProfile[];
      onUpdateAthletes(saved);
      setSaveAthletesStatus('saved');
      setTimeout(() => setSaveAthletesStatus('idle'), 2500);
    } catch {
      setSaveAthletesStatus('error');
    }
  };

  const handlePhotoUpload = async (
    athleteId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;
    if (file.size > 2 * 1024 * 1024) {
      setPhotoUploadMsg('La photo doit peser moins de 2 Mo.');
      return;
    }
    setPhotoUploadingId(athleteId);
    setPhotoUploadMsg('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Lecture impossible'));
        reader.readAsDataURL(file);
      });
      const res = await fetch(`/api/athletes/${encodeURIComponent(athleteId)}/photo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ dataUrl })
      });
      const data = await res.json();
      if (!res.ok || !data?.imageUrl) {
        setPhotoUploadMsg(data?.error ?? 'Échec du téléversement.');
        return;
      }
      onUpdateAthletes(
        athletes.map((a) => (a.id === athleteId ? { ...a, imageUrl: data.imageUrl } : a))
      );
      setPhotoUploadMsg('Portrait mis à jour et enregistré sur le serveur.');
      setTimeout(() => setPhotoUploadMsg(''), 3000);
    } catch {
      setPhotoUploadMsg('Erreur lors du chargement de la photo.');
    } finally {
      setPhotoUploadingId(null);
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token) return;
    if (file.size > 2 * 1024 * 1024) {
      setHeroImgMsg('L’image doit peser moins de 2 Mo.');
      return;
    }
    setHeroImgUploading(true);
    setHeroImgMsg('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Lecture impossible'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/config/hero-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ dataUrl })
      });
      const data = await res.json();
      if (!res.ok || !data?.heroImageUrl) {
        setHeroImgMsg(data?.error ?? 'Échec du téléversement.');
        return;
      }
      onUpdateConfig({ ...config, heroImageUrl: data.heroImageUrl });
      setHeroImgMsg('Image d’accueil mise à jour ✓');
      setTimeout(() => setHeroImgMsg(''), 3000);
    } catch {
      setHeroImgMsg('Erreur lors du chargement de l’image.');
    } finally {
      setHeroImgUploading(false);
    }
  };

  const handleHeroImageReset = async () => {
    if (!token) return;
    setHeroImgUploading(true);
    setHeroImgMsg('');
    try {
      const res = await fetch('/api/config/hero-image', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        onUpdateConfig({ ...config, heroImageUrl: '' });
        setHeroImgMsg('Image par défaut rétablie.');
        setTimeout(() => setHeroImgMsg(''), 3000);
      }
    } finally {
      setHeroImgUploading(false);
    }
  };

  const handleUpdateCompetency = async (
    student: StudentProgressRecord,
    competencyId: CompetencyId,
    level: CompetencyLevel,
    teacherComment: string
  ) => {
    if (!token) return;
    setCompSavingKey(`${student.studentKey}:${competencyId}`);
    try {
      const res = await fetch('/api/progress/competency', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          studentKey: student.studentKey,
          studentName: student.studentName,
          studentEmail: student.studentEmail,
          studentClass: student.studentClass,
          competencyId,
          level,
          teacherComment
        })
      });
      if (res.ok) {
        const updated = (await res.json()) as StudentProgressRecord;
        setProgressRecords((prev) => {
          const exists = prev.some((r) => r.studentKey === updated.studentKey);
          return exists
            ? prev.map((r) => (r.studentKey === updated.studentKey ? updated : r))
            : [updated, ...prev];
        });
        if (inspectedStudent?.studentKey === updated.studentKey) {
          setInspectedStudent(updated);
        }
      }
    } finally {
      setCompSavingKey('');
    }
  };

  const handleDownloadCsv = async (type: 'progress' | 'results') => {
    if (!token) return;
    const urlPath = type === 'progress' ? '/api/progress/csv' : '/api/results/csv';
    const res = await fetch(urlPath, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      type === 'progress' ? 'progression_competences_4e.csv' : 'resultats_escape_4e.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleClearResults = async () => {
    if (!token) return;
    const res = await fetch('/api/results', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      setResults([]);
      setConfirmClear(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/teacher/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }
    setToken(null);
    onClose();
  };

  // Merge Google Classroom roster students with live StudentProgressRecords
  const mergedStudents = useMemo<StudentProgressRecord[]>(() => {
    const map = new Map<string, StudentProgressRecord>();
    for (const r of rosters) {
      for (const s of r.students) {
        const key = s.email
          ? `email::${s.email.toLowerCase()}`
          : `guest::${r.courseName.toLowerCase()}::${s.name.toLowerCase()}`;
        if (!map.has(key)) {
          map.set(key, {
            studentKey: key,
            studentEmail: s.email,
            studentName: s.name,
            studentClass: r.courseName,
            units: {},
            competencies: {},
            updatedAt: r.syncedAt
          });
        }
      }
    }
    for (const rec of progressRecords) {
      map.set(rec.studentKey, rec);
    }
    return Array.from(map.values()).filter(
      (s) => classFilter === 'all' || s.studentClass === classFilter
    );
  }, [rosters, progressRecords, classFilter]);

  const filteredResults = useMemo(() => {
    return results.filter((r) => {
      if (classFilter !== 'all' && r.studentClass !== classFilter) return false;
      if (parcoursFilter !== 'all' && r.parcoursId !== parcoursFilter) return false;
      return true;
    });
  }, [results, classFilter, parcoursFilter]);

  const distinctClasses = useMemo(() => {
    const set = new Set([
      ...config.classes,
      ...results.map((r) => r.studentClass),
      ...progressRecords.map((p) => p.studentClass),
      ...rosters.map((r) => r.courseName)
    ]);
    return Array.from(set).filter(Boolean).sort();
  }, [results, progressRecords, rosters, config.classes]);

  const filteredAthletes = useMemo(() => {
    const q = athleteSearch.trim().toLowerCase();
    if (!q) return athletes;
    return athletes.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.sport.toLowerCase().includes(q) ||
        a.dietaryRegime.toLowerCase().includes(q)
    );
  }, [athletes, athleteSearch]);

  if (!authStatus.loaded) {
    return (
      <main className="mx-auto max-w-md px-4 py-12 text-center text-sm text-slate-600">
        {tr('Vérification de l’accès enseignant…', 'Checking teacher access…')}
      </main>
    );
  }

  if (!token) {
    return (
      <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-slate-800">
              <Lock className="h-5 w-5 text-sky-700" aria-hidden="true" />
              <h1 className="font-display text-xl font-bold text-slate-900">
                {authStatus.hasPasscode
                  ? tr('Connexion Espace Enseignant', 'Teacher Space Sign-In')
                  : tr('Initialiser votre accès enseignant', 'Set Up Teacher Access')}
              </h1>
            </div>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              {tr(
                'Connectez-vous avec votre compte Google Classroom enseignant ou votre code personnel pour suivre les élèves, valider les compétences C1–C6 et gérer les 20 athlètes.',
                'Sign in with your Google Classroom teacher account or personal passcode to track students, validate competencies C1–C6, and manage the 20 athletes.'
              )}
            </p>
          </div>

          <div className="space-y-2 border-b border-slate-100 pb-5">
            <GoogleSignInButton
              fullWidth
              label={
                authBusy
                  ? tr('Connexion…', 'Signing in…')
                  : tr('Connexion Google Enseignant', 'Google Teacher Sign-In')
              }
              onClick={handleTeacherGoogleLogin}
              disabled={authBusy}
            />
            <p className="text-[11px] text-slate-500 text-center">
              {tr(
                'Autorisé pour les comptes configurés (ex. david.bernard@lycee.ca)',
                'Authorized for configured accounts (e.g. david.bernard@lycee.ca)'
              )}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="teacher-pin" className="block text-xs font-semibold text-slate-800">
                {authStatus.hasPasscode
                  ? tr('Ou code enseignant', 'Or teacher passcode')
                  : tr('Ou créer votre code enseignant (1re fois)', 'Or create your teacher passcode (first time)')}
              </label>
              <input
                id="teacher-pin"
                type="password"
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setAuthError('');
                }}
                placeholder={tr('Min. 4 caractères', 'Min. 4 characters')}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-sky-600 focus:outline-none"
              />
            </div>

            {authError && <p className="text-xs font-medium text-red-700">{authError}</p>}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={authBusy}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {authStatus.hasPasscode
                  ? tr('Se connecter', 'Sign in')
                  : tr('Enregistrer et entrer', 'Save and enter')}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {tr('Retour', 'Back')}
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  const toggleCadenas = (id: number) => {
    const exists = config.activeCadenasIds.includes(id);
    if (exists && config.activeCadenasIds.length === 1) return;
    const nextIds = exists
      ? config.activeCadenasIds.filter((c) => c !== id)
      : [...config.activeCadenasIds, id].sort((a, b) => a - b);
    onUpdateConfig({ ...config, activeCadenasIds: nextIds });
  };

  const toggleGate = (gateId: CurriculumGateId) => {
    const exists = config.unlockedGates.includes(gateId);
    if (exists && config.unlockedGates.length === 1) return;
    const next = exists
      ? config.unlockedGates.filter((g) => g !== gateId)
      : [...config.unlockedGates, gateId];
    onUpdateConfig({ ...config, unlockedGates: next });
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newClassInput.trim().slice(0, 40);
    if (!cleaned || config.classes.includes(cleaned)) return;
    onUpdateConfig({ ...config, classes: [...config.classes, cleaned] });
    setNewClassInput('');
  };

  const handleRemoveClass = (cls: string) => {
    if (config.classes.length <= 1) return;
    onUpdateConfig({ ...config, classes: config.classes.filter((c) => c !== cls) });
  };

  const handleCopyAppLink = async () => {
    try {
      const baseUrl = window.location.origin + window.location.pathname;
      await navigator.clipboard.writeText(baseUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handleExportYearBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      config,
      athletes,
      rosters
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sauvegarde_coulisses_performance_${new Date().getFullYear()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportYearBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed?.config && Array.isArray(parsed.config.classes)) {
        await persistConfigToServer({ ...config, ...parsed.config });
      }
      if (Array.isArray(parsed?.athletes) && parsed.athletes.length > 0) {
        await persistAthletesToServer(parsed.athletes);
      }
      setBackupNotice('Sauvegarde importée et enregistrée sur le serveur.');
      setTimeout(() => setBackupNotice(''), 3500);
    } catch {
      setBackupNotice('Fichier JSON invalide.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddSingleAthlete = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = newAthlete.name.trim();
    if (!cleanedName) return;
    const macros = getMacroTargetsForSport(newAthlete.sport, newAthlete.age);
    const matchedRegime = PANORAMA_REGIMES.find((r) => r.name === newAthlete.dietaryRegime);
    const created: AthleteProfile = {
      id: `ath-${Date.now().toString(36)}`,
      ficheNumber: athletes.length + 1,
      name: cleanedName,
      age: newAthlete.age,
      sex: newAthlete.sex,
      level: newAthlete.level,
      sport: newAthlete.sport.trim() || 'Sport collectif',
      frequency:
        newAthlete.level === 'Élite'
          ? '6–8 séances / sem.'
          : newAthlete.level === 'Semi-professionnel'
          ? '5–6 séances / sem.'
          : '3–4 séances / sem.',
      weightKg: newAthlete.weightKg,
      heightCm: newAthlete.heightCm,
      nap: newAthlete.nap,
      regimeCategory:
        matchedRegime?.category === 'biologique'
          ? 'Contrainte biologique (Nutrition)'
          : matchedRegime?.category === 'choix'
          ? 'Choix (Alimentation)'
          : 'Équilibre sportif',
      dietaryRegime: newAthlete.dietaryRegime.trim() || 'Standard équilibré',
      regimeReason: matchedRegime ? matchedRegime.origin : 'Profil personnalisé',
      regimeWatchout: matchedRegime
        ? matchedRegime.keyPoint
        : 'Adapter le plateau post-effort aux besoins du sport et au régime indiqué.',
      ...macros,
      imageUrl: '',
      bio: `Profil créé par l’enseignant (${newAthlete.sport}, ${newAthlete.age} ans).`
    };
    onUpdateAthletes([...athletes, created]);
    setShowAddForm(false);
    setNewAthlete({ ...newAthlete, name: '' });
  };

  const handleRunBulkImport = () => {
    setBulkError('');
    const parsed = parseBulkAthletesText(bulkText);
    if (parsed.length === 0) {
      setBulkError(
        'Aucun profil reconnu. Vérifiez le format : Nom ; Âge ; Sexe (M/F) ; Sport ; Niveau ; Poids ; Taille ; NAP ; Régime'
      );
      return;
    }
    const nextList = bulkMode === 'replace' ? parsed : [...athletes, ...parsed];
    if (nextList.length > 100) {
      setBulkError('La limite est de 100 profils maximum.');
      return;
    }
    onUpdateAthletes(nextList);
    setShowBulkImport(false);
    setBulkText('');
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBulkText(text);
    e.target.value = '';
  };

  const updateAthleteField = <K extends keyof AthleteProfile>(
    id: string,
    field: K,
    value: AthleteProfile[K]
  ) => {
    onUpdateAthletes(
      athletes.map((ath) => (ath.id === id ? { ...ath, [field]: value } : ath))
    );
  };

  const removeAthlete = (id: string) => {
    if (athletes.length <= 1) return;
    onUpdateAthletes(athletes.filter((a) => a.id !== id));
  };

  const sampleCadenas = PARCOURS_LIST[0].cadenas;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            {tr('Pilotage annuel · M. David Bernard', 'Annual Management · Mr. David Bernard')}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {tr('Espace Enseignant', 'Teacher Space')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 overflow-x-auto">
            {(
              [
                { id: 'progress', label: `${tr('Suivi & Compétences', 'Progress & Skills')} (${mergedStudents.length})` },
                { id: 'config', label: tr('Classroom & Modules', 'Classroom & Modules') },
                { id: 'athletes', label: `${tr('20 Athlètes & Photos', '20 Athletes & Photos')} (${athletes.length})` },
                { id: 'curriculum', label: tr('Corrigés & Programme', 'Answer Keys & Curriculum') }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {tr('Verrouiller', 'Lock')}
          </button>
        </div>
      </div>

      {/* TAB 1: PROGRESSION, COMPETENCIES & ESCAPE RESULTS */}
      {activeTab === 'progress' && (
        <div className="mt-6 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Users className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <span>{tr('Classe :', 'Class:')}</span>
              </div>
              <select
                aria-label={tr('Filtrer par classe', 'Filter by class')}
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
              >
                <option value="all">{tr('Toutes les classes', 'All classes')}</option>
                {distinctClasses.map((cl) => (
                  <option key={cl} value={cl}>
                    {cl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => token && fetchAllTeacherData(token)}
                disabled={dataLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                {tr('Actualiser', 'Refresh')}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadCsv('progress')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Exporter Compétences (.csv)', 'Export Skills (.csv)')}
              </button>
            </div>
          </div>

          {/* STUDENT PROGRESSION & COMPETENCY TABLE */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {tr(
                'Suivi des exercices (U1 + Modules 1–4) & Validation des compétences C1–C6',
                'Exercise Tracking (U1 + Chapters 1–4) & Competency Validation C1–C6'
              )}
            </h2>

            {mergedStudents.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-600">
                {tr(
                  'Aucun élève enregistré ou synchronisé. Synchronisez vos classes Google Classroom dans l’onglet « Classroom & Modules » ou attendez la connexion d’un élève.',
                  'No students recorded or synced yet. Sync your Google Classroom rosters in the "Classroom & Modules" tab or wait for a student to sign in.'
                )}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">{tr('Élève', 'Student')}</th>
                      <th className="px-3 py-3 font-semibold">{tr('Classe', 'Class')}</th>
                      {moduleColumns.map((m) => (
                        <th key={m.id} title={m.fullLabel} className="px-2 py-3 font-semibold text-center">
                          {m.shortLabel}
                        </th>
                      ))}
                      <th className="px-3 py-3 font-semibold">{tr('Fiche U1 / Projet', 'U1 Card / Project')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{tr('Évaluer C1–C6', 'Assess C1–C6')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {mergedStudents.map((stu) => (
                      <tr key={stu.studentKey} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{stu.studentName}</p>
                          {stu.studentEmail && (
                            <p className="text-[11px] text-slate-500">{stu.studentEmail}</p>
                          )}
                        </td>
                        <td className="px-3 py-3 text-slate-700">{stu.studentClass}</td>
                        {moduleColumns.map((m) => {
                          const entry = stu.units?.[m.id];
                          const done =
                            entry?.completedExerciseIds?.length ?? entry?.completedQuestions ?? 0;
                          const total = entry?.totalQuestions ?? MODULE_EXERCISES[m.id]?.length ?? 5;
                          return (
                            <td key={m.id} className="px-2 py-3 text-center font-mono">
                              {entry ? (
                                <span
                                  title={`${done}/${total} ${tr('exercices', 'exercises')} · ${entry.scorePct}% ${tr('du 1er coup', '1st try')}`}
                                  className={
                                    entry.completed
                                      ? 'font-bold text-emerald-700'
                                      : 'text-sky-700 font-semibold'
                                  }
                                >
                                  {done}/{total}
                                </span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="px-3 py-3 text-[11px] text-slate-700">
                          <div>{stu.athleteSheet ? `${tr('Fiche :', 'Card:')} ${stu.athleteSheet.sport}` : `${tr('Fiche :', 'Card:')} —`}</div>
                          <div>
                            {stu.capstoneProject
                              ? `${tr('Projet :', 'Project:')} ${stu.capstoneProject.athleteName}`
                              : `${tr('Projet :', 'Project:')} —`}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setInspectedStudent(stu)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                            {tr('Valider / Inspecter', 'Validate / Inspect')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ESCAPE GAME SUBMISSIONS */}
          <section className="space-y-3 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-sky-700" aria-hidden="true" />
                {tr('Résultats Escape Game', 'Escape Game Results')} ({filteredResults.length})
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={tr('Filtrer par parcours', 'Filter by track')}
                  value={parcoursFilter}
                  onChange={(e) => setParcoursFilter(e.target.value as 'all' | ParcoursId)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  <option value="all">{tr('Tous les parcours', 'All tracks')}</option>
                  <option value="A">{tr('Parcours', 'Track')} A</option>
                  <option value="B">{tr('Parcours', 'Track')} B</option>
                  <option value="C">{tr('Parcours', 'Track')} C</option>
                </select>
                <button
                  type="button"
                  disabled={results.length === 0}
                  onClick={() => handleDownloadCsv('results')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('CSV Escape Game', 'CSV Escape Game')}
                </button>
                {results.length > 0 && !confirmClear && (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {tr('Vider', 'Clear')}
                  </button>
                )}
                {confirmClear && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleClearResults}
                      className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800"
                    >
                      {tr('Confirmer', 'Confirm')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700"
                    >
                      {tr('Annuler', 'Cancel')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {filteredResults.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600">
                {tr(
                  'Aucun résultat d’Escape Game enregistré pour ce filtre.',
                  'No Escape Game results recorded for this filter.'
                )}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">{tr('Élève', 'Student')}</th>
                      <th className="px-4 py-3 font-semibold">{tr('Classe', 'Class')}</th>
                      <th className="px-4 py-3 font-semibold">{tr('Parcours', 'Track')}</th>
                      <th className="px-4 py-3 font-semibold">{tr('Athlète', 'Athlete')}</th>
                      <th className="px-4 py-3 font-semibold">{tr('Cadenas', 'Locks')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{tr('Erreurs', 'Errors')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{tr('Chrono', 'Timer')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{tr('Note /20', 'Grade /20')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {filteredResults.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3 font-semibold text-slate-900">{r.studentName}</td>
                        <td className="px-4 py-3 text-slate-700">{r.studentClass}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-sky-700">
                          {tr('Parcours', 'Track')} {r.parcoursId}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{r.athleteName || '—'}</td>
                        <td className="px-4 py-3 font-mono text-slate-800">
                          {r.unlockedCount}/{r.totalCadenas}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold">
                          <span className={r.errorsCount === 0 ? 'text-emerald-700' : 'text-amber-700'}>
                            {r.errorsCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-800">
                          {formatClock(r.officialSec)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                          {r.teacherScore20} / 20
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* STUDENT COMPETENCY & PROJECT INSPECTION MODAL */}
      {inspectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-sky-700">
                  {tr('Dossier individuel', 'Individual Dossier')} · {inspectedStudent.studentClass}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {inspectedStudent.studentName}
                </h2>
                {inspectedStudent.studentEmail && (
                  <p className="text-xs text-slate-500">{inspectedStudent.studentEmail}</p>
                )}
              </div>
              <button
                type="button"
                aria-label={tr('Fermer le dossier', 'Close dossier')}
                onClick={() => setInspectedStudent(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Avancement détaillé par module (exercices débloqués) */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-[11px] tabular-nums">
              {moduleColumns.map((m) => {
                const entry = inspectedStudent.units?.[m.id];
                const defaultTotal = MODULE_EXERCISES[m.id]?.length ?? 5;
                const done = entry?.completedExerciseIds?.length ?? entry?.completedQuestions ?? 0;
                const total = entry?.totalQuestions ?? defaultTotal;
                return (
                  <div
                    key={m.id}
                    className={`rounded-lg border p-2.5 ${
                      entry?.completed
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <p className="font-semibold text-slate-800 truncate">{m.fullLabel}</p>
                    <p className="mt-0.5 font-mono text-slate-600">
                      {entry ? `${done}/${total} ex. (${entry.scorePct}%)` : `0/${defaultTotal} ex.`}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Unit 1 Athlete Sheet & Capstone Project Viewer */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <p className="font-bold text-slate-900">
                  {tr('Unité 1 · Ma fiche de sportif', 'Unit 1 · My Athlete Sheet')}
                </p>
                {inspectedStudent.athleteSheet ? (
                  <>
                    <p>
                      <strong>{tr('Sport :', 'Sport:')}</strong> {inspectedStudent.athleteSheet.sport} ({inspectedStudent.athleteSheet.level})
                    </p>
                    {(inspectedStudent.athleteSheet.age ||
                      inspectedStudent.athleteSheet.heightCm ||
                      inspectedStudent.athleteSheet.weightKg) && (
                      <p>
                        <strong>{tr('Mensurations :', 'Stats:')}</strong>{' '}
                        {inspectedStudent.athleteSheet.age ? `${inspectedStudent.athleteSheet.age} ${tr('ans', 'yrs')}` : '—'} ·{' '}
                        {inspectedStudent.athleteSheet.heightCm ? `${inspectedStudent.athleteSheet.heightCm} cm` : '—'} ·{' '}
                        {inspectedStudent.athleteSheet.weightKg ? `${inspectedStudent.athleteSheet.weightKg} kg` : '—'}
                      </p>
                    )}
                    <p>
                      <strong>{tr('Activité :', 'Activity:')}</strong>{' '}
                      {inspectedStudent.athleteSheet.weeklyHours} {tr('h/sem. (EPS incl.)', 'h/wk (PE incl.)')} ·{' '}
                      <strong>{tr('Sommeil :', 'Sleep:')}</strong> {inspectedStudent.athleteSheet.sleepHours} {tr('h/nuit', 'h/night')}
                    </p>
                    <p>
                      <strong>{tr('Régime :', 'Diet:')}</strong> {inspectedStudent.athleteSheet.dietaryNote || '—'}
                    </p>
                    <p>
                      <strong>{tr('Levier :', 'Lever:')}</strong> {inspectedStudent.athleteSheet.mainLever}
                    </p>
                  </>
                ) : (
                  <p className="text-slate-500">{tr('Non remise pour le moment.', 'Not submitted yet.')}</p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <p className="font-bold text-slate-900">
                  {tr('Projet Final · Dossier Coach 360°', 'Final Project · 360° Coach Dossier')}
                </p>
                {inspectedStudent.capstoneProject ? (
                  <>
                    <p><strong>{tr('Athlète coaché :', 'Coached athlete:')}</strong> {inspectedStudent.capstoneProject.athleteName}</p>
                    <p><strong>{tr('Diagnostic U1 :', 'U1 Diagnosis:')}</strong> {inspectedStudent.capstoneProject.perfDiagnosis}</p>
                    <p><strong>{tr('Budget/Impôt S31 :', 'S31 Budget/Tax:')}</strong> {inspectedStudent.capstoneProject.budgetTaxCalc || '—'}</p>
                    <p><strong>{tr('Régime U2 :', 'U2 Diet:')}</strong> {inspectedStudent.capstoneProject.regimeAnalysis}</p>
                    <p><strong>{tr('Calculs U3–4 :', 'U3–4 Math:')}</strong> {inspectedStudent.capstoneProject.energyMacrosPlan}</p>
                    <p><strong>{tr('Menu U5 :', 'U5 Menu:')}</strong> {inspectedStudent.capstoneProject.competitionMenu}</p>
                  </>
                ) : (
                  <p className="text-slate-500">{tr('Non remis pour le moment.', 'Not submitted yet.')}</p>
                )}
              </div>
            </div>

            {/* C1–C6 VALIDATION CONTROLS */}
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                {tr('Valider les compétences C1 à C6', 'Validate Competencies C1 to C6')}
              </h3>
              {competencies.map((comp) => {
                const current = inspectedStudent.competencies?.[comp.id];
                const level: CompetencyLevel = current?.level ?? 'non_evalue';
                const comment = current?.teacherComment ?? '';
                const isSaving = compSavingKey === `${inspectedStudent.studentKey}:${comp.id}`;

                return (
                  <div
                    key={comp.id}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 text-xs sm:grid-cols-12 items-center"
                  >
                    <div className="sm:col-span-5">
                      <p className="font-bold text-slate-900">
                        {comp.code} · {comp.title}
                      </p>
                      {current?.autoSuggested && (
                        <p className="text-[11px] text-slate-500">
                          {tr('Suggestion auto :', 'Auto suggestion:')} {current.autoSuggested}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <select
                        aria-label={`${tr('Niveau', 'Level')} ${comp.code}`}
                        value={level}
                        disabled={isSaving}
                        onChange={(e) =>
                          handleUpdateCompetency(
                            inspectedStudent,
                            comp.id,
                            e.target.value as CompetencyLevel,
                            comment
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                      >
                        {compLevelOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        defaultValue={comment}
                        placeholder={tr('Commentaire enseignant (Entrée pour sauver)', 'Teacher comment (blur to save)')}
                        onBlur={(e) => {
                          if (e.target.value !== comment) {
                            handleUpdateCompetency(
                              inspectedStudent,
                              comp.id,
                              level,
                              e.target.value
                            );
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLASSROOM, CLASSES, MODULE GATES & ESCAPE SETTINGS */}
      {activeTab === 'config' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {/* GOOGLE CLASSROOM SYNC */}
            <section className="rounded-2xl border border-sky-200 bg-sky-50/30 p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    {tr('Synchronisation Google Classroom', 'Google Classroom Sync')}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    {tr(
                      'Importez automatiquement vos classes et listes d’élèves depuis Google Classroom pour détecter leur classe dès qu’ils se connectent.',
                      'Automatically import your classes and student rosters from Google Classroom to detect their class when they sign in.'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={classroomSyncBusy}
                  onClick={handleSyncClassroom}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${classroomSyncBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {classroomSyncBusy
                    ? tr('Synchronisation…', 'Syncing…')
                    : tr('Synchroniser depuis Google Classroom', 'Sync from Google Classroom')}
                </button>
              </div>
              {classroomSyncMsg && (
                <p className="text-xs font-semibold text-sky-900">{classroomSyncMsg}</p>
              )}
              {rosters.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-700">
                      {tr('Classes Google Classroom importées', 'Imported Google Classroom classes')} ({rosters.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleClearAllRosters}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      {tr('Supprimer toutes les classes importées', 'Delete all imported classes')}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {rosters.map((r) => (
                      <div
                        key={r.courseId || r.courseName}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-900">{r.courseName}</p>
                          <p className="text-slate-600">
                            {r.students.length} {tr('élève(s) synchronisé(s)', 'student(s) synced')}
                          </p>
                        </div>
                        <button
                          type="button"
                          title={tr(`Supprimer la classe importée ${r.courseName}`, `Delete imported class ${r.courseName}`)}
                          aria-label={tr(`Supprimer la classe importée ${r.courseName}`, `Delete imported class ${r.courseName}`)}
                          onClick={() => handleDeleteRoster(r.courseId, r.courseName)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 hover:text-red-800 shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* IMAGE DE LA PAGE D'ACCUEIL */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 inline-flex items-center gap-2">
                    <ImagePlus className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    {tr('Image de la page d’accueil', 'Home Page Image')}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {tr(
                      'Remplacez l’image affichée derrière le titre « Les coulisses de la performance » (PNG, JPG ou WebP, max 2 Mo).',
                      'Replace the image behind "Behind the Scenes of Performance" (PNG, JPG or WebP, max 2 MB).'
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    {heroImgUploading
                      ? tr('Envoi…', 'Uploading…')
                      : tr('Changer l’image', 'Change image')}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={heroImgUploading}
                      onChange={handleHeroImageUpload}
                      className="hidden"
                    />
                  </label>
                  {config.heroImageUrl && (
                    <button
                      type="button"
                      disabled={heroImgUploading}
                      onClick={handleHeroImageReset}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Par défaut', 'Default')}
                    </button>
                  )}
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 h-32">
                <img
                  src={config.heroImageUrl || '/src/assets/images/hero_sports_nutrition_1795218267644.jpg'}
                  alt={tr('Aperçu de l’image d’accueil', 'Home page image preview')}
                  className="h-full w-full object-cover"
                />
              </div>
              {heroImgMsg && (
                <p className="text-xs font-semibold text-emerald-700">{heroImgMsg}</p>
              )}
            </section>

            {/* UNLOCKED MODULES (GATES) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                <Sliders className="h-4 w-4 text-sky-700" aria-hidden="true" />
                {tr(
                  'Ouverture progressive du programme (Units 1–5, Projet & Escape Game)',
                  'Progressive Curriculum Unlock (Units 1–5, Project & Escape Game)'
                )}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {tr(
                  'Cochez uniquement les modules actuellement accessibles aux élèves sur la page d’accueil.',
                  'Check only the modules currently accessible to students on the home page.'
                )}
              </p>
              <div className="mt-4 space-y-2">
                {gateLabels.map((g) => {
                  const checked = config.unlockedGates.includes(g.id);
                  return (
                    <label
                      key={g.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                        checked ? 'border-sky-600 bg-sky-50/40' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleGate(g.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-700"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{g.label}</p>
                        <p className="text-[11px] text-slate-600">{g.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-900">
                    {config.showAthleteProfilesToStudents ? (
                      <Unlock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4 text-amber-700" aria-hidden="true" />
                    )}
                    {tr('Verrou des 20 fiches athlètes (réponses MB / DEJ / macros)', 'Lock on 20 Athlete Profiles (BMR / TDEE / macro answers)')}
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      config.showAthleteProfilesToStudents
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {config.showAthleteProfilesToStudents
                      ? tr('Ouvert aux élèves', 'Open to students')
                      : tr('Verrouillé pour les élèves', 'Locked for students')}
                  </span>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(config.showAthleteProfilesToStudents)}
                    onChange={(e) => {
                      const next = {
                        ...config,
                        showAthleteProfilesToStudents: e.target.checked
                      };
                      onUpdateConfig(next);
                      void persistConfigToServer(next);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-700"
                  />
                  <span>
                    <strong className="block text-slate-900">
                      {tr(
                        'Autoriser les élèves à consulter les 20 fiches athlètes',
                        'Allow students to view the 20 athlete profiles'
                      )}
                    </strong>
                    {tr(
                      'Désactivé par défaut : les élèves ne voient que le Panorama des régimes (sans fiches athlètes), tandis que vous conservez toutes les fiches dans l’onglet « 20 Athlètes & Photos ».',
                      'Off by default: students only see the Dietary Regimes Overview (no athlete cards), while you keep full access in the “20 Athletes & Photos” tab.'
                    )}
                  </span>
                </label>

                <label
                  className={`flex items-start gap-2.5 pl-6 text-xs ${
                    config.showAthleteProfilesToStudents
                      ? 'cursor-pointer text-slate-700'
                      : 'cursor-not-allowed text-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!config.showAthleteProfilesToStudents}
                    checked={Boolean(config.showAthleteEnergyToStudents)}
                    onChange={(e) => {
                      const next = {
                        ...config,
                        showAthleteEnergyToStudents: e.target.checked
                      };
                      onUpdateConfig(next);
                      void persistConfigToServer(next);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-700"
                  />
                  <span>
                    <strong className={config.showAthleteProfilesToStudents ? 'block text-slate-900' : 'block text-slate-500'}>
                      {tr(
                        'Afficher aussi les réponses calculées (MB, DEJ, IMC et cibles g/j)',
                        'Also reveal calculated answers (BMR, TDEE, BMI & g/day targets)'
                      )}
                    </strong>
                    {tr(
                      'Gardez cette case décochée si vous ouvrez les fiches aux élèves mais souhaitez qu’ils fassent les calculs eux-mêmes.',
                      'Keep unchecked if you open the profiles to students but want them to calculate BMR/TDEE themselves.'
                    )}
                  </span>
                </label>
              </div>
            </section>

            {/* MANUAL CLASSES LIST */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-slate-900">
                {tr('Mes classes (sauvegardées d’une année sur l’autre)', 'My Classes (saved across school years)')}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {config.classes.map((cls) => (
                  <div
                    key={cls}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    <span>{cls}</span>
                    {config.classes.length > 1 && (
                      <button
                        type="button"
                        aria-label={`${tr('Supprimer', 'Remove')} ${cls}`}
                        onClick={() => handleRemoveClass(cls)}
                        className="text-slate-400 hover:text-red-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddClass} className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  value={newClassInput}
                  onChange={(e) => setNewClassInput(e.target.value)}
                  placeholder={tr('Nouvelle classe (ex. 4e E)', 'New class (e.g. Grade 8E)')}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Ajouter', 'Add')}
                </button>
              </form>
            </section>
          </div>

          <section className="space-y-6 lg:col-span-5">
            {/* AUTH & ESCAPE SETTINGS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {tr('Accès, Escape Game & Sauvegarde', 'Access, Escape Game & Backup')}
              </h2>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={config.allowGuestMode}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, allowGuestMode: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-700"
                />
                <span className="text-xs text-slate-700">
                  <strong className="block text-slate-900">
                    {tr('Autoriser la connexion rapide sans compte Google', 'Allow quick sign-in without a Google account')}
                  </strong>
                  {tr(
                    'Décochez pour imposer Google Sign-In en salle informatique.',
                    'Uncheck to require Google Sign-In in the computer lab.'
                  )}
                </span>
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  {tr(
                    'Emails Google enseignants autorisés (séparés par virgule)',
                    'Authorized teacher Google emails (comma-separated)'
                  )}
                </label>
                <input
                  type="text"
                  value={teacherEmailsText}
                  onChange={(e) => setTeacherEmailsText(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="border-t border-slate-100 pt-3">
                <label className="block text-xs font-semibold text-slate-800">
                  {tr('Cadenas actifs dans l’Escape Game', 'Active Locks in Escape Game')}
                </label>
                <div className="mt-2 grid grid-cols-1 gap-1.5">
                  {sampleCadenas.map((cad) => (
                    <label key={cad.id} className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={config.activeCadenasIds.includes(cad.id)}
                        onChange={() => toggleCadenas(cad.id)}
                        className="h-3.5 w-3.5 rounded text-sky-700"
                      />
                      <span>{cad.title}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800">
                  {tr('Parcours Escape Game (A, B, C)', 'Escape Game Track (A, B, C)')}
                </label>
                <select
                  value={config.parcoursAssignment}
                  onChange={(e) =>
                    onUpdateConfig({
                      ...config,
                      parcoursAssignment: e.target.value as TeacherConfig['parcoursAssignment']
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="auto">{tr('Automatique selon le nom (anti-copie)', 'Automatic by name (anti-cheat)')}</option>
                  <option value="choice">{tr('Laisser l’élève choisir', 'Let student choose')}</option>
                  <option value="A">{tr('Fixer sur A', 'Lock to A')}</option>
                  <option value="B">{tr('Fixer sur B', 'Lock to B')}</option>
                  <option value="C">{tr('Fixer sur C', 'Lock to C')}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800">
                    {tr('Blocage / erreur', 'Cooldown / error')}
                  </label>
                  <select
                    value={config.penaltyCooldownSec}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, penaltyCooldownSec: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
                  >
                    <option value={0}>0 s</option>
                    <option value={10}>10 s</option>
                    <option value={15}>15 s</option>
                    <option value={25}>25 s</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800">
                    {tr('Malus chrono', 'Time penalty')}
                  </label>
                  <select
                    value={config.penaltyTimeSec}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, penaltyTimeSec: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
                  >
                    <option value={0}>+0 s</option>
                    <option value={15}>+15 s</option>
                    <option value={30}>+30 s</option>
                    <option value={60}>+60 s</option>
                  </select>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={config.showScoreToStudent}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, showScoreToStudent: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded text-sky-700"
                />
                <span>
                  {tr(
                    'Afficher une note indicative /20 à la fin de l’Escape Game',
                    'Show an indicative grade /20 at the end of the Escape Game'
                  )}
                </span>
              </label>

              <button
                type="button"
                onClick={() => persistConfigToServer(config)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                {saveConfigStatus === 'saving'
                  ? tr('Enregistrement…', 'Saving…')
                  : saveConfigStatus === 'saved'
                  ? tr('Réglages enregistrés ✓', 'Settings saved ✓')
                  : tr('Enregistrer la configuration', 'Save configuration')}
              </button>
            </div>

            {/* ARCHIVE + SHARE LINK */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {tr('Archive annuelle & Lien élèves', 'Annual Archive & Student Link')}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportYearBackup}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Exporter (.json)', 'Export (.json)')}
                </button>
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Importer (.json)', 'Import (.json)')}
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportYearBackup}
                    className="hidden"
                  />
                </label>
              </div>
              {backupNotice && <p className="text-xs font-medium text-emerald-700">{backupNotice}</p>}
              <button
                type="button"
                onClick={handleCopyAppLink}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-800"
              >
                {linkCopied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {linkCopied
                  ? tr('Lien copié', 'Link copied')
                  : tr('Copier le lien Google Classroom', 'Copy Google Classroom link')}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: 20+ ATHLETES, PORTRAIT UPLOAD & DIETARY REGIMES */}
      {activeTab === 'athletes' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-2.5 text-xs">
              {config.showAthleteProfilesToStudents ? (
                <Unlock className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="mt-0.5 h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="font-bold text-slate-900">
                  {config.showAthleteProfilesToStudents
                    ? config.showAthleteEnergyToStudents
                      ? tr(
                          'Fiches athlètes visibles par les élèves (avec MB / DEJ / macros)',
                          'Athlete profiles visible to students (with BMR / TDEE / macros)'
                        )
                      : tr(
                          'Fiches athlètes visibles par les élèves (MB / DEJ / macros masqués)',
                          'Athlete profiles visible to students (BMR / TDEE / macros hidden)'
                        )
                    : tr(
                        'Fiches athlètes verrouillées pour les élèves (seul le Panorama des régimes est accessible)',
                        'Athlete profiles locked for students (only Dietary Regimes Overview is accessible)'
                      )}
                </p>
                <p className="text-slate-600">
                  {tr(
                    'Cet onglet reste toujours complet pour vous. Activez ou verrouillez l’accès élève en un clic.',
                    'This tab always remains complete for you. Toggle student access in one click.'
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = {
                    ...config,
                    showAthleteProfilesToStudents: !config.showAthleteProfilesToStudents
                  };
                  onUpdateConfig(next);
                  void persistConfigToServer(next);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  config.showAthleteProfilesToStudents
                    ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                    : 'bg-emerald-700 text-white hover:bg-emerald-800'
                }`}
              >
                {config.showAthleteProfilesToStudents ? (
                  <>
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    {tr('Verrouiller pour les élèves', 'Lock for students')}
                  </>
                ) : (
                  <>
                    <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                    {tr('Déverrouiller pour les élèves', 'Unlock for students')}
                  </>
                )}
              </button>
              {config.showAthleteProfilesToStudents && (
                <button
                  type="button"
                  onClick={() => {
                    const next = {
                      ...config,
                      showAthleteEnergyToStudents: !config.showAthleteEnergyToStudents
                    };
                    onUpdateConfig(next);
                    void persistConfigToServer(next);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {config.showAthleteEnergyToStudents
                    ? tr('Masquer MB/DEJ aux élèves', 'Hide BMR/TDEE from students')
                    : tr('Afficher MB/DEJ aux élèves', 'Reveal BMR/TDEE to students')}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={athleteSearch}
                onChange={(e) => setAthleteSearch(e.target.value)}
                placeholder={tr(
                  `Rechercher parmi ${athletes.length} profils…`,
                  `Search across ${athletes.length} profiles…`
                )}
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm((v) => !v);
                  setShowBulkImport(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Ajouter 1 profil', 'Add 1 profile')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBulkImport((v) => !v);
                  setShowAddForm(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-600 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100"
              >
                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Import Excel / CSV', 'Excel / CSV Import')}
              </button>
              <button
                type="button"
                onClick={() => persistAthletesToServer(athletes)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                {saveAthletesStatus === 'saving'
                  ? tr('Enregistrement…', 'Saving…')
                  : saveAthletesStatus === 'saved'
                  ? tr('Enregistré ✓', 'Saved ✓')
                  : tr('Enregistrer la banque', 'Save bank')}
              </button>
              <button
                type="button"
                onClick={onResetAthletes}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('20 par défaut', 'Reset 20 defaults')}
              </button>
            </div>
          </div>

          {photoUploadMsg && (
            <p className="text-xs font-semibold text-emerald-700">{photoUploadMsg}</p>
          )}

          {showAddForm && (
            <form
              onSubmit={handleAddSingleAthlete}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {tr('Nouveau profil d’athlète', 'New Athlete Profile')}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-500 hover:text-slate-900"
                >
                  {tr('Fermer', 'Close')}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  required
                  placeholder={tr('Nom complet', 'Full name')}
                  value={newAthlete.name}
                  onChange={(e) => setNewAthlete({ ...newAthlete, name: e.target.value })}
                  className="rounded-lg border border-slate-300 px-2.5 py-2"
                />
                <input
                  type="text"
                  placeholder="Sport"
                  value={newAthlete.sport}
                  onChange={(e) => setNewAthlete({ ...newAthlete, sport: e.target.value })}
                  className="rounded-lg border border-slate-300 px-2.5 py-2"
                />
                <select
                  value={newAthlete.dietaryRegime}
                  onChange={(e) =>
                    setNewAthlete({ ...newAthlete, dietaryRegime: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                >
                  <option value="Standard équilibré">{tr('Standard équilibré', 'Balanced standard')}</option>
                  {PANORAMA_REGIMES.map((r) => (
                    <option key={r.id} value={r.name}>
                      {lang === 'en' ? r.englishName : r.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800"
                >
                  {tr('Ajouter à la banque', 'Add to bank')}
                </button>
              </div>
            </form>
          )}

          {showBulkImport && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {tr('Import Excel / Google Sheets / CSV', 'Excel / Google Sheets / CSV Import')}
                </h2>
                <button type="button" onClick={() => setShowBulkImport(false)}>
                  {tr('Fermer', 'Close')}
                </button>
              </div>
              <p className="text-slate-700">
                {tr('Format :', 'Format:')}{' '}
                <strong className="font-mono">
                  {tr(
                    'Nom ; Âge ; Sexe(M/F) ; Sport ; Niveau ; Poids ; Taille ; NAP ; Régime',
                    'Name ; Age ; Sex(M/F) ; Sport ; Level ; Weight ; Height ; PAL ; Diet'
                  )}
                </strong>
              </p>
              <textarea
                rows={5}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs"
              />
              {bulkError && <p className="text-red-700 font-semibold">{bulkError}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1">
                    <input
                      type="radio"
                      checked={bulkMode === 'append'}
                      onChange={() => setBulkMode('append')}
                    />
                    {tr('Ajouter', 'Append')}
                  </label>
                  <label className="inline-flex items-center gap-1">
                    <input
                      type="radio"
                      checked={bulkMode === 'replace'}
                      onChange={() => setBulkMode('replace')}
                    />
                    {tr('Remplacer', 'Replace')}
                  </label>
                  <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold">
                    {tr('Charger .csv', 'Load .csv')}
                    <input type="file" accept=".csv,.txt" onChange={handleCsvFileUpload} className="hidden" />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleRunBulkImport}
                  className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white"
                >
                  {tr('Importer', 'Import')}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredAthletes.map((ath) => {
              const { formulaName, mb } = calculateMB(ath);
              const dej = calculateDEJ(ath);
              const imc = calculateIMC(ath);

              return (
                <div
                  key={ath.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                >
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                    {ath.imageUrl ? (
                      <img
                        src={ath.imageUrl}
                        alt={ath.name}
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 rounded-xl object-cover object-top shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 shrink-0">
                        <User className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <input
                        type="text"
                        value={ath.name}
                        aria-label={tr('Nom de l’athlète', 'Athlete name')}
                        onChange={(e) => updateAthleteField(ath.id, 'name', e.target.value)}
                        className="w-full font-display text-sm font-bold text-slate-900 bg-transparent focus:border-b focus:border-sky-600 focus:outline-none"
                      />
                      <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline">
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        {photoUploadingId === ath.id
                          ? tr('Envoi…', 'Uploading…')
                          : tr('Importer ma photo', 'Upload photo')}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handlePhotoUpload(ath.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {athletes.length > 1 && (
                      <button
                        type="button"
                        aria-label={`${tr('Supprimer', 'Delete')} ${ath.name}`}
                        onClick={() => removeAthlete(ath.id)}
                        className="text-slate-400 hover:text-red-700 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] text-slate-500">Sport</label>
                      <input
                        type="text"
                        value={ath.sport}
                        onChange={(e) => updateAthleteField(ath.id, 'sport', e.target.value)}
                        className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500">{tr('Poids (kg)', 'Weight (kg)')}</label>
                      <input
                        type="number"
                        value={ath.weightKg}
                        onChange={(e) =>
                          updateAthleteField(ath.id, 'weightKg', Number(e.target.value) || 60)
                        }
                        className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500">{tr('NAP', 'PAL')}</label>
                      <input
                        type="number"
                        step="0.05"
                        value={ath.nap}
                        onChange={(e) =>
                          updateAthleteField(ath.id, 'nap', Number(e.target.value) || 1.6)
                        }
                        className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      {tr('Régime alimentaire (Panorama)', 'Dietary regime (Overview)')}
                    </label>
                    <select
                      value={
                        PANORAMA_REGIMES.some((r) => r.name === ath.dietaryRegime)
                          ? ath.dietaryRegime
                          : '__custom__'
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__custom__') return;
                        const found = PANORAMA_REGIMES.find((r) => r.name === val);
                        onUpdateAthletes(
                          athletes.map((item) =>
                            item.id === ath.id
                              ? {
                                  ...item,
                                  dietaryRegime: val,
                                  regimeCategory:
                                    found?.category === 'biologique'
                                      ? 'Contrainte biologique (Nutrition)'
                                      : found?.category === 'choix'
                                      ? 'Choix (Alimentation)'
                                      : 'Équilibre sportif',
                                  regimeWatchout: found ? found.keyPoint : item.regimeWatchout
                                }
                              : item
                          )
                        );
                      }}
                      className="mt-0.5 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                    >
                      <option value="__custom__">{ath.dietaryRegime}</option>
                      <option value="Standard équilibré">{tr('Standard équilibré', 'Balanced standard')}</option>
                      {PANORAMA_REGIMES.map((r) => (
                        <option key={r.id} value={r.name}>
                          {lang === 'en' ? r.englishName : r.name} (
                          {r.category === 'choix' ? tr('Choix', 'Choice') : tr('Biologique', 'Biological')})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] tabular-nums">
                    <span className="font-semibold text-slate-700">{formulaName.split(' ')[0]} : </span>
                    <span className="font-mono text-slate-900">
                      {tr('MB', 'BMR')} {mb} · {tr('DEJ', 'TDEE')} {dej} kcal · {tr('IMC', 'BMI')} {imc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: CURRICULUM, COMPETENCIES & ANSWER KEY */}
      {activeTab === 'curriculum' && (
        <div className="mt-6 space-y-6">
          {/* RÉFÉRENTIEL DÉTAILLÉ DES COMPÉTENCES PAR UNITÉ / MODULE */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {tr(
                  'Référentiel détaillé des compétences à acquérir par unité et module (C1–C6)',
                  'Detailed Competency Framework by Unit and Chapter (C1–C6)'
                )}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {tr(
                  'Synthèse des savoirs et savoir-faire travaillés sur l’année de 4e et validés automatiquement ou manuellement dans l’onglet « Suivi & Compétences ».',
                  'Overview of knowledge and skills covered across Grade 8 and validated automatically or manually in the "Progress & Skills" tab.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">
                    {tr('Unité 1 · La performance sportive', 'Unit 1 · Sports Performance')}
                  </span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétence C1', 'Competency C1')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('La performance sportive', 'Sports Performance')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'Lire et calculer l’équation Performance = Potentiel × (Charge ÷ Fatigue) et interpréter l’échelle dégressive 0–100.',
                      'Read and calculate Performance = Potential × (Load ÷ Fatigue) and interpret the 0–100 scale.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Distinguer évolution lente (Potentiel, Charge) et variable qui varie rapidement (Fatigue cumulée).',
                      'Distinguish slow evolution (Potential, Load) from what changes quickly (cumulative Fatigue).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Différencier sous-entraînement, affûtage (pic de forme) et surcharge/surentraînement, puis créer sa propre Fiche de sportif.',
                      'Distinguish undertraining, tapering (peak form), and overload/overtraining, then create your own Athlete Sheet.'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 1 · Unit 2', 'Chapter 1 · Unit 2')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétences C2 & C3', 'Competencies C2 & C3')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Alimentation vs Nutrition, Étiquettes & 22 Régimes', 'Diet vs Nutrition, Labels & 22 Regimes')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'C2 : Distinguer l’alimentation (acte/choix extérieur) de la nutrition (transformation biologique en 6 étapes : Ingestion → Excrétion).',
                      'C2: Distinguish diet (external choice) from nutrition (6 biological steps: Ingestion → Excretion).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'C2 : Décrypter une étiquette nutritionnelle (portions réelles, sucres en morceaux de 4 g, aliments ultra-transformés).',
                      'C2: Read a nutrition label (real servings, sugar in 4 g cubes, ultra-processed foods).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'C3 : Différencier un régime de choix (Halal, Casher, Végétarien, Végan…) d’une contrainte biologique (Cœliaque, Lactose, Arachides…) et composer un plateau sans risque.',
                      'C3: Distinguish choice-based diets (Halal, Kosher, Vegetarian, Vegan…) from biological constraints (Celiac, Lactose, Peanut…) and build a safe meal.'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 1 · Unit 3', 'Chapter 1 · Unit 3')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétence C4', 'Competency C4')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Énergie du corps, Métabolisme (MB/DEJ) & Limites de l’IMC', 'Body Energy, Metabolism (BMR/TDEE) & BMI Limits')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'Répartir la DEJ (~70 % MB, ~20 % activité physique, ~10 % digestion) et expliquer pourquoi 100 kcal brutes ≠ 100 kcal nettes.',
                      'Break down TDEE (~70% BMR, ~20% physical activity, ~10% digestion) and explain why 100 gross kcal ≠ 100 net kcal.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Calculer le MB (Schofield 10–18 ans ou Mifflin-St Jeor adulte), la DEJ = MB × NAP et qualifier le bilan énergétique.',
                      'Calculate BMR (Schofield ages 10–18 or adult Mifflin-St Jeor), TDEE = BMR × PAL, and qualify energy balance.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Calculer l’IMC = Poids ÷ Taille² et argumenter ses 3 limites (densité du muscle +18 %, graisse viscérale, puberté).',
                      'Calculate BMI = Weight ÷ Height² and explain its 3 limits (muscle density +18%, visceral fat, puberty).'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 1 · Unit 4', 'Chapter 1 · Unit 4')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétence C5', 'Competency C5')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Nutriments essentiels, Cibles g/kg/j & Hydratation EPS', 'Essential Nutrients, g/kg/d Targets & PE Hydration')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'Connaître les densités énergétiques (Glucides 4, Protéines 4, Lipides 9 kcal/g) et calculer des cibles en g/kg/jour selon la discipline.',
                      'Know energy densities (Carbs 4, Protein 4, Fats 9 kcal/g) and calculate g/kg/day targets by sport.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Distinguer vitamines hydrosolubles (B, C) vs liposolubles (A, D, E, K), sels minéraux vs oligo-éléments, et carences courantes (Fer, Vitamines A, C, D).',
                      'Distinguish water-soluble (B, C) vs fat-soluble (A, D, E, K) vitamins, macrominerals vs trace elements, and common deficiencies (Iron, Vitamins A, C, D).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Planifier l’hydratation en EPS (~500 mL/h par petites gorgées, surveillance couleur des urines).',
                      'Plan PE hydration (~500 mL/h in small sips, monitoring urine color).'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 1 · Unit 5', 'Chapter 1 · Unit 5')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétence C6', 'Competency C6')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Esprit critique, Salubrité & Compromis Budget', 'Critical Thinking, Food Safety & Budget Trade-offs')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'Identifier les infox nutritionnelles sur les réseaux sociaux en croisant des sources fiables de santé publique.',
                      'Spot nutrition misinformation on social media by cross-checking reliable public-health sources.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Appliquer la chaîne du froid (sac isotherme + bloc réfrigérant) et réduire le gaspillage alimentaire.',
                      'Apply the cold chain (insulated bag + ice pack) and reduce food waste.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Arbitrer un menu réaliste sous contrainte de budget (7–10 $) et de temps sans anxiété alimentaire.',
                      'Choose a realistic menu under a $7–$10 budget and time limit without food anxiety.'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 2 · Sommeil & Récupération active', 'Chapter 2 · Sleep & Active Recovery')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétence C1', 'Competency C1')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Sommeil 8–10h, Écrans, Récupération active & Repos', '8–10h Sleep, Screens, Active Recovery & Rest')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'Quantifier le besoin de sommeil à 13–14 ans (8–10h), calculer une dette hebdomadaire et mesurer l’effet des écrans le soir.',
                      'Quantify sleep needs at ages 13–14 (8–10h), calculate weekly sleep debt, and assess evening screen effects.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Distinguer récupération active (activité douce post-effort) et jour de repos complet (surcompensation).',
                      'Distinguish active recovery (gentle post-effort activity) from complete rest days (supercompensation).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Structurer un microcycle hebdomadaire pour limiter la Fatigue cumulée avant une échéance.',
                      'Structure a weekly microcycle to limit cumulative Fatigue before a key event.'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 3 · Santé Mentale', 'Chapter 3 · Mental Health')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétence C1', 'Competency C1')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Régulation du stress, Routines & Réseaux sociaux', 'Stress Regulation, Routines & Social Media')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'Repérer la zone optimale d’activation (ni sous-activé, ni crispé) avant une compétition.',
                      'Find the optimal arousal zone (neither under-aroused nor tense) before competition.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Construire une routine concrète de gestion du stress (respiration, focalisation technique, coupure numérique).',
                      'Build a concrete stress-management routine (breathing, technical focus, digital disconnect).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'Analyser l’ambivalence des réseaux sociaux (visibilité/sponsors vs comparaison sociale et fatigue nerveuse).',
                      'Analyze the double edge of social media (visibility/sponsors vs social comparison and mental fatigue).'
                    )}
                  </li>
                </ul>
              </article>

              <article className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-700">{tr('Module 4 · Écosystème financier et social', 'Chapter 4 · Financial & Social Ecosystem')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('Compétences C1 & C6', 'Competencies C1 & C6')}</span>
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tr('Pyramide des revenus, Impôt S31, Budget & Double projet', 'Income Pyramid, S31 Tax, Budget & Dual Career')}
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                  <li>
                    {tr(
                      'C1 : Comparer les réalités économiques des 20 fiches (Élite médiatisée vs Semi-pro vs Amateur, écarts H/F à volume égal).',
                      'C1: Compare economic realities across the 20 profiles (Media Elite vs Semi-pro vs Amateur, gender gaps at equal volume).'
                    )}
                  </li>
                  <li>
                    {tr(
                      'C6 : Calculer un revenu net après impôt simplifié S31 (Brut × (1 − taux%)) et bâtir un budget équilibré.',
                      'C6: Calculate simplified S31 net income after tax (Gross × (1 − rate%)) and build a balanced budget.'
                    )}
                  </li>
                  <li>
                    {tr(
                      'C6 : Argumenter la nécessité du double projet (études/emploi + sport) et de l’épargne de carrière.',
                      'C6: Explain the need for a dual career plan (studies/job + sport) and career savings.'
                    )}
                  </li>
                </ul>
              </article>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {tr('Unit 5 proposée : Esprit critique, Salubrité & Compromis Budget', 'Proposed Unit 5: Critical Thinking, Food Safety & Budget Trade-offs')}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {REMAINING_CURRICULUM_PLAN.map((plan) => (
                <div
                  key={plan.session}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-sky-700">
                    {plan.cadenasCovered}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                    {plan.session}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {plan.objectives}
                  </p>
                  <ul className="mt-3 space-y-1 text-xs text-slate-700 list-disc pl-4">
                    {plan.activities.map((act) => (
                      <li key={act}>{act}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {tr('Corrigé des 3 Parcours Escape Game (A, B, C)', 'Answer Key for the 3 Escape Game Tracks (A, B, C)')}
              </h2>

              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                {PARCOURS_LIST.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAnswerParcoursTab(p.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      answerParcoursTab === p.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tr('Parcours', 'Track')} {p.id} (Code : {p.cadenas.map((c) => c.unlockDigit).join('-')})
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {(PARCOURS_LIST.find((p) => p.id === answerParcoursTab) ?? PARCOURS_LIST[0]).cadenas.map(
                (cad) => (
                  <div key={cad.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {cad.title}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-emerald-700">
                        {tr('Chiffre débloqué :', 'Unlocked digit:')} {cad.unlockDigit}
                      </span>
                    </div>
                    <div className="mt-3 space-y-2 text-xs">
                      {cad.challenges.map((ch) => (
                        <div key={ch.id} className="text-slate-700">
                          <span className="font-semibold text-slate-900">{ch.title} : </span>
                          <span>{ch.explanation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
