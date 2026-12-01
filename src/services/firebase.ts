import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer, 
  collection, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy,
  Unsubscribe 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Engineer, AuditRecord, SkillDefinition } from '../types/skills';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore (handles default or custom databaseId)
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);
export { firebaseConfig };

// ============================================================================
// FIRESTORE ERROR HANDLING (REQUIRED BY SPECIFICATION)
// ============================================================================
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection test as required by skill guidelines
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: client is offline.");
      return false;
    }
    return true;
  }
}

// Execute connection test on initialization
testConnection();

// ============================================================================
// DATA SYNCHRONIZATION HELPERS
// ============================================================================

export function subscribeToEngineers(
  onData: (engineers: Engineer[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const colRef = collection(db, 'engineers');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: Engineer[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as Engineer);
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'engineers');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export function subscribeToAuditLogs(
  onData: (logs: AuditRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const colRef = collection(db, 'auditLogs');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: AuditRecord[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as AuditRecord);
      });
      // Sort desc by timestamp
      list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'auditLogs');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export function subscribeToConfig(
  onData: (config: { brandName?: string; brandSub?: string; customLogo?: string; skillsInitialized?: boolean }) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const docRef = doc(db, 'config', 'general');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as { brandName?: string; brandSub?: string; customLogo?: string; skillsInitialized?: boolean });
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'config/general');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export function subscribeToSkills(
  onData: (skills: SkillDefinition[], hasAnyDoc: boolean) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const colRef = collection(db, 'skills');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: SkillDefinition[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as SkillDefinition);
      });
      onData(list, !snapshot.empty);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'skills');
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

