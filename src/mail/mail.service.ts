import { Injectable, Logger } from '@nestjs/common';
import nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | undefined;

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
    } else {
      // Modo dev: loga no console em vez de enviar e-mail
      this.logger.warn(
        'MAIL_HOST não configurado — e-mails serão logados no console.',
      );
    }
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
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
}
