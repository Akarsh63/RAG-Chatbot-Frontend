/**
 * Validates if a session ID is in the correct format
 */
export const isValidSessionId = (sessionId) => {
  return /^session_[a-z0-9]+_[a-z0-9]+$/.test(sessionId);
};

/**
 * Extracts timestamp from session ID
 */
export const getSessionTimestamp = (sessionId) => {
  try {
    const parts = sessionId.split('_');
    if (parts.length >= 2) {
      return parseInt(parts[1], 36);
    }
    return null;
  } catch (error) {
    return null;
  }
};

/**
 * Formats session ID for display (shows only first 8 characters after prefix)
 */
export const formatSessionIdForDisplay = (sessionId) => {
  const parts = sessionId.split('_');
  if (parts.length >= 2) {
    return `${parts[1].substring(0, 8)}...`;
  }
  return sessionId.substring(0, 12) + '...';
};