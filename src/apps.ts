export const portalApps = [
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

export type PortalApp = (typeof portalApps)[number];
export type PortalAppId = PortalApp["id"];
