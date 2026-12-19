export type HostStatus = { available: boolean; configured: boolean; running: boolean; urls: string[] };
export type HostCredentials = { configured: boolean; teacherCode?: string; teacherPin?: string };
export type SchoolHostAPI = {
  status: () => Promise<HostStatus>;
  setup: (input: { school: string; teacher: string }) => Promise<HostCredentials>;
  start: () => Promise<HostStatus>;
  stop: () => Promise<{ running: boolean }>;
};
