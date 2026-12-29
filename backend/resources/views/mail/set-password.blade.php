Hello {{ $name }},

@if ($purpose === 'reset_password')
Use this link to reset your password. We never send passwords by email.
@else
Your request is verified. Use this link to set a password for your customer account. We never send passwords by email.
@endif

{!! $setupUrl !!}

This link expires in 48 hours.

Sevrion Services
