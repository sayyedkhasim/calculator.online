<<<<<<< HEAD
# calculation.online

A modern, glass-style web calculator with basic and scientific modes, exact fraction and root display, calculation history, memory functions, and live currency exchange for countries around the world.

---

## Features

### Calculator
- **Basic mode** with +, −, ×, ÷, %, ±, decimal point, and 00 key
- **Scientific mode** with trigonometry, hyperbolic functions, logarithms, powers, roots, factorial, π, e, and random numbers
- **Deg / Rad** angle switch
- **2nd key** for inverse functions such as sin⁻¹ and cos⁻¹
- **Brackets** and full order of operations (BODMAS / PEMDAS)
- **Backspace** and **AC** (clear all)
- **Error messages** shown under the display, such as division by zero

### Exact Values
- **Fraction mode** shows results as exact fractions, such as `1/2`, `3 1/4`
- **Square-root forms** for common values, such as `√2/2`, `√3/2`, `√3`
- **Clean trig results**, such as `sin 30° = 1/2` and `cos 90° = 0`
- **Undefined values** are reported, such as `tan 90°`

### Memory
- **mc** clears memory
- **m+** adds the current value to memory
- **m−** subtracts the current value from memory
- **mr** recalls the value from memory

### History
- Stores up to 50 past calculations with the date
- Tap any entry to reuse its result

### Currency Exchange
- Converts between currencies of **every country** (about 150 countries)
- Each country is listed separately and sorted A to Z
- Rates refresh **every 60 seconds**
- Shows ▲ / ▼ when a rate changes
- Uses the calculator value as the amount with one button

---

## Project Structure

```
prism-calc/
├── index.html      Page layout and structure
├── style.css       Colors, fonts, glass effects, and responsive design
├── script.js       Calculator logic, history, memory, and currency exchange
└── background.jpeg Background image used behind the calculator
```

| File | Purpose |
|------|---------|
| `index.html` | Builds the screen: header, display, keypads, history, and exchange panels |
| `style.css` | Styles every element, including the glass look, glowing keys, and fonts |
| `script.js` | Handles key presses, math solving, fractions, memory, history, and live rates |

---

## Getting Started

### 1. Download the files
Place all four files in the same folder:
- `index.html`
- `style.css`
- `script.js`
- `background.jpeg`

### 2. Run locally
Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).

For the best experience, use VS Code with the **Live Server** extension:
1. Install **Live Server** from the VS Code Extensions panel
2. Right-click `index.html`
3. Choose **Open with Live Server**

### 3. Deploy online (free)
Upload the whole folder to any static host:
- **Netlify** — drag and drop the folder
- **GitHub Pages** — push the folder to a repository and enable Pages
- **Vercel** — import the folder as a static site

> Keep all four files in the same folder so the background image and scripts load correctly.

---

## Requirements

- A modern web browser
- An internet connection for:
  - Google Fonts (Space Grotesk and JetBrains Mono)
  - Live currency rates

If the fonts cannot load, the page falls back to system fonts.

---

## How to Use

