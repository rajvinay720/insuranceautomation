declare const environment: Readonly<{
    host: string;
    uiPort: number;
    apiPort: number;
    uiUrl: string;
    apiUrl: string;
    mongoUrl: string;
    channel: string | undefined;
    executablePath: string | undefined;
    headless: boolean;
    stepTimeoutMs: number;
    apiStartTimeoutMs: number;
    uiStartTimeoutMs: number;
}>;
export = environment;
