/**
 * Formats a number as Indian Rupee (INR) currency.
 * Matches: ₹499, ₹1,299, ₹12,500, ₹1,25,000, etc.
 * 
 * @param {number|string} value - The numeric value to format
 * @returns {string} The formatted INR currency string
 */
export const formatRupee = (value) => {
  const num = Number(value);
  if (isNaN(num)) return '₹0';
  
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
  
  // Clean up space character variations (like non-breaking spaces) and fallback text
  return formatted.replace(/\s+/g, '').replace('INR', '₹');
};
