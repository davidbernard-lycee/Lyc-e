import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { AuthUserState, ClassroomStudentEntry } from '../types/game';

const SCOPES = [
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.rosters.readonly',
  'https://www.googleapis.com/auth/classroom.profile.emails'
];

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

// Strict in-memory token storage (never localStorage / sessionStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

export function subscribeToAuth(
  onUser: (user: AuthUserState | null) => void
): () => void {
  return onAuthStateChanged(auth, async (fbUser: User | null) => {
    if (!fbUser) {
      cachedAccessToken = null;
      onUser(null);
      return;
    }
    if (isSigningIn) return;
    try {
      const idToken = await fbUser.getIdToken();
      onUser({
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        displayName: fbUser.displayName ?? fbUser.email ?? 'Élève',
        photoURL: fbUser.photoURL ?? undefined,
        accessToken: cachedAccessToken,
        idToken
      });
    } catch {
      onUser(null);
    }
  });
}

export async function signInWithGoogleClassroom(): Promise<AuthUserState> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken ?? null;
    const idToken = await result.user.getIdToken();
    return {
      uid: result.user.uid,
      email: result.user.email ?? '',
      displayName: result.user.displayName ?? result.user.email ?? 'Utilisateur',
      photoURL: result.user.photoURL ?? undefined,
      accessToken: cachedAccessToken,
      idToken
    };
  } finally {
    isSigningIn = false;
  }
}

export async function signOutGoogle(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

export async function getCurrentIdToken(): Promise<string | null> {
  if (!auth.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export function getCachedAccessToken(): string | null {
  return cachedAccessToken;
}

export interface RawClassroomCourse {
  id: string;
  name: string;
  section?: string;
  courseState?: string;
  teacherGroupEmail?: string;
}

export async function fetchClassroomCourses(
  accessToken: string,
  role: 'teacher' | 'student'
): Promise<RawClassroomCourse[]> {
  const param = role === 'teacher' ? 'teacherId=me' : 'studentId=me';
  const url = `https://classroom.googleapis.com/v1/courses?${param}&courseStates=ACTIVE&pageSize=30`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Classroom API (${res.status}): ${errText.slice(0, 140)}`);
  }
  const data = await res.json();
  return Array.isArray(data?.courses) ? data.courses : [];
}

export async function fetchClassroomCourseStudents(
  accessToken: string,
  courseId: string
): Promise<ClassroomStudentEntry[]> {
  const students: ClassroomStudentEntry[] = [];
  let pageToken = '';
  do {
    const url = `https://classroom.googleapis.com/v1/courses/${encodeURIComponent(
      courseId
    )}/students?pageSize=100${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!res.ok) break;
    const data = await res.json();
    const list = Array.isArray(data?.students) ? data.students : [];
    for (const s of list) {
      const fullName = s?.profile?.name?.fullName ?? s?.profile?.emailAddress ?? 'Élève';
      const email = s?.profile?.emailAddress ?? '';
      students.push({ name: fullName, email });
    }
    pageToken = data?.nextPageToken ?? '';
  } while (pageToken);
  return students;
}