// Save or Update Engineer
export async function saveEngineerToFirestore(engineer: Engineer): Promise<void> {
  const path = `engineers/${engineer.id}`;
  try {
    const docRef = doc(db, 'engineers', engineer.id);
    let sanitizedCertificates = (engineer.certificates || []).slice(0, 100).map((cert) => {
      const cleanCert: Record<string, unknown> = {
        id: String(cert.id || ''),
        name: String(cert.name || ''),
        issuer: String(cert.issuer || ''),
        year: cert.year ?? new Date().getFullYear(),
      };
      if (cert.fileName) cleanCert.fileName = String(cert.fileName);
      if (cert.fileSize) cleanCert.fileSize = String(cert.fileSize);
      if (cert.fileUrl) cleanCert.fileUrl = String(cert.fileUrl);
      if (cert.hasFile || cert.fileUrl) cleanCert.hasFile = true;
      return cleanCert;
    });

    const cleanAvatarUrl = typeof engineer.avatarUrl === 'string' && engineer.avatarUrl.length <= 500000
      ? engineer.avatarUrl
      : '';

    let payload: Record<string, unknown> = {
      id: String(engineer.id),
      name: String(engineer.name || 'Engineer').slice(0, 150),
      roleTitle: String(engineer.roleTitle || 'Mechanical Engineer').slice(0, 150),
      department: String(engineer.department || 'Mechanical Systems R&D').slice(0, 150),
      email: String(engineer.email || '').slice(0, 150),
      experienceYears: Math.min(80, Math.max(0, Number(engineer.experienceYears) || 0)),
      targetBenchmark: String(engineer.targetBenchmark || 'mid_mechanical').slice(0, 64),
      avatarUrl: cleanAvatarUrl,
      skills: engineer.skills || {},
      certificates: sanitizedCertificates,
      selfAssessments: engineer.selfAssessments || {},
      updatedAt: new Date().toISOString()
    };

    // Firestore has a 1 MiB (1,048,576 bytes) document limit.
    // If payload exceeds 850 KB, selectively strip largest fileUrl strings first
    // so smaller certificates stay synced in cloud while large files remain in IndexedDB.
    if (JSON.stringify(payload).length > 850000) {
      const indexedBySize = sanitizedCertificates
        .map((c, idx) => ({ idx, len: typeof c.fileUrl === 'string' ? c.fileUrl.length : 0 }))
        .sort((a, b) => b.len - a.len);

      const trimmedCerts = sanitizedCertificates.map((c) => ({ ...c }));
      for (const item of indexedBySize) {
        if (item.len === 0) break;
        delete trimmedCerts[item.idx].fileUrl;
        payload = {
          ...payload,
          certificates: trimmedCerts,
        };
        if (JSON.stringify(payload).length <= 850000) break;
      }
    }

    await setDoc(docRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Delete Engineer
export async function deleteEngineerFromFirestore(engineerId: string): Promise<void> {
  const path = `engineers/${engineerId}`;
  try {
    const docRef = doc(db, 'engineers', engineerId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Save Audit Log
export async function saveAuditLogToFirestore(record: AuditRecord): Promise<void> {
  const path = `auditLogs/${record.id}`;
  try {
    const docRef = doc(db, 'auditLogs', record.id);
    const cleanRecord: AuditRecord = {
      id: String(record.id).slice(0, 128),
      timestamp: String(record.timestamp).slice(0, 64),
      engineerId: String(record.engineerId).slice(0, 128),
      engineerName: String(record.engineerName || '').slice(0, 150),
      skillId: String(record.skillId).slice(0, 128),
      skillName: String(record.skillName || '').slice(0, 150),
      previousLevel: Math.min(5, Math.max(0, Number(record.previousLevel) || 0)) as AuditRecord['previousLevel'],
      newLevel: Math.min(5, Math.max(0, Number(record.newLevel) || 0)) as AuditRecord['newLevel'],
      updatedBy: String(record.updatedBy || '').slice(0, 150),
      reason: String(record.reason || '').slice(0, 500),
    };
    await setDoc(docRef, cleanRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// Save App Config
export async function saveConfigToFirestore(config: { brandName: string; brandSub?: string; customLogo?: string; skillsInitialized?: boolean }): Promise<void> {
  const path = 'config/general';
  try {
    const docRef = doc(db, 'config', 'general');
    await setDoc(docRef, {
      ...config,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Save or Update Skill Definition
export async function saveSkillToFirestore(skill: SkillDefinition): Promise<void> {
  const path = `skills/${skill.id}`;
  try {
    const docRef = doc(db, 'skills', skill.id);
    const cleanName = String(skill.name || skill.nameId || 'Competency').trim().slice(0, 160) || 'Competency';
    const cleanNameId = String(skill.nameId || skill.name || 'Kompetensi').trim().slice(0, 180) || 'Kompetensi';
    const cleanDesc = String(skill.description || cleanNameId).trim().slice(0, 1000) || cleanNameId;

    const payload: Record<string, unknown> = {
      id: String(skill.id).slice(0, 128),
      name: cleanName,
      nameId: cleanNameId,
      category: skill.category,
      description: cleanDesc,
      unitOrStandard: String(skill.unitOrStandard || '').slice(0, 150),
      targetByRole: {
        junior: Math.min(5, Math.max(1, Number(skill.targetByRole?.junior) || 2)),
        mid: Math.min(5, Math.max(1, Number(skill.targetByRole?.mid) || 3)),
        senior: Math.min(5, Math.max(1, Number(skill.targetByRole?.senior) || 4)),
        lead: Math.min(5, Math.max(1, Number(skill.targetByRole?.lead) || 5)),
      },
      certifications: (skill.certifications || []).slice(0, 20).map((c) => String(c).slice(0, 200)).filter(Boolean),
      updatedAt: new Date().toISOString(),
    };

    if (skill.detailedExplanation && skill.detailedExplanation.trim()) {
      payload.detailedExplanation = String(skill.detailedExplanation).trim().slice(0, 5000);
    }
    if (skill.levelCriteria && Object.keys(skill.levelCriteria).length > 0) {
      const cleanCriteria: Record<string, string> = {};
      ([1, 2, 3, 4, 5] as const).forEach((lvl) => {
        const val = skill.levelCriteria?.[lvl];
        if (typeof val === 'string' && val.trim()) {
          cleanCriteria[String(lvl)] = val.trim().slice(0, 1000);
        }
      });
      if (Object.keys(cleanCriteria).length > 0) {
        payload.levelCriteria = cleanCriteria;
      }
    }
    if (skill.deliverables && skill.deliverables.length > 0) {
      const cleanDeliverables = skill.deliverables.slice(0, 20).map((d) => String(d).trim().slice(0, 300)).filter(Boolean);
      if (cleanDeliverables.length > 0) {
        payload.deliverables = cleanDeliverables;
      }
    }
    if (typeof skill.isCustom === 'boolean') {
      payload.isCustom = skill.isCustom;
    }

    await setDoc(docRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Delete Skill Definition
export async function deleteSkillFromFirestore(skillId: string): Promise<void> {
  const path = `skills/${skillId}`;
  try {
    const docRef = doc(db, 'skills', skillId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Seed initial skills once if /skills is empty and skillsInitialized is not set
export async function ensureSkillsSeededInFirestore(skillsToSeed: SkillDefinition[]): Promise<void> {
  try {
    const configRef = doc(db, 'config', 'general');
    const configSnap = await getDocFromServer(configRef).catch(() => null);
    const configData = configSnap?.exists() ? configSnap.data() : null;
    if (configData?.skillsInitialized === true) return;

    const skillsSnap = await getDocs(collection(db, 'skills'));
    if (skillsSnap.empty) {
      for (const s of skillsToSeed) {
        await saveSkillToFirestore(s);
      }
    }

    await setDoc(configRef, {
      brandName: configData?.brandName || 'MechMatrix',
      skillsInitialized: true,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.warn('Skills seeding to Firestore skipped:', err);
  }
}

// Seed Initial Data to Firestore if collection is empty
export async function seedInitialFirestoreData(initialEngineers: Engineer[], initialAuditLogs: AuditRecord[]): Promise<boolean> {
  try {
    const engSnapshot = await getDocs(collection(db, 'engineers'));
    if (engSnapshot.empty) {
      console.log('Seeding initial engineers to Firestore...');
      for (const eng of initialEngineers) {
        await saveEngineerToFirestore(eng);
      }
    }

    const auditSnapshot = await getDocs(collection(db, 'auditLogs'));
    if (auditSnapshot.empty) {
      console.log('Seeding initial audit logs to Firestore...');
      for (const log of initialAuditLogs) {
        await saveAuditLogToFirestore(log);
      }
    }

    const configDoc = doc(db, 'config', 'general');
    await setDoc(configDoc, {
      brandName: 'MechMatrix',
      brandSub: 'Mechanical Engineering Competency Matrix',
      customLogo: '',
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return true;
  } catch (err) {
    console.error('Error seeding initial Firestore data:', err);
    return false;
  }
}
