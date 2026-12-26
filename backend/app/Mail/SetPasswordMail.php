<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SetPasswordMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $name,
        public string $setupUrl,
        public string $purpose = 'set_password',
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->purpose === 'reset_password'
                ? 'Reset your Sevrion Services password'
                : 'Set your Sevrion Services password',
        );
    }

    public function content(): Content
    {
        return new Content(
            text: 'mail.set-password',
        );
    }
}
