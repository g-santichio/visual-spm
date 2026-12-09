# Primary Colors

1. **Vibrant Orange**
   - Hex: #FF4800
   - Usage: Background color

2. **Bright Yellow**
   - Hex: #F9FF00
   - Usage: Accents, highlights, and small decorative elements

3. **White**
   - Hex: #F6F6F6
   - Usage: Text and icons

4. **Black**
   - Hex: #1E1E1E
   - Usage: Text and icons

## Secondary Colors

5. **Dark Orange**
   - Hex: #E65100
   - Usage: Shadows and borders

6. **Light Yellow**
   - Hex: #FFF9C4
   - Usage: Backgrounds for highlighted sections

## Tertiary Colors

7. **Red**
   - Hex: #F44336
   - Usage: Error messages and critical information

## Neutral Colors

8. **Dark Gray**
   - Hex: #212121
   - Usage: Background for text-heavy sections
   
9. **Gray**
    - Hex: #CFCFCF

9. **Light Gray**
   - Hex: #F5F5F5
   - Usage: Background for cards and containers

## Color Schema for Error, Warning, and Success

1. **Error**
   - Primary Color: Red
     - Hex: #F44336
     - Usage: Background color for error messages, error highlights
   - Secondary Color: Dark Red
     - Hex: #D32F2F
     - Usage: Border color for error elements, text color

2. **Warning**
   - Primary Color: Bright Yellow
     - Hex: #FFEB3B
     - Usage: Background color for warning messages, warning highlights
   - Secondary Color: Dark Yellow
     - Hex: #FBC02D
     - Usage: Border color for warning elements, text color

3. **Success**
   - Primary Color: Green
     - Hex: #4CAF50
     - Usage: Background color for success messages, success highlights
   - Secondary Color: Dark Green
     - Hex: #388E3C
     - Usage: Border color for success elements, text color

# CSS

```
:root {
  --primary-orange: #FF6C00;
  --primary-yellow: #FFEB3B;
  --primary-white: #FFFFFF;
  --primary-black: #000000;
  --secondary-dark-orange: #E65100;
  --secondary-light-yellow: #FFF9C4;
  --tertiary-red: #F44336;
  --neutral-dark-gray: #212121;
  --neutral-light-gray: #F5F5F5;
  --error-primary: #F44336;
  --error-secondary: #D32F2F;
  --warning-primary: #FFEB3B;
  --warning-secondary: #FBC02D;
  --success-primary: #4CAF50;
  --success-secondary: #388E3C;
}

body {
  background-color: var(--primary-orange);
  color: var(--primary-white);
}

.header {
  background-color: var(--primary-black);
}

.button {
  background-color: var(--primary-yellow);
  color: var(--primary-black);
}

.card {
  background-color: var(--neutral-light-gray);
  border: 1px solid var(--secondary-dark-orange);
}

.error-message {
  color: var(--tertiary-red);
}

.highlight {
  background-color: var(--secondary-light-yellow);
  color: var(--primary-black);
}

.error {
  background-color: var(--error-primary);
  color: var(--text-bg-light-1); /* Assuming light text on error background */
  border: 1px solid var(--error-secondary);
}

.warning {
  background-color: var(--warning-primary);
  color: var(--text-bg-dark-1); /* Assuming dark text on warning background */
  border: 1px solid var(--warning-secondary);
}

.success {
  background-color: var(--success-primary);
  color: var(--text-bg-light-1); /* Assuming light text on success background */
  border: 1px solid var(--success-secondary);
}
```
