import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header, ActiveView } from './components/Header';
import { HomeHub } from './components/HomeHub';
import { NutritionModuleView } from './components/NutritionModuleView';
import { UnitModuleView } from './components/UnitModuleView';
import { ThematicModuleView } from './components/ThematicModuleView';
import { CapstoneProjectView } from './components/CapstoneProjectView';
import { StudentSpaceView } from './components/StudentSpaceView';
import { HeroSetup } from './components/HeroSetup';
import { AthleteProfilesView } from './components/AthleteProfilesView';
import { EscapeRoomPlayer } from './components/EscapeRoomPlayer';
import { EvaluationReport } from './components/EvaluationReport';
import { TeacherPanel } from './components/TeacherPanel';
import { DEFAULT_ATHLETES } from './data/athletes';
import {
  assignAthleteForStudent,
  assignParcoursForStudent,
  getParcoursById,
  PARCOURS_LIST
} from './data/cadenas';
import {
  AthleteProfile,
  AuthUserState,
  CapstoneProjectSubmission,
  CompetencyId,
  ModuleProgressId,
  ParcoursId,
  StudentAthleteSheet,
  StudentProgressRecord,
  StudentSession,
  TeacherConfig,
  ThematicModuleId,
  UnitId
} from './types/game';
import {
  getCurrentIdToken,
  signInWithGoogleClassroom,
  signOutGoogle,
  subscribeToAuth
} from './lib/firebaseAuth';
import { useLang } from './i18n/LanguageContext';

const DEFAULT_CONFIG: TeacherConfig = {
  activeCadenasIds: [1, 2, 3, 4, 5],
  parcoursAssignment: 'auto',
  penaltyCooldownSec: 15,
  penaltyTimeSec: 30,
  showScoreToStudent: false,
  classes: ['4e A', '4e B', '4e C', '4e D'],
  unlockedGates: [
    'unit1',
    'unit2',
    'unit3',
    'unit4',
    'unit5',
    'escape'
  ],
  allowGuestMode: true,
  teacherEmails: ['david.bernard@lycee.ca'],
  heroImageUrl: '',
  showAthleteProfilesToStudents: false,
  showAthleteEnergyToStudents: false
};

