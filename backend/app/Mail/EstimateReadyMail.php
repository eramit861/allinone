<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EstimateReadyMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, mixed>  $estimate
     */
    public function __construct(
        public string $name,
        public string $serviceName,
        public array $estimate,
        public string $accountUrl,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your Sevrion Services estimate');
    }

    public function content(): Content
    {
        return new Content(
            text: 'mail.estimate-ready',
        );
    }
}
