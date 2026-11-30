export const YES = "Absolutely, wouldn't miss it!";
export const NO = "Can't make it this time.";

export const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby6MXE_by7oRTdTXrxPJuDACZOq5RFbKwDOX1f-CK2g45h78epcxyG0i_WHIbi9O7G1/exec';

export function validateRsvp(values) {
  if (!values.name.trim() || values.name.trim().length > 120) {
    return { field: 'name', message: 'Please enter your name (up to 120 characters).' };
  }
  if (![YES, NO].includes(values.attending)) {
    return { field: 'attending', message: "Please let us know if you're coming." };
  }
  if (values.attending === YES) {
    const guests = Number(values.guests);
    if (!Number.isInteger(guests) || guests < 0 || guests > 10) {
      return { field: 'guests', message: 'Please enter a whole number from 0 to 10.' };
    }
    if (values.guestNames.trim().length > 500) {
      return { field: 'guestNames', message: 'Please keep guest names under 500 characters.' };
    }
    if (guests > 0 && !values.guestNames.trim()) {
      return { field: 'guestNames', message: 'Please include the names of your additional guests.' };
    }
  }
  return null;
}

export function toSubmission(values) {
  const coming = values.attending === YES;
  const guests = coming ? Number(values.guests) : 0;
  return {
    name: values.name.trim(),
    attending: values.attending,
    guests: String(guests),
    guestNames: guests > 0 ? values.guestNames.trim() : '',
  };
}

export async function submitRsvp(values, scriptUrl, fetcher = fetch) {
  const validation = validateRsvp(values);
  if (validation) throw new Error(validation.message);
  if (!scriptUrl) throw new Error('RSVP submissions are not configured yet. Please try again later.');

  // A URL-encoded POST is a simple CORS request; don't add JSON/custom headers.
  // Follow Google's ContentService redirect and require a readable confirmation.
  const response = await fetcher(scriptUrl, {
    method: 'POST',
    body: new URLSearchParams(toSubmission(values)),
    redirect: 'follow',
    credentials: 'omit',
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('The RSVP could not be confirmed. Please try again.');
  const result = await response.json();
  if (result.ok !== true) {
    throw new Error(result.error || 'Your RSVP could not be saved. Please try again.');
  }
}
