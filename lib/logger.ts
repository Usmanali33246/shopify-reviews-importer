// =========================================
// Structured Logger
// =========================================
// For debugging, error tracking, and auditing

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
    timestamp: string;
    level: LogLevel;
    message: string;
    context?: Record<string, any>;
    error?: any;
}

class Logger {
    private isDevelopment = process.env.NODE_ENV === 'development';

    private formatLog(entry: LogEntry): string {
        const { timestamp, level, message, context, error } = entry;
        const parts = [
            `[${timestamp}]`,
            `[${level.toUpperCase()}]`,
            message,
        ];

        if (context) {
            parts.push(JSON.stringify(context));
        }

        if (error) {
            parts.push(error.stack || error.message || String(error));
        }

        return parts.join(' ');
    }

    private log(level: LogLevel, message: string, context?: Record<string, any>, error?: any): void {
        const entry: LogEntry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            context,
            error,
        };

        const formatted = this.formatLog(entry);

        // In production, you'd send this to a logging service
        // For now, just console log
        switch (level) {
            case 'debug':
                if (this.isDevelopment) {
                    console.debug(formatted);
                }
                break;
            case 'info':
                console.info(formatted);
                break;
            case 'warn':
                console.warn(formatted);
                break;
            case 'error':
                console.error(formatted);
                break;
        }
    }

    debug(message: string, context?: Record<string, any>): void {
        this.log('debug', message, context);
    }

    info(message: string, context?: Record<string, any>): void {
        this.log('info', message, context);
    }

    warn(message: string, context?: Record<string, any>): void {
        this.log('warn', message, context);
    }

    error(message: string, error?: any, context?: Record<string, any>): void {
        this.log('error', message, context, error);
    }

    // Specialized loggers

    apiRequest(method: string, path: string, context?: Record<string, any>): void {
        this.info(`API Request: ${method} ${path}`, context);
    }

    apiResponse(method: string, path: string, status: number, duration: number): void {
        this.info(`API Response: ${method} ${path}`, { status, duration: `${duration}ms` });
    }

    importStarted(shopId: string, productId: string, provider: string): void {
        this.info('Import started', { shopId, productId, provider });
    }

    importCompleted(shopId: string, productId: string, stats: Record<string, number>): void {
        this.info('Import completed', { shopId, productId, ...stats });
    }

    webhookReceived(topic: string, shopDomain: string): void {
        this.info('Webhook received', { topic, shopDomain });
    }

    rateLimitExceeded(shopId: string, limitType: string): void {
        this.warn('Rate limit exceeded', { shopId, limitType });
    }
}

export const logger = new Logger();
