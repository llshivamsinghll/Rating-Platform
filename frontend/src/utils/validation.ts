// Validation utilities matching backend rules

export const validateName = (name: string): string | null => {
  if (!name || name.trim().length === 0) {
    return 'Name is required';
  }
  if (name.trim().length < 3) {
    return 'Name must be at least 3 characters';
  }
  if (name.trim().length > 60) {
    return 'Name must not exceed 60 characters';
  }
  return null;
};

export const validateEmail = (email: string): string | null => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Invalid email format';
  }
  return null;
};

export const validatePassword = (password: string): string | null => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,16}$/;
  if (!password || !passwordRegex.test(password)) {
    return 'Password must be 8-16 characters with at least one uppercase letter and one special character';
  }
  return null;
};

export const validateAddress = (address: string | null | undefined): string | null => {
  if (address && address.length > 400) {
    return 'Address must not exceed 400 characters';
  }
  return null;
};

export const validateRating = (rating: number): string | null => {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return 'Rating must be an integer between 1 and 5';
  }
  return null;
};

export const getErrorMessage = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};
