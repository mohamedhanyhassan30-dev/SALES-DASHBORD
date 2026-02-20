export const getDiscountRate = (subtotal: number) => {
  if (subtotal >= 10000) return 0.1;
  if (subtotal >= 5000) return 0.05;
  return 0;
};

export const getTier = (total: number) => {
  if (total < 2000) return 'Starter';
  if (total < 4500) return 'Growth';
  if (total < 8000) return 'Pro';
  if (total < 12000) return 'Elite';
  return 'Enterprise';
};

export const smartSuggestions = (selectedIds: string[]) => {
  const suggestions: string[] = [];
  if (selectedIds.includes('logo') && !selectedIds.includes('social-profile')) suggestions.push('تصميم بروفايل سوشيال');
  if (selectedIds.includes('mini-plan') && !selectedIds.includes('ads-setup')) suggestions.push('إعداد حساب إعلاني + بيكسل');
  if (selectedIds.includes('design-10') && !selectedIds.includes('monthly-plan')) suggestions.push('خطة محتوى شهر');
  return suggestions;
};
