export const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatTimeAgo = (date: string | Date): string => {
  const diff = Date.now() - new Date(date).getTime();

  if (diff < 0) return "Just now";

  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  if (days === 0 && hours === 0) {
    const minutes = Math.floor(diff / (1000 * 60));
    return `${minutes} minutes`;
  }

  if (days === 0) {
    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  }

  if (hours === 0) {
    return `${days} ${days === 1 ? "day" : "days"}`;
  }

  return `${days} ${days === 1 ? "day" : "days"}, ${hours} ${hours === 1 ? "hour" : "hours"}`;
};
