# Nested Border-Radius System

Every rounded element nested inside a rounded container follows the **concentric corners** rule so the visual gap between the outer and inner edge stays even on every screen size.

## The Formula

```css
inner = max(floor, outer - (padding + border))
```

- **`--radius-outer`**: border radius of the parent container (`px`)
- **`--pad`**: parent padding + parent border width (`px`)
- **`--radius-floor`**: minimum allowed radius (prevents square/pinched inner corners)
- **CSS utility**: apply `.nested-radius` on child elements (or wrap the parent with `<NestedRadius outer={…} padding={…} border={…}>`)

## Large-Gap Exception

When `padding + border >= outer`, simple subtraction would collapse the inner radius toward `0px` (square corners). In that case:

- **Moderate gap** (`gap > outer / 2` and `< outer`): clamp to `--radius-floor` (~half the outer radius, minimum `4px`).
- **Large gap** (`gap >= outer`): assign the child an independent radius (`8px`–`12px`, default `--radius-independent: 8px`).

## 3 Worked Examples

### 1. Auth Tab Switcher (`AuthTabs.tsx`)
- Outer container: `rounded-lg` (`8px`), `p-1` (`4px`), `border` (`1px`)
- Distance (`--pad`): `4 + 1 = 5px`
- Calculation: `max(4px, 8px - 5px) = max(4px, 3px) = 4px`
- Result: outer `8px`, inner tab buttons `4px` (clamped cleanly to floor).

### 2. Contact / Auth Form Card (`contact/page.tsx`, `AuthTabs.tsx`)
- Outer card: `rounded-xl` (`12px`), `p-5` (`20px`), `border` (`1px`)
- Distance (`--pad`): `20 + 1 = 21px` (greater than `12px`)
- Exception applied: use independent radius `--radius-independent: 8px` (`rounded-lg`)
- Result: outer `12px`, inputs, social links, and submit button `8px`.

### 3. Home Inquiry Form Card (`app/page.tsx`)
- Outer card: `rounded-xl` (`12px`), `p-6` (`24px`) / `sm:p-8` (`32px`), `border` (`1px`)
- Distance (`--pad`): `25px` / `33px` (greater than `12px`)
- Exception applied: inputs use independent `8px` (`rounded-lg`) instead of `6px` (`rounded-md`).
