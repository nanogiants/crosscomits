import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

import { ConfigService } from '../config/config.service';

export interface ContactAuthorEmailData {
  authorEmail: string;
  authorName: string;
  contactEmail: string;
  contactSubject: string;
  contactMessage: string;
  postTitle: string;
  postId: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: this.configService.get('SMTP_SECURE'),
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASSWORD'),
      },
    });
  }

  async sendContactAuthorEmail(data: ContactAuthorEmailData): Promise<void> {
    const { authorEmail, authorName, contactEmail, contactSubject, contactMessage, postTitle, postId } = data;

    const fromName = this.configService.get('SMTP_FROM_NAME');
    const fromEmail = this.configService.get('SMTP_FROM_EMAIL');

    const subject = `Contact about "${postTitle}": ${contactSubject}`;

    const htmlBody = `
      <h2>Someone contacted you about your post</h2>
      <p>Hello ${authorName},</p>
      
      <p>You have received a message from a user regarding your post <strong>"${postTitle}"</strong>.</p>
      
      <div style="border: 1px solid #e0e0e0; padding: 20px; margin: 20px 0; background-color: #f9f9f9;">
        <h3>Subject: ${contactSubject}</h3>
        <p><strong>From:</strong> ${contactEmail}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-line;">${contactMessage}</p>
      </div>
      
      <p>You can reply directly to this email to respond to the sender.</p>
      
      <hr>
      <p style="font-size: 12px; color: #666;">
        This message was sent through the CrossComITS platform contact form.<br>
        Post ID: ${postId}
      </p>
    `;

    const textBody = `
Someone contacted you about your post

Hello ${authorName},

You have received a message from a user regarding your post "${postTitle}".

Subject: ${contactSubject}
From: ${contactEmail}
Message:
${contactMessage}

You can reply directly to this email to respond to the sender.

---
This message was sent through the CrossComITS platform contact form.
Post ID: ${postId}
    `;

    const mailOptions: nodemailer.SendMailOptions = {
      from: `"${fromName}" <${fromEmail}>`,
      to: authorEmail,
      cc: contactEmail, // Include original sender in CC as requested
      replyTo: contactEmail, // Allow author to reply directly to the sender
      subject,
      text: textBody,
      html: htmlBody,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
