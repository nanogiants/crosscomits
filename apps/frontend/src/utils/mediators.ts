export const getInitials = (name: string): string | null => {
  if (name.length === 0) return null;
  const parts = name.split(' ');
  if (parts.length <= 1) {
    return name[0];
  }
  return parts[0][0] + parts[parts.length - 1][0];
};
