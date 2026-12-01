import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class ContactComponent {
  isSent = false;
  isSending = false;
  sendError = '';

  readonly supportEmail = 'dharavathmanoj290@gmail.com';
  private readonly messagesApiUrl =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:3000/messages'
      : 'https://tourism-web-portal.onrender.com/messages';
  private readonly localMessagesKey = 'yatraverse_contact_messages';

  senderName = '';
  senderEmail = '';
  topic = 'Custom Tour Package';
  message = '';
  submittedSummary = { id: '', name: '', topic: '', email: '', message: '' };

  faqs = [
    {
      q: 'How soon will I receive a reply to my inquiry?',
      a: 'Messages submitted here are stored directly in our YatraVerse support inbox and routed for dharavathmanoj290@gmail.com. We typically respond within a few hours, or faster on WhatsApp (+91 97046 92620).',
      open: true,
    },
    {
      q: 'How do I view or print my confirmed booking E-Ticket?',
      a: 'Sign in and open "My Bookings" from your profile menu in the top-right corner, then click "View Ticket" to inspect or print your pass.',
      open: false,
    },
    {
      q: 'Can I cancel a confirmed trip if my plans change?',
      a: 'Yes! Go to "My Bookings", select the trip you want to cancel, and click "Cancel Trip". It immediately updates your booking list and records.',
      open: false,
    },
    {
      q: 'How do I apply the 10% MYFIRSTTRAVEL discount?',
      a: 'In Step 4 (Travelers & Confirm) of the Book Tour wizard, enter MYFIRSTTRAVEL in the Promo Code box and click Apply before confirming.',
      open: false,
    },
    {
      q: 'Can you help plan custom group or family tours?',
      a: 'Absolutely! Select "Group Travel Inquiry" or "Custom Tour Package" in the form above with your dates and passenger count, and we will assist you directly.',
      open: false,
    },
  ];

  socialLinks = {
    whatsapp: 'https://wa.me/919704692620',
    instagram: 'https://www.instagram.com/manojjj_dharavath',
    facebook: 'https://www.facebook.com/share/1Aa5f7X4CW/',
    twitter: 'https://x.com/DharavathManoj9',
    linkedin: 'https://www.linkedin.com/in/dharavath-manoj',
  };

  constructor(private http: HttpClient) {}

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }

  get mailtoCopyUrl(): string {
    const ref = this.submittedSummary.id ? `[${this.submittedSummary.id}] ` : '';
    const topic = this.submittedSummary.topic || this.topic;
    const name = this.submittedSummary.name || this.senderName || 'Traveler';
    const email = this.submittedSummary.email || this.senderEmail;
    const msg = this.submittedSummary.message || this.message;
    const subject = encodeURIComponent(`${ref}[YatraVerse ${topic}] Message from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${msg}`
    );
    return `mailto:${this.supportEmail}?subject=${subject}&body=${body}`;
  }

  private saveLocalMessage(entry: any) {
    try {
      const raw = localStorage.getItem(this.localMessagesKey);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift(entry);
      localStorage.setItem(this.localMessagesKey, JSON.stringify(list));
    } catch {
      // ignore storage errors
    }
  }

  handleContactSubmit() {
    this.sendError = '';
    this.isSending = true;

    const refId = 'MSG-' + (Math.floor(Math.random() * 9000) + 1000);
    const entry = {
      refId,
      name: this.senderName.trim(),
      email: this.senderEmail.trim(),
      topic: this.topic,
      message: this.message.trim(),
      toEmail: this.supportEmail,
      createdAt: new Date().toISOString(),
    };

    this.http
      .post<any>(this.messagesApiUrl, entry)
      .pipe(
        timeout(3000),
        catchError(() => {
          this.saveLocalMessage({ ...entry, id: `local-${Date.now()}` });
          return of({ ...entry, _savedLocally: true });
        })
      )
      .subscribe({
        next: () => {
          this.isSending = false;
          this.submittedSummary = {
            id: refId,
            name: entry.name || 'Traveler',
            topic: entry.topic,
            email: entry.email,
            message: entry.message,
          };
          this.isSent = true;
          this.senderName = '';
          this.senderEmail = '';
          this.message = '';
        },
        error: () => {
          this.isSending = false;
          this.sendError = 'Could not submit your message. Please try again.';
        },
      });
  }
}