export default function App() {
  const { tr } = useLang();
  const [config, setConfig] = useState<TeacherConfig>(DEFAULT_CONFIG);
  const [athletes, setAthletes] = useState<AthleteProfile[]>(DEFAULT_ATHLETES);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeUnitId, setActiveUnitId] = useState<UnitId>('unit1');
  const [activeThematicId, setActiveThematicId] = useState<ThematicModuleId>('mod_sommeil_recup');

  const [authUser, setAuthUser] = useState<AuthUserState | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [detectedClassroomClass, setDetectedClassroomClass] = useState<string | null>(null);
  const [guestIdentity, setGuestIdentity] = useState<{ name: string; studentClass: string }>({
    name: '',
    studentClass: '4e A'
  });
  const [studentProgress, setStudentProgress] = useState<StudentProgressRecord | null>(null);

  const [session, setSession] = useState<StudentSession | null>(null);
  const [serverSyncStatus, setServerSyncStatus] = useState<'saving' | 'saved' | 'error'>('saving');

  // Boot: load config + 20 athlete profiles
  useEffect(() => {
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.activeCadenasIds)) {
          setConfig({
            ...DEFAULT_CONFIG,
            ...data,
            classes:
              Array.isArray(data.classes) && data.classes.length > 0
                ? data.classes
                : DEFAULT_CONFIG.classes,
            unlockedGates:
              Array.isArray(data.unlockedGates) && data.unlockedGates.length > 0
                ? data.unlockedGates
                : DEFAULT_CONFIG.unlockedGates
          });
        }
      })
      .catch(() => {});

    fetch('/api/athletes')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setAthletes(data);
        }
      })
      .catch(() => {});
  }, []);

  // Subscribe to Firebase Google Auth state
  useEffect(() => {
    return subscribeToAuth((user) => {
      setAuthUser(user);
      if (!user) {
        setDetectedClassroomClass(null);
      }
    });
  }, []);

  // Fetch student progress & Classroom class detection whenever identity changes
  const refreshStudentProgress = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      const idToken = await getCurrentIdToken();
      let url = '/api/progress/me';

      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
        const detectRes = await fetch('/api/rosters/detect', { headers });
        if (detectRes.ok) {
          const detectData = await detectRes.json();
          if (detectData?.matchedClass) {
            setDetectedClassroomClass(detectData.matchedClass);
            url = `/api/progress/me?studentClass=${encodeURIComponent(detectData.matchedClass)}`;
          }
        }
      } else if (guestIdentity.name.trim().length >= 2) {
        url = `/api/progress/me?studentName=${encodeURIComponent(
          guestIdentity.name.trim()
        )}&studentClass=${encodeURIComponent(guestIdentity.studentClass)}`;
      } else {
        setStudentProgress(null);
        return;
      }

      const res = await fetch(url, { headers });
      if (res.ok) {
        const record = (await res.json()) as StudentProgressRecord;
        setStudentProgress(record);
      }
    } catch {
      // Ignore network hiccup
    }
  }, [guestIdentity.name, guestIdentity.studentClass]);

  useEffect(() => {
    refreshStudentProgress();
  }, [authUser, refreshStudentProgress]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithGoogleClassroom();
    } catch {
      setAuthError(
        tr(
          'Connexion Google annulée ou bloquée par le navigateur.',
          'Google sign-in was cancelled or blocked by your browser.'
        )
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogle();
    setStudentProgress(null);
    setDetectedClassroomClass(null);
  };

  const handleSaveGuestIdentity = (name: string, studentClass: string) => {
    setGuestIdentity({ name, studentClass });
  };

  const canSyncProgress = Boolean(authUser || guestIdentity.name.trim().length >= 2);

  const buildProgressRequestMeta = async () => {
    const idToken = await getCurrentIdToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }
    const studentName = authUser?.displayName || guestIdentity.name.trim();
    const studentClass =
      detectedClassroomClass || guestIdentity.studentClass || config.classes[0] || '4e A';
    return { headers, studentName, studentClass };
  };

  const handleSaveUnitProgress = async (
    unitId: ModuleProgressId,
    completedQuestions: number,
    totalQuestions: number,
    correctFirstTry: number,
    completed: boolean,
    completedExerciseIds?: string[],
    touchedCompetencyIds?: CompetencyId[]
  ) => {
    const { headers, studentName, studentClass } = await buildProgressRequestMeta();
    const res = await fetch('/api/progress/unit', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        studentName,
        studentClass,
        unitId,
        completedQuestions,
        totalQuestions,
        correctFirstTry,
        completed,
        completedExerciseIds,
        touchedCompetencyIds
      })
    });
    if (!res.ok) throw new Error('Erreur sauvegarde module');
    const updated = (await res.json()) as StudentProgressRecord;
    setStudentProgress(updated);
  };

  const handleSaveAthleteSheet = async (sheet: Omit<StudentAthleteSheet, 'submittedAt'>) => {
    const { headers, studentName, studentClass } = await buildProgressRequestMeta();
    const res = await fetch('/api/progress/athlete-sheet', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        studentName,
        studentClass,
        athleteSheet: sheet
      })
    });
    if (!res.ok) throw new Error('Erreur sauvegarde fiche');
    const updated = (await res.json()) as StudentProgressRecord;
    setStudentProgress(updated);
  };

  const handleSubmitCapstoneProject = async (
    project: Omit<CapstoneProjectSubmission, 'submittedAt'>
  ) => {
    const { headers, studentName, studentClass } = await buildProgressRequestMeta();
    const res = await fetch('/api/progress/project', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        studentName,
        studentClass,
        capstoneProject: project
      })
    });
    if (!res.ok) throw new Error('Erreur envoi projet');
    const updated = (await res.json()) as StudentProgressRecord;
    setStudentProgress(updated);
  };

  const currentParcours = useMemo(
    () => getParcoursById(session?.parcoursId ?? 'A'),
    [session?.parcoursId]
  );

  const activeCadenas = useMemo(() => {
    const source = session ? currentParcours.cadenas : PARCOURS_LIST[0].cadenas;
    return source.filter((c) => config.activeCadenasIds.includes(c.id));
  }, [session, currentParcours, config.activeCadenasIds]);

  const handleStartMission = (
    studentName: string,
    studentClass: string,
    chosenParcours?: ParcoursId
  ) => {
    const parcoursId = assignParcoursForStudent(
      config.parcoursAssignment,
      studentName,
      chosenParcours
    );
    const assignedAthlete = assignAthleteForStudent(athletes, studentName, parcoursId);

    setSession({
      studentName,
      studentEmail: authUser?.email,
      studentClass,
      parcoursId,
      assignedAthleteId: assignedAthlete.id,
      startedAt: Date.now(),
      records: {},
      unlockedCadenasIds: [],
      totalErrors: 0,
      penaltySec: 0,
      vaultOpened: false
    });
    setActiveView('play');
  };

  const handleRegisterError = (challengeId: string, cadenasId: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const existing = prev.records[challengeId];
      return {
        ...prev,
        totalErrors: prev.totalErrors + 1,
        penaltySec: prev.penaltySec + config.penaltyTimeSec,
        records: {
          ...prev.records,
          [challengeId]: {
            challengeId,
            cadenasId,
            errorsCount: (existing?.errorsCount ?? 0) + 1,
            solvedOnFirstTry: false,
            unlocked: existing?.unlocked ?? false
          }
        }
      };
    });
  };

  const handleRecordSolve = (
    challengeId: string,
    cadenasId: number,
    errorsOnChallenge: number
  ) => {
    setSession((prev) => {
      if (!prev) return prev;
      const existing = prev.records[challengeId];
      const totalChallengeErr = existing?.errorsCount ?? errorsOnChallenge;
      return {
        ...prev,
        records: {
          ...prev.records,
          [challengeId]: {
            challengeId,
            cadenasId,
            errorsCount: totalChallengeErr,
            solvedOnFirstTry: totalChallengeErr === 0,
            unlocked: true
          }
        }
      };
    });
  };

  const handleUnlockCadenas = (cadenasId: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      if (prev.unlockedCadenasIds.includes(cadenasId)) return prev;
      return {
        ...prev,
        unlockedCadenasIds: [...prev.unlockedCadenasIds, cadenasId]
      };
    });
  };

  const submitSessionToServer = useCallback(
    async (completedSession: StudentSession) => {
      setServerSyncStatus('saving');
      const parcours = getParcoursById(completedSession.parcoursId);
      const activeForStudent = parcours.cadenas.filter((c) =>
        config.activeCadenasIds.includes(c.id)
      );
      const assignedAthlete =
        athletes.find((a) => a.id === completedSession.assignedAthleteId) ?? athletes[0];

      const elapsedSec = Math.max(
        1,
        Math.round(
          ((completedSession.finishedAt ?? Date.now()) - completedSession.startedAt) / 1000
        )
      );
      const teacherScore20 = Number(
        Math.max(4, Math.min(20, 20 - completedSession.totalErrors * 1.25)).toFixed(1)
      );
      const cadenasDetails = activeForStudent.map((cad) => ({
        cadenasId: cad.id,
        title: cad.title,
        errors: cad.challenges.reduce(
          (s, ch) => s + (completedSession.records[ch.id]?.errorsCount ?? 0),
          0
        ),
        unlocked: completedSession.unlockedCadenasIds.includes(cad.id)
      }));

      try {
        const res = await fetch('/api/results', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: completedSession.studentName,
            studentEmail: completedSession.studentEmail,
            studentClass: completedSession.studentClass,
            parcoursId: completedSession.parcoursId,
            athleteName: assignedAthlete?.name ?? 'Non précisé',
            unlockedCount: completedSession.unlockedCadenasIds.length,
            totalCadenas: activeForStudent.length,
            errorsCount: completedSession.totalErrors,
            elapsedSec,
            penaltySec: completedSession.penaltySec,
            teacherScore20,
            cadenasDetails
          })
        });
        if (!res.ok) throw new Error('Server error');
        setServerSyncStatus('saved');
      } catch {
        setServerSyncStatus('error');
      }
    },
    [config.activeCadenasIds, athletes]
  );

  const handleCompleteVault = () => {
    setSession((prev) => {
      if (!prev) return prev;
      const finishedSession: StudentSession = {
        ...prev,
        vaultOpened: true,
        finishedAt: Date.now()
      };
      submitSessionToServer(finishedSession);
      return finishedSession;
    });
  };

  const handleRestart = () => {
    setSession(null);
    setActiveView('home');
  };

  const openUnit = (uId: UnitId) => {
    if (!config.unlockedGates.includes(uId)) return;
    setActiveUnitId(uId);
    setActiveView('unit');
  };

  const openThematicModule = (mId: ThematicModuleId) => {
    if (!config.unlockedGates.includes(mId)) return;
    setActiveThematicId(mId);
    setActiveView('thematic');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        hasActiveSession={Boolean(session)}
        showAthleteProfiles={Boolean(config.showAthleteProfilesToStudents)}
      />

      {activeView === 'home' && (
        <HomeHub
          config={config}
          authUser={authUser}
          guestIdentity={guestIdentity}
          detectedClassroomClass={detectedClassroomClass}
          authBusy={authBusy}
          authError={authError}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          onSaveGuestIdentity={handleSaveGuestIdentity}
          onOpenUnit={openUnit}
          onOpenNutrition={() => setActiveView('nutrition')}
          onOpenThematicModule={openThematicModule}
          onOpenProject={() => config.unlockedGates.includes('project') && setActiveView('project')}
          onOpenStudentSpace={() => setActiveView('student')}
        />
      )}

      {activeView === 'nutrition' && (
        <NutritionModuleView
          config={config}
          progress={studentProgress}
          onOpenUnit={openUnit}
          onBack={() => setActiveView('home')}
        />
      )}

      {activeView === 'unit' && (
        <UnitModuleView
          unitId={activeUnitId}
          athletes={athletes}
          progress={studentProgress}
          canSyncProgress={canSyncProgress}
          onSaveUnitProgress={handleSaveUnitProgress}
          onSaveAthleteSheet={handleSaveAthleteSheet}
          onBack={() => setActiveView('home')}
        />
      )}

      {activeView === 'thematic' && (
        <ThematicModuleView
          moduleId={activeThematicId}
          athletes={athletes}
          progress={studentProgress}
          canSyncProgress={canSyncProgress}
          onSaveModuleProgress={handleSaveUnitProgress}
          onBack={() => setActiveView('home')}
        />
      )}

      {activeView === 'project' && (
        <CapstoneProjectView
          athletes={athletes}
          progress={studentProgress}
          canSyncProgress={canSyncProgress}
          onSubmitProject={handleSubmitCapstoneProject}
          onBack={() => setActiveView('home')}
        />
      )}

      {activeView === 'student' && (
        <StudentSpaceView
          config={config}
          authUser={authUser}
          guestIdentity={guestIdentity}
          detectedClassroomClass={detectedClassroomClass}
          progress={studentProgress}
          authBusy={authBusy}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          onOpenUnit={openUnit}
          onOpenThematicModule={openThematicModule}
          onOpenProject={() => config.unlockedGates.includes('project') && setActiveView('project')}
          onOpenEscapeGame={() => setActiveView(session ? 'play' : 'escape-setup')}
          onBack={() => setActiveView('home')}
        />
      )}

      {activeView === 'escape-setup' && (
        <HeroSetup
          activeCadenas={activeCadenas}
          config={config}
          defaultStudentName={authUser?.displayName || guestIdentity.name}
          defaultStudentClass={detectedClassroomClass || guestIdentity.studentClass}
          defaultStudentEmail={authUser?.email}
          onStartMission={handleStartMission}
          onViewAthletes={() => setActiveView('athletes')}
          onBackHome={() => setActiveView('home')}
        />
      )}

      {activeView === 'athletes' && (
        <AthleteProfilesView
          athletes={athletes}
          allowAthleteCards={Boolean(config.showAthleteProfilesToStudents)}
          maskEnergyTotals={
            !config.showAthleteEnergyToStudents || Boolean(session && !session.vaultOpened)
          }
          onBack={() => setActiveView(session ? 'play' : 'home')}
        />
      )}

      {activeView === 'teacher' && (
        <TeacherPanel
          config={config}
          athletes={athletes}
          onUpdateConfig={setConfig}
          onUpdateAthletes={setAthletes}
          onResetAthletes={() => setAthletes(DEFAULT_ATHLETES)}
          onClose={() => setActiveView(session ? 'play' : 'home')}
        />
      )}

      {activeView === 'play' && session && !session.vaultOpened && (
        <EscapeRoomPlayer
          activeCadenas={activeCadenas}
          athletes={athletes}
          config={config}
          session={session}
          onRecordSolve={handleRecordSolve}
          onRegisterError={handleRegisterError}
          onUnlockCadenas={handleUnlockCadenas}
          onCompleteVault={handleCompleteVault}
        />
      )}

      {activeView === 'play' && session && session.vaultOpened && (
        <EvaluationReport
          activeCadenas={activeCadenas}
          config={config}
          session={session}
          serverSyncStatus={serverSyncStatus}
          onRetrySave={() => submitSessionToServer(session)}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
