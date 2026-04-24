var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MailService_1;
import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';
let MailService = MailService_1 = class MailService {
    logger = new Logger(MailService_1.name);
    transporter;
    constructor() {
        const host = process.env['MAIL_HOST'];
        if (host) {
            this.transporter = nodemailer.createTransport({
                host,
                port: Number(process.env['MAIL_PORT'] ?? 587),
                secure: process.env['MAIL_SECURE'] === 'true',
                auth: {
                    user: process.env['MAIL_USER'],
                    pass: process.env['MAIL_PASS'],
                },
            });
        }
        else {
            this.logger.warn('MAIL_HOST não configurado — e-mails serão logados no console.');
        }
    }
    async sendVerificationEmail(to, token) {
        const baseUrl = process.env['APP_URL'] ?? 'http://localhost:3000';
        const link = `${baseUrl}/auth/verify-email?token=${token}`;
        if (!this.transporter) {
            this.logger.log(`[DEV] Link de verificação para ${to}: ${link}`);
            return;
        }
        const from = process.env['MAIL_FROM'] ?? 'no-reply@user-service.local';
        await this.transporter.sendMail({
            from,
            to,
            subject: 'Confirme seu e-mail',
            html: `
        <h2>Bem-vindo!</h2>
        <p>Clique no link abaixo para confirmar seu e-mail:</p>
        <a href="${link}">${link}</a>
        <p>O link expira em 24 horas.</p>
      `,
        });
    }
};
MailService = MailService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [])
], MailService);
export { MailService };
//# sourceMappingURL=mail.service.js.map