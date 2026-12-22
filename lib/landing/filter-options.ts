export const EDUCATION_LEVELS = [
    "Less than High School",
    "High School Graduate / GED",
    "Some College / Associate Degree",
    "Bachelor's Degree",
    "Graduate / Professional Degree",
] as const;

export const MARITAL_STATUSES = ["single", "divorced", "widowed"] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];
export type MaritalStatus = (typeof MARITAL_STATUSES)[number];