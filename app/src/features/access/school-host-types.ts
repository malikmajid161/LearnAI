export type HostStatus = { available: boolean; configured: boolean; running: boolean; urls: string[]; teacherAccountNeeded?: boolean; teacherId?: string };
export type HostCredentials = { configured: boolean; teacherCode?: string; teacherPin?: string };
export type SchoolHostAPI = {
  status: () => Promise<HostStatus>;
  setup: (input: { school: string; teacher: string; teacherId?: string; password?: string; completeTeacherAccount?: boolean }) => Promise<HostCredentials>;
  start: () => Promise<HostStatus>;
  stop: () => Promise<{ running: boolean }>;
};
