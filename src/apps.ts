export const portalApps = [
  {
    id: "online-portal",
    label: "Online Portal",
    url: "https://onlineportal-dev.anchorx.org/",
  },
  {
    id: "conflux-scan",
    label: "Conflux Scan",
    url: "https://www.confluxscan.org/",
  },
  {
    id: "storage-scan",
    label: "Storage Scan",
    url: "https://conflux-storage-scan.shouhui-sun.workers.dev/",
  },
] as const;

export type PortalApp = (typeof portalApps)[number];
export type PortalAppId = PortalApp["id"];
