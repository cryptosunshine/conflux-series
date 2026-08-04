const localPortalApps = [
  {
    id: "online-portal",
    label: "Online Portal",
    navLabel: "Online Portal Login",
    url: "http://localhost:5174/",
  },
  {
    id: "conflux-scan",
    label: "Conflux Scan",
    navLabel: "Conflux Scan",
    url: "http://localhost:3000/",
  },
  {
    id: "storage-scan",
    label: "Storage Scan",
    navLabel: "Storage Scan",
    url: "http://localhost:5173/",
  },
] as const;

const productionPortalApps = [
  {
    id: "online-portal",
    label: "Online Portal",
    navLabel: "Online Portal Login",
    url: "https://onlineportal-dev.anchorx.org/",
  },
  {
    id: "conflux-scan",
    label: "Conflux Scan",
    navLabel: "Conflux Scan",
    url: "https://www.confluxscan.org/",
  },
  {
    id: "storage-scan",
    label: "Storage Scan",
    navLabel: "Storage Scan",
    url: "https://conflux-storage-scan.shouhui-sun.workers.dev/",
  },
] as const;

export const portalApps = import.meta.env.DEV
  ? localPortalApps
  : productionPortalApps;

export type PortalApp = (typeof portalApps)[number];
export type PortalAppId = PortalApp["id"];
