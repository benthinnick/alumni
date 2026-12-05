const classes = ["a", "b", "c", "d", "e"] as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SignupProfile = {
  first_name: string;
  surname: string;
  nickname: string | null;
  graduation_year: number;
  class: (typeof classes)[number];
  occupation: string;
  education: string;
};

export type SignupData = {
  email: string;
  password: string;
  profile: SignupProfile;
};

export type SignupParseError = "required" | "invalid" | "passwordShort";

/** Plain text only. Quotes stay, so names like O'Brien are unchanged. */
export function plainText(value: string, max: number) {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, max);
}

export function parseProfile(
  formData: FormData,
): { ok: true; profile: SignupProfile } | { ok: false; error: "required" | "invalid" } {
  const firstName = plainText(String(formData.get("firstName") ?? ""), 80);
  const surname = plainText(String(formData.get("surname") ?? ""), 80);
  const nickname = plainText(String(formData.get("nickname") ?? ""), 80);
  const occupation = plainText(String(formData.get("occupation") ?? ""), 120);
  const education = plainText(String(formData.get("education") ?? ""), 200);
  const classValue = plainText(String(formData.get("class") ?? ""), 1).toLowerCase();
  const yearText = plainText(String(formData.get("graduationYear") ?? ""), 4);
  const year = Number(yearText);
  const currentYear = new Date().getFullYear();

  if (!firstName || !surname || !occupation || !education) {
    return { ok: false, error: "required" };
  }
  if (!classValue || !yearText) return { ok: false, error: "required" };
  if (!classes.includes(classValue as (typeof classes)[number])) {
    return { ok: false, error: "invalid" };
  }
  if (!/^\d{4}$/.test(yearText) || year < 1950 || year > currentYear) {
    return { ok: false, error: "invalid" };
  }

  return {
    ok: true,
    profile: {
      first_name: firstName,
      surname,
      nickname: nickname || null,
      graduation_year: year,
      class: classValue as (typeof classes)[number],
      occupation,
      education,
    },
  };
}

export function parseSignup(
  formData: FormData,
): { ok: true; data: SignupData } | { ok: false; error: SignupParseError } {
  const email = plainText(String(formData.get("email") ?? ""), 200).toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { ok: false, error: "required" };
  if (password.length < 8) return { ok: false, error: "passwordShort" };
  if (!emailPattern.test(email)) return { ok: false, error: "invalid" };

  const parsed = parseProfile(formData);
  if (!parsed.ok) return parsed;

  return { ok: true, data: { email, password, profile: parsed.profile } };
}
