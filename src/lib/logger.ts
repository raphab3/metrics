const logger = {
  info: (message: string, meta?: any) => {
    const logEntry = {
      level: 'info',
      msg: message,
      time: new Date().toISOString(),
      service_name: 'frontend-analytics-app',
      ...meta
    };
    console.log(JSON.stringify(logEntry));
  },

  error: (message: string, meta?: any) => {
    const logEntry = {
      level: 'error',
      msg: message,
      time: new Date().toISOString(),
      service_name: 'frontend-analytics-app',
      ...meta
    };
    console.error(JSON.stringify(logEntry));
  },

  warn: (message: string, meta?: any) => {
    const logEntry = {
      level: 'warn',
      msg: message,
      time: new Date().toISOString(),
      service_name: 'frontend-analytics-app',
      ...meta
    };
    console.warn(JSON.stringify(logEntry));
  },

  debug: (message: string, meta?: any) => {
    const logEntry = {
      level: 'debug',
      msg: message,
      time: new Date().toISOString(),
      service_name: 'frontend-analytics-app',
      ...meta
    };
    console.debug(JSON.stringify(logEntry));
  }
};

export default logger;
