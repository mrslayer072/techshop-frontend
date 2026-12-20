# Forms and validation

The contact, login, registration, profile and address forms use the shared [validators](../src/lib/validation.ts). The profile and checkout share [AddressFormDialog](../src/components/profile/AddressFormDialog.tsx).

## Validation pattern

1. Keep input values and the fields the user has touched in component state.
2. Compute errors from current values. Validators return a Persian error message or `null`.
3. Show an error after blur or a failed submission. Mark the input with `aria-invalid` and render the message near it.
4. Submit valid values through `apiClient`. Show a pending state, preserve input on error and confirm success only after the API responds.

## Field rules

| Field | Frontend rule |
| --- | --- |
| Contact name | 2–50 letters, combining marks, whitespace or ZWNJ |
| Full name | 3–60 characters including a space between names |
| City and province | 2–40 characters for city and a selected province |
| Address | 10–250 characters |
| Subject | 3–100 characters |
| Message | 10–1000 characters |
| Email | Email format, up to 100 characters |
| Mobile | Iranian mobile number starting with `09`, `+989` or `00989` |
| Postal code | 10 digits after normalization |
| New password | 8–128 characters |

`toEnglishDigits()` converts Persian and Arabic numerals to ASCII. Before submission, `normalizeMobile()` converts the international prefix to a leading zero and `normalizePostalCode()` removes separators. The API validates the submitted values independently.

## Requests

- Contact sends `POST /contact`. A failed request keeps the message available for retry.
- Account forms use `/auth/login`, `/auth/register`, `/user/profile` and `/user/password`. A successful password change signs the user out.
- The address dialog sends `POST /user/addresses` or `PATCH /user/addresses/:id`. Checkout selects a newly created address.
- Checkout accepts `ONLINE` and `CASH_ON_DELIVERY`. See [checkout setup](data-model.md#checkout-setup) for the product lookup.

Mobile inputs use a 16px font in `globals.css` to prevent automatic zoom when focused.