| Action | How |
|--------|-----|
| Switch to scientific keys | Tap **SCIENTIFIC** at the top right |
| Turn on exact fractions | Tap **Fraction: OFF** to turn it on |
| Open history | Tap **🕘 History** |
| Open currency exchange | Tap **💱 Exchange** |
| Use inverse functions | Tap **2nd**, then the function |
| Switch angle mode | Tap **Rad** (changes to **Deg**) |

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0`–`9`, `.` | Enter numbers |
| `+` `-` `*` `/` `^` `%` `!` `(` `)` | Enter operators and symbols |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last character |
| `Esc` | Clear all |

---

## Examples

| Input | Result (Fraction ON, Deg mode) |
|-------|-------------------------------|
| `sin(30)` | `1/2` |
| `cos(30)` | `√3/2` |
| `sin(45)` | `√2/2` |
| `tan(45)` | `1` |
| `cos(90)` | `0` |
| `2+3*4` | `14` |

---

## Notes

- **Exchange rates** come from free public data feeds, which update about once or more per day. They can differ from Google's live market rate, which changes many times per second.
- **Fraction mode** converts a single number or result. While you type a longer expression, the display shows it as written.
- The calculator works offline except for live exchange rates and the Google Fonts.

---

## Browser Support

| Browser | Supported |
|---------|-----------|
| Chrome / Edge | ✅ |
| Firefox | ✅ |
| Safari (macOS and iOS) | ✅ |
| Android Chrome | ✅ |

---

## License

Free to use, change, and share for personal and educational purposes.

---

## Author

=======
# calculation.online

A modern, glass-style web calculator with basic and scientific modes, exact fraction and root display, calculation history, memory functions, and live currency exchange for countries around the world.

---

## Features

### Calculator
- **Basic mode** with +, −, ×, ÷, %, ±, decimal point, and 00 key
- **Scientific mode** with trigonometry, hyperbolic functions, logarithms, powers, roots, factorial, π, e, and random numbers
- **Deg / Rad** angle switch
- **2nd key** for inverse functions such as sin⁻¹ and cos⁻¹
- **Brackets** and full order of operations (BODMAS / PEMDAS)
- **Backspace** and **AC** (clear all)
- **Error messages** shown under the display, such as division by zero

### Exact Values
- **Fraction mode** shows results as exact fractions, such as `1/2`, `3 1/4`
- **Square-root forms** for common values, such as `√2/2`, `√3/2`, `√3`
- **Clean trig results**, such as `sin 30° = 1/2` and `cos 90° = 0`
- **Undefined values** are reported, such as `tan 90°`

### Memory
- **mc** clears memory
- **m+** adds the current value to memory
- **m−** subtracts the current value from memory
- **mr** recalls the value from memory

### History
- Stores up to 50 past calculations with the date
- Tap any entry to reuse its result

### Currency Exchange
- Converts between currencies of **every country** (about 150 countries)
- Each country is listed separately and sorted A to Z
- Rates refresh **every 60 seconds**
- Shows ▲ / ▼ when a rate changes
- Uses the calculator value as the amount with one button

---

## Project Structure

```
prism-calc/
├── index.html      Page layout and structure
├── style.css       Colors, fonts, glass effects, and responsive design
├── script.js       Calculator logic, history, memory, and currency exchange
└── background.jpeg Background image used behind the calculator
```

| File | Purpose |
|------|---------|
| `index.html` | Builds the screen: header, display, keypads, history, and exchange panels |
| `style.css` | Styles every element, including the glass look, glowing keys, and fonts |
| `script.js` | Handles key presses, math solving, fractions, memory, history, and live rates |

---

## Getting Started

### 1. Download the files
Place all four files in the same folder:
- `index.html`
- `style.css`
- `script.js`
- `background.jpeg`

### 2. Run locally
Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).

For the best experience, use VS Code with the **Live Server** extension:
1. Install **Live Server** from the VS Code Extensions panel
2. Right-click `index.html`
3. Choose **Open with Live Server**

### 3. Deploy online (free)
Upload the whole folder to any static host:
- **Netlify** — drag and drop the folder
- **GitHub Pages** — push the folder to a repository and enable Pages
- **Vercel** — import the folder as a static site

> Keep all four files in the same folder so the background image and scripts load correctly.

---

## Requirements

- A modern web browser
- An internet connection for:
  - Google Fonts (Space Grotesk and JetBrains Mono)
  - Live currency rates

If the fonts cannot load, the page falls back to system fonts.

---

## How to Use

| Action | How |
|--------|-----|
| Switch to scientific keys | Tap **SCIENTIFIC** at the top right |
| Turn on exact fractions | Tap **Fraction: OFF** to turn it on |
| Open history | Tap **🕘 History** |
| Open currency exchange | Tap **💱 Exchange** |
| Use inverse functions | Tap **2nd**, then the function |
| Switch angle mode | Tap **Rad** (changes to **Deg**) |

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0`–`9`, `.` | Enter numbers |
| `+` `-` `*` `/` `^` `%` `!` `(` `)` | Enter operators and symbols |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last character |
| `Esc` | Clear all |

---

## Examples

| Input | Result (Fraction ON, Deg mode) |
|-------|-------------------------------|
| `sin(30)` | `1/2` |
| `cos(30)` | `√3/2` |
| `sin(45)` | `√2/2` |
| `tan(45)` | `1` |
| `cos(90)` | `0` |
| `2+3*4` | `14` |

---

## Notes

- **Exchange rates** come from free public data feeds, which update about once or more per day. They can differ from Google's live market rate, which changes many times per second.
- **Fraction mode** converts a single number or result. While you type a longer expression, the display shows it as written.
- The calculator works offline except for live exchange rates and the Google Fonts.

---

## Browser Support

| Browser | Supported |
|---------|-----------|
| Chrome / Edge | ✅ |
| Firefox | ✅ |
| Safari (macOS and iOS) | ✅ |
| Android Chrome | ✅ |

---

## License

Free to use, change, and share for personal and educational purposes.

---

## Author

>>>>>>> bcfc47757954cefc210ecde4773e8f532afe4800
Created by **Khasim**.