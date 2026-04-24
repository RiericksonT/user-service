export declare class MailService {
    private readonly logger;
    private transporter;
    constructor();
    sendVerificationEmail(to: string, token: string): Promise<void>;
}
