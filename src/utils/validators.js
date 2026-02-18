// Input validation utilities
const validateEmail = (email) => {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 6 characters
  return password && password.length >= 6;
};

const validateTitle = (title) => {
  // Non-empty, max 100 characters
  return title && title.trim().length > 0 && title.length <= 100;
};

const validatePriority = (priority) => {
  return ['low', 'medium', 'high'].includes(priority);
};

const validateSortBy = (sortBy) => {
  const allowedFields = ['title', 'priority', 'completed', 'dueDate', 'createdAt', 'updatedAt'];
  const field = sortBy.startsWith('-') ? sortBy.slice(1) : sortBy;
  return allowedFields.includes(field);
};

module.exports = {
  validateEmail,
  validatePassword,
  validateTitle,
  validatePriority,
  validateSortBy
};
