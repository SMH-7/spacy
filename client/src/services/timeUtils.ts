export class TimeUtils {
  private static readonly DUBLIN_TIMEZONE = 'Europe/Dublin';

  static formatDuration(startTime: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - startTime.getTime();
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours === 0) {
      return `${minutes}m`;
    } else if (hours < 24) {
      return `${hours}h ${minutes}m`;
    } else {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${days}d ${remainingHours}h`;
    }
  }

  static formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (minutes < 60) {
      return `${minutes} min ago`;
    } else if (hours < 24) {
      return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    } else if (days === 1) {
      return 'Yesterday';
    } else {
      return `${days} days ago`;
    }
  }

  static getNextMidnightDublin(): Date {
    const now = new Date();
    const dublin = new Date(now.toLocaleString("en-US", { timeZone: this.DUBLIN_TIMEZONE }));
    
    // Get tomorrow at midnight Dublin time
    const tomorrow = new Date(dublin);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    return tomorrow;
  }

  static getTimeUntilMidnightDublin(): string {
    const now = new Date();
    const midnight = this.getNextMidnightDublin();
    const diffMs = midnight.getTime() - now.getTime();
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  }

  static formatTime(date: Date): string {
    return date.toLocaleTimeString('en-IE', {
      timeZone: this.DUBLIN_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
