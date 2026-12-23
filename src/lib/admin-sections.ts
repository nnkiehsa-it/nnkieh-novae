/**
 * The sections of the administration screens that share an area of the
 * navigation, by address. Each screen reads its own row, and the others show
 * up beside it in the same list, so an area reads as one place although each
 * screen keeps its own draft and its own save.
 */
export const PEOPLE_SECTIONS = {
  accounts: "admin.peopleByAccount",
  scopes: "admin.peopleByScope",
  restrictions: "ui.accountAccess.rulesTab",
} as const;

export const AUDIT_SECTIONS = {
  actions: "admin.auditActions",
  activity: "admin.auditActivity",
} as const;

export const PLATFORM_SECTIONS = {
  "retention-content": "ui.admin.retentionContent",
  "retention-privacy": "ui.admin.retentionPrivacy",
  "retention-operations": "ui.admin.retentionOperations",
  "retention-audit": "ui.admin.retentionAudit",
  "retention-uploads": "ui.admin.retentionUploads",
  retention: "admin.retentionPresetsTitle",
  images: "ui.admin.imageUploads",
} as const;

export const POLICY_SECTIONS = {
  content: "admin.policyContent",
  rates: "admin.policyRates",
  client: "admin.policyClient",
  jobs: "admin.policyJobs",
  logs: "admin.policyLogs",
  realtime: "admin.policyRealtime",
} as const;

const SECTIONS_BY_ROUTE: Record<string, { headingKey: string; sections: Record<string, string> }> = {
  "/admin/audit": { headingKey: "admin.auditTitle", sections: AUDIT_SECTIONS },
  "/admin/people": { headingKey: "admin.peopleTitle", sections: PEOPLE_SECTIONS },
  "/admin/platform": { headingKey: "admin.storageTitle", sections: PLATFORM_SECTIONS },
  "/admin/policies": { headingKey: "admin.policiesTitle", sections: POLICY_SECTIONS },
};

export function sectionValues<Value extends string>(sections: Record<Value, string>) {
  return Object.keys(sections) as Value[];
}

export function sectionHeadingKey(href: string) {
  return SECTIONS_BY_ROUTE[href]?.headingKey;
}

/** Another screen's sections as links into it; a screen opens on its first one without being asked. */
export function linkedSections(href: string) {
  return Object.entries(SECTIONS_BY_ROUTE[href]?.sections ?? {}).map(([value, labelKey], index) => ({
    href: index === 0 ? href : `${href}?view=${value}`,
    labelKey,
  }));
}
