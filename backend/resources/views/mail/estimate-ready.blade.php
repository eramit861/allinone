Hello {{ $name }},

Your {{ $serviceName }} request is verified. Here is the estimate from your answers.

Time range: {{ (int) round((float) $estimate['minutes_min']) }} to {{ (int) round((float) $estimate['minutes_max']) }} minutes.

@if (! empty($estimate['prices_visible']))
@if (($estimate['billing'] ?? '') === 'monthly')
Monthly range: ₹{{ number_format(($estimate['monthly_min_paise'] ?? 0) / 100) }} to ₹{{ number_format(($estimate['monthly_max_paise'] ?? 0) / 100) }}
@else
One-time range: ₹{{ number_format(($estimate['one_time_min_paise'] ?? 0) / 100) }} to ₹{{ number_format(($estimate['one_time_max_paise'] ?? 0) / 100) }}
@endif
@else
We will confirm the rupee quote after reviewing the job. Public pages do not display rates.
@endif

{{ $estimate['quote_note'] ?? 'The final quote is confirmed after we review the job.' }}

View your request: {{ $accountUrl }}

Sevrion Services
