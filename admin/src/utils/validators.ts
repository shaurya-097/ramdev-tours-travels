export const isValidIndianPhone = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
};

export const isValidIndianMobile = isValidIndianPhone;


export const isValidEmail = (email: string): boolean => {
  if (!email) return true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const getMinStartDate = (): string => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

/**
 * Validates whether a value is a valid RFC 4122 hex UUID (e.g. Supabase row identifier)
 */
export const isValidUUID = (id: unknown): id is string => {
  if (typeof id !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id.trim());
};

